import React, { useEffect, useState } from "react";
import { Typography, Row, Col } from "antd";
import dayjs from "dayjs";
import {
  SaveDisputeNegativeDB,
  RESETALLSTATE,
} from "../../../../store/actions/investigation-officer-actions";
import {
  Paper,
  InputWithBtn,
  TextField,
  SelectBox,
  GroupedButtons,
  Modal,
  Button,
  Notification,
  Loader,
} from "../../../../Components/Elements";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { ensureLookup } from "../../../../store/actions/lookup-actions";
import {
  DateDisplayFormat,
  TimeDisplayFormat,
  removeDashesFromDate,
  TimeAndDisplayFormat,
} from "../../../../Common/Functions/date-formatter";

const AddNewCustomerDetailsND = () => {
  var cnic = localStorage.getItem("cnic");
  const Details = JSON.parse(localStorage.getItem("UserDetails"));
  const setupForms = useSelector((state) => state.setupForms);
  const investigationOfficer = useSelector((state) => state.investigationOfficer);
  const { Title } = Typography;
  const dispatch = useDispatch();
  const [channelType, setChannelType] = useState([]);
  const [channelTypeName, setChannelTypeName] = useState("");
  const [individualInvolvedType, setIndividualInvolvedType] = useState([]);
  const [individualInvolvedTypeName, setIndividualInvolvedTypeName] =
    useState("");
  const [forgedDocumentsType, setForgedDocumentsType] = useState([]);
  const [forgedDocumentsTypeName, setForgedDocumentsTypeName] = useState("");
  const [fraudNotAFraudType, setFraudNotAFraudType] = useState([]);
  const [fraudNotAFraudTypeName, setFraudNotAFraudTypeName] = useState("");
  const [companySegmentType, setCompanySegmentType] = useState([]);
  const [companySegmentTypeName, setCompanySegmentTypeName] = useState("");
  const [cityValue, setCityValue] = useState("");
  const [city, setCity] = useState("");
  const [date, setDate] = useState(dayjs(new Date()).format("YYYYMMDDHHmmss"));
  const [recordIndex, setRecordIndex] = useState();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [btnRole, setBtnRole] = useState(false);
  const navigate = useNavigate();
  const [inputData, setInputData] = useState("");
  const [saveValue, setsaveValue] = useState([]);
  const [btnStatus, setBtnStatus] = useState(true);
  const [open, setOpen] = useState({
    open: false,
    message: "",
  });

  const [FDCustomer, setFDCustomer] = useState({
    CNICNumber: cnic,
    CustomerName: "",
    FK_CTID: 0,
  });

  const [neg, setNeg] = useState({
    FK_IIID: 0,
    FK_CID: 0,
    FK_FDID: 0,
    FK_FNFID: 0,
    FK_CSGID: 0,
    OldNIC: "",
    CompanyName: "",
    CompanyAddress: "",
    OfficePhone: "",
    ResidenceAddress: "",
    ResidencePhone: "",
    MobileNumber: "",
    CityCode: "",
    HBLReferenceNumber: "",
  });
  let UserID = JSON.parse(localStorage.getItem("UserDetails"));
  let userid = UserID.userID;
  const [ListOfComments, setListOfComments] = useState([]);
  const [comments, setComments] = useState([
    {
      Comment: "",
      CreationDateTime: "",
      ModifiedDateTime: "",
      CreatedByUserID: null,
    },
  ]);
  const [actions, setAction] = useState({
    add: false,
    modal: false,
    refresh: false,
  });

  //   commentshandler
  const commentshandler = (e) => {
    let value = e.target.value;
    setComments({
      ...comments,
      ["Comment"]: value,
    });
  };
  //   add new comments
  const addFields = async () => {
    let flag = true;
    if (comments.Comment.length > 0) {
      if (ListOfComments.length > 0) {
        ListOfComments.map((cmntData, index) => {
          if (cmntData.Comment === comments.Comment) {
            flag = false;
          }
        });
        if (flag) {
          let tem = ListOfComments;
          await tem.push({
            Comment: comments.Comment,
            CreationDateTime: date,
            ModifiedDateTime: "",
            CreatedByUserID: userid,
          });
          setListOfComments(tem);
          setComments({
            Comment: "",
            CreationDateTime: "",
            ModifiedDateTime: "",
            CreatedByUserID: null,
          });
        } else {
          setOpen({
            open: true,
            message: "Comment Already Exsist",
          });
        }
      } else {
        let tem = ListOfComments;
        await tem.push({
          Comment: comments.Comment,
          CreationDateTime: date,
          ModifiedDateTime: "",
          CreatedByUserID: userid,
        });
        setListOfComments(tem);
        setComments({
          Comment: "",
          CreationDateTime: "",
          ModifiedDateTime: "",
          CreatedByUserID: null,
        });
      }
    } else {
      setOpen({
        open: true,
        message: "Please Enter Comment",
      });
    }
  };

  //   update previous comments
  const updateFields = async () => {
    if (comments.Comment.length > 0) {
      let flag = true;
      ListOfComments.map((cmntData, index) => {
        if (cmntData.Comment === comments.Comment && recordIndex !== index) {
          flag = false;
        }
      });
      if (flag) {
        let tem = {
          Comment: comments.Comment,
          CreationDateTime: date,
          ModifiedDateTime: "",
          CreatedByUserID: userid,
        };
        if (recordIndex !== -1) {
          ListOfComments[recordIndex] = tem;
        }
        setRecordIndex();
        setBtnRole(false);
        setComments({
          Comment: "",
          CreationDateTime: "",
          ModifiedDateTime: "",
          CreatedByUserID: null,
        });
      } else {
        setOpen({
          open: true,
          message: "Comment Already Exsist",
        });
      }
    } else {
      setOpen({
        open: true,
        message: "Please Enter Comment",
      });
    }
  };
  //   update new comments
  const update = async (e, record) => {
    var objIndex = ListOfComments.findIndex(
      (obj) => obj.Comment === record.Comment
    );
    setComments({
      ...comments,
      ["Comment"]: record.Comment,
    });
    setRecordIndex(objIndex);
    setBtnRole(true);
  };

  //Cancel Modal for discard the procedure
  const handleCancel = () => {
    setAction({
      add: false,
      modal: false,
      refresh: false,
    });
    setIsModalVisible(false);
    setBtnStatus(true);
    setInputData("");
  };

  const showModal = () => {
    setIsModalVisible(true);
  };

  //Modal Buttons
  const addButtonProps = {
    primaryButton: {
      text: "Yes",
      icon: null,
      endIcon: <i className="icon-proceed icon-size-one"></i>,
      class: "btnBorderStyledBeach",
      click: () => newDataHAndler(),
    },
    secondaryButton: {
      text: "No",
      icon: <i className="icon-close icon-size-one"></i>,
      endIcon: "",
      class: "btnBorderStyledRed",
      click: () => handleCancel(),
    },
  };

  const newDataHAndler = (e) => {
    setAction({
      add: false,
      refresh: false,
    });
    setBtnStatus(true);
    navigate("/Fraud/NegativeDatabase/AddNewCustomerDetailsND");
  };

  const handleChangeDate = (e) => {
    setDate(e.target.value);
  };

  //Refresh All states
  const refresh = () => {
    showModal();
    setAction({
      ...actions,
      refresh: true,
      add: false,
    });
  };

  //Modal Yes for Refresh

  const proceedRefresh = (e, record) => {
    setNeg({
      ...neg,
      FK_IIID: 0,
      FK_CID: 0,
      FK_FDID: 0,
      FK_FNFID: 0,
      FK_CSGID: 0,
      OldNIC: "",
      CompanyName: "",
      CompanyAddress: "",
      OfficePhone: "",
      ResidenceAddress: "",
      HBLReferenceNumber: "",
      ResidencePhone: "",
      MobileNumber: "",
      CityCode: "",
    });

    setFDCustomer({
      CNICNumber: "",
      CustomerName: "",
      CMCity: "",
    });
    setComments({
      ...comments,
      Comment: "",
      CreationDateTime: "",
      ModifiedDateTime: "",
      CreatedByUserID: null,
    });
    setAction({
      ...actions,
      refresh: false,
      update: false,
      add: false,
    });
    setIndividualInvolvedTypeName("");
    setForgedDocumentsTypeName("");
    setFraudNotAFraudTypeName("");
    setCompanySegmentTypeName("");
    setChannelTypeName("");
    setIsModalVisible(false);
  };

  ////Props for Refresh Button Modal
  const refreshButtonProps = {
    primaryButton: {
      text: "Proceed",
      icon: null,
      endIcon: <i className="icon-proceed icon-size-one"></i>,
      class: "btnBorderStyledBeach",
      click: () => proceedRefresh(),
    },
    secondaryButton: {
      text: "Discard",
      icon: <i className="icon-close icon-size-one"></i>,
      endIcon: "",
      class: "btnBorderStyledRed",
      click: () => handleCancel(),
    },
  };

  // Selected channel Dropdown value
  const channelNameHandler = (e, value) => {
    setChannelTypeName(value);
    let nameChannel = setupForms.ChannelData;
    nameChannel.map((data, index) => {
      if (value === data.name) {
        let id = data.pK_CID;
        setNeg({
          ...neg,
          ["FK_CID"]: parseInt(id),
        });
      }
    });
  };

  useEffect(() => {
    dispatch(ensureLookup("channel"));
  }, []);
  useEffect(() => {
    setOpen({
      open: true,
      message: investigationOfficer.ResponseMessage,
    });
  }, [investigationOfficer.ResponseMessage]);

  // For channel DropDown SetState
  //exceptional handling
  useEffect(() => {
    let nameChannel = setupForms.ChannelData;
    if (
      nameChannel !== undefined &&
      nameChannel !== null &&
      Object.keys(nameChannel).length > 0
    ) {
      setChannelType(
        nameChannel.map((data, index) => {
          return data.name;
        })
      );
    }
  }, [setupForms.ChannelData]);

  useEffect(() => {}, [channelType]);

  //selected Dropdown value for individualinvolveddata

  const individualNameHandler = (e, value) => {
    setIndividualInvolvedTypeName(value);
    let nameIndividual = setupForms.IndividualInvolvedData;
    nameIndividual.map((data, index) => {
      if (value === data.name) {
        let id = data.pK_IIID;
        setNeg({
          ...neg,
          ["FK_IIID"]: parseInt(id),
        });
      }
    });
  };

  useEffect(() => {
    dispatch(ensureLookup("individualInvolved"));
  }, []);

  //end of drop down

  // for individual dropdown setstate

  useEffect(() => {
    let nameIndividual = setupForms.IndividualInvolvedData;
    if (
      nameIndividual !== undefined &&
      nameIndividual !== null &&
      Object.keys(nameIndividual).length > 0
    ) {
      setIndividualInvolvedType(
        nameIndividual.map((data, index) => {
          return data.name;
        })
      );
    }
  }, [setupForms.IndividualInvolvedData]);

  useEffect(() => {}, [individualInvolvedType]);

  //end of dropdown

  //selected Dropdown value for documentsdata

  const documentsNameHandler = (e, value) => {
    setForgedDocumentsTypeName(value);
    let nameDocuments = setupForms.ForgedDocumentsData;
    nameDocuments.map((data, index) => {
      if (value === data.name) {
        let id = data.pK_FDID;
        setNeg({
          ...neg,
          ["FK_FDID"]: parseInt(id),
        });
      }
    });
  };

  useEffect(() => {
    dispatch(ensureLookup("forgedDocuments"));
  }, []);

  //end of drop down

  // for forged documents dropdown setstate

  useEffect(() => {
    let nameDocuments = setupForms.ForgedDocumentsData;
    if (
      nameDocuments !== undefined &&
      nameDocuments !== null &&
      Object.keys(nameDocuments).length > 0
    ) {
      setForgedDocumentsType(
        nameDocuments.map((data, index) => {
          return data.name;
        })
      );
    }
  }, [setupForms.ForgedDocumentsData]);

  useEffect(() => {}, [forgedDocumentsType]);

  //end of dropdown

  //selected Dropdown value for fraudnotafrauddata

  const fraudNotAFraudNameHandler = (e, value) => {
    setFraudNotAFraudTypeName(value);
    let nameFraudNotAFraud = setupForms.FraudNotAFraudData;
    nameFraudNotAFraud.map((data, index) => {
      if (value === data.name) {
        let id = data.pK_FNFID;
        setNeg({
          ...neg,
          ["FK_FNFID"]: parseInt(id),
        });
      }
    });
  };

  useEffect(() => {
    dispatch(ensureLookup("fraudNotAFraud"));
  }, []);

  //end of drop down

  // for fraudnotafraud dropdown setstate

  useEffect(() => {
    let nameFraudNotAFraud = setupForms.FraudNotAFraudData;
    if (
      nameFraudNotAFraud !== undefined &&
      nameFraudNotAFraud !== null &&
      Object.keys(nameFraudNotAFraud).length > 0
    ) {
      setFraudNotAFraudType(
        nameFraudNotAFraud.map((data, index) => {
          return data.name;
        })
      );
    }
  }, [setupForms.FraudNotAFraudData]);

  useEffect(() => {}, [fraudNotAFraudType]);

  //selected Dropdown value for companysegment

  const companySegmentHandler = (e, value) => {
    setCompanySegmentTypeName(value);
    let nameCompanySegment = setupForms.CompanySegmentData;
    nameCompanySegment.map((data, index) => {
      if (value === data.name) {
        let id = data.pK_CSGID;
        setNeg({
          ...neg,
          ["FK_CSGID"]: parseInt(id),
        });
      }
    });
  };

  useEffect(() => {
    dispatch(ensureLookup("companySegment"));
  }, []);

  //end of drop down

  // for dropdown setstate

  useEffect(() => {
    let nameCompanySegment = setupForms.CompanySegmentData;
    if (
      nameCompanySegment !== undefined &&
      nameCompanySegment !== null &&
      Object.keys(nameCompanySegment).length > 0
    ) {
      setCompanySegmentType(
        nameCompanySegment.map((data, index) => {
          return data.name;
        })
      );
    }
  }, [setupForms.CompanySegmentData]);

  useEffect(() => {}, [companySegmentType]);

  //FD Handler

  const FDCustomerHandler = (e) => {
    let name = e.target.name;
    let value = e.target.value;
    if (
      name !== "CustomerName" &&
      name !== "CMCity" &&
      (value !== "" || value === false)
    ) {
      setFDCustomer({
        ...FDCustomer,
        [name]: value,
      });
    } else {
      setFDCustomer({
        ...FDCustomer,
        [name]: "",
      });
    }
    if (name === "CustomerName" && value !== "") {
      var valueCheck = value.replace(/[^a-zA-Z ]/g, "");

      if (valueCheck != "") {
        setFDCustomer({
          ...FDCustomer,
          [name]: valueCheck.trimStart(),
        });
      }
    } else if (name === "CustomerName" && value === "") {
      setFDCustomer({
        ...FDCustomer,
        [name]: "",
      });
    }

    if (name === "CMCity" && value !== "") {
      var valueCheck = value.replace(/[^a-zA-Z ]/g, "");

      if (valueCheck != "") {
        setFDCustomer({
          ...FDCustomer,
          [name]: valueCheck.trimStart(),
        });
      }
    } else if (name === "CMCity" && value === "") {
      setFDCustomer({
        ...FDCustomer,
        [name]: "",
      });
    }
  };

  //neg Handler
  const negHandler = (e) => {
    let name = e.target.name;
    let value = e.target.value;

    if (
      name !== "CustomerName" &&
      name !== "OldNIC" &&
      name !== "CompanyName" &&
      name !== "OfficePhone" &&
      name !== "ResidencePhone" &&
      name !== "MobileNumber" &&
      name !== "CityCode" &&
      (value !== "" || value === false)
    ) {
      setNeg({
        ...neg,
        [name]: value,
      });
    } else if (name === "OldNIC" && value !== "") {
      var valueCheck = value.replace(/[^\d-]/g, "");
      if (valueCheck != "") {
        setNeg({
          ...neg,
          [name]: valueCheck,
        });
      }
    } else if (name === "OldNIC" && value === "") {
      setNeg({
        ...neg,
        [name]: "",
      });
    } else if (name === "OfficePhone" && value !== "") {
      var valueCheck = value.replace(/[^\d]/g, "");
      if (valueCheck != "") {
        setNeg({
          ...neg,
          [name]: valueCheck,
        });
      }
    } else if (name === "OfficePhone" && value === "") {
      setNeg({
        ...neg,
        [name]: "",
      });
    } else if (name === "ResidencePhone" && value !== "") {
      var valueCheck = value.replace(/[^\d]/g, "");
      if (valueCheck != "") {
        setNeg({
          ...neg,
          [name]: valueCheck,
        });
      }
    } else if (name === "ResidencePhone" && value === "") {
      setNeg({
        ...neg,
        [name]: "",
      });
    } else if (name === "MobileNumber" && value !== "") {
      var valueCheck = value.replace(/[^\d]/g, "");
      if (valueCheck != "") {
        setNeg({
          ...neg,
          [name]: valueCheck,
        });
      }
    } else if (name === "MobileNumber" && value === "") {
      setNeg({
        ...neg,
        [name]: "",
      });
    } else if (name === "CityCode" && value !== "") {
      var valueCheck = value.replace(/[^\d-]/g, "");
      if (valueCheck != "") {
        setNeg({
          ...neg,
          [name]: valueCheck,
        });
      }
    } else if (name === "CityCode" && value === "") {
      setNeg({
        ...neg,
        [name]: "",
      });
    } else if (
      name !== "CustomerName" &&
      name !== "OldNIC" &&
      name !== "CompanyName" &&
      name !== "OfficePhone" &&
      name !== "ResidencePhone" &&
      name !== "MobileNumber" &&
      name !== "CityCode" &&
      value === ""
    ) {
      setNeg({
        ...neg,
        [name]: "",
      });
    }
    if (name === "CustomerName" || name === "CompanyName") {
      let spREmove = value.replace(/[^a-zA-Z ]/g, "");
      if (spREmove !== "") {
        setNeg({
          ...neg,
          [name]: spREmove.trimStart(),
        });
      } else {
        setNeg({
          ...neg,
          [name]: "",
        });
      }
    }
  };

  const goToSaveHandler = async (e) => {
    await dispatch(RESETALLSTATE());
    e.preventDefault();
    if (saveValue === 1) {
      if (ListOfComments.length > 0) {
        let data = {
          neg,
          FDCustomer,
          ListOfComments,
        };
        let searchData = {
          MobileNo: "",
          CustomerName: "",
          CNIC: "",
          CompanyName: "",
          ReferenceNumber: "",
          City: "",
          fk_csid: 7,
          FK_CTID: 0,
        };
        dispatch(SaveDisputeNegativeDB(data, searchData));
      } else {
        setOpen({
          open: true,
          message: "Entered Atleast One Comment",
        });
      }
    }
  };

  const deleteit = (e, item) => {
    let testVariable = ListOfComments.indexOf(item);
    ListOfComments.splice(testVariable, 1);
    setListOfComments([...ListOfComments]);
  };

  useEffect(() => {
    dispatch(ensureLookup("city"));
  }, []);

  // City handler
  const CityNameHandler = (e, value) => {
    setCityValue(value);
    let valueCity = setupForms.CityData;
    valueCity.map((data, index) => {
      if (value === data.name) {
        let id = data.pK_CTID;
        setFDCustomer({
          ...FDCustomer,
          ["FK_CTID"]: parseInt(id),
        });
      }
    });
  };

  // sourceofib type names selection for drop down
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
      if (FDCustomer.FK_CTID === data.pK_CTID) {
        setCityValue(data.name);
        setFDCustomer({
          ...FDCustomer,
          ["FK_CTID"]: parseInt(data.pK_CTID),
        });
      }
    });
  }, [setupForms.CityData]);

  useEffect(() => {
    if (investigationOfficer.ResponseMessage === "Case could not be saved") {
      setOpen({
        open: true,
        message: "Case could not be saved",
      });
    } else if (
      investigationOfficer.ResponseMessage ===
      "Case could not be saved because IParty ID is not available against this CNIC"
    ) {
      setOpen({
        flag: true,
        message: investigationOfficer.ResponseMessage,
      });
    }
  }, [investigationOfficer]);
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
      {investigationOfficer.Loading ? <Loader /> : null}
      <form onSubmit={(e) => goToSaveHandler(e)}>
        <Paper section>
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
              className="u-padding-0 u-margin-0 u-position-relative u-text-align-left"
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

          <Row gutter={16} className="u-margin-top-22px">
            <Col lg={6} md={6} sm={24} xs={24}>
              <SelectBox
                name="IndividualInvolved"
                label={lbl(
                  individualInvolvedTypeName,
                  "Select Individual Involved"
                )}
                placeholder={"Select Individual Involved *"}
                option={individualInvolvedType}
                value={individualInvolvedTypeName}
                change={individualNameHandler}
                required
              />
            </Col>
            <Col lg={6} md={6} sm={24} xs={24}>
              <SelectBox
                name="ChannelType"
                option={channelType}
                value={channelTypeName}
                label={lbl(channelTypeName, "Select Channel")}
                placeholder="Select Channel *"
                change={channelNameHandler}
                required
              />
            </Col>
            <Col lg={6} md={6} sm={24} xs={24}>
              <SelectBox
                name="ForgedDocuments"
                label={lbl(forgedDocumentsTypeName, "Select Type of Documents")}
                placeholder="Select Type of Documents *"
                option={forgedDocumentsType}
                change={documentsNameHandler}
                value={forgedDocumentsTypeName}
                required
              />
            </Col>
            <Col lg={6} md={6} sm={24} xs={24}>
              <SelectBox
                name="FraudNotAFraud"
                label={lbl(fraudNotAFraudTypeName, "Fraud / Not a Fraud")}
                placeholder="Fraud / Not a Fraud *"
                option={fraudNotAFraudType}
                change={fraudNotAFraudNameHandler}
                value={fraudNotAFraudTypeName}
                required
              />
            </Col>
          </Row>
          <Row gutter={16} className="u-margin-top-22px">
            <Col lg={6} md={6} sm={24} xs={24}>
              <TextField
                name="CustomerName"
                value={FDCustomer.CustomerName}
                autoComplete="off"
                change={FDCustomerHandler}
                size="small"
                textLength={200}
                required
                label={lbl(FDCustomer.CustomerName, "Customer Name")}
                placeholder="Customer Name *"
                fullWidth
              />
            </Col>
            <Col lg={6} md={6} sm={24} xs={24}>
              <TextField
                name="OldNIC"
                value={neg.OldNIC}
                autoComplete="off"
                change={negHandler}
                size="small"
                textLength={13}
                minLength={13}
                label={lbl(neg.OldNIC, "Old NIC")}
                placeholder={"Old NIC"}
                fullWidth
              />
            </Col>
            <Col lg={6} md={6} sm={24} xs={24}>
              <TextField
                name="CompanyName"
                value={neg.CompanyName}
                autoComplete="off"
                size="small"
                change={negHandler}
                textLength={200}
                required
                label={lbl(neg.CompanyName, "Company Name")}
                placeholder={"Company Name *"}
                fullWidth
              />
            </Col>
            <Col lg={6} md={6} sm={24} xs={24}>
              <SelectBox
                name="CompanySegment"
                label={lbl(companySegmentTypeName, "Company Segment")}
                placeholder="Company Segment *"
                option={companySegmentType}
                change={companySegmentHandler}
                value={companySegmentTypeName}
                required
              />
            </Col>
          </Row>

          <Row gutter={16} className="u-margin-top-22px">
            <Col lg={18} md={18} sm={24} xs={24}>
              <TextField
                name="CompanyAddress"
                value={neg.CompanyAddress}
                autoComplete="off"
                change={negHandler}
                size="small"
                required
                label={lbl(neg.CompanyAddress, "Company Address")}
                placeholder={"Company Address *"}
                fullWidth
                textLength={200}
              />
            </Col>
            <Col lg={6} md={6} sm={24} xs={24}>
              <TextField
                name="OfficePhone"
                value={neg.OfficePhone}
                autoComplete="off"
                change={negHandler}
                size="small"
                required
                textLength={11}
                minLength={11}
                label={lbl(neg.OfficePhone, "Office Phone")}
                placeholder="Office Phone *"
                fullWidth
              />
            </Col>
          </Row>

          <Row gutter={16} className="u-margin-top-22px">
            <Col lg={18} md={18} sm={24} xs={24}>
              <TextField
                name="ResidenceAddress"
                change={negHandler}
                value={neg.ResidenceAddress}
                autoComplete="off"
                size="small"
                required
                textLength={200}
                label={lbl(neg.ResidenceAddress, "Residence Address")}
                placeholder="Residence Address *"
                fullWidth
              />
            </Col>
            <Col lg={6} md={6} sm={24} xs={24}>
              <TextField
                name="ResidencePhone"
                value={neg.ResidencePhone}
                autoComplete="off"
                change={negHandler}
                size="small"
                required
                textLength={11}
                minLength={11}
                label={lbl(neg.ResidencePhone, "Residence Phone")}
                placeholder="Residence Phone *"
                fullWidth
              />
            </Col>
          </Row>

          <Row gutter={16} className="u-margin-top-22px">
            <Col lg={8} md={8} sm={24} xs={24}>
              <TextField
                name="MobileNumber"
                value={neg.MobileNumber}
                autoComplete="off"
                change={negHandler}
                size="small"
                textLength={11}
                minLength={11}
                required
                label={lbl(neg.MobileNumber, "Mobile No")}
                placeholder="Mobile No *"
                fullWidth
              />
            </Col>
            <Col lg={8} md={8} sm={24} xs={24}>
              <SelectBox
                label={lbl(cityValue, "Select City")}
                placeholder="Select City *"
                option={city}
                value={cityValue}
                change={CityNameHandler}
                name="CMCity"
                required
              />
            </Col>
            <Col lg={8} md={8} sm={24} xs={24}>
              <TextField
                name="CityCode"
                size="small"
                change={negHandler}
                autoComplete="off"
                value={neg.CityCode}
                textLength={4}
                required
                label={lbl(neg.CityCode, "City Code")}
                placeholder="City Code *"
                fullWidth
              />
            </Col>
          </Row>
          <Row gutter={16} className="u-margin-top-22px">
            <Col lg={8} md={8} sm={24} xs={24}>
              <TextField
                name="Reference"
                value={neg.Reference}
                autoComplete="off"
                change={negHandler}
                size="small"
                placeholder="Reference # *"
                label={lbl(neg.Reference, "Reference #")}
                fullWidth
                disable
                required
              />
            </Col>
            <Col lg={16} md={16} sm={24} xs={24}>
              <TextField
                name="HBLReferenceNumber"
                value={neg.HBLReferenceNumber}
                autoComplete="off"
                change={negHandler}
                size="small"
                placeholder="Bank Reference Number *"
                label={lbl(neg.HBLReferenceNumber, "Bank Reference Number")}
                fullWidth
                textLength={20}
                required
              />
            </Col>
          </Row>

          <Row gutter={16} className="u-margin-top-22px">
            <Col lg={24} md={24} sm={24} xs={24}>
              {btnRole === false ? (
                <InputWithBtn
                  isUpperCase={false}
                  type="text"
                  name="comments"
                  size="small"
                  placeholder={"Comments"}
                  label={lbl(comments.Comment, "Comments")}
                  autoComplete="off"
                  value={comments.Comment}
                  textLength={200}
                  fullWidth
                  textFieldSize="small"
                  icon={<i className="icon-add icon-size-one"></i>}
                  text="Add More"
                  onchange={commentshandler}
                  click={addFields}
                  applyClass="btnSecondarySolidAddMoreComment"
                />
              ) : (
                <InputWithBtn
                  isUpperCase={false}
                  type="text"
                  name="comments"
                  size="small"
                  label={"Comments"}
                  autoComplete="off"
                  textLength={200}
                  value={comments.Comment}
                  textFieldSize="small"
                  text="Update"
                  fullWidth
                  icon={<i className="icon-add icon-size-one"></i>}
                  onchange={commentshandler}
                  applyClass="btnSecondarySolidAddMoreComment"
                  click={updateFields}
                />
              )}
            </Col>
          </Row>
          {ListOfComments &&
            ListOfComments.map((item, ind) => (
              <div key={ind}>
                <div className="u-margin-bottom-25px" />
                <Row gutter={16}>
                  <Col lg={8} md={8} sm={24} xs={24}>
                    <TextField
                      name="Comment"
                      size="small"
                      value={item.Comment}
                      placeholder="Comment"
                      disable={true}
                      label={"Comment"}
                      fullWidth
                      width="100%"
                    />
                  </Col>
                  <Col lg={6} md={6} sm={24} xs={24}>
                    <TextField
                      name="Enterd By"
                      size="small"
                      value={Details.firstName + " " + Details.lastName}
                      placeholder="enterdby"
                      disable={true}
                      label={"Enterd By"}
                      width="100%"
                      fullWidth
                    />
                  </Col>
                  <Col lg={8} md={8} sm={24} xs={24}>
                    <InputWithBtn
                      isUpperCase={false}
                      name="On"
                      applyClass="search2"
                      textFieldSize="small"
                      size="small"
                      label="On"
                      value={
                        DateDisplayFormat(item.CreationDateTime) +
                        " " +
                        TimeAndDisplayFormat(item.CreationDateTime)
                      }
                      fullWidth
                      icon={
                        <i className="icon-edit icon-size-one u-color-2f2f2f"></i>
                      }
                      disable1={true}
                      onchange={commentshandler}
                      click={(e) => update(e, item)}
                    />
                  </Col>
                  <Col lg={2} md={2} sm={24} xs={24}>
                    <Button
                      type="submit"
                      icon={<i className="icon-trash icon-size-one pdfRed"></i>}
                      applyClass="DeleteButton"
                      size="large"
                      click={(e) => deleteit(e, item)}
                    />
                  </Col>
                </Row>
              </div>
            ))}
        </Paper>
        <div className="u-margin-top-45px u-margin-bottom-22px" />
        <Row gutter={16} justify="center">
          <Col lg={4} md={4} sm={24}>
            <Button
              text="Save"
              type="submit"
              icon={<i className="icon-save icon-size-one"></i>}
              applyClass="buttonPrimaryLarge"
              size="large"
              click={() => setsaveValue(1)}
            />
          </Col>
          <Col lg={4} md={4} sm={24}>
            <Button
              text="Refresh"
              icon={<i className="icon-update icon-size-one"></i>}
              applyClass="btnBorderStyledRed"
              size="large"
              click={() => refresh()}
            />
          </Col>
        </Row>
      </form>
      <Modal closeModal={handleCancel} modalState={isModalVisible} width={650}>
        {/* this data will be pass to modal when Add Fraud Type btn will be clicked */}
        {actions.add && (
          <>
            <div>
              <div className="NoRecordFound">
                <p>Do you want to save the file</p>
                <span>{inputData}</span>
              </div>
            </div>
            <div className="u-padding-40px u-display-flex u-justify-content-center">
              <Title level={3} align="center">
                Do you want to save the file
              </Title>
            </div>
            <GroupedButtons data={addButtonProps} />
          </>
        )}
        {/* Testing Purpose */}
        {actions.modal && (
          <>
            <div>
              <div className="NoRecordFound">
                <p>modal2modal2modal2modal2modal2modal2</p>
                <span>{inputData}</span>
              </div>
            </div>
            <div className="u-padding-40px u-display-flex u-justify-content-center">
              <Title level={3} align="center">
                Do you want to save the file
              </Title>
            </div>
            <GroupedButtons data={addButtonProps} />
          </>
        )}

        {actions.refresh && (
          <>
            <div className="u-padding-40px u-display-flex u-justify-content-center">
              <Title level={3} align="center">
                Are you sure you want to refresh?
              </Title>
            </div>
            <GroupedButtons data={refreshButtonProps} />
          </>
        )}
      </Modal>
      <Notification setOpen={setOpen} open={open.open} message={open.message} />
    </>
  );
};

export default AddNewCustomerDetailsND;
