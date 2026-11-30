// Shows "Records Not Found" when a search the user just ran finds nothing.
//
// Each search screen dispatches armNotFound() from its Search button. The
// next search result that arrives is then checked here: if it is empty
// (backend says "No Records Found", or it succeeded with an empty list)
// SHOW_NOT_FOUND is dispatched and the Dashboard shows the notification.
// Doing it here covers every screen the same way and fires on every click,
// where the pages' own notifications only fire when the message text changes.
import * as actions from "./action_types";
import { isNotFoundMessage } from "../Common/Functions/messages";

// search result action -> the list its success payload carries
const SUCCESS_LISTS = {
  [actions.SEARCH_CREDITCARDDISPUTE_UNIT_SUCCESS]: "creditCardDisputes",
  [actions.SEARCH_DEBITCARDDISPUTE_UNIT_SUCCESS]: "debitCardDisputes",
  [actions.SEARCH_ADCDISPUTE_UNIT_SUCCESS]: "adcDisputes",
  [actions.SEARCH_BBKDISPUTE_UNIT_SUCCESS]: "bbKonnectDisputes",
  [actions.SEARCH_NONAPIDISPUTE_UNIT_SUCCESS]: "npiDisputes",
  [actions.SEARCH_NDB_UNIT_SUCCESS]: "negativeDispute",
  [actions.SEARCH_GLOBALDISPUTES_UNIT_SUCCESS]: "disputes",
  [actions.SEARCH_DELETEDISPUTECASES_UNIT_SUCCESS]: "disputes",
  [actions.GET_PENDINGFORAPPROVALQA_UNIT_SUCCESS]: "allDisputes",
  [actions.GET_ALL_USER_DATA_SUCCESS]: "allUsers",
};

const FAILURES = new Set([
  actions.SEARCH_CREDITCARDDISPUTE_UNIT_FAIL,
  actions.SEARCH_DEBITCARDDISPUTE_UNIT_FAIL,
  actions.SEARCH_ADCDISPUTE_UNIT_FAIL,
  actions.SEARCH_BBKDISPUTE_UNIT_FAIL,
  actions.SEARCH_NONAPIDISPUTE_UNIT_FAIL,
  actions.SEARCH_NDB_UNIT_FAIL,
  actions.SEARCH_NDBISPUTE_UNIT_FAIL,
  actions.SEARCH_GLOBALDISPUTES_UNIT_FAIL,
  actions.SEARCH_DELETEDISPUTECASES_UNIT_FAIL,
  actions.GET_PENDINGFORAPPROVALQA_UNIT_FAIL,
  actions.GET_ALL_USER_DATA_FAIL,
]);

// an arm that no result consumed (the request failed outright) goes stale
const ARM_WINDOW_MS = 20000;

const notFoundMiddleware = (store) => {
  let armedAt = 0;
  return (next) => (action) => {
    const result = next(action);
    if (action.type === actions.ARM_NOT_FOUND) {
      armedAt = Date.now();
      return result;
    }
    const isResult = FAILURES.has(action.type) || action.type in SUCCESS_LISTS;
    if (!isResult || !armedAt) return result;
    const armed = Date.now() - armedAt < ARM_WINDOW_MS;
    armedAt = 0;
    if (!armed) return result;

    const response = action.response;
    let empty;
    if (action.type in SUCCESS_LISTS) {
      const list = response && response[SUCCESS_LISTS[action.type]];
      empty = Array.isArray(list) && list.length === 0;
    } else {
      // some failures carry the text in the response, some as action.message,
      // some as the response itself; other failures (server errors) show
      // their own message
      empty = [response && response.responseMessage, action.message, response]
        .some(isNotFoundMessage);
    }
    if (empty) store.dispatch({ type: actions.SHOW_NOT_FOUND });
    return result;
  };
};

export default notFoundMiddleware;
