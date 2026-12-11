// this is our base url or machine api
const baseURL = "http://192.168.18.241";

// Legacy WOF (Write-Off) endpoints — predate the Fraud pivot, no corresponding
// backend service exists anymore. Kept only because a few dead action creators
// (completeReport/creditPolicyReport/balanceSheetReport in reports_actions.js)
// still import them; not wired into any reachable route.
const findCustomerFromMisysServiceURL = ":9001/WOF_Search";
const findCustomerAccountDetailsFromMisysServiceURL = ":9001/WOF_Search";
const WriteOffServiceURL = ":9002/WOF_Persist";
const ApprovalsServiceURL_legacyUnused = ":9003/WOF_Approvals";
const reportsURL_legacyUnused = ":9004/WOF_Reports";

// Backend host, chosen by the npm script (Vite mode):
//   npm run dev:staging / build:staging -> .env.staging   -> http://192.168.18.243
//   npm run dev:local   / build:local   -> .env.localhost -> http://localhost
// npm start / dev / build (no mode file) use the staging server. Every service
// keeps the same port and route on both hosts (see API-Endpoints-Server.md).
const backendHost = import.meta.env.VITE_BACKEND_HOST || "http://192.168.18.243";

const authenticationApi = `${backendHost}:9000/Fraud_Auth`; // ERM_AuthService (renamed route)
const abcactionauth = authenticationApi; // ERM_AuthService (alias used by SignUp flow)
const SetupFormApi2 = authenticationApi; // ERM_AuthService (Roles/EscalationMatrix/User admin live here too)
const SetupFormApi = `${backendHost}:8577/Fraud_Admin`; // Fraud_Admin
const InvestigationOfficerAPI = `${backendHost}:25457/Fraud_CC`; // Fraud_CCService (renamed route)
const InvestigationOfficerAPIDC = `${backendHost}:30843/Fraud_DC`; // Fraud_DCService (renamed route)
const InvestigationOfficerAPIADC = `${backendHost}:64384/Fraud_ADC`; // Fraud_ADCService (renamed route)
const InvestigationOfficerAPIBBK = `${backendHost}:30076/Fraud_BBKonnect`; // Fraud_BBKonnect
const InvestigationOfficerAPINONAPI = `${backendHost}:36495/Fraud_NPI`; // Fraud_NPIService (renamed route)
const InvestigationOfficerAPINDB = `${backendHost}:4655/Fraud_NegativeDatabase`; // Fraud_NegativeDatabase
const InvestigationManagerAPI = `${backendHost}:20272/Fraud_Approval`; // Fraud_Approval
const downloadExcelFile = `${backendHost}:9004/ExcelReport`; // Fraud_Reports service, Excel controller (all *ReportExcel downloads)
const reportsFileDownloadApi = `${backendHost}:9004/ExcelReport`; // Fraud_Reports service, Excel controller (FileDownload of uploaded dispute files)

// Legacy WOF endpoints kept as-is (unused, see note above)
const findCustomerFromMisysApi = baseURL + findCustomerFromMisysServiceURL;
const findCustomerAccountDetailsFromMisysApi =
  baseURL + findCustomerAccountDetailsFromMisysServiceURL;
const WriteOffApi = baseURL + WriteOffServiceURL;
const ApprovalsApi = baseURL + ApprovalsServiceURL_legacyUnused;
const reportsApi = baseURL + reportsURL_legacyUnused;

export {
  authenticationApi,
  findCustomerFromMisysApi,
  findCustomerAccountDetailsFromMisysApi,
  WriteOffApi,
  ApprovalsApi,
  reportsApi,
  SetupFormApi,
  downloadExcelFile,
  reportsFileDownloadApi,
  abcactionauth,
  InvestigationOfficerAPI,
  InvestigationOfficerAPIDC,
  InvestigationOfficerAPIADC,
  InvestigationOfficerAPINONAPI,
  InvestigationOfficerAPIBBK,
  InvestigationManagerAPI,
  SetupFormApi2,
  InvestigationOfficerAPINDB,
};
