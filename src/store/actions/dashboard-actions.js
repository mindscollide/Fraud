// Data Visualization dashboard (System Admin and MIS Manager only).
//
//   dispatch(fetchDashboardSummary({ FromDate, ToDate }))           -> Promise
//   dispatch(fetchDashboardChannel({ TTID, FromDate, ToDate, FraudTypeIDs }))
//
// Both resolve to { ok, data, message } and never reject. They don't touch the
// global loader or ResponseMessage: the page re-calls them every 45 s, and a
// loader or notification on every poll would be noise. The page keeps the
// result in its own state (the data is only used there).
// Dates are "yyyyMMdd"; empty = all dates. See Fraud_Admin DashboardManager.
import axios from "axios";
import { SetupFormApi } from "../../Common/Api/apis-end-points";
import {
  getDashboardSummary,
  getDashboardChannel,
} from "../../Common/Api/apis-config";
import { refreshToken } from "./auth-actions";

const post = (requestMethod, requestData) => {
  const form = new FormData();
  form.append("RequestMethod", requestMethod);
  form.append("RequestData", JSON.stringify(requestData));
  return axios({
    method: "post",
    url: SetupFormApi,
    data: form,
    headers: { _token: JSON.parse(localStorage.getItem("token")) },
  });
};

const toResult = (response) => {
  const result = response.data.responseResult;
  if (response.data.responseCode === 200 && result && result.isExecuted === true) {
    return { ok: true, data: result, message: "" };
  }
  return {
    ok: false,
    data: null,
    message:
      (result && result.responseMessage) ||
      response.data.responseMessage ||
      "Dashboard data could not be loaded",
  };
};

const failed = () => ({
  ok: false,
  data: null,
  message: "Dashboard data could not be loaded",
});

const fetchDashboardSummary = (requestData, retried) => async (dispatch) => {
  try {
    const response = await post(getDashboardSummary.RequestMethod, requestData);
    if (response.data.responseCode === 417 && !retried) {
      await dispatch(refreshToken());
      return dispatch(fetchDashboardSummary(requestData, true));
    }
    return toResult(response);
  } catch (e) {
    return failed();
  }
};

const fetchDashboardChannel = (requestData, retried) => async (dispatch) => {
  try {
    const response = await post(getDashboardChannel.RequestMethod, requestData);
    if (response.data.responseCode === 417 && !retried) {
      await dispatch(refreshToken());
      return dispatch(fetchDashboardChannel(requestData, true));
    }
    return toResult(response);
  } catch (e) {
    return failed();
  }
};

export { fetchDashboardSummary, fetchDashboardChannel };
