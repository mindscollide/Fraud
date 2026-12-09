import React, { useEffect, useState } from "react";
import { Typography, Row, Col } from "antd";
import dayjs from "dayjs";
import {
  InputWithBtn,
  Button,
  Notification,
  Loader,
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
  GetAllAccountsByCnicADC,
  GetTransactionDetailsByCnicADC,
  SearchTransactionDetailsByAccountNumberInIRISADC,
  GetTransactionDetailsByAccountNumberADC,
  GetAllCnicByAccountNumber,
  customerNotFoundModal,
  customerFoundModal,
  accountNumberFoundModal,
  accountNumberNotFoundModal,
} from "../../../../store/actions/investigation-officer-actions";
import { InvestigationOfficerAPIADC } from "../../../../Common/Api/apis-end-points";
import { HideNotification } from "../../../../store/actions/setup-forms-actions";

const AddEditADCDispute = () => {
  const { Title } = Typography;
  const [btnStatus, setBtnStatus] = useState(true);
  const [btnStatusSelect, setBtnStatusSelect] = useState(true);
  const [found, setFound] = useState(false);
  const [inputData, setInputData] = useState("");
  const [inputDataAC, setInputDataAC] = useState("");
  const [btnClassCNIC, setBtnClassCNIC] = useState("toggleSelected");
  const [btnClassAccount, setBtnClassAccount] = useState("toggleUnselected");
  const [inputDataACModal, setInputDataACModal] = useState("");
  const [isCnicNo, setIsCnicNo] = useState(true);
  const [cnicFound, setCnicFound] = useState(false);
  const [account, setAccount] = useState([]);
  const [accountNumber, setAccountNumber] = useState([]);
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
    setState(defaultDates);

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
    setState(defaultDates);
    dispatch(RESETALLSTATE());
  };

  //DataRangeHandler
  const [clearDateSelect, setDateClearSelect] = useState("");
  const date2 = dayjs().format("YYYYMMDD");
  // default range: the last 6 months (the backend finds nothing for From = To = today)
  const previousYearDate = dayjs().subtract(6, "months").format("YYYYMMDD");
  // every new search starts again from this range (as Debit Card does), so a
  // range cleared earlier never leaves the next search's picker empty
  const defaultDates = { FromDate: previousYearDate, ToDate: date2 };

  const [State, setState] = useState(defaultDates);

  const setDate = (e, val) => {
    if (
      e.name &&
      e.name === "dater" &&
      e.startDate !== null &&
      e.endDate !== null
    ) {
      setState((prev) => ({
        ...prev,
        FromDate: DateSendingFormat(e.endDate),
        ToDate: DateSendingFormat(e.startDate),
      }));
    } else {
      setState((prev) => ({
        ...prev,
        FromDate: "",
        ToDate: "",
      }));
    }
  };

  // Proceed on "create a new record?" (CNIC flow): show the date range with
  // the default last 6 months unless the user already picked one
  const newDataHAndler = async (e) => {
    await dispatch(customerFoundModal(false));
    setState((prev) => (prev.FromDate && prev.ToDate ? prev : defaultDates));
    setAccountFound(true);
    setBtnStatusSelect(true);
    // dispatch(RESETALLSTATE());
    // if (inputData) {
    //   dispatch(GetAllAccountsByCnicADC(inputData));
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
  const newDataHAndlerForAccount = async () => {
    await dispatch(accountNumberFoundModal(false));
    searchHandlerForAccountCnic();
  };

  // Search IRIBank DatabaseS with the account + the CNIC picked from the dropdown
  const searchHandlerForAccountCnic = () => {
    if (!selectedCnic) return;
    localStorage.setItem("State", JSON.stringify(State));
    localStorage.setItem("route", JSON.stringify(2));
    let Data = {
      AccountNumber: inputDataAC,
      From: State.FromDate,
      To: State.ToDate,
      CNIC: selectedCnic,
    };
    dispatch(SearchTransactionDetailsByAccountNumberInIRISADC(Data));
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
    setState(defaultDates);
  };
  const handleCancel2 = () => {
    dispatch(accountNumberFoundModal(false));
    dispatch(accountNumberNotFoundModal(false));
  };
  //   check data input for enable button for search
  const cnicSearchHandler = () => {
    // dispatch(GetTransactionDetailsByCnicADC(inputData));
    // setAccountNumber("");
    // dispatch(RESETALLSTATE());
    if (inputData) {
      setState(defaultDates);
      dispatch(GetAllAccountsByCnicADC({ object: inputData, setCnicFound }));
    }
    // dispatch(customerFoundModal(false));
    // dispatch(customerNotFoundModal(false));
    // dispatch(accountNumberFoundModal(false));
    // dispatch(accountNumberNotFoundModal(false));
    setBtnStatus(true);
    // setCnicFound(true);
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
  // Selected Dropdown value
  const accountNumberHandler = (e, value) => {
    setAccountFound(false);
    setBtnStatusSelect(false);
    setAccountNumber(value);
    let numberAccount = investigationOfficer.AccountsData;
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
    if (inputData) {
      let Data = {
        AccountNumber: accountNumber,
        CNIC: inputData,
      };
      dispatch(GetTransactionDetailsByCnicADC(Data));
    }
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
    // dispatch(SearchTransactionDetailsByAccountNumberInIRISADC(Data));
  };

  // Step 1 (search icon): does the account exist? Fetch the CNICs linked to
  // it (none = not in the Bank Database, which opens the "System will not
  // create new record" modal). A single CNIC is preselected in the dropdown.
  const accountSearch2Handler = async () => {
    clearAccountResults();
    setState(defaultDates);
    setInputDataACModal(inputDataAC);
    const cnics = await dispatch(
      GetAllCnicByAccountNumber(inputDataAC, InvestigationOfficerAPIADC)
    );
    setCnicList(cnics || []);
    if (cnics && cnics.length === 1) {
      setSelectedCnic(cnics[0]);
    }
  };

  // Step 2 (arrow beside the CNIC): does the account have disputes in the
  // System Database? Found = customer details; none = "create a new record?"
  // modal, whose Proceed searches the Bank Database.
  const accountTransactionsHandler = () => {
    if (!selectedCnic || !State.FromDate || !State.ToDate) return;
    setInputDataACModal(inputDataAC);
    dispatch(
      GetTransactionDetailsByAccountNumberADC({
        object: inputDataAC,
        setAccountFoundAccTab: () => {},
      })
    );
    setFound(true);
  };

  // For AccountNumber DropDown SetState
  useEffect(() => {
    let numberAccount = investigationOfficer.AccountsData;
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
  }, [investigationOfficer.AccountsData]);

  // For AccountNumberOptions
  useEffect(() => {}, [account]);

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
    let Data = {
      AccountNumber: accountNumber,
      CNIC: inputData,
      From: State.FromDate,
      To: State.ToDate,
    };
    setInputDataACModal(accountNumber);
    dispatch(accountNumberFoundModal(false));
    dispatch(SearchTransactionDetailsByAccountNumberInIRISADC(Data));
  };
  return (
    <>
      <Title level={4}>Add / Edit Alternate Delivery Channels Disputes</Title>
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
                        placeholder={"Select Account Number *"}
                        textFieldSize="small"
                        fullWidth
                        autoComplete="off"
                        required
                        option={account}
                        click={accountSearchHandler}
                        change={accountNumberHandler}
                        value={accountNumber}
                        disableButton={
                          accountNumber == null ||
                          accountNumber === "" ||
                          (Array.isArray(accountNumber) &&
                            accountNumber.length === 0)
                        }
                      />
                    </div>
                    <div className="dateRangePicker u-margin-top-15px u-display-flex u-justify-content-space-between">
                      {accountFound ? (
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
                      ) : null}
                      {accountFound ? (
                        <Col lg={4} md={4} sm={24}>
                          <Button
                            applyClass="btnDarkSolid"
                            text="Search"
                            className="downloadButton"
                            click={searchHandlerForAccount}
                            disableBtn={
                              State.ToDate === null ||
                              State.ToDate === "" ||
                              State.FromDate === null ||
                              State.FromDate === ""
                            }
                          />
                        </Col>
                      ) : null}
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
                  // maxLength={14}
                  icon={<i className="icon-search icon-size-one"></i>}
                  disable={btnStatus}
                  value={inputDataAC}
                  required
                  name="AccountNumber"
                  click={accountSearch2Handler}
                />
                {cnicList.length > 0 ? (
                  <>
                    <div className="u-margin-top-15px">
                      <SelectBoxWithButton
                        icon={
                          <i className="icon-arrow-right icon-size-one"></i>
                        }
                        // text="Search"
                        name="CNIC"
                        applyClass="account-number"
                        label={selectedCnic !== "" && "Select CNIC"}
                        placeholder={"Select CNIC"}
                        textFieldSize="small"
                        fullWidth
                        autoComplete="off"
                        required
                        option={cnicList}
                        click={accountTransactionsHandler}
                        change={(e, value) => setSelectedCnic(value || "")}
                        value={selectedCnic}
                        disableButton={
                          selectedCnic === null ||
                          selectedCnic === "" ||
                          State.FromDate === null ||
                          State.FromDate === "" ||
                          State.ToDate === null ||
                          State.ToDate === ""
                        }
                      />
                    </div>

                    <div className="dateRangePicker">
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
              <Button
                text="Ok"
                type={"primary"}
                size="large"
                applyClass="btnBorderStyledBeach"
                click={handleCancel}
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

export default AddEditADCDispute;
