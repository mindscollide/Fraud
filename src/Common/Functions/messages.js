// The one wording shown when a search finds nothing. The backend answers with
// "No Records Found" / "No Record Found" / "Record Not Found", so every
// notification goes through isNotFoundMessage and reads the same.
export const NOT_FOUND_MESSAGE = "Records Not Found";

// antd replaces a notice that has the same key instead of stacking a second
// one, so the page's own notification and the global one become one toast.
export const NOT_FOUND_KEY = "records-not-found";

export const isNotFoundMessage = (message) =>
  typeof message === "string" &&
  /^\s*(no\s+)?records?\s+(not\s+)?found\.?\s*$/i.test(message);
