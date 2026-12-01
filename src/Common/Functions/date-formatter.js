import dayjs from "dayjs";

export const removeDashesFromDate = (data) => {
  let value = data.split("-");
  return `${value[0]}${value[1]}${value[2]}`;
};

// export const DateDisplayFormat = (data) =>
//   data.slice(6, 8) + "-" + data.slice(4, 6) + "-" + data.slice(0, 4);

export const DateDisplayFormat = (data) => {
  if (data === undefined || data === null || data === "") return "";
  const str = String(data);
  if (str.length < 8) return "";
  return str.slice(6, 8) + "-" + str.slice(4, 6) + "-" + str.slice(0, 4);
};

//Remove ":"
export const RemoveTimeDashes = (data) =>
  data.slice(0, 2) + data.slice(3, 5) + data.slice(6, 8);

// Time Format
export const TimeDisplayFormat = (data) =>
  data.slice(0, 2) + ":" + data.slice(2, 4) + ":" + data.slice(4, 6);

// Time Format
// export const TimeAndDisplayFormat = (data) =>
//   data.replace(/^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)$/, "$4:$5:$6");
export const DateSendingFormat = (data) => {
  if (data.length > 0) {
    let value = data.split("-");
    return `${value[2]}${value[1]}${value[0]}`;
  }
};

// Time Format
export const TimeAndDisplayFormat = (data) => {
  if (data === undefined || data === null || data === "") return "";
  const str = String(data);
  if (str.length < 14) return "";
  return str.slice(8, 10) + ":" + str.slice(10, 12) + ":" + str.slice(12, 14);
};

export const currentToOneYearBackDate = (format) => {
  // dayjs values are immutable, so derive both dates from one value
  let today = dayjs();

  let toDate = today.format(format);
  let fromDate = today.subtract(1, "year").format(format);
  return { toThisDate: toDate, fromThisDate: fromDate };
};
export const NumberFormater = (value) => {
  return parseFloat(parseFloat(value).toFixed(2));
};
export const CommaFormter = (num) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

export const CardNumberFormatter = (num) => {
  return num.match(/.{1,4}/g).join(" ");
};
