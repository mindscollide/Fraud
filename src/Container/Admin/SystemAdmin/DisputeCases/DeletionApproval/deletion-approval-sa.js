import React, { useEffect, useState, useRef } from "react";

import { Typography, Radio, Tooltip, Row, Col } from "antd";

import { useDispatch, useSelector } from "react-redux";

import {
  InputWithBtn,
  Table,
  GroupedButtons,
  Modal,
  TextField,
  SelectBox,
  Notification,
  Loader,
  Button,
} from "../../../../../Components/Elements";
import { showNotification } from "../../../../../Components/Elements/Notifications";
import { NOT_FOUND_MESSAGE } from "../../../../../Common/Functions/messages";

import { useNavigate } from "react-router";

import {
  GetCreditCardDisputesByCnic,
  SearchDebitCardDisputesByCnicAndReferenceNumber,
  SearchTransactionDetailsADCByCNICAndReferenceNumber,
  GetDisputeStatusSAPendingForDeletion,
  GetDisputeStatusGlobal,
  SearchBBKDisputesByCnicAndReferenceNumber,
  SearchNonApiDisputesByCnicAndReferenceNumber,
  GetNegativeDBViewByCnic,
} from "../../../../../store/actions/investigation-officer-actions";
import {
  HideNotification,
  GetAllPendingForDeletionSystemAdmin,
  SavePendingForDeletion,
  SaveInProcess,
} from "../../../../../store/actions/setup-forms-actions";
import { ensureLookup } from "../../../../../store/actions/lookup-actions";
import {
  DateDisplayFormat,
  CommaFormter,
  TimeAndDisplayFormat,
} from "../../../../../Common/Functions/date-formatter";
import {
  enableGoBack,
  disableGoBack,
} from "../../../../../store/actions/ui-actions";
import {
  newRequestList,
  newRequestListCount,
} from "../../../../../store/actions/request-actions";
import { isPageReload } from "../../../../../Common/Functions/page-reload";

const PendingDeletionApprovals = () => {
  const navigate = useNavigate();
  var userID = localStorage.getItem("UserID");
  const role = parseInt(JSON.parse(localStorage.getItem("role")));
  const { Title } = Typography;
  const dispatch = useDispatch();
  const setupForms = useSelector((state) => state.setupForms);
  const investigationOfficer = useSelector((state) => state.investigationOfficer);
  const [btnStatus, setBtnStatus] = useState(true);
  const [approvalReason, setApprovalReason] = useState([]);
  const [approvalReasonValue, setApprovalReasonValue] = useState(null);
  const [rejectionReason, setRejectionReason] = useState([]);
  const [rejectionReasonValue, setRejectionReasonValue] = useState(null);
  //Get All State
  const [allPendingForApproval, setAllPendingForApproval] = useState([]);
  localStorage.setItem("IM", JSON.stringify(true));
  //Approve Dispute
  const [approveDispute, setApproveDispute] = useState({
    FK_TTID: 0,
    FK_DID: 0,
    Comments: "",
    FK_AORID: 0,
  });

  //Reject Dispute
  const [rejectDispute, setRejectDispute] = useState({
    FK_TTID: 0,
    FK_DID: 0,
    Comments: "",
    FK_AORID: 0,
  });

  //Reasons
  const [reason, setReason] = useState({ Reason: "" });

  const setReasons = (Array) => {
    setReason(Array);
  };

  //SearchID
  const [searchData, setSearchData] = useState("");

  //Modal and Loading
  const [open, setOpen] = useState({
    flag: false,
    message: "",
  });

  const [modal, setModal] = useState({
    approval: false,
    rejection: false,
  });

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isModalVisible2, setIsModalVisible2] = useState(false);

  //Modal Opening
  const showModal = () => {
    setIsModalVisible(true);
  };

  //   check data input for enable button for search
  const pendingDeletionHandler = (e) => {
    let Data = e.target.value;
    setSearchData(Data);
  };

  useEffect(() => {
    setAllPendingForApproval(setupForms.PendingForDeletionSystemAdminData);
  }, [setupForms.PendingForDeletionSystemAdminData]);

  //Notification And Loading
  useEffect(() => {
    if (setupForms.ResponseMessage === "Record Found") {
      setOpen({
        flag: true,
        message: setupForms.ResponseMessage,
      });
      dispatch(HideNotification());
    }
  }, [setupForms.ResponseMessage]);

  //Approval Message Popup
  useEffect(() => {
    if (
      setupForms.SavePendingForDeletionSystemAdmin.responseMessage ===
      "The Record Has Been Deleted Successfully"
    ) {
      setOpen({
        flag: true,
        message: setupForms.SavePendingForDeletionSystemAdmin.responseMessage,
      });
      dispatch(HideNotification());
    }
  }, [setupForms.SavePendingForDeletionSystemAdmin]);

  // //Rejection Message Popup
  useEffect(() => {
    if (
      setupForms.SaveInProcessSystemAdminData.responseMessage ===
      "The Record Has Been Rejected"
    ) {
      setOpen({
        flag: true,
        message: setupForms.SaveInProcessSystemAdminData.responseMessage,
      });
      dispatch(HideNotification());
    }
  }, [setupForms.SaveInProcessSystemAdminData]);

  useEffect(() => {}, [approvalReason]);

  useEffect(() => {}, [rejectionReason]);

  //Get APIs call
  useEffect(() => {
    let UserID = JSON.parse(localStorage.getItem("UserDetails"));
    let userid = UserID.userID;
    dispatch(ensureLookup("approvalReasons"));
    dispatch(ensureLookup("rejectionReasons"));
    dispatch(GetAllPendingForDeletionSystemAdmin(userid));
    if (isPageReload()) {
      dispatch(GetAllPendingForDeletionSystemAdmin(userid));
    }
  }, []);

  // For Approval Reasons DropDown SetState
  useEffect(() => {
    let nameApproval = setupForms.ApprovalReasonsData;
    setApprovalReason(
      nameApproval.map((data, index) => {
        return data.reason;
      })
    );
  }, [setupForms.ApprovalReasonsData]);

  // // Selected Dropdown value of Approval
  // const approvalReasonHandler = (e, value) => {
  //   setApprovalReasonValue(value);
  //   let setApprovalReason = setupForms.ApprovalReasonsData;
  //   setApprovalReason.map((data, index) => {
  //     if (value === data.reason) {
  //       let id = data.pK_ARID;
  //       setApproveDispute({
  //         ...approveDispute,
  //         ["FK_AORID"]: parseInt(id),
  //       });
  //     }
  //   });
  // };
  const approvalReasonHandler = (e, value) => {
    setApprovalReasonValue(value || null);
    const match = value
      ? setupForms.ApprovalReasonsData.find((d) => d.reason === value)
      : null;
    setApproveDispute((prev) => ({
      ...prev,
      FK_AORID: match ? parseInt(match.pK_ARID) : 0,
    }));
  };
  // Approval Description
  const handleChangeApprove = (e) => {
    setApproveDispute({
      ...approveDispute,
      ["Comments"]: e.target.value,
    });
  };
  const rejectionReasonHandler = (e, value) => {
    setRejectionReasonValue(value || null);
    const match = value
      ? setupForms.RejectionReasonsData.find((d) => d.reason === value)
      : null;
    setRejectDispute((prev) => ({
      ...prev,
      FK_AORID: match ? parseInt(match.pK_RRID) : 0,
    }));
  };
  const handleChangeReject = (e) => {
    setRejectDispute({
      ...rejectDispute,
      ["Comments"]: e.target.value,
    });
  };

  //Approve Reason API Call
  const handleProceedApprove = async () => {
    setIsModalVisible(false);
    await dispatch(SavePendingForDeletion(approveDispute));
    setApproveDispute({
      FK_TTID: 0,
      FK_DID: 0,
      Comments: "",
      FK_AORID: 0,
    });
    setApprovalReasonValue([]);
    // setBtnStatus(true);
  };

  const handleProceedReject = async () => {
    setIsModalVisible(false);
    await dispatch(SaveInProcess(rejectDispute));
    setRejectDispute({
      FK_TTID: 0,
      FK_DID: 0,
      Comments: "",
      FK_AORID: 0,
    });
    setRejectionReasonValue([]);
  };

  //Cancel Button
  const handleCancel = () => {
    setIsModalVisible(false);
    setIsModalVisible2(false);
    setBtnStatus(true);
    setModal({
      approval: false,
      rejection: false,
    });
    setRejectDispute({
      FK_TTID: 0,
      FK_DID: 0,
      Comments: "",
      FK_AORID: 0,
    });
    setRejectionReasonValue([]);
    setApproveDispute({
      FK_TTID: 0,
      FK_DID: 0,
      Comments: "",
      FK_AORID: 0,
    });
    setApprovalReasonValue([]);
  };

  //View Click
  const View = async (e, record) => {
    localStorage.setItem(
      "ReferenceNumber",
      JSON.stringify(record.referenceNumber)
    );
    let Data = {
      CNICNumber: record.cnicNumber,
      ReferenceNumber: record.referenceNumber,
    };
    let Data2 = {
      CNICNumber: record.cnicNumber,
      RefrenceNumber: record.referenceNumber,
    };
    let NDData = {
      CNICNumber: record.cnicNumber,
    };
    dispatch(enableGoBack());
    if (record.fK_TTID === 1) {
      let ttid = record.fK_TTID;
      let flag = true;
      localStorage.setItem("fk_TTID", ttid);
      dispatch(GetCreditCardDisputesByCnic(Data, flag));
      navigate("/Fraud/SystemAdmin/ViewCustomerDetails");
    }
    if (record.fK_TTID === 2) {
      let ttid = record.fK_TTID;
      let flag = true;
      localStorage.setItem("fk_TTID", ttid);
      dispatch(SearchDebitCardDisputesByCnicAndReferenceNumber(Data, flag));
      navigate("/Fraud/SystemAdmin/ViewCustomerDetailsDC");
    }
    if (record.fK_TTID === 3) {
      let ttid = record.fK_TTID;
      let flag = true;
      localStorage.setItem("fk_TTID", ttid);
      dispatch(
        SearchTransactionDetailsADCByCNICAndReferenceNumber(Data2, flag)
      );
      navigate("/Fraud/SystemAdmin/ViewCustomerDetailsADC");
    }
    if (record.fK_TTID === 4) {
      let ttid = record.fK_TTID;
      let flag = true;
      localStorage.setItem("fk_TTID", ttid);
      dispatch(SearchNonApiDisputesByCnicAndReferenceNumber(Data, flag));
      navigate("/Fraud/SystemAdmin/ViewCustomerDetailsNonApi");
    }
    if (record.fK_TTID === 5) {
      let ttid = record.fK_TTID;
      let flag = true;
      localStorage.setItem("fk_TTID", ttid);
      dispatch(SearchBBKDisputesByCnicAndReferenceNumber(Data, flag));
      navigate("/Fraud/SystemAdmin/ViewCustomerDetailsBBK");
    }
    if (record.fK_TTID === 6) {
      let ttid = record.fK_TTID;
      let flag = true;
      localStorage.setItem("fk_TTID", ttid);
      localStorage.setItem("cnic", record.cnicNumber);
      await dispatch(ensureLookup("channel"));
      await dispatch(ensureLookup("individualInvolved"));
      await dispatch(ensureLookup("forgedDocuments"));
      await dispatch(ensureLookup("fraudNotAFraud"));
      await dispatch(ensureLookup("companySegment"));
      dispatch(GetNegativeDBViewByCnic(NDData, flag));
      navigate("/Fraud/SystemAdmin/ViewCustomerDetailsND");
    }
  };

  // For Rejection Reasons DropDown SetState
  useEffect(() => {
    let nameRejection = setupForms.RejectionReasonsData;
    if (nameRejection !== undefined && nameRejection !== null) {
      setRejectionReason(
        nameRejection.map((data, index) => {
          return data.reason;
        })
      );
    }
  }, [setupForms.RejectionReasonsData]);

  // useEffect(() => {
  //   let comment = approveDispute.Comments;
  //   if (approvalReasonValue?.length > 0 && comment?.length > 0) {
  //     setBtnStatus(false);
  //   } else {
  //     setBtnStatus(true);
  //   }
  // }, [approvalReasonValue, approveDispute.Comments]);

  // useEffect(() => {
  //   let comment = rejectDispute.Comments;
  //   if (rejectionReasonValue.length > 0 && comment.length > 0) {
  //     setBtnStatus(false);
  //   } else {
  //     setBtnStatus(true);
  //   }
  // }, [rejectionReasonValue, rejectDispute.Comments]);

  //Modal Buttons For Approve

  useEffect(() => {
    const comment = approveDispute.Comments;
    setBtnStatus(!(approvalReasonValue?.length > 0 && comment?.length > 0));
  }, [approvalReasonValue, approveDispute.Comments]);

  useEffect(() => {
    const comment = rejectDispute.Comments;
    setBtnStatus(!(rejectionReasonValue?.length > 0 && comment?.length > 0));
  }, [rejectionReasonValue, rejectDispute.Comments]);
  const buttonPropsApprove = {
    primaryButton: {
      disable: btnStatus,
      text: "Proceed",
      icon: <i className="icon-check icon-size-one"></i>,
      endIcon: "",
      class: "btnBorderStyledBeach",
      click: () => handleProceedApprove(),
    },
    secondaryButton: {
      text: "Discard",
      icon: <i className="icon-close icon-size-one"></i>,
      endIcon: "",
      class: "btnBorderStyledRed",
      click: () => handleCancel(),
    },
  };

  //Modal Buttons For Reject
  const buttonPropsReject = {
    primaryButton: {
      disable: btnStatus,
      text: "Proceed",
      icon: <i className="icon-check icon-size-one"></i>,
      endIcon: "",
      class: "btnBorderStyledBeach",
      click: () => handleProceedReject(),
    },
    secondaryButton: {
      text: "Discard",
      icon: <i className="icon-close icon-size-one"></i>,
      endIcon: "",
      class: "btnBorderStyledRed",
      click: () => handleCancel(),
    },
  };

  useEffect(() => {
    let ForCheck =
      investigationOfficer.GetApprovalStatusSAPendingForDeletionData;
    if (
      ForCheck !== undefined &&
      ForCheck !== null &&
      Object.keys(ForCheck).length > 0
    ) {
      const data =
        ForCheck &&
        ForCheck.map((item) => {
          return item;
        });
      setRow(data);
    }
  }, [investigationOfficer.GetApprovalStatusSAPendingForDeletionData]);

  const [actions, setAction] = useState({
    viewApprovalHistory: false,
  });

  const [row, setRow] = useState([]);

  const okayButtonProp = {
    primaryButton: {
      text: "Close",
      class: "btnBorderStyledBeach",
      click: () => handleCancel(),
    },
    secondaryButton: {
      text: "",
    },
  };

  const viewApprovalColumn = [
    {
      title: "Date",
      dataIndex: "creationDate",
      key: "creationDate",
      align: "center",
      width: 100,
      render: (text) => DateDisplayFormat(text),
    },
    {
      title: "Time",
      dataIndex: "creationDate",
      key: "creationDate",
      align: "center",
      render: (text) => TimeAndDisplayFormat(text),
    },
    {
      title: "Status",
      dataIndex: "statusDescription",
      key: "statusDescription",
      align: "center",
    },
    {
      title: "Reason",
      dataIndex: "reason",
      key: "reason",
      align: "center",
    },
    {
      title: "Description",
      dataIndex: "comments",
      key: "comments",
      align: "center",
    },
    {
      title: "Action By",
      dataIndex: "userName",
      key: "userName",
      align: "center",
    },
  ];

  const columns = [
    {
      title: "Reference#",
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
      title: "Customer Name",
      dataIndex: "customerName",
      key: "customerName",
      align: "center",
      width: "220px",
    },
    {
      title: "Branch Name",
      dataIndex: "branchName",
      key: "branchName",
      align: "center",
      width: "220px",
      render: (text) => {
        if (String(text) !== "") {
          return text;
        } else {
          return "";
        }
      },
    },
    {
      title: "Account Number",
      dataIndex: "accountNumber",
      key: "accountNumber",
      align: "center",
      width: "170px",
      render: (text) => {
        if (String(text) !== "") {
          return text;
        } else {
          return "";
        }
      },
    },
    {
      title: "Case Received Date",
      dataIndex: "caseRecievedDate",
      key: "caseRecievedDate",
      align: "center",
      width: "220px",
      render: (text) => DateDisplayFormat(text),
    },
    {
      title: "Total Dispute Amount",
      dataIndex: "transactionAmount",
      key: "transactionAmount",
      align: "center",
      width: "170px",
      render: (text) => {
        if (String(text) !== "" && text !== -99999999999999999999) {
          return CommaFormter(text);
        } else {
          return "";
        }
      },
    },
    {
      title: "View Status History",
      dataIndex: "key",
      key: "key",
      align: "center",
      width: "160px",
      render: (text, record, index) => {
        return (
          <div
            onClick={() => {
              let disputeID = { DID: record.pK_DID, TTID: record.fK_TTID };
              dispatch(
                GetDisputeStatusSAPendingForDeletion(
                  disputeID,
                  setIsModalVisible2,
                  setAction,
                  actions
                )
              );
            }}
            className="icon-edit-list icon-size-one u-color-2f2f2f u-cursor-pointer"
          ></div>
        );
      },
    },
    {
      title: "Deleted By",
      dataIndex: "userName",
      key: "userName",
      align: "center",
      width: "220px",
    },
    {
      title: "Accept / Reject",
      dataIndex: "Accept/Reject",
      key: "Accept/Reject",
      align: "center",
      width: "220px",
      render: (text, record, index) => {
        return (
          <div>
            <Tooltip title="Approve" color={"Black"}>
              <i
                onClick={(e) => {
                  showModal();
                  setModal({
                    ...modal,
                    rejection: false,
                    approval: true,
                  });
                  let testVariable =
                    setupForms.PendingForDeletionSystemAdminData[index];
                  setApproveDispute({
                    ...approveDispute,
                    FK_TTID: testVariable.fK_TTID,
                    FK_DID: testVariable.pK_DID,
                  });
                }}
                className="icon-check icon-size-one greenTick u-cursor-pointer"
              />
            </Tooltip>
            <Tooltip title="Reject" color={"Black"}>
              <i
                onClick={(e) => {
                  showModal();
                  setModal({
                    ...modal,
                    rejection: true,
                    approval: false,
                  });
                  let testVariable =
                    setupForms.PendingForDeletionSystemAdminData[index];
                  setRejectDispute({
                    ...rejectDispute,
                    FK_TTID: testVariable.fK_TTID,
                    FK_DID: testVariable.pK_DID,
                  });
                }}
                className="icon-close icon-size-one crosstick u-cursor-pointer"
              />
            </Tooltip>
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    dispatch(disableGoBack());
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    let UserDetails = JSON.parse(localStorage.getItem("UserDetails"));
    let data = UserDetails.userID;
    if (role === 2) {
      dispatch(newRequestListCount(data));
      dispatch(newRequestList(data));
    }
  }, []);

  // for search filter
  const searchPendingDeletion = (action) => {
    if (searchData !== "") {
      let filteredData = setupForms.PendingForDeletionSystemAdminData.filter(
        (value) => {
          return (
            value.referenceNumber
              .toLowerCase()
              .includes(searchData.toLowerCase()) ||
            value.customerName
              .toLowerCase()
              .includes(searchData.toLowerCase()) ||
            value.cnicNumber
              .toString()
              .toLowerCase()
              .includes(searchData.toLowerCase()) ||
            value.branchName
              .toString()
              .toLowerCase()
              .includes(searchData.toLowerCase()) ||
            value.accountNumber
              .toString()
              .toLowerCase()
              .includes(searchData.toLowerCase()) ||
            DateDisplayFormat(value.caseRecievedDate)
              .toString()
              .toLowerCase()
              .includes(searchData.toLowerCase()) ||
            value.transactionAmount
              .toString()
              .toLowerCase()
              .includes(searchData.toLowerCase()) ||
            value.status
              .toString()
              .toLowerCase()
              .includes(searchData.toLowerCase())
          );
        }
      );
      setAllPendingForApproval(filteredData);
      // this search only filters the loaded list (no request), so the
      // not-found middleware never sees it: say so here, on every click
      if (filteredData.length === 0) {
        showNotification(NOT_FOUND_MESSAGE);
      }
    } else if (searchData === "" || searchData === null) {
      let data = setupForms.PendingForDeletionSystemAdminData;
      setSearchData("");
      setAllPendingForApproval(data);
    }
  };

  const resetData = () => {
    setSearchData("");
    let UserID = JSON.parse(localStorage.getItem("UserDetails"));
    let userid = UserID.userID;
    dispatch(GetAllPendingForDeletionSystemAdmin(userid));
  };
  // true when a field actually holds a value (treats "", null, undefined,
  // empty arrays and the -99999999999999999999 "empty number" sentinel as empty)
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
      <Title level={4}>Pending Approvals</Title>
      <>
        <Row className="u-margin-bottom-10px u-justify-content-end">
          <Col
            lg={12}
            md={12}
            sm={24}
            className="u-display-flex u-justify-content-end u-gap-8px"
          >
            <div className="u-width-100pct">
              <InputWithBtn
                fullWidth
                label={searchData?.length > 0 ? "Search" : ""}
                textFieldSize="small"
                icon={<i className="icon-search icon-size-one"></i>}
                name="PendingApprovals"
                applyClass="search-cnic"
                click={searchPendingDeletion}
                onchange={pendingDeletionHandler}
                value={searchData}
                placeholder={"Search"}
                autoComplete={"off"}
              />
            </div>

            <Button
              text="Reset"
              icon={<i className="icon-reset icon-size-zero"></i>}
              applyClass="btnSecondarySolidResetw"
              size="small"
              click={resetData}
            />
          </Col>
          {/* <Col lg={4} md={4} sm={24}></Col> */}
        </Row>
        <Row>
          <Col lg={24} md={24}>
            <Table
              rows={allPendingForApproval}
              columns={columns}
              scroll={{ x: "max-content" }}
              pagination={{
                defaultPageSize: 10,
                showSizeChanger: true,
                pageSizeOptions: ["5", "10", "20", "30"],
              }}
            />
          </Col>
        </Row>
      </>
      <Modal
        closeModal={handleCancel}
        modalState={isModalVisible}
        width={700}
        modalTitle={
          <Title level={3}>
            {modal.approval && "Accept"}
            {modal.rejection && "Reject"}
          </Title>
        }
      >
        {modal.approval && (
          <>
            <div className="u-padding-bottom-40px u-padding-left-20px u-padding-right-20px u-display-flex u-justify-content-center">
              <Col lg={24} md={24} sm={24} xs={24}>
                {/* Approval select */}
                <SelectBox
                  option={approvalReason}
                  propertyName={"title"}
                  change={approvalReasonHandler}
                  label={lbl(approvalReasonValue, "Select Approval Reason")}
                  placeholder={"Select Approval Reason *"}
                  required
                  value={approvalReasonValue}
                  name="SelectApprovalReason"
                />
              </Col>
            </div>
            <div className="u-padding-bottom-80px u-padding-left-20px u-padding-right-20px u-display-flex u-justify-content-center">
              <Col lg={24} md={24} sm={24} xs={24}>
                <TextField
                  multiline
                  rows={6}
                  label={lbl(approveDispute.Comments, "Comments")}
                  placeholder={"Comments *"}
                  autoComplete="off"
                  change={handleChangeApprove}
                  value={approveDispute.Comments}
                  fullWidth
                  required
                  textLength={500}
                />
              </Col>
            </div>
            <GroupedButtons data={buttonPropsApprove} />
          </>
        )}
        {modal.rejection && (
          <>
            <div className="u-padding-bottom-40px u-padding-left-20px u-padding-right-20px u-display-flex u-justify-content-center">
              <Col lg={24} md={24} sm={24} xs={24}>
                <SelectBox
                  option={rejectionReason}
                  propertyName={"title"}
                  change={rejectionReasonHandler}
                  label={lbl(rejectionReasonValue, "Select Rejection Reason")}
                  placeholder={"Select Rejection Reason *"}
                  required
                  value={rejectionReasonValue}
                  name="SelectRejectionReason"
                />
              </Col>
            </div>
            <div className="u-padding-bottom-80px u-padding-left-20px u-padding-right-20px u-display-flex u-justify-content-center">
              <Col lg={24} md={24} sm={24} xs={24}>
                <TextField
                  multiline
                  rows={6}
                  label={lbl(rejectDispute.Comments, "Comment")}
                  placeholder={"Comments *"}
                  autoComplete="off"
                  change={handleChangeReject}
                  value={rejectDispute.Comments}
                  fullWidth
                  required
                  textLength={500}
                />
              </Col>
            </div>
            <GroupedButtons data={buttonPropsReject} />
          </>
        )}
      </Modal>
      <Modal
        closeModal={handleCancel}
        modalState={isModalVisible2}
        width={1000}
        modalTitle={<Title level={3}>View Status History</Title>}
      >
        {/* this data will be pass to modal when View Approval Icon will be clicked */}
        {actions.viewApprovalHistory && (
          <>
            <Table
              rows={row}
              columns={viewApprovalColumn}
              scroll={{ x: "max-content", y: 350 }}
            />
            <div className="u-display-flex u-justify-content-center">
              {/* <GroupedButtons data={okayButtonProp} /> */}
              <Button
                text="Close"
                type={"primary"}
                size="large"
                applyClass="btnBorderStyledBeach"
                click={handleCancel}
                // click= () => handleCancel(),
              />
            </div>
          </>
        )}
      </Modal>
      <Notification setOpen={setOpen} open={open.flag} message={open.message} />
      {setupForms.Loading || investigationOfficer.Loading ? <Loader /> : null}
    </>
  );
};

export default PendingDeletionApprovals;
