import React, { useEffect, useState } from "react";
import { Typography, Row, Col } from "antd";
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
  GetTransactionDetailsByAccountNumberNonApi,
  GetAllAccountsByCnicNonAPI,
  GetTransactionDetailsByCnicNONAPI,
  SearchTransactionDetailsByAccountNumberInIRISNONAPI,
  GetAllCnicByAccountNumber,
  customerNotFoundModal,
  customerFoundModal,
  accountNumberFoundModal,
  accountNumberNotFoundModal,
} from "../../../../store/actions/investigation-officer-actions";
import { InvestigationOfficerAPINONAPI } from "../../../../Common/Api/apis-end-points";
import { HideNotification } from "../../../../store/actions/setup-forms-actions";

const AddEditNONAPIDispute = () => {
  const { Title } = Typography;
  const [btnStatus, setBtnStatus] = useState(true);
  const [btnStatusSelect, setBtnStatusSelect] = useState(true);
  const [found, setFound] = useState(false);
  const [inputData, setInputData] = useState("");
  const [btnClassCNIC, setBtnClassCNIC] = useState("toggleSelected");
  const [btnClassAccount, setBtnClassAccount] = useState("toggleUnselected");
  const [inputDataAC, setInputDataAC] = useState("");
  const [inputDataACModal, setInputDataACModal] = useState("");
  const [isCnicNo, setIsCnicNo] = useState(true);
  const [cnicFound, setCnicFound] = useState(false);
  const [account, setAccount] = useState([]);
  const [accountNumber, setAccountNumber] = useState("");
  const investigationOfficer = useSelector((state) => state.investigationOfficer);
  const dispatch = useDispatch();
  const [open, setOpen] = useState({
    flag: false,
    message: "",
  });
  const [accountFound, setAccountFound] = useState(false);

  // Account Number flow: CNICs linked to the searched account (joint holders)
  const [cnicList, setCnicList] = useState([]);
  const [selectedCnic, setSelectedCnic] = useState("");
  // more than one CNIC linked to the account = joint account: pick one
  const isJointAccount = cnicList.length > 1;

  const clearAccountResults = () => {
    setCnicList([]);
    setSelectedCnic("");
  };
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

  // Selected Dropdown value
  const accountNumberHandler = (e, value) => {
    setAccountFound(false);
    setAccountNumber(value || "");
    let numberAccount = investigationOfficer.AccountsDataNONAPI;
    numberAccount.map((data, index) => {
      if (value === data) {
        setCnicLogin({
          ...cnicLogin,
          ["AccountNumber"]: data,
        });
      }
    });
  };
  console.log("12345678910112", inputDataAC);

  const accountSectionHandler = (e) => {
    console.log("12345678910112", e.target.value);
    const telNo = e.target.value;
    const re = /^[0-9\b]+$/;
    if (telNo === "" || re.test(telNo)) {
      let Data = e.target.value;
      if (Data.length >= 14) {
        setBtnStatus(false);
        setInputDataAC(Data);
      } else if (Data.length < 14) {
        setBtnStatus(true);
      }
      setInputDataAC(Data);
      // a different account makes the previous CNIC list stale
      clearAccountResults();
    }
  };

  const changeSelectCnicNumber = () => {
    setBtnClassAccount("toggleUnselected");
    setBtnClassCNIC("toggleSelected");
    setIsCnicNo(true);
    setBtnStatus(true);
    setInputData("");
    setInputDataAC("");
    clearAccountResults();
    setCnicFound(false);
    dispatch(RESETALLSTATE());
  };

  const changeSelectAccountNumber = () => {
    setBtnClassAccount("toggleSelected");
    setBtnClassCNIC("toggleUnselected");
    setIsCnicNo(false);
    setBtnStatus(true);
    setInputData("");
    setInputDataAC("");
    clearAccountResults();
    dispatch(RESETALLSTATE());
  };

  //DataRangeHandler
  const [clearDateSelect, setDateClearSelect] = useState("");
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

  // Proceed on "not in System Database, create a new record?" for the
  // CNIC + account: search the Bank Database with the date range shown
  // under the account dropdown, which opens the new dispute form
  const newDataHAndler = async (e) => {
    await dispatch(customerFoundModal(false));
    searchHandlerForAccount();
    // setIsModalVisible(false);
    // dispatch(RESETALLSTATE());
    // if (inputData) {
    //   dispatch(GetAllAccountsByCnicNonAPI(inputData));
    // }
    // dispatch(customerFoundModal(false));
    // dispatch(customerNotFoundModal(false));
    // dispatch(accountNumberFoundModal(false));
    // dispatch(accountNumberNotFoundModal(false));
    // setBtnStatus(true);
    // setCnicFound(true);
  };

  // Proceed: the account has no disputes in the System Database — search the
  // Bank Database with the CNIC and date range picked under the account field
  const newDataHAndlerForAccount = async () => {
    await dispatch(accountNumberFoundModal(false));
    searchHandlerForAccountCnic();
  };

  // Search Bank Database with the account + the CNIC picked from the dropdown
  const searchHandlerForAccountCnic = () => {
    if (!selectedCnic || !State.FromDate || !State.ToDate) return;
    localStorage.setItem("State", JSON.stringify(State));
    localStorage.setItem("route", JSON.stringify(2));
    let Data = {
      AccountNumber: inputDataAC,
      From: State.FromDate,
      To: State.ToDate,
      CNIC: selectedCnic,
    };
    dispatch(SearchTransactionDetailsByAccountNumberInIRISNONAPI(Data));
  };

  const handleCancel = () => {
    dispatch(customerFoundModal(false));
    dispatch(customerNotFoundModal(false));
    dispatch(accountNumberFoundModal(false));
    dispatch(accountNumberNotFoundModal(false));
    setBtnStatus(true);
    setInputData("");
    setCnicFound(false);
    dispatch(RESETALLSTATE());
    setAccountNumber("");
    setAccountFound(false);
    setInputDataAC("");
    clearAccountResults();
  };

  const handleCancel2 = () => {
    dispatch(accountNumberFoundModal(false));
    dispatch(accountNumberNotFoundModal(false));
  };

  //   check data input for enable button for search
  const cnicSearchHandler = () => {
    // dispatch(GetTransactionDetailsByCnicNONAPI(inputData));
    // setAccountNumber("");
    // a new CNIC: drop the previous one's accounts
    setAccount([]);
    setAccountNumber("");
    if (inputData) {
      dispatch(GetAllAccountsByCnicNonAPI(inputData));
    }
    setBtnStatus(true);
    setCnicFound(true);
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

  const okayButtonProp = {
    primaryButton: {
      text: "Ok",
      class: "btnBorderStyledBeach",
      click: () => handleCancel(),
    },
    secondaryButton: {
      text: "",
    },
  };
  const okayButtonProp2 = {
    primaryButton: {
      text: "Ok",
      class: "btnBorderStyledBeach",
      click: () => handleCancel2(),
    },
    secondaryButton: {
      text: "",
    },
  };
  const accountSearchHandler = async () => {
    if (!accountNumber) return;
    if (!State.FromDate || !State.ToDate) {
      setOpen({ flag: true, message: "Please select a date range" });
      return;
    }
    let Data = {
      AccountNumber: accountNumber,
      CNIC: inputData,
    };
    await dispatch(GetTransactionDetailsByCnicNONAPI(Data));

    // setAccountNumber("");
    // setFound(true);
    // localStorage.setItem("State", JSON.stringify(State));
    // localStorage.setItem("route", JSON.stringify(1));
    // let Data = {
    //   AccountNumber: accountNumber,
    //   From: State.FromDate,
    //   To: State.ToDate,
    // };
    // setInputDataACModal(accountNumber);
    // dispatch(accountNumberFoundModal(false));
    // dispatch(SearchTransactionDetailsByAccountNumberInIRISNONAPI(Data));
  };

  // Account Number search, step 1: does the account exist? Fetch the CNICs
  // linked to it (none = not in the Bank Database, which opens the
  // "System will not create new record" modal). A joint account (more than
  // one CNIC) gets a CNIC dropdown; a single CNIC is used as is.
  const accountSearch2Handler = async () => {
    clearAccountResults();
    setInputDataACModal(inputDataAC);
    const cnics = await dispatch(
      GetAllCnicByAccountNumber(inputDataAC, InvestigationOfficerAPINONAPI)
    );
    setCnicList(cnics || []);
    if (cnics && cnics.length === 1) {
      setSelectedCnic(cnics[0]);
    }
  };

  // Step 2 (arrow beside the date range): does the account have disputes in
  // the System Database? Found = customer details; none = "create a new
  // record?" modal, whose Proceed searches the Bank Database.
  const accountTransactionsHandler = async () => {
    if (!selectedCnic || !State.FromDate || !State.ToDate) return;
    setInputDataACModal(inputDataAC);
    await dispatch(GetTransactionDetailsByAccountNumberNonApi(inputDataAC));
    setFound(true);
  };

  // For AccountNumber DropDown SetState
  useEffect(() => {
    let numberAccount = investigationOfficer.AccountsDataNONAPI;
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
  }, [investigationOfficer.AccountsDataNONAPI]);

  //Notification
  useEffect(() => {}, [investigationOfficer.ShowNotification]);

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
    if (accountNumber !== "") {
      setBtnStatusSelect(false);
    } else {
      setBtnStatusSelect(true);
    }
  }, [accountNumber]);

  useEffect(() => {
    setCnicFound(false);
  }, [investigationOfficer.CustomerNotFoundModal]);
  const searchHandlerForAccount = async () => {
    setBtnStatus(true);
    localStorage.setItem("State", JSON.stringify(State));
    let Data3 = { AccountNumber: inputData, Heading: "Account Number" };
    localStorage.setItem("route", JSON.stringify(2));
    let Data = {
      AccountNumber: accountNumber,
      CNIC: inputData,
      From: State.FromDate,
      To: State.ToDate,
    };
    await dispatch(customerFoundModal(false));
    await dispatch(customerNotFoundModal(false));
    await dispatch(accountNumberFoundModal(false));
    await dispatch(accountNumberNotFoundModal(false));
    setInputDataACModal(accountNumber);
    dispatch(SearchTransactionDetailsByAccountNumberInIRISNONAPI(Data));
  };

  return (
    <>
      <Title level={4}>Add / Edit Non API (E-Com) Disputes</Title>
      <>
        <div className="u-margin-top-100px" />
        {/* gutter needs a [horizontal, vertical] pair — a single number only
            spaces columns horizontally; these columns wrap onto a second
            line (the CNIC/Account toggle buttons above, the search field
            below), and without a vertical gutter that wrapped line sits
            flush against the one above it with no gap at all. */}
        <Row gutter={[16, 16]}>
          <Col lg={8} md={8} sm={0} xs={0}></Col>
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
          <Col lg={8} md={8} sm={0} xs={0}></Col>
          <Col lg={6} md={6} sm={0} xs={0}></Col>
          <Col lg={12} md={12} sm={24} xs={24}>
            {isCnicNo ? (
              <>
                <InputWithBtn
                  onchange={cnicSectionHandler}
                  label={inputData !== "" && "Enter CNIC Number"}
                  placeholder={"Enter CNIC Number *"}
                  fullWidth
                  textFieldSize="small"
                  autoComplete="off"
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
                {/* CNIC validated: account dropdown + date range (default
                    last 6 months); the arrow stays disabled until an account
                    is picked, and Proceed on "create a new record?" searches
                    the Bank Database with this range */}
                {cnicFound && account.length > 0 ? (
                  <>
                    <div className="u-margin-top-15px">
                      <SelectBoxWithButton
                        icon={
                          <i className="icon-arrow-right icon-size-one"></i>
                        }
                        name="AccountNumber"
                        applyClass="account-number"
                        label={
                          accountNumber.length !== 0 && "Select Account Number"
                        }
                        placeholder={"Select Account Number *"}
                        textFieldSize="small"
                        fullWidth
                        required
                        autoComplete="off"
                        option={account}
                        click={accountSearchHandler}
                        change={accountNumberHandler}
                        value={accountNumber}
                        disableButton={!accountNumber}
                      />
                    </div>

                    <div className="dateRangePicker u-margin-top-15px u-display-flex u-justify-content-space-between">
                      <StartToEndDate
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
                        DateRange={true}
                        required
                      />
                    </div>
                  </>
                ) : null}
              </>
            ) : (
              <>
                <InputWithBtn
                  onchange={accountSectionHandler}
                  label={inputDataAC !== "" && "Enter Account Number"}
                  placeholder={"Enter Account Number *"}
                  fullWidth
                  textFieldSize="small"
                  applyClass="search-cnic"
                  autoComplete="off"
                  minLength={14}
                  textLength={14}
                  icon={<i className="icon-search icon-size-one"></i>}
                  disable={btnStatus}
                  value={inputDataAC}
                  required
                  name="AccountNumber"
                  click={accountSearch2Handler}
                />

                {/* Account exists: date range (default last 6 months) with an
                    arrow that checks the System Database for disputes. A joint
                    account (more than one CNIC) also gets a CNIC dropdown above
                    it; a single CNIC is used as is. */}
                {cnicList.length > 0 ? (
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
                        size="large"
                        DateRange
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
                          !selectedCnic || !State.FromDate || !State.ToDate
                        }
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
      {/* <Notification setOpen={setOpen} open={open.flag} message={open.message} /> */}

      <Modal
        closeModal={handleCancel}
        modalState={investigationOfficer.CustomerFoundModal}
        width={650}
      >
        {/* this data will be pass to modal when Add Fraud Type btn will be clicked */}
        {investigationOfficer.CustomerFoundModal && (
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
      <Notification setOpen={setOpen} open={open.flag} message={open.message} />
      {investigationOfficer.Loading ? <Loader /> : null}
    </>
  );
};

export default AddEditNONAPIDispute;
