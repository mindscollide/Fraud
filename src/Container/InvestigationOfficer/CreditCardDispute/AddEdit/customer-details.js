import React, { useEffect, useMemo, useState } from "react";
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
  GetTransactionDetailsByCnic,
  GetCreditCardDisputesByCnic,
  GetCreditCardDisputesForEditByCnicAndRefrenceNumber,
  GetIRISCustomerByCnicCC,
} from "../../../../store/actions/investigation-officer-actions";
import { ensureLookup } from "../../../../store/actions/lookup-actions";
import { enableGoBack } from "../../../../store/actions/ui-actions";
import {
  DateDisplayFormat,
  CommaFormter,
} from "../../../../Common/Functions/date-formatter";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { isPageReload } from "../../../../Common/Functions/page-reload";

const CustomerDetailsCreditCardDispute = () => {
  var cnic = localStorage.getItem("cnic");
  const { Title } = Typography;
  const [btnStatus, setBtnStatus] = useState(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [CNIC, setCNIC] = useState({
    CNIC: "",
  });
  const [customer, setCustomer] = useState({
    custName: "",
    fK_CTID: 0,
    // cityName: ''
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

  console.log({ setupForms, investigationOfficer }, "cityValuwe");

  //Button Status Enable/Disable for Dispute Status
  const checkBtn = (flag) => {
    if (flag) {
      setBtnStatus(false);
    } else {
      setBtnStatus(true);
    }
  };

  //View Click for Reference Number
  const View = (e, value) => {
    localStorage.setItem(
      "ReferenceNumber",
      JSON.stringify(value.refrenceNumber)
    );
    let Data = { CNICNumber: cnic, ReferenceNumber: value.refrenceNumber };
    dispatch(enableGoBack());
    dispatch(GetCreditCardDisputesByCnic(Data));
    navigate("/Fraud/CreditCardDispute/ViewCustomerDetails");
  };

  //Edit Click
  const update = (e, value) => {
    localStorage.setItem(
      "ReferenceNumber",
      JSON.stringify(value.refrenceNumber)
    );
    let data = { CNICNumber: cnic, ReferenceNumber: value.refrenceNumber };
    dispatch(GetCreditCardDisputesForEditByCnicAndRefrenceNumber(data));
  };

  //   Colums for Table
  const columns = [
    {
      title: "Sr #",
      dataIndex: "key",
      key: "key",
      align: "center",
      width: "100px",
    },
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
      title: "Customer Name",
      dataIndex: "customerName",
      key: "customerName",
      align: "center",
      width: "220px",
    },
    {
      title: "# of Transaction",
      dataIndex: "numberOfTransaction",
      key: "numberOfTransaction",
      align: "center",
      width: "220px",
    },
    {
      title: "Total Billed Amount",
      dataIndex: "transactionAmountPKR",
      key: "transactionAmountPKR",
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
      title: "Case Received",
      dataIndex: "caseReceivedDate",
      key: "caseReceivedDate",
      align: "center",
      width: "220px",
      render: (text) => DateDisplayFormat(text),
    },
    {
      title: "Case Closed",
      dataIndex: "caseResolvedDate",
      key: "caseResolvedDate",
      align: "center",
      width: "220px",
      render: (text) => {
        if (text !== "") {
          return DateDisplayFormat(text);
        } else {
          return "";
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

  // for route to add new distpute
  const addDisputeData = () => {
    let data = { CNICNumber: cnic };
    dispatch(GetIRISCustomerByCnicCC(data));
  };

  //Set Values for Input ResponseData
  useEffect(() => {
    if (isPageReload()) {
      dispatch(GetTransactionDetailsByCnic(cnic));
      dispatch(ensureLookup("city"));
    }
    dispatch(ensureLookup("city"));
  }, []);

  const selectedCity = useMemo(
    () =>
      (setupForms.CityData || []).find(
        (c) => Number(c.pK_CTID) === Number(customer.fK_CTID)
      ),
    [setupForms.CityData, customer.fK_CTID]
  );

  //Set Values for Input ResponseData
  useEffect(() => {
    const data = investigationOfficer.GetTransactionDetailsByCNICData;
    if (data) {
      const newData = data.customerDetails;
      if (newData) {
        setCustomer({
          custName: newData.customerName,
          fK_CTID: newData.fK_CTID,
        });
      }
      setAllTransactionDetailsByCNIC(data);
    }
  }, [investigationOfficer.GetTransactionDetailsByCNICData]);

  //Set Values For Table
  useEffect(() => {
    let tDetails = allTransactionDetailsByCNIC.transactionDetails;
    if (tDetails !== undefined && tDetails !== null) {
      let GetTransactionDetailsByCNICArray = tDetails.map((item, index) => {
        var i = index;
        i = index + 1;
        return { ...item, key: i + "" };
      });
      setTransactionDetailsNIC(GetTransactionDetailsByCNICArray);
    }
  }, [allTransactionDetailsByCNIC]);

  //Notification Popup
  useEffect(() => {
    if (investigationOfficer.ShowNotification) {
      setOpen({
        flag: true,
        message: investigationOfficer.Message,
      });
      dispatch(HideNotification());
    }
  }, [investigationOfficer.ShowNotification]);

  //Loader
  useEffect(() => {
    if (investigationOfficer.ShowNotification) {
      setOpen({
        flag: true,
        message: investigationOfficer.Message,
      });
      dispatch(HideNotification());
    }
  }, [investigationOfficer.Loading]);

  //Show API Response MEssage ("Record Found" is the normal outcome of opening
  //this page, so it needs no notification)
  useEffect(() => {
    if (
      investigationOfficer.ResponseMessage &&
      investigationOfficer.ResponseMessage !== "Record Found"
    ) {
      setOpen({
        flag: true,
        message: investigationOfficer.ResponseMessage,
      });
      dispatch(HideNotification());
    }
  }, [investigationOfficer.ResponseMessage]);

  //Use Effect to enable/disable button after checking grid
  useEffect(() => {
    if (
      transactionDetails !== undefined &&
      transactionDetails !== null &&
      transactionDetails.length > 0
    ) {
      let flag = true;
      transactionDetails.map((data, index) => {
        if (
          data.statusDescription === "In Process" ||
          data.statusDescription === "Pending For Approval"
        ) {
          flag = false;
        } else if (data.statusDescription === "Approved") {
          flag = true;
        }
      });
      checkBtn(flag);
    }
  }, [transactionDetails]);

  // // sourceofib type names selection for drop down
  // useEffect(() => {
  //   let valueCity = setupForms.CityData;
  //   valueCity.map((data, index) => {
  //     if (customer.fK_CTID === data.pK_CTID) {
  //       setCityValue(data.name);
  //       setCustomer({
  //         ...customer,
  //         ["fK_CTID"]: parseInt(data.pK_CTID),
  //       });
  //     }
  //   });
  // }, [setupForms.CityData]);

  return (
    <>
      <Paper>
        <Row gutter={16}>
          <Col lg={18} md={18}>
            <h1 className="u-font-size-18px u-margin-top-15px u-margin-left-20px u-color-ec8d57">
              Customer Details
            </h1>
          </Col>
          <Col
            lg={6}
            md={6}
            className="u-padding-0 u-position-relative u-text-align-left"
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
            <Col lg={8} md={8}>
              <TextField
                fullWidth
                label="Customer Name"
                size="small"
                disable={true}
                required
                value={customer.custName}
              />
            </Col>
            <Col lg={8} md={8}>
              <SelectBox
                label="Select City"
                value={selectedCity}
                option={setupForms.CityData}
                propertyName="name"
                name="fK_CTID"
                disable={true}
                required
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
          <Col lg={24} md={24} className="u-margin-top-2pct">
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

export default CustomerDetailsCreditCardDispute;
