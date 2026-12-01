import React from "react";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import styles from "../floating-label.module.css";

// lets dayjs parse "DD-MM-YYYY"-style strings with an explicit format
dayjs.extend(customParseFormat);
const StartToEndDate = ({
  label,
  width,
  size,
  change,
  DateRange,
  startvalue,
  endvalue,
  required,
}) => {
  const { RangePicker } = DatePicker;
  let dateFormat = "DD-MM-YYYY";
  const picker = (e, dateStr) => {
    // antd 6 passes null (not ["", ""]) when the range is cleared
    const [from, to] = dateStr || [];
    const date = {
      name: "dater",
      startDate: to ? to : null,
      endDate: from ? from : null,
    };
    change(date, null);
  };
  const disabledDate = (value) => {
    // Can not select future dates
    return value && value > dayjs().endOf("day");
  };
  return (
    <div className={`${label ? styles.wrapper : undefined} u-display-flex u-align-items-center`}>
      {label ? <span className={styles.floatingLabel}>{label}</span> : null}
      <RangePicker
        disabledDate={DateRange ? disabledDate : false}
        onChange={picker}
        value={
          startvalue && endvalue
            ? [dayjs(startvalue, dateFormat), dayjs(endvalue, dateFormat)]
            : null
        }
        format={dateFormat}
        size={size}
        style={{ width: `${width}`, marginLeft: label ? 0 : "5px" }}
        required={required}
      />
    </div>
  );
};

export default StartToEndDate;
