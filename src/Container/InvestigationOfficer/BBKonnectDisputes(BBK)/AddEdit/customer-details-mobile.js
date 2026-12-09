import React, { useEffect, useState } from "react";
import { PlusOutlined as AddIcon } from "@ant-design/icons";
import { Tooltip, Typography, Col, Row } from "antd";
import {
  Paper,
  TextField,
  Table,
  SelectBox,
  Button,
  Notification,
  Loader,
} from "../../../../Components/Elements";
import {
  HideNotification,
  GetBBKDisputesForEditByCnicAndReferenceNumber,
  SearchBBKDisputesByCnicAndReferenceNumber,
} from "../../../../store/actions/investigation-officer-actions";
import { ensureLookup } from "../../../../store/actions/lookup-actions";
import { enableGoBack } from "../../../../store/actions/ui-actions";
import {
  DateDisplayFormat,
  CommaFormter,
} from "../../../../Common/Functions/date-formatter";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";

const CustomerDetailsBBKDisputeMobile = () => {
  var mobileNumber = localStorage.getItem("MobileNumber");

  const [btnStatus, setBtnStatus] = useState(true);

  const dispatch = useDispatch();


  const navigate = useNavigate();

  const [cityValue, setCityValue] = useState("");
  const [city, setCity] = useState("");

  const [customer, setCustomer] = useState({
    custName: "",
    // cityName: "",
    fK_CTID: 0,
    cnicNumber: "",
  });

  const CityNameHandler = (e, value) => {
    setCityValue(value);
    let valueCity = setupForms.CityData;
    valueCity.map((data, index) => {
      if (value === data.name) {
        let id = data.pK_CTID;
        setCustomer({
          ...customer,
          ["fK_CTID"]: parseInt(id),
          // ["CMCity"]: data.name,
        });
      }
    });
  };

  const [open, setOpen] = useState({
    flag: false,
    message: "",
  });

  const investigationOfficer = useSelector((state) => state.investigationOfficer);
  const setupForms = useSelector((state) => state.setupForms);

  const [transactionDetailsAccount, setTransactionDetailsAccount] = useState(
    []
  );

  const View = (e, value) => {
    localStorage.setItem(
      "ReferenceNumber",
      JSON.stringify(value.referenceNumber)
    );
    localStorage.setItem("cnic", JSON.stringify(customer.cnicNumber));
    let data = {
      CNICNumber: customer.cnicNumber,
      ReferenceNumber: value.referenceNumber,
    };
    dispatch(enableGoBack());
    dispatch(SearchBBKDisputesByCnicAndReferenceNumber(data));
  };

  const checkBtn = (flag) => {
    if (flag) {
      setBtnStatus(false);
    } else {
      setBtnStatus(true);
    }
  };

  useEffect(() => {
    let valueCity = setupForms.CityData;
    setCity(
      valueCity.map((data, index) => {
        return data.name;
      })
    );
  }, [setupForms.CityData]);

  useEffect(() => {
    let valueCity = setupForms.CityData;
    valueCity.map((data, index) => {
      if (customer.fk_CTID === data.pK_CTID) {
        setCityValue(data.name);
        setCustomer({
          ...customer,
          ["fk_CTID"]: parseInt(data.pK_CTID),
        });
      }
    });
  }, [setupForms.CityData]);
  // check for add new record
  useEffect(() => {
    if (
      transactionDetailsAccount !== undefined &&
      transactionDetailsAccount !== null &&
      transactionDetailsAccount.length > 0
    ) {
      let flag = true;
      transactionDetailsAccount.map((data, index) => {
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
  }, [transactionDetailsAccount]);

  //For Grid
  useEffect(() => {
    if (investigationOfficer.GetTransactionDetailsByMobileBBKData) {
      let tDetails =
        investigationOfficer.GetTransactionDetailsByMobileBBKData
          .transactionDetails;
      if (tDetails !== undefined && tDetails !== null) {
        let GetTransactionDetailsByCNICArray = tDetails.map((item, index) => {
          var i = index;
          i = index + 1;
          return { ...item, key: i + "" };
        });
        setTransactionDetailsAccount(GetTransactionDetailsByCNICArray);
      }
    }
  }, [investigationOfficer.GetTransactionDetailsByMobileBBKData]);

  //For Input Fields
  useEffect(() => {
    if (investigationOfficer.GetTransactionDetailsByMobileBBKData) {
      let newData =
        investigationOfficer.GetTransactionDetailsByMobileBBKData
          .customerDetails;
      if (newData !== undefined && newData !== null) {
        setCustomer({
          custName: newData.customerName,
          fK_CTID: newData.fK_CTID,
          cnicNumber: newData.cnicNumber,
        });
      }
    }
  }, [investigationOfficer.GetTransactionDetailsByMobileBBKData]);

  // Resolve the city name whichever arrives last, the city list or the
  // customer's fK_CTID (the list is usually cached before the record lands)
  useEffect(() => {
    const match = (setupForms.CityData || []).find(
      (data) => Number(data.pK_CTID) === Number(customer.fK_CTID)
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

  useEffect(() => {
    // if (performance.navigation.type === performance.navigation.TYPE_RELOAD) {
    //   dispatch(GetTransactionDetailsByAccountNumberBBK(mobileNumber));
    // }
    dispatch(ensureLookup("city"));
  }, []);

  const EDIT = (e, value) => {
    localStorage.setItem(
      "ReferenceNumber",
      JSON.stringify(value.referenceNumber)
    );
    localStorage.setItem("cnic", JSON.stringify(customer.cnicNumber));
    localStorage.setItem("accountNumber", value.accountNumber);
    let data = {
      CNICNumber: customer.cnicNumber,
      ReferenceNumber: value.referenceNumber,
    };
    dispatch(GetBBKDisputesForEditByCnicAndReferenceNumber(data));
  };

  // update transection data
  //   Colums for Table
  const columns = [
    {
      title: "Case Reference #",
      dataIndex: "referenceNumber",
      key: "referenceNumber",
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
      title: "# of Transactions",
      dataIndex: "numberOfTransaction",
      key: "numberOfTransaction",
      align: "center",
      width: "220px",
    },
    {
      title: "Total Dispute Amount",
      dataIndex: "totalTransactionAmount",
      key: "totalTransactionAmount",
      align: "center",
      width: "220px",
      render: (text) => CommaFormter(text),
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
            onClick={(e) => EDIT(e, record)}
            className="icon-edit icon-size-one u-color-2f2f2f u-cursor-pointer"
          />
        ) : null;
      },
    },
  ];

  const addDisputeData = async () => {
    localStorage.setItem("flag", JSON.stringify(3));
    localStorage.removeItem("CNICNumber");
    localStorage.removeItem("AccountNumber");
    localStorage.setItem("MobileNumber", mobileNumber);
    navigate("/Fraud/BBKonnect/AddEditBBK");
  };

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
            className="p-0 u-position-relative u-text-align-left"
          >
            <div className="Level-Section">
              <div>
                <i className="icon-card icon-size-one"></i>
                <div className="LevelSectionDetails AccountBBK">
                  <div>
                    <span className="LevelHeading">Mobile Number</span>
                    <br />
                    <span className="SubHeading">{mobileNumber}</span>
                  </div>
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
                label="City"
                placeholder={"Select City"}
                option={(setupForms.CityData || []).map((data) => data.name)}
                value={cityValue}
                change={CityNameHandler}
                name="fK_CTID"
                disable={true}
              />
            </Col>
            <Col lg={6} md={6} sm={24} xs={24}>
              <TextField
                fullWidth
                label="CNIC Number"
                size="small"
                disable={true}
                required
                value={customer.cnicNumber}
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
              rows={transactionDetailsAccount}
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

export default CustomerDetailsBBKDisputeMobile;
