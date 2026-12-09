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
  SelectBox,
} from "../../../../Components/Elements";
import { useSelector, useDispatch } from "react-redux";
import {
  DateDisplayFormat,
  DateSendingFormat,
} from "../../../../Common/Functions/date-formatter";
import {
  RESETALLSTATE,
  GetTransactionDetailsByAccountNumber,
  GetAllAccountsByCnic,
  GetAllCnicByAccountNumber,
  GetTransactionDetailsByAccountAndCnicDC,
  SearchTransactionDetailsByAccountNumberInIRIS,
  customerFoundModal,
  accountNumberFoundModal,
  accountNumberNotFoundModal,
} from "../../../../store/actions/investigation-officer-actions";

const AddEditDebitCardDispute = () => {
  const { Title } = Typography;
  const investigationOfficer = useSelector((state) => state.investigationOfficer);
  const dispatch = useDispatch();

  const date2 = dayjs().format("YYYYMMDD");
  const previousYearDate = dayjs().subtract(6, "months").format("YYYYMMDD");
  const defaultDates = { FromDate: previousYearDate, ToDate: date2 };

  // true = search by CNIC, false = search by Account Number
  const [isCnicNo, setIsCnicNo] = useState(true);

  // CNIC flow
  const [inputData, setInputData] = useState("");
  const [cnicFound, setCnicFound] = useState(false);
  const [account, setAccount] = useState([]);
  const [accountNumber, setAccountNumber] = useState("");
  // officer already answered "create a new record?" for this CNIC (it isn't
  // in the Fraud DB), so the same question at the account step is skipped
  const [cnicConfirmed, setCnicConfirmed] = useState(false);

  // Account Number flow
  const [inputDataAC, setInputDataAC] = useState("");
  const [inputDataACModal, setInputDataACModal] = useState("");
  const [cnicList, setCnicList] = useState([]);
  const [selectedCnic, setSelectedCnic] = useState("");

  const [btnStatus, setBtnStatus] = useState(true);

  // Bumping clearDateSelect remounts the date pickers so they show a reset range
  const [State, setState] = useState(defaultDates);
  const [clearDateSelect, setDateClearSelect] = useState(0);

  // more than one CNIC linked to the account = joint account
  const isJointAccount = cnicList.length > 1;

  const canSearchAccount = !!selectedCnic && !!State.FromDate && !!State.ToDate;
  const [open, setOpen] = useState({
    flag: false,
    message: "",
  });

  useEffect(() => {
    dispatch(RESETALLSTATE());
  }, []);

  // Clears everything that belongs to the searched CNIC (accounts, selection, date step)
  const clearCnicResults = () => {
    setCnicFound(false);
    setCnicConfirmed(false);
    setAccount([]);
    setAccountNumber("");
  };

  // Clears the CNIC choices fetched for the searched account
  const clearAccountResults = () => {
    setCnicList([]);
    setSelectedCnic("");
  };

  // Back to a blank page: closes every modal, clears the store and all inputs
  const resetPage = () => {
    dispatch(RESETALLSTATE());
    clearCnicResults();
    clearAccountResults();
    setInputData("");
    setInputDataAC("");
    setInputDataACModal("");
    setBtnStatus(true);
    setState(defaultDates);
    setDateClearSelect((key) => key + 1);
  };

  const cnicSectionHandler = (e) => {
    const value = e.target.value;
    if (value === "" || /^[0-9\b]+$/.test(value)) {
      setInputData(value);
      setBtnStatus(value.length !== 13);
      // a different CNIC makes the previous account list stale
      clearCnicResults();
    }
  };

  const accountSectionHandler = (e) => {
    const value = e.target.value;
    if (value === "" || /^[0-9\b]+$/.test(value)) {
      setInputDataAC(value);
      setBtnStatus(value.length < 14);
      // a different account makes the previous CNIC list stale
      clearAccountResults();
    }
  };

  // Selected account from the dropdown (CNIC flow)
  const accountNumberHandler = (e, value) => {
    setAccountNumber(value || "");
  };

  // Selected CNIC from the dropdown (Account Number flow)
  const cnicSelectHandler = (e, value) => {
    setSelectedCnic(value || "");
  };

  const changeSelectCnicNumber = () => {
    resetPage();
    setIsCnicNo(true);
  };

  const changeSelectAccountNumber = () => {
    resetPage();
    setIsCnicNo(false);
  };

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

  // ---- CNIC flow ----

  const cnicSearchHandler = () => {
    if (inputData) {
      clearCnicResults();
      dispatch(GetAllAccountsByCnic({ object: inputData, setCnicFound }));
    }
  };

  // Account picked from the dropdown: check System Database for CNIC + account
  const accountSearchHandler = () => {
    if (!State.FromDate || !State.ToDate) {
      setOpen({ flag: true, message: "Please select a date range" });
      return;
    }
    if (inputData && accountNumber) {
      dispatch(
        GetTransactionDetailsByAccountAndCnicDC({
          AccountNumber: accountNumber,
          CNIC: inputData,
        }),
      );
    }
  };

  // Proceed: not in System Database — lock the account and show the date range + Search for Bank Database
  // Proceed: not in Fraud DB. Asked after the CNIC search (no dropdown yet):
  // show the account dropdown + date range. Asked after an account was
  // picked: search IRIS with that account and date range, which opens the
  // new dispute form.
  const newDataHAndler = () => {
    dispatch(customerFoundModal(false));
    if (!cnicFound) {
      setCnicConfirmed(true);
      setCnicFound(true);
      return;
    }
    searchHandlerForAccount();
  };

  // the CNIC was already confirmed as a new record: answer the account-step
  // question for the officer instead of asking twice
  const skipAccountConfirm =
    investigationOfficer.CustomerFoundModal && cnicFound && cnicConfirmed;
  useEffect(() => {
    if (skipAccountConfirm) newDataHAndler();
  }, [skipAccountConfirm]);

  const searchHandlerForAccount = () => {
    localStorage.setItem("State", JSON.stringify(State));
    localStorage.setItem("route", JSON.stringify(1));
    let Data = {
      AccountNumber: accountNumber,
      CNIC: inputData,
      From: State.FromDate,
      To: State.ToDate,
    };
    setInputDataACModal(accountNumber);
    dispatch(SearchTransactionDetailsByAccountNumberInIRIS(Data));
  };

  // ---- Account Number flow ----

  // Step 1 (search icon): does the account exist? Fetch the CNICs linked to
  // it (none = not in the Bank Database, which opens the "System will not
  // create new record" modal). A joint account (more than one CNIC) gets a
  // CNIC dropdown; a single CNIC is used as is.
  const accountSearch2Handler = async () => {
    clearAccountResults();
    setInputDataACModal(inputDataAC);
    const cnics = await dispatch(GetAllCnicByAccountNumber(inputDataAC));
    setCnicList(cnics || []);
    if (cnics && cnics.length === 1) {
      setSelectedCnic(cnics[0]);
    }
  };

  // Step 2 (Search beside the date range): does the account have disputes in
  // the System Database? Found = customer details; none = "create a new
  // record?" modal, whose Proceed searches the Bank Database.
  const accountTransactionsHandler = () => {
    if (!canSearchAccount) return;
    setInputDataACModal(inputDataAC);
    dispatch(GetTransactionDetailsByAccountNumber(inputDataAC));
  };

  // Proceed: no disputes in the System Database — search the Bank Database
  // with the CNIC and date range picked under the account field
  const newDataHAndlerForAccount = async () => {
    await dispatch(accountNumberFoundModal(false));
    searchHandlerForAccountCnic();
  };

  // Search Bank Database with the account + the CNIC picked from the dropdown
  const searchHandlerForAccountCnic = () => {
    // if (!selectedCnic ) return;
    if (!selectedCnic || !State.FromDate || !State.ToDate) return;
    localStorage.setItem("State", JSON.stringify(State));
    localStorage.setItem("route", JSON.stringify(2));
    let Data = {
      AccountNumber: inputDataAC,
      From: State.FromDate,
      To: State.ToDate,
      CNIC: selectedCnic,
    };
    dispatch(SearchTransactionDetailsByAccountNumberInIRIS(Data));
  };

  // ---- Modal buttons ----

  // Discard / Ok on "CNIC not in Bank Database": start over
  const handleCancel = () => {
    resetPage();
  };

  // Ok on "not found in Bank Database": close it but keep the inputs so the
  // user can change the date range / CNIC and search again
  const handleCancel2 = () => {
    dispatch(accountNumberNotFoundModal(false));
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

  // The dropdown shows only once the CNIC search actually returned accounts,
  // and, for a CNIC not in the Fraud DB, only after Proceed (newDataHAndler)
  useEffect(() => {
    let numberAccount = investigationOfficer.AccountsData;
    if (numberAccount && numberAccount.length > 0) {
      setAccount(numberAccount);
      if (!investigationOfficer.CustomerFoundModal) setCnicFound(true);
    } else {
      setAccount([]);
      setCnicFound(false);
    }
  }, [investigationOfficer.AccountsData]);

  return (
    <>
      <Title level={4}>Add / Edit Debit Card Disputes</Title>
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
              applyClass={isCnicNo ? "toggleSelected" : "toggleUnselected"}
              text="CNIC Number"
              className="downloadButton"
              click={changeSelectCnicNumber}
            />
          </Col>
          <Col lg={4} md={4} sm={24}>
            <Button
              applyClass={isCnicNo ? "toggleUnselected" : "toggleSelected"}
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
                        disableButton={!accountNumber}
                      />
                    </div>
                    {/* SRS 14.1.1: the date range (default 6 months back)
                        goes with the account choice; Proceed on "create a
                        new record?" searches IRIS with it */}
                    {/* <div className="dateRangePicker u-margin-top-15px u-display-flex u-justify-content-space-between">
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
                    </div> */}

                    {/* SRS 14.1.1: date range (default 6 months back → today) shown together
    with the account dropdown; the user can edit it before searching */}
                    <div
                      className="dateRangePicker u-margin-top-15px"
                      style={{ width: "100%" }}
                    >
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
                    </div>
                  </>
                ) : null}
              </>
            ) : (
              // ) :
              // (
              //   <>
              //     <InputWithBtn
              //       onchange={accountSectionHandler}
              //       label={inputDataAC !== "" && "Enter Account Number"}
              //       placeholder={"Enter Account Number"}
              //       fullWidth
              //       textFieldSize="small"
              //       autoComplete="off"
              //       applyClass="search-cnic"
              //       minLength={14}
              //       textLength={14}
              //       icon={<i className="icon-search icon-size-one"></i>}
              //       disable={btnStatus}
              //       value={inputDataAC}
              //       required
              //       name="AccountNumber"
              //       click={accountSearch2Handler}
              //     />
              //     {/* <div className="dateRangePicker">
              //       <StartToEndDate
              //         size="large"
              //         DateRange
              //         change={setDate}
              //         key={clearDateSelect}
              //         startvalue={
              //           State.FromDate !== null && State.FromDate !== ""
              //             ? DateDisplayFormat(State.FromDate)
              //             : null
              //         }
              //         endvalue={
              //           State.ToDate !== null && State.ToDate !== ""
              //             ? DateDisplayFormat(State.ToDate)
              //             : null
              //         }
              //         className="DatePickerDC"
              //         required
              //       />
              //     </div> */}
              //     {cnicList.length > 0 ? (
              //       <div className="u-margin-top-15px">
              //         <SelectBoxWithButton
              //           icon={<i className="icon-arrow-right icon-size-one"></i>}
              //           // text="Search"
              //           name="CNIC"
              //           applyClass="account-number"
              //           label={selectedCnic !== "" && "Select CNIC"}
              //           placeholder={"Select CNIC"}
              //           textFieldSize="small"
              //           fullWidth
              //           autoComplete="off"
              //           required
              //           option={cnicList}
              //           click={searchHandlerForAccountCnic}
              //           change={cnicSelectHandler}
              //           value={selectedCnic}
              //         />
              //       </div>
              //     ) : null}
              //   </>
              // )}

              <>
                <InputWithBtn
                  onchange={accountSectionHandler}
                  label={inputDataAC !== "" && "Enter Account Number"}
                  placeholder={"Enter Account Number"}
                  fullWidth
                  textFieldSize="small"
                  autoComplete="off"
                  applyClass="search-cnic"
                  minLength={14}
                  textLength={14}
                  icon={<i className="icon-search icon-size-one"></i>}
                  disable={btnStatus}
                  value={inputDataAC}
                  required
                  name="AccountNumber"
                  click={accountSearch2Handler}
                />

                {/* Joint account: user must pick a CNIC first */}
                {isJointAccount ? (
                  <div className="u-margin-top-15px">
                    <SelectBox
                      name="CNIC"
                      label={selectedCnic !== "" ? "Select CNIC" : ""}
                      placeholder={"Select CNIC *"}
                      option={cnicList}
                      value={selectedCnic}
                      change={cnicSelectHandler}
                    />
                  </div>
                ) : null}

                {/* Date range + Search: always shown once CNICs are fetched
                  (below the CNIC dropdown for joint accounts, alone otherwise) */}
                {cnicList.length > 0 ? (
                  <div
                    className="dateRangePicker u-margin-top-15px u-display-flex"
                    style={{ gap: 16, alignItems: "center" }}
                  >
                    <div style={{ flex: 1 }}>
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
                    </div>
                    <div>
                      <Button
                        applyClass="btnDarkSolid"
                        text="Search"
                        className="downloadButton"
                        disableBtn={!canSearchAccount}
                        click={accountTransactionsHandler}
                      />
                    </div>
                  </div>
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
        closeModal={handleCancel2}
        modalState={investigationOfficer.AccountNumberNotFoundModal}
        width={650}
      >
        {/* Not found in Bank Database / no CNIC for the account */}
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

export default AddEditDebitCardDispute;
