import React, { useState, useEffect } from "react";
import { Typography, Row, Col } from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import { Button, Loader, SelectBox } from "../../../../Components/Elements";
import { ensureLookup } from "../../../../store/actions/lookup-actions";
import { RegionWiseReportExcel } from "../../../../store/actions/reports_actions";
import { useDispatch, useSelector } from "react-redux";

const IORegionWiseStaffList = () => {
  const { Title } = Typography;

  const dispatch = useDispatch();
  const reports = useSelector((state) => state.reports);
  const setupForms = useSelector((state) => state.setupForms);
  // for already selected value
  const [region, setRegion] = useState("");
  const [userRegion, setUserRegion] = useState([]);
  const [classificationofAdvance, setclassificationofAdvance] = useState({
    RegionID: 0,
  });
  useEffect(() => {
    dispatch(ensureLookup("region"));
  }, []);
  useEffect(() => {
    let RegionData = setupForms.RegionData;
    if (
      RegionData !== undefined &&
      RegionData.length > 0 &&
      RegionData !== null
    ) {
      setUserRegion(
        RegionData.map((role, i) => {
          return role.name;
        })
      );
    }
  }, [setupForms.RegionData]);
  // for edit user
  const editUserDataHnaler = (e, val) => {
    setRegion(val);

    if (val !== undefined && val !== null) {
      let RegionData = setupForms.RegionData;
      if (
        RegionData !== undefined &&
        RegionData !== null &&
        RegionData.length > 0
      ) {
        RegionData.map((data, index) => {
          if (val === data.name) {
            setclassificationofAdvance({
              ...classificationofAdvance,
              ["RegionID"]: data.pK_RID,
            });
            // setRegion(data.name);
          }
        });
      }
    }
  };
  // reset state manage handler
  const handleReset = () => {
    setclassificationofAdvance({
      RegionID: 0,
    });
    setRegion("");
  };
  return (
    <>
      <Title level={3}>Region Wise Staff List</Title>
      <Row gutter={8}>
        <Col lg={8} md={8} sm={24}>
          <SelectBox
            label={region ? "Select Region" : ""}
            placeholder={"Select Region"}
            name="SelectRegion"
            option={userRegion}
            value={region}
            change={editUserDataHnaler}
          />
        </Col>
        <Col lg={16} md={16} sm={24}>
          <Button
            text="Reset"
            icon={<i className="icon-reset icon-size-zero"></i>}
            applyClass="btnSecondarySolidReset"
            size="small"
            click={handleReset}
          />
        </Col>
        <Col
          md={24}
          lg={24}
          sm={24}
          className="u-margin-top-5pct u-justify-content-center u-text-align-center"
        >
          <div>
            <Button
              applyClass="btnDarkSolidm"
              text="Download Report"
              icon={
                <i className="icon-size-zero">
                  <DownloadOutlined />
                </i>
              }
              click={() =>
                dispatch(
                  RegionWiseReportExcel(classificationofAdvance.RegionID)
                )
              }
            />
          </div>
        </Col>
      </Row>
      {reports.isLoading ? <Loader /> : null}
    </>
  );
};

export default IORegionWiseStaffList;
