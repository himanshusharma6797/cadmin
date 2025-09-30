// Dev
// const BaseUrl = "http://dev-client-backend-new-alb-668290333.ap-south-1.elb.amazonaws.com:8002/api/v1";
// const BaseUrl = "http://dev-client-delivery-lb-1960944287.ap-south-1.elb.amazonaws.com:8003";
const BaseUrl = "https://dev-client-delivery.indxx.com:8003";
// const BaseUrl = "https://d76635fe4fc6.ngrok-free.app";

// token validation
// export const POST_TOKEN_VALIDATION = BaseUrl + '/my-account/handle-token/'

// Dashboard
export const GET_DASHBOARD_COUNTS_SECTION = BaseUrl + '/get_dashboard_table1/'
export const GET_DASHBOARD_PENDING_TASKS = BaseUrl + '/get_dashboard_table3/'
export const GET_DASHBOARD_CA_TYPE = BaseUrl + '/get_dashboard_report_1/'
export const GET_DASHBOARD_CA_AUTO_APPROVED = BaseUrl + '/get_dashboard_report_2/'
export const GET_DASHBOARD_USER_MANAGED = BaseUrl + '/get_dashboard_report_3/'

// Exceptional Handling
export const GET_CA_TYPES = BaseUrl + '/get_ca_types/'
export const POST_GET_MASTER_CA = BaseUrl + '/exception/get_master_CA/'
export const POST_GET_MASTER_CA_DETAILS = BaseUrl + '/exception/get_CA_details/'
export const POST_GET_CA_MAP = BaseUrl + '/exception/get_CA_map/'
export const POST_APPROVE_MASTER_CA = BaseUrl + '/exception/approve_master_CA/'
export const POST_GET_SEARCH_OPTIONS = BaseUrl + '/exception/get_search_options/'

// Golden Copy
export const POST_GET_GC_CA = BaseUrl + '/get_goldencopy_CA/'
export const POST_DOWNLOAD_GC = BaseUrl + '/multipleca/download_golden_copy/'
export const POST_GET_CA_MANUAL_DETAILS = BaseUrl + '/get_CA_manual_details/'
export const POST_GC_INVALIDATE = BaseUrl + '/gc_invalidate/'
export const POST_GET_MASTER_CA_DETAILS_GC = BaseUrl + '/exception/get_CA_details/'

// Identifier Management
export const GET_IDENTIFIER_MANAGEMENT_SECURITIES = BaseUrl + '/identifiermanagement/get_all_security_add_delete_request/'
export const GET_DOWNLOAD_IDENTIFIER = BaseUrl + '/identifiermanagement/get_universe_securities/'
export const GET_DOWNLOAD_IDENTIFIER_TEMPLATE = BaseUrl + '/identifiermanagement/generate_template/'
export const POST_SECURITY_BY_ID = BaseUrl + '/identifiermanagement/get_security_request_details/'
export const POST_APPROVE_REJECT_SECURITY_FILE = BaseUrl + '/identifiermanagement/approve_security_file/'
export const POST_SECURITY_FILE_UPLOAD = BaseUrl + '/identifiermanagement/verify_security_input_file/'
export const POST_DOWNLOAD_INPUT_FILE = BaseUrl + '/identifiermanagement/download_input_file/'
export const POST_SUBMIT_SECURITY_ADD_DELETE_REQUEST = BaseUrl + '/identifiermanagement/submit_security_add_delete_request/'

// Manual CA - Single CA
export const GET_SINGLE_MANUAL_CA = BaseUrl + '/singlemanualca/get_single_manual_ca/'
export const POST_SEARCH_SECURITY = BaseUrl + '/singlemanualca/search_security/'
export const GET_CA_COLUMN_BY_CA_TYPE = BaseUrl + '/singlemanualca/get_ca_column_by_ca_type/'
export const POST_SUBMIT_SINGLE_MANUAL_CA = BaseUrl + '/singlemanualca/submit_single_manual_ca/'
export const POST_SINGLE_MANUAL_CA_DETAILS = BaseUrl + '/singlemanualca/single_manual_ca_details/'
export const POST_SINGLE_MANUAL_CA_REQUESTS = BaseUrl + '/singlemanualca/get_single_manual_ca_request/'

// Manual CA - Bulk CA
export const GET_BULK_MANUAL_CA_DOWNLOAD_TEMPLATE = BaseUrl + '/multiplemanualca/manualCaTemplate/'
export const GET_BULK_MANUAL_CA = BaseUrl + '/multiplemanualca/get_multiple_manual_CA/'
export const GET_BULK_MANUAL_CA_ID = BaseUrl + '/multiplemanualca/get_multiple_manual_CA/'
export const POST_BULK_MANUAL_CA_UPLOAD_VERIFY = BaseUrl + '/multiplemanualca/validate_manual_CA_input_file/'
export const POST_BULK_MANUAL_CA_UPLOAD = BaseUrl + '/multiplemanualca/upload_Multiple_CA/'

// Multiple CA
export const POST_MULTIPLE_CA = BaseUrl + '/multipleca/get_multiple_ca/'

// Bulk Approval
export const POST_BULK_APPROVAL = BaseUrl + '/bulk_approval/get-master-ca/'
export const POST_BULK_APPROVE_REJECT = BaseUrl + '/bulk_approval/bulk-approve-master-ca/'

// Audit Trail
export const GET_AUDIT_TRAIL = BaseUrl + '/audit-events/'
export const GET_DOWNLOAD_AUDIT_TRAIL_TEMPLATE = BaseUrl + '/audit-events/download/'


//MERGER AND ACQUISITIONS
export const GET_MERGER_ACQUISITIONS = BaseUrl + '/merger-acquisitions/'


// Logs
export const GET_LOGS_LIST = BaseUrl + '/log_list/'


//VENDOR DATA
export const GET_VENDOR_DATA_TEMPMLATE = BaseUrl + '/vendor-data/template/'
export const GET_VENDOR_DATA_RAW_CA = BaseUrl + '/vendor-data/download'
export const POST_VENDOR_DATA_FILE_UPLOAD = BaseUrl + '/vendor-data/upload/'