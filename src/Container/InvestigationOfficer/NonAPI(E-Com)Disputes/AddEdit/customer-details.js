import React, { useEffect, useState } from "react";
import { PlusOutlined as AddIcon } from "@ant-design/icons";
import { Tooltip, Typography, Radio, Col, Row } from "antd";
import { EditOutlined as Edit } from "@ant-design/icons";
import {
  Paper,
  InputWithBtn,
  TextField,
  Table,
  SelectBox,
  DatePicker,
  Button,
  FancyBox,
  ConsolidateBox,
  Notification,
  Message,
  Loader,
  FormattedInputs,
} from "../../../../Components/Elements";
import {
  HideNotification,
  GetNonApiDisputesForEditByCnicAndReferenceNumber,
  SearchNonApiDisputesByCnicAndReferenceNumber,
  GetTransactionDetailsByCnicNONAPI,
} from "../../../../store/actions/investigation-officer-actions";
import { ensureLookup } from "../../../../store/actions/lookup-actions";
import { enableGoBack } from "../../../../store/actions/ui-actions";
import {
  DateDisplayFormat,
  DateSendingFormat,
  currentToOneYearBackDate,
  NumberFormater,
  CommaFormter,
} from "../../../../Common/Functions/date-formatter";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { isPageReload } from "../../../../Common/Functions/page-reload";

const CustomerDetailsNONAPIDispute = () => {
  var cnic = localStorage.getItem("CNICNumber");
  var cnic2 = localStorage.getItem("CNICNumber");

  const { Title } = Typography;

  const [btnStatus, setBtnStatus] = useState(true);

  const dispatch = useDispatch();


  const navigate = useNavigate();

  const [CNIC, setCNIC] = useState({
    CNIC: "",
  });

  const [customer, setCustomer] = useState({
    custName: "",
    // cityName: "",
    fK_CTID: 0,
  });

  const [open, setOpen] = useState({
    flag: false,
    message: "",
  });

  const investigationOfficer = useSelector((state) => state.investigationOfficer);
  const setupForms = useSelector((state) => state.setupForms);

  const [allTransactionDetailsByCNIC, setAllTransactionDetailsByCNIC] =
    useState([]);

  const [transactionDetails, setTransactionDetailsNIC] = useState([]);

  const [cityValue, setCityValue] = useState("");
  const city = (setupForms.CityData || []).map((data) => data.name);

  const View = (e, value) => {
    localStorage.setItem(
      "ReferenceNumber",
      JSON.stringify(value.refrenceNumber),
    );
    let Data = { CNICNumber: cnic, ReferenceNumber: value.refrenceNumber };
    dispatch(enableGoBack());
    dispatch(SearchNonApiDisputesByCnicAndReferenceNumber(Data));
  };

  const update = (e, value) => {
    localStorage.setItem("cnic2", cnic);
    localStorage.setItem(
      "ReferenceNumber",
      JSON.stringify(value.refrenceNumber),
    );
    localStorage.setItem("accountNumber", value.accountNumber);
    let data = { CNICNumber: cnic, ReferenceNumber: value.refrenceNumber };
    dispatch(GetNonApiDisputesForEditByCnicAndReferenceNumber(data));
  };

  //For Grid
  useEffect(() => {
    if (investigationOfficer.GetTransactionDetailsByCnicNONAPIexistData) {
      let tDetails =
        investigationOfficer.GetTransactionDetailsByCnicNONAPIexistData
          .transactionDetails;
      if (tDetails !== undefined && tDetails !== null) {
        let GetTransactionDetailsByCNICArray = tDetails.map((item, index) => {
          var i = index;
          i = index + 1;
          return { ...item, key: i + "" };
        });
        setTransactionDetailsNIC(GetTransactionDetailsByCNICArray);
      }
    }
  }, [investigationOfficer.GetTransactionDetailsByCnicNONAPIexistData]);

  //For Input Fields
  useEffect(() => {
    if (investigationOfficer.GetTransactionDetailsByCnicNONAPIexistData) {
      let newData =
        investigationOfficer.GetTransactionDetailsByCnicNONAPIexistData
          .customerDetails;
      if (newData !== undefined && newData !== null) {
        setCustomer({
          custName: newData.customerName,
          fK_CTID: newData.fK_CTID,
        });
        let valueCity = setupForms.CityData;
        valueCity.map((data, index) => {
          if (newData.fK_CTID === data.pK_CTID) {
            setCityValue(data.name);
          }
        });
      }
      setAllTransactionDetailsByCNIC(
        investigationOfficer.GetTransactionDetailsByCnicNONAPIexistData,
      );
    }
  }, [investigationOfficer.GetTransactionDetailsByCnicNONAPIexistData]);

  // Resolve the city name whichever arrives last, the city list or the
  // customer's fK_CTID (the list is usually cached before the record lands)
  useEffect(() => {
    const match = (setupForms.CityData || []).find(
      (data) => Number(data.pK_CTID) === Number(customer.fK_CTID),
    );
    setCityValue(match ? match.name : "");
  }, [setupForms.CityData, customer.fK_CTID]);

  //To show notification
  useEffect(() => {
    if (investigationOfficer.ShowNotification) {
      setOpen({
        flag: true,
        message: investigationOfficer.ResponseMessage,
      });
      dispatch(HideNotification());
    }
  }, [investigationOfficer.ShowNotification]);

  //To call same API GetTransactionDetailsByCnicNONAPI On Refresh
  useEffect(() => {
    if (isPageReload()) {
      dispatch(GetTransactionDetailsByCnicNONAPI(cnic));
    }
    dispatch(ensureLookup("city"));
    dispatch(ensureLookup("fraudType"));
  }, []);

  const checkBtn = (flag) => {
    if (flag) {
      setBtnStatus(false);
    } else {
      setBtnStatus(true);
    }
  };

  useEffect(() => {
    if (
      transactionDetails !== undefined &&
      transactionDetails !== null &&
      transactionDetails.length > 0
    ) {
      let flag = true;
      transactionDetails.map((data, index) => {
        if (data.statusDescription === "Approved") {
          flag = true;
        } else {
          flag = false;
        }
      });
      checkBtn(flag);
    }
  }, [transactionDetails]);

  //   Colums for Table
  const columns = [
    {
      title: "Case Reference #",
      dataIndex: "refrenceNumber",
      key: "refrenceNumber",
      align: "center",
      width: "220px",
      render: (text, record, index) => (
        <Tooltip title="View" color={"Black"}>
          <i
            className="u-cursor-pointer u-color-blue"
            onClick={(e) => View(e, record)}
          >
            {text}
          </i>
        </Tooltip>
      ),
    },

    {
      title: "Account Number",
      dataIndex: "accountNumber",
      key: "accountNumber",
      align: "center",
      width: "220px",
    },
    {
      title: "Debit Card Number",
      dataIndex: "cardNumber",
      key: "cardNumber",
      align: "center",
      width: "200px",
    },
    {
      title: "# of Transactions",
      dataIndex: "numberOfTransaction",
      key: "numberOfTransaction",
      align: "center",
      width: "220px",
    },
    {
      title: "Dispute Amount",
      dataIndex: "totalTransactionAmount",
      key: "totalTransactionAmount",
      align: "center",
      width: "220px",
      render: (text) => {
        if (String(text) !== "" && text !== -99999999999999999999) {
          return CommaFormter(text);
        } else {
          return "";
        }
      },
    },
    {
      title: "Case Resolved Date",
      dataIndex: "caseResolvedDate",
      key: "caseResolvedDate",
      align: "center",
      width: "220px",
      render: (text) => {
        if (text === "") {
          return null;
        } else {
          return DateDisplayFormat(text);
        }
      },
    },
    {
      title: "Case Received Date",
      dataIndex: "caseReceivedDate",
      key: "caseReceivedDate",
      align: "center",
      width: "220px",
      render: (text) => {
        if (text === "") {
          return null;
        } else {
          return DateDisplayFormat(text);
        }
      },
    },
    {
      title: "Status",
      dataIndex: "statusDescription",
      key: "statusDescription",
      align: "center",
      width: "220px",
    },
    {
      title: "Edit",
      dataIndex: "ID",
      key: "ID",
      align: "center",
      width: "100px",
      render: (text, record) => {
        return record.statusDescription === "In Process" ? (
          <div
            onClick={(e) => update(e, record)}
            className="icon-edit icon-size-one u-color-2f2f2f u-cursor-pointer"
          />
        ) : null;
      },
    },
  ];
  const addDisputeData = () => {
    localStorage.setItem("flag", JSON.stringify(1));
    // raw CNIC (CNICNumber may be JSON-stringified) for the Add New screen's Bank Database search
    localStorage.setItem("cnic2", (cnic || "").replace(/"/g, ""));
    navigate("/Fraud/NONAPIDisputes/AddEditNONAPI");
  };

  const hasValue = (v) =>
    v !== undefined &&
    v !== null &&
    v !== "" &&
    v !== -99999999999999999999 &&
    !(Array.isArray(v) && v.length === 0);

  // show the label only when the field has a value, otherwise "" (placeholder only)
  const lbl = (value, text) => (hasValue(value) ? text : "");

  return (
    <>
      <Paper>
        <Row gutter={16}>
          <Col lg={18} md={18} sm={18} xs={24}>
            <h1 className="u-font-size-18px u-margin-top-15px u-margin-left-20px u-color-ec8d57">
              Customer Details
            </h1>
          </Col>
          <Col
            lg={6}
            md={6}
            sm={6}
            xs={24}
            className="u-margin-0 u-position-relative u-text-align-left"
          >
            <div className="Level-Section">
              <div>
                <i className="icon-card icon-size-one"></i>
                <div className="LevelSectionDetails">
                  <span className="LevelHeading">CNIC Number</span>
                  <br />
                  <span className="SubHeading">{cnic}</span>
                </div>
              </div>
            </div>
          </Col>
        </Row>
        <div className="u-margin-top-20px" />
        <Paper padding="1">
          <Row gutter={8}>
            <Col lg={6} md={6} sm={24} xs={24}>
              <TextField
                fullWidth
                label="Customer Name"
                size="small"
                disable={true}
                required
                value={customer.custName}
              />
            </Col>
            <Col lg={6} md={6} sm={24} xs={24}>
              <SelectBox
                label={lbl(cityValue, "City")}
                placeholder="City"
                option={city}
                value={cityValue}
                name="fK_CTID"
                disable={true}
              />
            </Col>
            <Col lg={6} md={6} sm={24}>
              <Button
                text="Add Dispute"
                icon={<AddIcon />}
                applyClass="btnSecondarySolid2Search"
                size="small"
                disableBtn={btnStatus}
                click={addDisputeData}
              />
            </Col>
          </Row>
          <div className="u-margin-top-5pct" />
          <Col lg={24} md={24} sm={24} className="u-margin-top-2pct">
            <div className="TransactionHeading">Transaction Details</div>
            <Table
              rows={transactionDetails}
              columns={columns}
              scroll={{ x: "max-content" }}
              pagination={{
                defaultPageSize: 10,
                showSizeChanger: true,
                pageSizeOptions: ["5", "10", "20", "30"],
              }}
            />
          </Col>
        </Paper>
      </Paper>
      <Notification setOpen={setOpen} open={open.flag} message={open.message} />
      {investigationOfficer.Loading ? <Loader /> : null}
    </>
  );
};

export default CustomerDetailsNONAPIDispute;
