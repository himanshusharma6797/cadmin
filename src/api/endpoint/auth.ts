// const baseURL = import.meta.env.VITE_API_ENDPOINT;
// export const GET_USERPOOL = baseURL + "get_cognito_auth/";

// //Settings
// export const UPDATE_DATES = baseURL + "update_dates/";

// //Dashboard App Permission
// export const GET_APP_PERMISSION = baseURL + "getapp/";
// export const NEW_GET_APP_PERMISSION = baseURL + "getpermission/";
// export const ROLE_PERMISSION = baseURL + "getpermissionrole/";
// export const ROLE_LIST = baseURL + "user_role_list/";
// export const USER_ROLE = baseURL + "userrole/";

// //Verfiy User
// export const GET_VERIFY_lOGIN = baseURL + "verify_login/";
// export const GET_VERIFY_lOGOUT = baseURL + "logout/";


const baseURL = import.meta.env.VITE_API_ENDPOINT;
export const GET_USERPOOL = baseURL + "get_user_pool/";

//Access Token Verify
export const GET_VERIFY_lOGIN = baseURL + "verify_login/";
export const GET_VERIFY_lOGOUT = baseURL + "logout/";

//Identifier Management
export const GET_UNIVERSE_SECURITIES =
  baseURL + "identifiermanagement/get_universe_securities/";
export const GENERATE_TEMPLATE =
  baseURL + "identifiermanagement/generate_template/";
export const UPLOAD_SECURITY =
  baseURL + "identifiermanagement/verify_security_input_file/";
export const GET_SECURITIES_UPLOAD_FILE =
  baseURL + "identifiermanagement/get_all_security_add_delete_request/";
export const GET_SECURITY_REQUEST_DETAILS =
  baseURL + "identifiermanagement/get_security_request_details/";
export const DOWNLOAD_INPUT_FILE =
  baseURL + "identifiermanagement/download_input_file/";
export const UPLOAD_SECURITY_FILE =
  baseURL + "identifiermanagement/submit_security_add_delete_request/";
export const APPROVE_SECURITY_FILE =
  baseURL + "identifiermanagement/approve_security_file/";

//Exception Handling
export const GET_SEARCH_OPTIONS = baseURL + "exception/get_search_options/";
export const GET_MASTER_CA = baseURL + "exception/get_master_CA/";
export const GET_CA_DETAILS = baseURL + "exception/get_CA_details/";
export const GET_CA_MAP = baseURL + "exception/get_CA_map/";
export const APPROVE_MASTER_CA = baseURL + "exception/approve_master_CA/";
export const REFRESH_DATA = "http://quantira.gathan.in:8000/CADMINQA/RefreshCA";

// bulk approval
export const GET_MASTER_CA_BULK_APPROVE = baseURL + "cadminenh/get_master_CA_details/";
export const POST_BULK_APPROVE_MASTER_CA = baseURL + "cadminenh/bulk_approve_master_CA/";

//Manual CA - Multiple Upload

export const MANUAL_CA_TEMPLATE =
  baseURL + "multiplemanualca/manualCaTemplate/";
export const GET_MULTIPLE_MANUAL_CA =
  baseURL + "multiplemanualca/get_multiple_manual_CA/";
export const VALIDATE_MANUAL_CA_INPUT_FILE =
  baseURL + "multiplemanualca/validate_manual_CA_input_file/";
export const DOWNLOAD_MANUAL_CA_FILE =
  baseURL + "multiplemanualca/download_manual_CA_file/";
export const UPLOAD_MULTIPLE_CA =
  baseURL + "multiplemanualca/upload_Multiple_CA/";
export const UPDATE_MULTIPLE_MANUAL_CA_REQUEST =
  baseURL + "multiplemanualca/Update_Multiplemanualca_Request/";
export const GET_VIEW_MULTIPLE_MANUAL_CA_DETAIL =
  baseURL + "multiplemanualca/get_multiple_manual_CA_details/";

//Single CA - Multiple Upload
export const SINGLE_MANUAL_CA_LIST =
  baseURL + "singlemanualca/get_single_manual_CA/";
export const UNIVERSE_SECURITIES_DATA =
  baseURL + "singlemanualca/get_security/";
export const GET_COLUMN_BY_TYPE =
  baseURL + "singlemanualca/get_ca_column_by_ca_type/";
export const APPROVE_SINGLE_MANUAL_CA_REQUEST =
  baseURL + "singlemanualca/approve_single_manual_CA_request/";
export const SUBMIT_SINGLE_MANUAL_CA =
  baseURL + "singlemanualca/submit_single_manual_CA/";
export const SINGLE_MANUAL_CA_VIEW_DETAIL =
  baseURL + "singlemanualca/get_single_manual_CA_details/";

//multiple ca
export const GET_MULTIPLE_CA = baseURL + "multipleca/get_multiple_ca/";
export const GET_MULTIPLE_CA_DETAILS =
  baseURL + "multipleca/get_multiple_ca_details/";

//Golden Copy
export const GET_GOLDEN_COPY_CA = baseURL + "get_goldencopy_CA/";
export const DONWLOAD_GOLDEN_COPY =
  baseURL + "multipleca/download_golden_copy/";
export const CA_MANUAL_DETAILS = baseURL + "get_CA_manual_details/";
export const GC_VALIDATE = baseURL + "gc_invalidate/";
export const CUSTOM_REPORT_OPTIONS = baseURL + "get_all_custom_report/";
export const GC_DOWNLOAD = baseURL + "download_golden_copy_valid/";

//Logs
export const GET_LOGS_DETAIL = baseURL + "log_list/";

//Acquisition
export const GET_ACQUISITION_DETAIL =
  baseURL + "multipleca/get_merger_acquisition/";

//Settings
export const UPDATE_DATES = baseURL + "update_dates/";
export const VERIFY_TOKEN = baseURL + "verify_token/";

//Help
export const USER_GUIDE = baseURL + "user_guide/";

//dashboard
export const GET_DASHBOARD = baseURL + "get_dashboard_report_1/";
//export const GET_MATCHING_DASHBOARD = baseURL + "get_dashboard_report3/"
export const GET_MATCHING_DASHBOARD = baseURL + "get_dashboard_report_3/";
//export const GET_SUCCESS_DASHBOARD = baseURL + "get_dashboard_report4/"
export const GET_SUCCESS_DASHBOARD = baseURL + "get_dashboard_report_2/";
export const GET_SUMMARY_INFO_TABLE = baseURL + "get_dashboard_table1/";
export const GET_DASHOARD_TABLE2 = baseURL + "get_dashboard_table2/";
export const GET_DASHOARD_TABLE3 = baseURL + "get_dashboard_table3/";
export const GET_DASHOARD_TABLE5 = baseURL + "get_dashboard_table5/";

//Help
// export const GET_HELP = "http://13.126.186.254:8082/user_guide/";
export const GET_HELP = baseURL + "user_guide/";
//Consent Api
export const CONSENT_API = baseURL + "consent/";
