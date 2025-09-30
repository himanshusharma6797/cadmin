// import { useState } from "react";
import { useState, useCallback, useEffect } from "react";
import { Button, message, Modal, Spin, Upload, Table } from "antd";
// import "@/App.css";
import LayoutComponent from "@/components/Layout";
import {
  CheckOutlined,
  CloseOutlined,
  InboxOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import { PageHeader } from "@ant-design/pro-layout";
import { useLocation, useNavigate } from "react-router-dom";
import {
  downloadPostMethodApi,
  getMethodApi,
  postFileUploadApi,
  // postFileUploadApiMinimal,
  postMethodApi,
} from "@/utils/commonAxios";
import { useAuth } from "@/hooks/useAuth";
import {
  GET_BULK_MANUAL_CA_ID,
  POST_BULK_MANUAL_CA_UPLOAD,
  POST_BULK_MANUAL_CA_UPLOAD_VERIFY,
  // POST_DOWNLOAD_GC,
  POST_DOWNLOAD_INPUT_FILE,
  // POST_SECURITY_FILE_UPLOAD,
} from "@/api/endpoint/endpoints";
// import { useDateRangeStore } from "@/stores/dateRangeStore";
// import CommentView from "@/components/common/CommentView";
// import StatusComponent from "@/components/common/StatusComponent";
import { createStyles } from "antd-style";
import type { FullToken } from "antd-style";
import CommentInput from "@/components/common/CommentComponent";

const { Dragger } = Upload;

type Props = {};

interface ExtendedToken extends FullToken {
  antCls: string;
}

const useStyle = createStyles((utils) => {
  const { css, token } = utils as unknown as { css: any; token: ExtendedToken };
  const { antCls } = token;
  return {
    customTable: css`
      ${antCls}-table {
        ${antCls}-table-container {
          ${antCls}-table-body,
          ${antCls}-table-content {
            scrollbar-width: thin;
            scrollbar-color: #eaeaea transparent;
            scrollbar-gutter: stable;
          }
        }
      }
      .clickable-row {
        cursor: pointer;
        transition: background-color 0.2s ease;
        &:hover {
          background-color: #f5f5f5;
        }
      }
    `,
  };
});

const BulkCAUpload = ({}: Props) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [isSpinning, setIsSpinning] = useState<boolean>(false);

  // Upload states
  const [uploadForValue, setUploadForValue] = useState<string>("bulk_ca");
  const [fileToUpload, setFileToUpload] = useState<any>(null);
  const [isUpload, setIsUpload] = useState<boolean>(false);

  // Validation result states
  // const [validData, setValidData] = useState<any[]>([]);
  const [invalidData, setInvalidData] = useState<any[]>([]);
  const [filename, setFilename] = useState<string>("");

  // UI states
  const [showValidData, setShowValidData] = useState<boolean>(false);
  const [showNoBtn, setShowNoBtn] = useState<boolean>(true);
  const [showInvalidData, setShowInvalidData] = useState<boolean>(false);
  const [tableData, setTableData] = useState<any[]>([]);
  const [columns, setColumns] = useState<any[]>([]);
  const [tableDataInvalid, setTableDataInvalid] = useState<any[]>([]);
  const [columnsInvalid, setColumnsInvalid] = useState<any[]>([]);
  const [comments, setComments] = useState<string | undefined>("");
  const [urlValue, setUrlValue] = useState<string | undefined>("");

  // Modal states
  const [showOkModal, setShowOkModal] = useState<boolean>(false);
  const [displayMessage, setDisplayMessage] = useState<string>("");
  const [displayTitle, setDisplayTitle] = useState<string>("");
  const [responseStatus, setResponseStatus] = useState<string>("");

  const [messageApi, contextHolder] = message.useMessage();
  const [, contextHolder2] = Modal.useModal();
  const { styles } = useStyle();
  // const { startDate, endDate } = useDateRangeStore();
  const location = useLocation();

  const warning = (msg: string) => {
    messageApi.open({
      type: "warning",
      content: msg,
    });
  };
  const error = (msg: string) => {
    messageApi.open({
      type: "error",
      content: msg,
    });
  };
  const success = (msg: string) => {
    messageApi.open({
      type: "success",
      content: msg,
    });
  };

  useEffect(() => {
    if (location?.state?.record.id) {
      setIsUpload(true);
      setShowNoBtn(false);
      fetchData(location.state.record.id);
    }
  }, []);

  const fetchData = async (id: number): Promise<void> => {
    try {
      setIsSpinning(true);

      const response = await getMethodApi(GET_BULK_MANUAL_CA_ID + id, {});

      if (response.status === 200) {
        console.log("API Response received:", response.data);

        if (!response.data || typeof response.data !== "object") {
          warning("Invalid data received from server");
          return;
        }
        const validData = response.data.data.ReferenceData;
        setShowValidData(true);
        const newTableData = createTableData(validData);
        console.log(newTableData);
        setTableData(newTableData);
        setComments(response.data.comments[0].comment);
        setUrlValue(response.data.comments[0].comment_url);
        // setDataLoaded(true);
      } else {
        console.error("API returned non-200 status:", response.status);
        handleApiError(response);
      }
    } catch (error) {
      console.error("Error in fetchDataWithParams:", error);
      warning("Failed to fetch data. Please try again.");
    } finally {
      setIsSpinning(false);
    }
  };

  // Radio button change handler - Not needed for bulk CA
  // const onRadioChange = (e: any) => {
  //   setUploadForValue(e.target.value);
  // };

  // Upload file handler
  function uploadFile(options: any) {
    const { onSuccess, onError, file } = options;
    console.log("File selected:", file);
    console.log("error:", onError);
    setFileToUpload(file);
    onSuccess("OK");
  }

  // Upload props configuration
  const uploadProps = {
    name: "file",
    multiple: false,
    maxCount: 1,
    customRequest: uploadFile,
    onChange(info: any) {
      const { status } = info.file;
      if (status === "done") {
        success(`${info.file.name} file uploaded successfully.`);
      } else if (status === "error") {
        error(`${info.file.name} file upload failed.`);
      }
    },
    onRemove(e: any) {
      if (!e.error) {
        setFileToUpload(null);
      }
    },
  };

  // Create table data - use useCallback to prevent recreation on every render
  const createTableData = useCallback((tableValues: any[]) => {
    if (!tableValues || tableValues.length === 0) return [];

    const keys = Object.keys(tableValues[0]);
    const newColumns = createColumns(keys);
    setColumns(newColumns);
    setColumnsInvalid(newColumns);

    return tableValues.map((dataObj, index) => {
      const obj: { [key: string]: any } = { key: index };
      keys.forEach((key) => {
        obj[key] = dataObj[key];
      });
      return obj;
    });
  }, []);

  // Create columns - use useCallback
  const createColumns = useCallback((columnValues: string[]) => {
    return columnValues.map((columnValue) => {
      return {
        title: () => {
          return (
            <div style={{ color: "#617292" }}>{columnValue.toUpperCase()}</div>
          );
        },
        dataIndex: columnValue,
        key: columnValue,
        sorter: (a: any, b: any) =>
          typeof a[columnValue] === "string"
            ? a[columnValue].localeCompare(b[columnValue])
            : a[columnValue] - b[columnValue],
        ellipsis: true,
      };
    });
  }, []);

  // Handle API error - use useCallback to prevent recreation
  const handleApiError = useCallback(
    (response: any) => {
      if (response.status === 401) {
        messageApi.open({
          type: "warning",
          content: "Session Expired",
        });
        setTimeout(() => logout(), 2000);
      } else if (response.status === 408) {
        messageApi.open({
          type: "warning",
          content: "Token Expired",
        });
        navigate("/");
      } else {
        messageApi.open({
          type: "warning",
          content: "An unexpected error occurred",
        });
      }
    },
    [messageApi, logout, navigate]
  );

  // Validate file handler
  const callValidateFile = async () => {
    if (!fileToUpload) {
      warning("Please select a file first");
      return;
    }

    setIsSpinning(true);

    try {
      const response = await postFileUploadApi(
        POST_BULK_MANUAL_CA_UPLOAD_VERIFY,
        fileToUpload,
        {
          "form-request_type": uploadForValue,
        }
      );

      if (response.status === 200) {
        const responseData = response.data;

        if (responseData.status === "SUCCESS") {
          setIsUpload(true);
          setFilename(responseData.Valid_file_path || fileToUpload.name);

          // Set validation results - check for both possible response formats
          const validData = responseData.Valid_Data || responseData.valid_data;
          const invalidDataResponse =
            responseData.Invalid_Data || responseData.Invalid_data;

          if (validData && validData.length > 0) {
            setShowValidData(true);
            const newTableData = createTableData(validData);
            console.log(newTableData);
            setTableData(newTableData);
          }

          if (invalidDataResponse && invalidDataResponse.length > 0) {
            const newTableData = createTableData(invalidDataResponse);
            setTableDataInvalid(newTableData);
            setInvalidData(invalidDataResponse);
            setShowInvalidData(true);
          } else {
            setInvalidData([]);
            setShowInvalidData(false);
          }

          success("File validated successfully");
        } else {
          setDisplayTitle(responseData.status || "Validation Error");
          setDisplayMessage(responseData.message || "File validation failed");
          setResponseStatus(responseData.status);
          setShowOkModal(true);
        }
      } else {
        handleApiError(response);
      }
    } catch (error: any) {
      console.error("Validation error:", error);

      // Enhanced error handling
      if (error.message && error.message.includes("Access token is required")) {
        error("Please log in again");
      } else if (error.code === "ERR_NETWORK") {
        error("Network error. Please check your connection and try again.");
      } else if (error.response) {
        handleApiError(error.response);
      } else if (error.message && error.message.includes("timeout")) {
        error("Request timeout. Please try again with a smaller file.");
      } else {
        error("File validation failed. Please try again.");
      }
    } finally {
      setIsSpinning(false);
    }
  };

  // Submit final data
  const submitBulkCAData = async () => {
    const submitParams = {
      upload_file: filename,
      comment: comments,
      comment_url: [urlValue],
      state: uploadForValue,
      usermail_id: localStorage.getItem("email") || "admin@indxx.com",
      role: localStorage.getItem("role") || "Admin",
    };

    if (!comments || comments.trim() === "") {
      warning("Please enter a comment before proceeding.");
      return;
    }

    setIsSpinning(true);
    try {
      const response = await postMethodApi(
        POST_BULK_MANUAL_CA_UPLOAD,
        submitParams
      );

      if (response.status === 201) {
        const responseData = response.data;
        setDisplayMessage(responseData.message);
        setDisplayTitle(responseData.title);
        setResponseStatus(responseData.status);
        setShowOkModal(true);
      } else {
        handleApiError(response);
      }
    } catch (error: any) {
      console.error("Submit error:", error);
      if (error.response) {
        handleApiError(error.response);
      } else {
        error("Submission failed. Please try again.");
      }
    } finally {
      setIsSpinning(false);
    }
  };

  // Download invalid file
  const downloadInvalidFile = async () => {
    try {
      setIsSpinning(true);
      const response = await downloadPostMethodApi(POST_DOWNLOAD_INPUT_FILE, {
        file: filename,
      });

      if (response.status === 200 && response.data instanceof Blob) {
        const url = window.URL.createObjectURL(response.data);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `invalid_${filename}`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);

        success("Invalid data file downloaded successfully!");
      }
    } catch (errors) {
      console.error("Download error:", errors);
      error("Failed to download file. Please try again.");
    } finally {
      setIsSpinning(false);
    }
  };

  // Reset states
  const resetStates = () => {
    setFileToUpload(null);
    setIsUpload(false);
    // setValidData([]);
    setInvalidData([]);
    setTableData([]);
    setColumns([]);
    setUploadForValue("bulk_ca");
    setShowValidData(false);
    setShowInvalidData(false);
    setComments("");
  };

  const handleOkClick = () => {
    setShowOkModal(false);
    if (responseStatus === "SUCCESS") {
      resetStates();
      navigate("/manual-ca/bulk-ca");
    }
  };

  const handleCancelClick = () => {
    resetStates();
    navigate("/manual-ca/bulk-ca");
  };

  return (
    <>
      <LayoutComponent>
        {contextHolder}
        {contextHolder2}

        <Spin spinning={isSpinning} size="small">
          <div>
            <PageHeader
              title={showValidData ? "Bulk CA Management" : "Bulk CA Upload"}
              subTitle={showValidData ? "Bulk CA Processing" : ""}
              onBack={() => {
                resetStates();
                navigate("/manual-ca/bulk-ca");
              }}
              className="containerAfterHeader formHeader"
              extra={[
                invalidData.length > 0 ? (
                  <div className="">
                    <p
                      className="errorDescription"
                      style={{ color: "#d32525ff", fontSize: "17px" }}
                    >
                      {invalidData.length} Errors Found
                    </p>
                  </div>
                ) : null,

                // Cancel Button
                <Button
                  key="cancel-btn"
                  type="dashed"
                  className="reload-btn ML20"
                  onClick={handleCancelClick}
                >
                  <CloseOutlined /> Cancel
                </Button>,

                // Validate Button - show before validation
                !isUpload && (
                  <Button
                    key="validate-btn"
                    type="dashed"
                    className="reload-btn ML20"
                    onClick={callValidateFile}
                    disabled={fileToUpload === null || invalidData.length > 0}
                  >
                    <CheckOutlined /> Validate
                  </Button>
                ),

                // Submit Button - show after validation for valid data
                showValidData && showNoBtn ? (
                  <Button
                    key="submit-btn"
                    type="dashed"
                    className="reload-btn ML20"
                    onClick={submitBulkCAData}
                  >
                    <CheckOutlined /> Submit
                  </Button>
                ) : null,

                // Download Button - show for invalid data
                showInvalidData ? (
                  <Button
                    key="download-btn"
                    type="dashed"
                    className="reload-btn ML20"
                    onClick={downloadInvalidFile}
                  >
                    <DownloadOutlined /> Download
                  </Button>
                ) : null,
                !showValidData && (
                  <div className="pageDescriptionTable" key="page-description">
                    Upload multiple CAs at once.
                  </div>
                ),
                showValidData && (
                  <div
                    className="pageDescriptionTable auditStatusPending"
                    key="page-description"
                  >
                    Pending Action
                  </div>
                ),
              ]}
            />

            {/* Upload Section - hide after validation */}
            <div hidden={isUpload} className="P35 drag-container">
              <Dragger
                {...uploadProps}
                accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
              >
                <p className="ant-upload-drag-icon">
                  <InboxOutlined style={{ color: "white", fontSize: "48px" }} />
                </p>
                <p
                  className="ant-upload-text-upper"
                  style={{ fontSize: "16px" }}
                >
                  Drop your File Here Or Browse
                </p>
                <p className="ant-upload-text-lower" style={{ color: "#666" }}>
                  Only Xlsx format allowed
                </p>
              </Dragger>
            </div>

            {/* Valid Data Table */}
            {showValidData && (
              <div className="identifierSubmitValidDataContent">
                <Table
                  columns={columns}
                  dataSource={tableData}
                  className={styles.customTable}
                  rowSelection={{ type: "checkbox" }}
                  scroll={{ x: "max-content", y: 55 * 5 }}
                  pagination={{
                    defaultPageSize: 10,
                    showSizeChanger: invalidData.length > 5,
                    pageSizeOptions: ["5", "10", "20", "25", "50"],
                  }}
                />
              </div>
            )}

            {/* Invalid Data Error Section */}
            {showInvalidData && invalidData.length > 0 && (
              <div
                className="identifierUploadErrorContent"
                // style={{ padding: "20px 35px" }}
              >
                <Table
                  columns={columnsInvalid}
                  dataSource={tableDataInvalid}
                  className={styles.customTable}
                  rowSelection={{ type: "checkbox" }}
                  scroll={{ x: "max-content", y: 55 * 5 }}
                  pagination={{
                    defaultPageSize: 10,
                    showSizeChanger: invalidData.length > 5,
                    pageSizeOptions: ["5", "10", "20", "25", "50"],
                  }}
                />
              </div>
            )}

            {/* Comment Section - show after validation for valid data */}
            {showValidData && (
              <div>
                <CommentInput
                  author="Himanshu Sharma"
                  setCommentDataState={setComments}
                  title="Comments"
                  initialComment={comments}
                  disabled={true}
                />
                {/* <Input
                  disabled={false}
                  width={"350px"}
                  value={urlValue}
                  onChange={(e) => setUrlValue(e.target.value)}
                  className="link_input MT20"
                  placeholder="Reference Link..."
                /> */}
              </div>
            )}
          </div>
        </Spin>

        {/* Result Modal */}
        <Modal
          title={displayTitle}
          open={showOkModal}
          onOk={handleOkClick}
          onCancel={handleOkClick}
          footer={[
            <Button key="ok" type="primary" onClick={handleOkClick}>
              OK
            </Button>,
          ]}
        >
          <p>{displayMessage}</p>
        </Modal>
      </LayoutComponent>
    </>
  );
};

export default BulkCAUpload;
