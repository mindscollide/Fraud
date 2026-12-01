import React, { useState, useEffect } from "react";
import { Typography, Row, Col } from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import {
  DateDisplayFormat,
  DateSendingFormat,
} from "../../../../Common/Functions/date-formatter";
import {
  Button,
  TextField,
  StartToEndDate,
  Loader,
  MultipleSelectCheckmarks,
} from "../../../../Components/Elements";
import { useDispatch, useSelector } from "react-redux";
import { ADCReportExcel } from "../../../../store/actions/reports_actions";
import { ensureLookup } from "../../../../store/actions/lookup-actions";
import styles from "../../investigationOfficer.module.css";

const IOADCDisputes = () => {
  const { Title } = Typography;
  const dispatch = useDispatch();
  const reports = useSelector((state) => state.reports);
  const setupForms = useSelector((state) => state.setupForms);
  //DateRange States
  const [State, setState] = useState({
    FromDate: "",
    ToDate: "",
  });
  const [search, setSearch] = useState({
    CNIC: "",
    HBLAccountNumber: "",
    OtherBankAccountNumber: "",
    MobileNumber: "",
    IMEINumber: "",
    IPAddress: "",
    CaseStatus: [],
  });
  const [clearDateSelect, setDateClearSelect] = useState("");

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

  // reset state manage handler
  const handleReset = () => {
    setSearch({
      CNIC: "",
      HBLAccountNumber: "",
      OtherBankAccountNumber: "",
      MobileNumber: "",
      IMEINumber: "",
      IPAddress: "",
      CaseStatus: [],
    });
    setState({
      FromDate: "",
      ToDate: "",
    });
  };
  // search state manage handler
  const handleSerach = (e) => {
    let name = e.target.name;
    let value = e.target.value;
    if (name === "CNIC" && value !== "") {
      var valueCheck = value.replace(/[^\d]/g, "");
      if (valueCheck != "") {
        setSearch({
          ...search,
          [name]: valueCheck,
        });
      }
    } else if (name === "CNIC" && value === "") {
      setSearch({
        ...search,
        [name]: "",
      });
    } else if (name === "HBLAccountNumber" && value !== "") {
      var valueCheck = value.replace(/[^\d]/g, "");
      if (valueCheck != "") {
        setSearch({
          ...search,
          [name]: valueCheck,
        });
      }
    } else if (name === "HBLAccountNumber" && value === "") {
      setSearch({
        ...search,
        [name]: "",
      });
    } else if (name === "OtherBankAccountNumber" && value !== "") {
      var valueCheck = value.replace(/[^\d]/g, "");
      if (valueCheck != "") {
        setSearch({
          ...search,
          [name]: valueCheck,
        });
      }
    } else if (name === "OtherBankAccountNumber" && value === "") {
      setSearch({
        ...search,
        [name]: "",
      });
    } else if (name === "MobileNumber") {
      setSearch({ ...search, [name]: value.replace(/[^\d]/g, "") });
    } else if (name === "IMEINumber" || name === "IPAddress") {
      setSearch({ ...search, [name]: value.trimStart() });
    }
  };

  // Download handler
  const downloadExcel = () => {
    let data = {
      DateFrom: State.FromDate,
      DateTO: State.ToDate,
      CNIC: search.CNIC,
      HBLAccountNumber: search.HBLAccountNumber,
      BeneficiaryAccountNumber: search.OtherBankAccountNumber,
      MobileNumber: search.MobileNumber,
      IMEINumber: search.IMEINumber,
      IPAddress: search.IPAddress,
      CaseStatus: search.CaseStatus,
    };
    dispatch(ADCReportExcel(data));
  };

  //For Transaction Types
  const [selected, setSelected] = React.useState([]);
  const [selectedStatusName, setSelectedStatusName] = useState([]);
  const [status, setStatus] = useState([]);

  // For User Roles DropDown SetState
  useEffect(() => {
    let statusName = setupForms.StatusData;
    setStatus(
      statusName.map((data, index) => {
        return data.statusDescription;
      })
    );
  }, [setupForms.StatusData]);

  // Selected Dropdown value
  useEffect(() => {
    let tem = [];
    let dataUser = setupForms.StatusData;
    dataUser.map((name, index) => {
      selectedStatusName.map((id, index) => {
        if (name.pK_CSID === id) {
          let csID = name.pK_CSID;
          tem = [...tem, csID];
        }
      });
    });
  }, [selectedStatusName]);

  useEffect(() => {}, [status]);

  useEffect(() => {
    let tem = [];
    let dataUser = setupForms.StatusData;
    dataUser.map((name, index) => {
      selectedStatusName.map((id, index) => {
        if (name.statusDescription === id) {
          let csID = name.pK_CSID;
          tem = [...tem, csID];
        }
      });
    });
    setSearch({
      ...search,
      ["CaseStatus"]: tem,
    });
  }, [selectedStatusName]);

  useEffect(() => {
    let data = {
      IsNegativeDatabase: false,
    };
    dispatch(ensureLookup("status", data));
  }, []);

  return (
    <>
      <Title level={3}>ADC Disputes</Title>
      <Row gutter={8}>
        <Col
          lg={8}
          md={8}
          sm={24}
          className="MultipleSelectClass u-position-relative"
        >
          <MultipleSelectCheckmarks
            selected={selected}
            setSelected={setSelected}
            selectedUserRoleName={selectedStatusName}
            setSelectedUserRoleName={setSelectedStatusName}
            lable={selected?.length > 0 && "Dispute Status"}
            placeholder={"Dispute Status"}
            option={status}
            name="CaseStatus"
            required
          />
        </Col>
        <Col lg={8} md={8} sm={24}>
          <TextField
            fullWidth
            label={search.HBLAccountNumber !== "" && "Account Number"}
            placeholder={"Account Number"}
            size="small"
            autoComplete="off"
            name="HBLAccountNumber"
            value={search.HBLAccountNumber}
            textLength={14}
            change={handleSerach}
          />
        </Col>
        <Col lg={8} md={8} sm={24}>
          <TextField
            fullWidth
            label={
              search?.OtherBankAccountNumber !== "" &&
              "Beneficiary Account Number"
            }
            placeholder={"Beneficiary Account Number"}
            size="small"
            autoComplete="off"
            name="OtherBankAccountNumber"
            value={search.OtherBankAccountNumber}
            textLength={14}
            change={handleSerach}
          />
        </Col>
        <Col lg={8} md={8} sm={24} className="u-margin-top-22px">
          <TextField
            fullWidth
            label={search.MobileNumber !== "" && "Mobile #"}
            placeholder={"Mobile #"}
            size="small"
            autoComplete="off"
            name="MobileNumber"
            value={search.MobileNumber}
            textLength={11}
            change={handleSerach}
          />
        </Col>
        <Col lg={8} md={8} sm={24} className="u-margin-top-22px">
          <TextField
            fullWidth
            label={search.IMEINumber !== "" && "IMEI #"}
            placeholder={"IMEI #"}
            size="small"
            autoComplete="off"
            name="IMEINumber"
            value={search.IMEINumber}
            textLength={17}
            change={handleSerach}
          />
        </Col>
        <Col lg={8} md={8} sm={24} className="u-margin-top-22px">
          <TextField
            fullWidth
            label={search.IPAddress !== "" && "IP Address"}
            placeholder={"IP Address"}
            size="small"
            autoComplete="off"
            name="IPAddress"
            value={search.IPAddress}
            textLength={45}
            change={handleSerach}
          />
        </Col>
        <Col lg={8} md={8} sm={24} className="u-margin-top-22px">
          <TextField
            fullWidth
            label={search?.CNIC !== "" && "CNIC"}
            placeholder={"CNIC"}
            size="small"
            autoComplete="off"
            name="CNIC"
            value={search.CNIC}
            textLength={13}
            change={handleSerach}
          />
        </Col>
        <Col lg={8} md={8} sm={24} className="u-margin-top-22px">
          <StartToEndDate
            label={
              ((State.FromDate !== null && State.FromDate !== "") ||
                (State.ToDate !== null && State.FromDate !== "")) && (
                <>
                  Cash Received Date <span className={styles.required}>*</span>
                </>
              )
            }
            width="100%!important"
            size="large"
            change={setDate}
            key={clearDateSelect}
            startvalue={
              State.FromDate !== null && State.FromDate !== ""
                ? DateDisplayFormat(State.FromDate)
                : null
            }
            endvalue={
              State.ToDate !== null && State.FromDate !== ""
                ? DateDisplayFormat(State.ToDate)
                : null
            }
            DateRange={true}
          />
        </Col>
        <Col lg={8} md={8} sm={24} className="u-margin-top-21px">
          <div className="u-display-inline-block">
            <Button
              text="Reset"
              icon={<i className="icon-reset icon-size-zero"></i>}
              applyClass="btnSecondarySolidReset"
              size="small"
              click={handleReset}
            />
          </div>
        </Col>

        <Col
          md={24}
          lg={24}
          sm={24}
          className="u-margin-top-5pct u-text-align-center"
        >
          <Button
            applyClass="btnDarkSolidm"
            text="Download Report"
            icon={
              <i className="icon-size-zero">
                <DownloadOutlined />
              </i>
            }
            click={downloadExcel}
          />
        </Col>
      </Row>
      {reports.isLoading ? <Loader /> : null}
    </>
  );
};

export default IOADCDisputes;
