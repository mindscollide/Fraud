import React, { useEffect, useState } from "react";
import { Typography, DatePicker, Row, Col } from "antd";
import dayjs from "dayjs";
import {
  InputWithBtn,
  Button,
  Notification,
  Loader,
  SelectBox,
  SelectBoxWithButton,
  StartToEndDate,
  GroupedButtons,
  Modal,
} from "../../../../Components/Elements";
import { useSelector, useDispatch } from "react-redux";
import {
  DateDisplayFormat,
  DateSendingFormat,
} from "../../../../Common/Functions/date-formatter";
import {
  RESETALLSTATE,
  GetTransactionDetailsByAccountNumberBBK,
  GetAllAccountsByCnicBBK,
  GetTransactionDetailsByCnicBBK,
  SearchTransactionDetailsByAccountNumberInIRISBBK,
  customerNotFoundModal,
  customerFoundModal,
  accountNumberFoundModal,
  accountNumberNotFoundModal,
  mobileNumberFoundModal,
  mobileNumberNotFoundModal,
  GetTransactionDetailsByMobileNumberBBK,
  GetAllAccountsByMobileNumberBBK,
  SearchTransactionDetailsByMobileNumberInIRISBBK,
  GetAllCnicByAccountNumber,
} from "../../../../store/actions/investigation-officer-actions";
import { InvestigationOfficerAPIBBK } from "../../../../Common/Api/apis-end-points";
import { HideNotification } from "../../../../store/actions/setup-forms-actions";

const AddEditBBKDispute = () => {
  const { Title } = Typography;
  const [btnStatus, setBtnStatus] = useState(true);
  const [btnStatusSelect, setBtnStatusSelect] = useState(true);
  const [found, setFound] = useState(false);
  const [inputData, setInputData] = useState("");
  const [inputDataAC, setInputDataAC] = useState("");
  const [inputDataMobile, setInputDataMobile] = useState("");
  const [inputDataACModal, setInputDataACModal] = useState("");
  const [btnClassCNIC, setBtnClassCNIC] = useState("toggleSelected");
  const [btnClassAccount, setBtnClassAccount] = useState("toggleUnselected");
  const [btnClassMobile, setBtnClassMobile] = useState("toggleUnselected");
  const [isCnicNo, setIsCnicNo] = useState(true);
  const [isAccountNo, setIsAccountNo] = useState(true);
  const [cnicFound, setCnicFound] = useState(false);
  // officer already answered "create a new record?" for this CNIC (it isn't
  // in the Fraud DB), so the same question at the account step is skipped
  const [cnicConfirmed, setCnicConfirmed] = useState(false);
  const [account, setAccount] = useState([]);
  const [accountForMobile, setAccountForMobile] = useState([]);
  const [accountNumber, setAccountNumber] = useState("");
  // Account Number flow: CNICs linked to the searched account (joint holders)
  const [cnicList, setCnicList] = useState([]);
  const [selectedCnic, setSelectedCnic] = useState("");
  // the officer answered Proceed on "create a new record?" for the account,
  // so the date range + Proceed icon (and CNIC choice if joint) show
  const [accountConfirmed, setAccountConfirmed] = useState(false);
  const isJointAccount = cnicList.length > 1;
  const clearAccountResults = () => {
    setCnicList([]);
    setSelectedCnic("");
    setAccountConfirmed(false);
  };
  const investigationOfficer = useSelector((state) => state.investigationOfficer);
  const dispatch = useDispatch();
  const [open, setOpen] = useState({
    flag: false,
    message: "",
  });
  const [accountFound, setAccountFound] = useState(false);

  // for rest all sate
  useEffect(() => {
    dispatch(RESETALLSTATE());
  }, []);

  const [cnicLogin, setCnicLogin] = useState({
    CNIC: "",
    AccountNumber: "",
  });

  //Modal States
  const [isModalVisible, setIsModalVisible] = useState(false);

  const showModal = () => {
    setIsModalVisible(true);
  };

  const [actions, setAction] = useState({
    cnicNumberNotFound: false,
    accountNumbersNotFound: false,
    add: false,
  });

  //   check data input for enable button for search
  const cnicSectionHandler = (e) => {
    const telNo = e.target.value;
    const re = /^[0-9\b]+$/;
    if (telNo === "" || re.test(telNo)) {
      let Data = e.target.value;
      if (Data.length === 13) {
        setBtnStatus(false);
        setInputData(Data);
      } else if (Data.length < 13) {
        setBtnStatus(true);
      }
      setInputData(Data);
    }
  };

  const accountSectionHandler = (e) => {
    const telNo = e.target.value;
    const re = /^[0-9\b]+$/;
    if (telNo === "" || re.test(telNo)) {
      let Data = e.target.value;
      if (Data.length >= 8) {
        setBtnStatus(false);
        setInputDataAC(Data);
      } else if (Data.length < 8) {
        setBtnStatus(true);
      }
      setInputDataAC(Data);
      // a different account makes the previous CNIC list stale
      clearAccountResults();
    }
  };

  const mobileSectionHandler = (e) => {
    const telNo = e.target.value;
    const re = /^[0-9\b]+$/;
    if (telNo === "" || re.test(telNo)) {
      let Data = e.target.value;
      if (Data.length >= 11) {
        setBtnStatus(false);
        setInputDataMobile(Data);
      } else if (Data.length < 11) {
        setBtnStatus(true);
      }
      setInputDataMobile(Data);
    }
  };

  const changeSelectCnicNumber = () => {
    setBtnClassAccount("toggleUnselected");
    setBtnClassMobile("toggleUnselected");
    setBtnClassCNIC("toggleSelected");
    setIsCnicNo(true);
    setIsAccountNo(false);
    setBtnStatus(true);
    setInputData("");
    setInputDataAC("");
    setInputDataMobile("");
    setCnicFound(false);
    clearAccountResults();
    dispatch(RESETALLSTATE());
  };

  const changeSelectAccountNumber = () => {
    setBtnClassAccount("toggleSelected");
    setBtnClassCNIC("toggleUnselected");
    setBtnClassMobile("toggleUnselected");
    setIsCnicNo(false);
    setIsAccountNo(true);
    setBtnStatus(true);
    setInputData("");

    setInputDataAC("");
    setInputDataMobile("");
    clearAccountResults();
    dispatch(RESETALLSTATE());
  };

  const changeSelectMobileNumber = () => {
    setBtnClassMobile("toggleSelected");
    setBtnClassCNIC("toggleUnselected");
    setBtnClassAccount("toggleUnselected");
    setIsCnicNo(false);
    setIsAccountNo(false);
    setBtnStatus(true);
    setInputData("");
    setInputDataAC("");
    setInputDataMobile("");
    setCnicFound(false);
    dispatch(RESETALLSTATE());
  };

  //DataRangeHandler
  const [clearDateSelect, setDateClearSelect] = useState("");
  const current = new Date();
  const date2 = dayjs().format("YYYYMMDD");
  // default range: the last 6 months (the backend finds nothing for From = To = today)
  const previousYearDate = dayjs().subtract(6, "months").format("YYYYMMDD");

  const [State, setState] = useState({
    FromDate: previousYearDate,
    ToDate: date2,
  });

  const setDate = (e, val) => {
    if (
      e.name &&
      e.name === "dater" &&
      e.startDate !== null &&
      e.endDate !== null
    ) {
      setState({
        ...State,
        FromDate: DateSendingFormat(e.endDate),
        ToDate: DateSendingFormat(e.startDate),
      });
    } else {
      setState({
        ...State,
        FromDate: "",
        ToDate: "",
      });
    }
  };

  // Proceed: not in Fraud DB. Asked after the CNIC search (no dropdown yet):
  // show the account dropdown + date range. Asked after an account was
  // picked: search the Bank Database with that account and date range,
  // which opens the new dispute form.
  const newDataHAndler = async (e) => {
    await dispatch(customerFoundModal(false));
    if (!cnicFound) {
      setCnicConfirmed(true);
      setCnicFound(true);
      return;
    }
    searchHandlerForAccount();
    // setIsModalVisible(false);
    // dispatch(RESETALLSTATE());
    // if (inputData) {
    //   dispatch(GetAllAccountsByCnicBBK(inputData));
    // }
    // dispatch(customerFoundModal(false));
    // dispatch(customerNotFoundModal(false));
    // dispatch(accountNumberFoundModal(false));
    // dispatch(accountNumberNotFoundModal(false));
    // setBtnStatus(true);
    // setCnicFound(true);
  };

  // Proceed: no disputes in the System Database — search the Bank Database
  // with the CNIC and date range picked under the account field
  const newDataHAndlerForAccount = async (e) => {
    await dispatch(accountNumberFoundModal(false));
    searchHandlerForAccountCnic();
  };

  // Search the Bank Database with the account, the date range and the CNIC
  // (picked from the dropdown for a joint account)
  const searchHandlerForAccountCnic = () => {
    if (isJointAccount && !selectedCnic) return;
    if (!State.FromDate || !State.ToDate) return;
    setBtnStatus(true);
    localStorage.setItem("State", JSON.stringify(State));
    localStorage.setItem("route", JSON.stringify(2));
    let Data = {
      AccountNumber: inputDataAC,
      From: State.FromDate,
      To: State.ToDate,
    };
    if (selectedCnic) Data.CNIC = selectedCnic;
    setInputDataACModal(inputDataAC);
    dispatch(SearchTransactionDetailsByAccountNumberInIRISBBK(Data));
  };

  // Proceed: no disputes in the System Database for this mobile number —
  // search the Bank Database with the account and date range picked under
  // the mobile number field
  const newDataHAndlerForMobile = async (e) => {
    await dispatch(mobileNumberFoundModal(false));
    accountForMobileSearchHandler();
  };

  const handleCancel = () => {
    dispatch(customerFoundModal(false));
    dispatch(customerNotFoundModal(false));
    dispatch(accountNumberFoundModal(false));
    dispatch(accountNumberNotFoundModal(false));
    dispatch(mobileNumberFoundModal(false));
    dispatch(mobileNumberNotFoundModal(false));
    setBtnStatus(true);
    setInputData("");
    setInputDataMobile("");
    setCnicFound(false);
    setCnicConfirmed(false);
    dispatch(RESETALLSTATE());
    setAccountNumber("");
    setAccountFound(false);
    clearAccountResults();
  };

  // the CNIC was already confirmed as a new record: answer the account-step
  // question for the officer instead of asking twice
  const skipAccountConfirm =
    investigationOfficer.CustomerFoundModal && cnicFound && cnicConfirmed;
  useEffect(() => {
    if (skipAccountConfirm) newDataHAndler();
  }, [skipAccountConfirm]);

  //   check data input for enable button for search
  const cnicSearchHandler = () => {
    // dispatch(GetTransactionDetailsByCnicBBK(inputData));
    // setAccountNumber("");
    // setIsModalVisible(false);
    // dispatch(RESETALLSTATE());
    // the dropdown appears once the lookup says the CNIC is found (or the
    // officer confirms creating a new record), not straight away
    setCnicFound(false);
    setCnicConfirmed(false);
    if (inputData) {
      dispatch(GetAllAccountsByCnicBBK(inputData, setCnicFound));
    }
    // dispatch(customerFoundModal(false));
    // dispatch(customerNotFoundModal(false));
    // dispatch(accountNumberFoundModal(false));
    // dispatch(accountNumberNotFoundModal(false));
    setBtnStatus(true);
  };

  // Mobile Number search, step 1 (search icon): does the mobile number exist?
  // Fetch its accounts (none = not in the Bank Database, which opens the
  // "System will not create new record" modal); then the account dropdown
  // and date range show.
  const mobileSearchHandler = () => {
    setAccountNumber("");
    setAccountForMobile([]);
    setBtnStatus(true);
    dispatch(GetAllAccountsByMobileNumberBBK(inputDataMobile));
    setCnicFound(true);
  };

  // Step 2 (arrow beside the account): does the mobile number have disputes
  // in the System Database? Found = customer details; none = "create a new
  // record?" modal, whose Proceed searches the Bank Database.
  const mobileTransactionsHandler = () => {
    if (!accountNumber || !State.FromDate || !State.ToDate) return;
    dispatch(GetTransactionDetailsByMobileNumberBBK(inputDataMobile));
  };

  const addButtonProps = {
    primaryButton: {
      text: "Proceed",
      icon: null,
      endIcon: <i className="icon-proceed icon-size-one"></i>,
      class: "btnBorderStyledBeach",
      click: () => newDataHAndler(),
    },
    secondaryButton: {
      text: "Discard",
      icon: <i className="icon-close icon-size-one"></i>,
      endIcon: "",
      class: "btnBorderStyledRed",
      click: () => handleCancel(),
    },
  };

  const addButtonPropsForAccount = {
    primaryButton: {
      text: "Proceed",
      icon: null,
      endIcon: <i className="icon-proceed icon-size-one"></i>,
      class: "btnBorderStyledBeach",
      click: () => newDataHAndlerForAccount(),
    },
    secondaryButton: {
      text: "Discard",
      icon: <i className="icon-close icon-size-one"></i>,
      endIcon: "",
      class: "btnBorderStyledRed",
      click: () => handleCancel(),
    },
  };

  const addButtonPropsForMobile = {
    primaryButton: {
      text: "Proceed",
      icon: null,
      endIcon: <i className="icon-proceed icon-size-one"></i>,
      class: "btnBorderStyledBeach",
      click: () => newDataHAndlerForMobile(),
    },
    secondaryButton: {
      text: "Discard",
      icon: <i className="icon-close icon-size-one"></i>,
      endIcon: "",
      class: "btnBorderStyledRed",
      click: () => handleCancel(),
    },
  };

  // Selected Dropdown value
  const accountNumberHandler = (e, value) => {
    setAccountFound(false);
    setAccountNumber(value || "");
    let numberAccount = investigationOfficer.AccountsDataBBK;
    numberAccount.map((data, index) => {
      if (value === data) {
        setCnicLogin({
          ...cnicLogin,
          ["AccountNumber"]: data,
        });
      }
    });
  };

  const accountNumberForMobileHandler = (e, value) => {
    setAccountNumber(value);
    let numberAccount = investigationOfficer.AccountsDataForMobileBBK;
    numberAccount.map((data, index) => {
      if (value === data) {
        setCnicLogin({
          ...cnicLogin,
          ["AccountNumber"]: data,
        });
      }
    });
  };

  const accountSearchHandler = () => {
    if (!accountNumber) return;
    if (!State.FromDate || !State.ToDate) {
      setOpen({ flag: true, message: "Please select a date range" });
      return;
    }
    if (inputData) {
      let splicedVariable = accountNumber;
      splicedVariable = splicedVariable.split(" ", 1);
      let Data = {
        AccountNumber: splicedVariable[0].trim(),
        CNIC: inputData,
      };
      // let Data = {
      //   AccountNumber: accountNumber,
      //   CNIC: inputData,
      // };
      dispatch(GetTransactionDetailsByCnicBBK(Data));
    }

    // setFound(true);
    // localStorage.setItem("State", JSON.stringify(State));
    // localStorage.setItem("route", JSON.stringify(1));
    // let splicedVariable = accountNumber;
    // splicedVariable = splicedVariable.split(" ", 1);
    // let Data = {
    //   AccountNumber: splicedVariable[0].trim(),
    //   From: State.FromDate,
    //   To: State.ToDate,
    // };
    // setInputDataACModal(splicedVariable);
    // dispatch(accountNumberFoundModal(false));
    // dispatch(SearchTransactionDetailsByAccountNumberInIRISBBK(Data));
  };

  // Step 1 (search icon): does the account exist? Fetch the CNICs linked to
  // it (none = not in the Bank Database, which opens the "System will not
  // create new record" modal). Then the date range shows, with a CNIC
  // dropdown for a joint account; a single CNIC is used as is.
  const accountSearch2Handler = async () => {
    clearAccountResults();
    setInputDataACModal(inputDataAC);
    const cnics = await dispatch(
      GetAllCnicByAccountNumber(inputDataAC, InvestigationOfficerAPIBBK)
    );
    if (cnics && cnics.length > 0) {
      setCnicList(cnics);
      setSelectedCnic(cnics.length === 1 ? cnics[0] : "");
      setAccountConfirmed(true);
    }
  };

  // Step 2 (arrow beside the date range): does the account have disputes in
  // the System Database? Found = customer details; none = "create a new
  // record?" modal, whose Proceed searches the Bank Database.
  const accountTransactionsHandler = async () => {
    if (isJointAccount && !selectedCnic) return;
    if (!State.FromDate || !State.ToDate) return;
    localStorage.setItem("State", JSON.stringify(State));
    localStorage.setItem("route", JSON.stringify(2));
    setInputDataACModal(inputDataAC);
    await dispatch(
      GetTransactionDetailsByAccountNumberBBK({ object: inputDataAC, setFound })
    );
  };

  const accountForMobileSearchHandler = () => {
    setFound(true);
    localStorage.setItem("State", JSON.stringify(State));
    localStorage.setItem("route", JSON.stringify(3));
    localStorage.setItem("mobileNumber", inputDataMobile);
    let Data = {
      AccountNumber: accountNumber,
      From: State.FromDate,
      To: State.ToDate,
    };
    // an account not found here opens the Account Number dialog
    setInputDataACModal(accountNumber);
    dispatch(mobileNumberFoundModal(false));
    dispatch(SearchTransactionDetailsByAccountNumberInIRISBBK(Data));
  };

  // For AccountNumber DropDown SetState
  useEffect(() => {
    let numberAccount = investigationOfficer.AccountsDataBBK;
    if (
      numberAccount !== undefined &&
      numberAccount !== null &&
      numberAccount.length > 0
    ) {
      setAccount(
        numberAccount.map((data, index) => {
          return data;
        })
      );
    }
  }, [investigationOfficer.AccountsDataBBK]);

  // For AccountNumber DropDown SetState
  useEffect(() => {
    let numberAccount = investigationOfficer.AccountsDataForMobileBBK;
    if (
      numberAccount !== undefined &&
      numberAccount !== null &&
      numberAccount.length > 0
    ) {
      setAccountForMobile(
        numberAccount.map((data, index) => {
          return data;
        })
      );
    }
  }, [investigationOfficer.AccountsDataForMobileBBK]);

  // For AccountNumberOptions
  useEffect(() => {}, [account]);

  // For AccountNumberOptions
  useEffect(() => {}, [accountForMobile]);

  //Notification
  // useEffect(() => {
  //   if (investigationOfficer.ShowNotification) {
  //     setOpen({
  //       flag: true,
  //       message: investigationOfficer.ResponseMessage,
  //     });
  //     dispatch(HideNotification());
  //   }
  // }, [investigationOfficer.ShowNotification]);

  //for rest all sate
  useEffect(() => {
    dispatch(RESETALLSTATE());
  }, []);

  // useEffect(() => {
  //   if (State.FromDate && State.ToDate !== "" && accountNumber !== "") {
  //     setBtnStatusSelect(false);
  //   } else {
  //     setBtnStatusSelect(true);
  //   }
  // }, [State]);

  useEffect(() => {
    if (State.FromDate && State.ToDate !== "" && accountNumber !== "") {
      setBtnStatusSelect(false);
    } else {
      setBtnStatusSelect(true);
    }
  }, [accountNumber]);

  useEffect(() => {
    setCnicFound(false);
  }, [investigationOfficer.CustomerNotFoundModal]);
  const searchHandlerForAccount = () => {
    setFound(true);
    localStorage.setItem("State", JSON.stringify(State));
    localStorage.setItem("route", JSON.stringify(1));
    let splicedVariable = accountNumber;
    splicedVariable = splicedVariable.split(" ", 1);
    let Data = {
      AccountNumber: splicedVariable[0].trim(),
      From: State.FromDate,
      To: State.ToDate,
    };
    setInputDataACModal(splicedVariable);
    dispatch(accountNumberFoundModal(false));
    dispatch(SearchTransactionDetailsByAccountNumberInIRISBBK(Data));
  };

  const hasDateValue =
    (State.FromDate !== null && State.FromDate !== "") ||
    (State.ToDate !== null && State.ToDate !== "");

  return (
    <>
      <Title level={4}>Add / Edit BB - Konnect Disputes</Title>
      <>
        <div className="u-margin-top-100px" />
        {/* gutter needs a [horizontal, vertical] pair — a single number only
            spaces columns horizontally; these columns wrap onto a second
            line (the CNIC/Account toggle buttons above, the search field
            below), and without a vertical gutter that wrapped line sits
            flush against the one above it with no gap at all. */}
        <Row gutter={[16, 16]}>
          <Col lg={6} md={6} sm={0} xs={0}></Col>
          <Col lg={4} md={4} sm={24}>
            <Button
              applyClass={btnClassCNIC}
              text="CNIC Number"
              className="downloadButton"
              click={changeSelectCnicNumber}
            />
          </Col>
          <Col lg={4} md={4} sm={24}>
            <Button
              applyClass={btnClassAccount}
              text="Account Number"
              className="downloadButton"
              click={changeSelectAccountNumber}
            />
          </Col>
          <Col lg={4} md={4} sm={24}>
            <Button
              applyClass={btnClassMobile}
              text="Mobile Number"
              className="downloadButton"
              click={changeSelectMobileNumber}
            />
          </Col>
          <Col lg={6} md={6} sm={0} xs={0}></Col>
          <Col lg={6} md={6} sm={0} xs={0}></Col>
          <Col lg={12} md={12} sm={24} xs={24}>
            {isCnicNo ? (
              <>
                <InputWithBtn
                  onchange={cnicSectionHandler}
                  label={inputData !== "" ? "Enter CNIC Number" : ""}
                  placeholder={"Enter CNIC Number *"}
                  fullWidth
                  autoComplete="off"
                  textFieldSize="small"
                  applyClass="search-cnic"
                  textLength={13}
                  minLength={13}
                  icon={<i className="icon-search icon-size-one"></i>}
                  disable={btnStatus}
                  required
                  value={inputData}
                  name="CnicNumber"
                  click={cnicSearchHandler}
                />
                {cnicFound ? (
                  <>
                    <div className="u-margin-top-15px">
                      <SelectBoxWithButton
                        icon={
                          <i className="icon-arrow-right icon-size-one"></i>
                        }
                        name="AccountNumber"
                        applyClass="account-number"
                        label={
                          accountNumber?.length > 0 && "Select Account Number"
                        }
                        placeholder={"Select Account Number"}
                        textFieldSize="small"
                        fullWidth
                        autoComplete="off"
                        required
                        option={account}
                        click={accountSearchHandler}
                        change={accountNumberHandler}
                        value={accountNumber}
                        // disable={btnStatusSelect}
                        disableButton={
                          accountNumber == null ||
                          accountNumber === "" ||
                          (Array.isArray(accountNumber) &&
                            accountNumber.length === 0)
                        }
                      />
                    </div>
                    {/* SRS 17.1.1: the date range (default last 6 months)
                        goes with the account choice; Proceed on "create a
                        new record?" searches the Bank Database with it */}
                    <div className="dateRangePicker u-margin-top-15px u-display-flex u-justify-content-space-between">
                      <StartToEndDate
                        DateRange={true}
                        size="large"
                        change={setDate}
                        key={clearDateSelect}
                        startvalue={
                          State.FromDate !== null && State.FromDate !== ""
                            ? DateDisplayFormat(State.FromDate)
                            : null
                        }
                        endvalue={
                          State.ToDate !== null && State.ToDate !== ""
                            ? DateDisplayFormat(State.ToDate)
                            : null
                        }
                        className="DatePickerDC"
                        required
                      />
                    </div>
                  </>
                ) : null}
              </>
            ) : isAccountNo ? (
              <>
                <InputWithBtn
                  onchange={accountSectionHandler}
                  label={inputDataAC !== "" && "Enter Account Number"}
                  placeholder={"Enter Account Number *"}
                  fullWidth
                  autoComplete="off"
                  textFieldSize="small"
                  applyClass="search-cnic"
                  minLength={14}
                  textLength={14}
                  // maxLength={14}
                  icon={<i className="icon-search icon-size-one"></i>}
                  disable={btnStatus}
                  value={inputDataAC}
                  required
                  name="AccountNumber"
                  click={accountSearch2Handler}
                />
                {/* Account exists: date range (default last 6 months) with an
                    arrow that checks the System Database for disputes. A joint
                    account (more than one CNIC) also gets a CNIC dropdown. */}
                {accountConfirmed ? (
                  <>
                    {isJointAccount ? (
                      <div className="u-margin-top-15px">
                        <SelectBox
                          name="CNIC"
                          label={selectedCnic !== "" ? "Select CNIC" : ""}
                          placeholder={"Select CNIC *"}
                          option={cnicList}
                          value={selectedCnic}
                          change={(e, value) => setSelectedCnic(value || "")}
                          required
                        />
                      </div>
                    ) : null}
                    <div className="dateRangePicker u-margin-top-15px u-display-flex u-justify-content-space-between">
                      <StartToEndDate
                        DateRange={true}
                        size="large"
                        change={setDate}
                        key={clearDateSelect}
                        startvalue={
                          State.FromDate !== null && State.FromDate !== ""
                            ? DateDisplayFormat(State.FromDate)
                            : null
                        }
                        endvalue={
                          State.ToDate !== null && State.ToDate !== ""
                            ? DateDisplayFormat(State.ToDate)
                            : null
                        }
                        className="DatePickerDC"
                        required
                      />
                      <Button
                        applyClass="btnDarkSolid"
                        icon={<i className="icon-arrow-right icon-size-one"></i>}
                        click={accountTransactionsHandler}
                        disableBtn={
                          (isJointAccount && !selectedCnic) ||
                          !State.FromDate ||
                          !State.ToDate
                        }
                      />
                    </div>
                  </>
                ) : null}
              </>
            ) : (
              <>
                <InputWithBtn
                  onchange={mobileSectionHandler}
                  label={inputDataMobile !== "" && "Enter Mobile Number"}
                  placeholder={"Enter Mobile Number *"}
                  fullWidth
                  autoComplete="off"
                  textFieldSize="small"
                  applyClass="search-cnic"
                  textLength={11}
                  minLength={11}
                  icon={<i className="icon-search icon-size-one"></i>}
                  disable={btnStatus}
                  required
                  value={inputDataMobile}
                  name="MobileNumber"
                  click={mobileSearchHandler}
                />
                {cnicFound && accountForMobile.length > 0 ? (
                  <>
                    <div className="u-margin-top-15px">
                      <SelectBoxWithButton
                        icon={
                          <i className="icon-arrow-right icon-size-one"></i>
                        }
                        name="AccountNumber"
                        applyClass="account-number"
                        label={
                          accountNumber.length !== 0
                            ? "Select Account Number"
                            : ""
                        }
                        placeholder={"Select Account Number *"}
                        textFieldSize="small"
                        fullWidth
                        autoComplete="off"
                        required
                        option={accountForMobile}
                        click={mobileTransactionsHandler}
                        change={accountNumberForMobileHandler}
                        value={accountNumber}
                        // disable={btnStatusSelect}

                        disableButton={
                          accountNumber == null ||
                          accountNumber === "" ||
                          (Array.isArray(accountNumber) &&
                            accountNumber.length === 0) ||
                          !State.FromDate ||
                          !State.ToDate
                        }
                      />
                    </div>
                    <div className="dateRangePicker u-margin-top-15px">
                      <StartToEndDate
                        DateRange={true}
                        size="large"
                        change={setDate}
                        key={clearDateSelect}
                        startvalue={
                          State.FromDate !== null && State.FromDate !== ""
                            ? DateDisplayFormat(State.FromDate)
                            : null
                        }
                        endvalue={
                          State.ToDate !== null && State.ToDate !== ""
                            ? DateDisplayFormat(State.ToDate)
                            : null
                        }
                        className="DatePickerDC"
                        required
                      />
                    </div>
                  </>
                ) : null}
              </>
            )}
          </Col>
          <Col lg={6} md={6} sm={0} xs={0}></Col>
          <Col lg={6} md={6} sm={0} xs={0}></Col>
          <Col lg={12} md={12} sm={24} xs={24} className="u-display-flex">
            <Col
              lg={24}
              md={24}
              sm={24}
              xs={24}
              className="u-text-align-center"
            ></Col>
          </Col>
          <Col lg={6} md={6} sm={0} xs={0}></Col>
        </Row>
      </>

      <Modal
        closeModal={handleCancel}
        modalState={
          investigationOfficer.CustomerFoundModal && !skipAccountConfirm
        }
        width={650}
      >
        {/* this data will be pass to modal when Add Fraud Type btn will be clicked */}
        {investigationOfficer.CustomerFoundModal && !skipAccountConfirm && (
          <>
            <div>
              <div className="NoRecordFound">
                <p>No records available for CNIC Number in System Database</p>
                <span>{inputData}</span>
              </div>
            </div>
            <div className="u-padding-40px u-display-flex u-justify-content-center">
              <Title level={3} align="center">
                Do you wish to create a new record?
              </Title>
            </div>
            <GroupedButtons data={addButtonProps} />
          </>
        )}
      </Modal>

      <Modal
        closeModal={handleCancel}
        modalState={investigationOfficer.CustomerNotFoundModal}
        width={650}
      >
        {/* Customer Not Found Modal */}
        {/* this data will be pass to modal when Account Number is searched */}
        {investigationOfficer.CustomerNotFoundModal && (
          <>
            <div>
              <div className="NoRecordFound">
                <p>No records available for CNIC Number in Bank Database.</p>
                <span>{inputData}</span>
              </div>
            </div>
            <div className="u-padding-40px u-display-flex u-justify-content-center">
              <Title level={3} align="center">
                System will not create new record.
              </Title>
            </div>
            <div className="u-display-flex u-justify-content-center">
              {/* <GroupedButtons data={okayButtonProp} /> */}
              <Button
                text="Ok"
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

      <Modal
        closeModal={handleCancel}
        modalState={investigationOfficer.AccountNumberFoundModal}
        width={650}
      >
        {/* this data will be pass to modal when Add Fraud Type btn will be clicked */}
        {investigationOfficer.AccountNumberFoundModal && (
          <>
            <div>
              <div className="NoRecordFound">
                <p>
                  No records available for Account Number in System Database
                </p>
                <span>{inputDataACModal}</span>
              </div>
            </div>
            <div className="u-padding-40px u-display-flex u-justify-content-center">
              <Title level={3} align="center">
                Do you wish to create a new record?
              </Title>
            </div>
            <GroupedButtons data={addButtonPropsForAccount} />
          </>
        )}
      </Modal>

      <Modal
        closeModal={handleCancel}
        modalState={investigationOfficer.AccountNumberNotFoundModal}
        width={650}
      >
        {/* Customer Not Found Modal */}
        {/* this data will be pass to modal when Account Number is searched */}
        {investigationOfficer.AccountNumberNotFoundModal && (
          <>
            <div>
              <div className="NoRecordFound">
                <p>No records available for Account Number in Bank Database.</p>
                <span>{inputDataACModal}</span>
              </div>
            </div>
            <div className="u-padding-40px u-display-flex u-justify-content-center">
              <Title level={3} align="center">
                System will not create new record.
              </Title>
            </div>
            <div className="u-display-flex u-justify-content-center">
              {/* <GroupedButtons data={okayButtonProp} /> */}
              <Button
                text="Ok"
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

      <Modal
        closeModal={handleCancel}
        modalState={investigationOfficer.MobileNumberFoundModal}
        width={650}
      >
        {/* this data will be pass to modal when Add Fraud Type btn will be clicked */}
        {investigationOfficer.MobileNumberFoundModal && (
          <>
            <div>
              <div className="NoRecordFound">
                <p>No records available for Mobile Number in System Database</p>
                <span>{inputDataMobile}</span>
              </div>
            </div>
            <div className="u-padding-40px u-display-flex u-justify-content-center">
              <Title level={3} align="center">
                Do you wish to create a new record?
              </Title>
            </div>
            <GroupedButtons data={addButtonPropsForMobile} />
          </>
        )}
      </Modal>

      <Modal
        closeModal={handleCancel}
        modalState={investigationOfficer.MobileNumberNotFoundModal}
        width={650}
      >
        {/* Customer Not Found Modal */}
        {/* this data will be pass to modal when Mobile Number is searched */}
        {investigationOfficer.MobileNumberNotFoundModal && (
          <>
            <div>
              <div className="NoRecordFound">
                <p>No records available for Mobile Number in Bank Database.</p>
                <span>{inputDataMobile}</span>
              </div>
            </div>
            <div className="u-padding-40px u-display-flex u-justify-content-center">
              <Title level={3} align="center">
                System will not create new record.
              </Title>
            </div>
            <div className="u-display-flex u-justify-content-center">
              {/* <GroupedButtons data={okayButtonProp} /> */}
              <Button
                text="Ok"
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
      {investigationOfficer.Loading ? <Loader /> : null}
    </>
  );
};

export default AddEditBBKDispute;
