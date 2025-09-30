// import { useState } from "react";
import { useState, useCallback } from "react";
import { Button, message, Modal, Spin, Upload, Radio, Table } from "antd";
// import "@/App.css";
import LayoutComponent from "@/components/Layout";
import {
  CheckOutlined,
  CloseOutlined,
  InboxOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import { PageHeader } from "@ant-design/pro-layout";
import { useNavigate } from "react-router-dom";
import {
  downloadPostMethodApi,
  postFileUploadApi,
  // postFileUploadApiMinimal,
  postMethodApi,
} from "@/utils/commonAxios";
import { useAuth } from "@/hooks/useAuth";
import {
  // POST_DOWNLOAD_GC,
  POST_DOWNLOAD_INPUT_FILE,
  POST_SECURITY_FILE_UPLOAD,
  POST_SUBMIT_SECURITY_ADD_DELETE_REQUEST,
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

const IdentifierManagementUpload = ({}: Props) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [isSpinning, setIsSpinning] = useState<boolean>(false);

  // Upload states
  const [uploadForValue, setUploadForValue] = useState<string>("addition");
  const [fileToUpload, setFileToUpload] = useState<any>(null);
  // const [fileToUploaded, setFileToUploaded] = useState<string>("");
  const [isRadio, setIsRadio] = useState<boolean>(false);
  const [isUpload, setIsUpload] = useState<boolean>(false);

  // Validation result states
  // const [validData, setValidData] = useState<any[]>([]);
  const [invalidData, setInvalidData] = useState<any[]>([]);
  const [filename, setFilename] = useState<string>("");
  const [fileList, setFileList] = useState([]);

  // UI states
  const [showValidData, setShowValidData] = useState<boolean>(false);
  const [showInvalidData, setShowInvalidData] = useState<boolean>(false);
  const [proceedWithValidData, setProceedWithValidData] =
    useState<boolean>(false); // NEW STATE
  const [tableData, setTableData] = useState<any[]>([]);
  const [columns, setColumns] = useState<any[]>([]);
  const [tableDataInvalid, setTableDataInvalid] = useState<any[]>([]);
  const [columnsInvalid, setColumnsInvalid] = useState<any[]>([]);
  const [comments, setComments] = useState<string | undefined>("");

  // Modal states
  const [showOkModal, setShowOkModal] = useState<boolean>(false);
  const [displayMessage, setDisplayMessage] = useState<string>("");
  const [displayTitle, setDisplayTitle] = useState<string>("");
  const [responseStatus, setResponseStatus] = useState<string>("");

  const [messageApi, contextHolder] = message.useMessage();
  const [, contextHolder2] = Modal.useModal();
  const { styles } = useStyle();
  // const { startDate, endDate } = useDateRangeStore();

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

  // Radio button change handler
  const onRadioChange = (e: any) => {
    setUploadForValue(e.target.value);
  };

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
    fileList,
    onChange(info: any) {
      setFileList(info.fileList);
      const { status } = info.file;
      if (status === "done") {
        success(`${info.file.name} file uploaded successfully.`);
      } else if (status === "error") {
        error(`${info.file.name} file upload failed.`);
      }
    },
    onRemove(e: any) {
      if (!e.error) {
        setFileList([]);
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
        sorter: (a: any, b: any) => {
          const valA = a[columnValue];
          const valB = b[columnValue];

          if (typeof valA === "number" && typeof valB === "number") {
            return valA - valB;
          }

          return String(valA).localeCompare(String(valB));
        },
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

    if (!uploadForValue) {
      warning("Please select upload type");
      return;
    }

    setIsSpinning(true);

    try {
      const response = await postFileUploadApi(
        POST_SECURITY_FILE_UPLOAD,
        fileToUpload,
        {
          "form-request_type": uploadForValue,
        }
      );

      if (response.status === 200) {
        const responseData = response.data;

        if (responseData.status === "SUCCESS") {
          setIsUpload(true);
          setIsRadio(true);
          setFilename(responseData.filename);
          // setFileToUploaded(responseData.filename)
          // Set validation results
          if (responseData.Valid_Data && responseData.Valid_Data.length > 0) {
            // setValidData(responseData.Valid_Data);
            const newTableData = createTableData(responseData.Valid_Data);
            console.log(newTableData);
            setTableData(newTableData);

            // If there's no invalid data, directly show valid data
            if (
              !responseData.Invalid_Data ||
              responseData.Invalid_Data.length === 0
            ) {
              setShowValidData(true);
              setProceedWithValidData(true);
            }
          }

          if (
            responseData.Invalid_Data &&
            responseData.Invalid_Data.length > 0
          ) {
            const newTableData = createTableData(responseData.Invalid_Data);
            setTableDataInvalid(newTableData);
            setInvalidData(responseData.Invalid_Data);
            setShowInvalidData(true);
            setShowValidData(false); // Hide valid data initially if there are errors
            setProceedWithValidData(false);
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
        console.log("An unexpected error occurred", response);

        // handleApiError(response);
      }
    } catch (error: any) {
      console.error("Validation error:", error);
      if (error.response.data.status === "FAIL") {
        messageApi.open({
          type: "warning",
          content:
            error.response.data.status + " - " + error.response.data.message,
        });
        return;
      }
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

  // NEW FUNCTION: Proceed with valid data after handling invalid data
  const proceedWithValid = () => {
    setShowInvalidData(false);
    setShowValidData(true);
    setProceedWithValidData(true);
  };

  // Submit final data
  const submitIdentifierData = async () => {
    const submitParams = {
      file: filename,
      comment: comments,
      state: uploadForValue,
      usermail_id: localStorage.getItem("email") || "admin@indxx.com",
      role: localStorage.getItem("role") || "Analyst",
    };

    if (!comments || comments.trim() === "") {
      warning("Please enter a comment before proceeding.");
      return;
    }

    setIsSpinning(true);
    try {
      const response = await postMethodApi(
        POST_SUBMIT_SECURITY_ADD_DELETE_REQUEST,
        submitParams
      );

      if (response.status === 200) {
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
    setIsRadio(false);
    // setValidData([]);
    setInvalidData([]);
    setTableData([]);
    setColumns([]);
    setUploadForValue("addition");
    setShowValidData(false);
    setShowInvalidData(false);
    setProceedWithValidData(false); // RESET NEW STATE
    setComments("");
  };

  const handleOkClick = () => {
    setShowOkModal(false);
    if (responseStatus === "SUCCESS") {
      resetStates();
      navigate("/identifier-management");
    }
  };

  const handleCancelClick = () => {
    resetStates();
    navigate("/identifier-management");
  };

  return (
    <>
      <LayoutComponent>
        {contextHolder}
        {contextHolder2}

        <Spin spinning={isSpinning} size="small">
          <div>
            <PageHeader
              title={
                showValidData ? "Identifier Management" : "Identifier Upload"
              }
              subTitle={
                showValidData ? uploadForValue?.toLocaleUpperCase() : ""
              }
              onBack={() => {
                resetStates();
                navigate("/identifier-management");
              }}
              className="containerAfterHeader formHeader"
              extra={[
                // Show error count only when showing invalid data and not proceeding with valid data
                invalidData.length > 0 &&
                showInvalidData &&
                !proceedWithValidData ? (
                  <div className="" key="error-count">
                    <p
                      className="errorDescription"
                      style={{ color: "#d32525ff", fontSize: "17px" }}
                    >
                      {invalidData.length} Errors Found
                    </p>
                  </div>
                ) : (
                  // Radio Button Section - show when not showing invalid data or when proceeding with valid
                  !showInvalidData && (
                    <div className="" key="radio-section">
                      <Radio.Group
                        onChange={onRadioChange}
                        disabled={isRadio}
                        value={uploadForValue}
                      >
                        <Radio value="addition" className="MR20 radio-label">
                          File for Addition
                        </Radio>
                        <Radio value="deletion" className="radio-label">
                          File for Deletion
                        </Radio>
                      </Radio.Group>
                    </div>
                  )
                ),

                // Cancel Button - Always visible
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
                  >
                    <CheckOutlined /> Validate
                  </Button>
                ),

                // Download Button - show for invalid data (Level 1)
                showInvalidData && !proceedWithValidData ? (
                  <Button
                    key="download-btn"
                    type="dashed"
                    className="reload-btn ML20"
                    onClick={downloadInvalidFile}
                  >
                    <DownloadOutlined /> Download
                  </Button>
                ) : null,

                // Proceed Button - show after download for valid data (Bridge from Level 1 to Level 2)
                showInvalidData &&
                tableData.length > 0 &&
                !proceedWithValidData ? (
                  <Button
                    key="proceed-btn"
                    type="dashed"
                    className="reload-btn ML20"
                    onClick={proceedWithValid}
                  >
                    <CheckOutlined /> Proceed with Valid Data
                  </Button>
                ) : null,

                // Submit Button - show in Level 2 (after proceeding with valid data)
                showValidData && proceedWithValidData ? (
                  <Button
                    key="submit-btn"
                    type="dashed"
                    className="reload-btn ML20"
                    onClick={submitIdentifierData}
                  >
                    <CheckOutlined /> Submit
                  </Button>
                ) : null,

                !showValidData && !showInvalidData && (
                  <div className="pageDescriptionTable" key="page-description">
                    Upload & manage identifier files.
                  </div>
                ),
                showValidData && proceedWithValidData && (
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

            {/* Invalid Data Error Section - Level 1 */}
            {showInvalidData &&
              !proceedWithValidData &&
              invalidData.length > 0 && (
                <div className="identifierUploadErrorContent">
                  <Table
                    columns={columnsInvalid}
                    dataSource={tableDataInvalid}
                    className={`MB20 ${styles.customTable}`}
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

            {/* Valid Data Table - Level 2 */}
            {showValidData && proceedWithValidData && (
              <div className="identifierSubmitValidDataContent">
                <Table
                  columns={columns}
                  dataSource={tableData}
                  className={`MB20 ${styles.customTable}`}
                  rowSelection={{ type: "checkbox" }}
                  scroll={{ x: "max-content", y: 55 * 5 }}
                  pagination={{
                    defaultPageSize: 10,
                    showSizeChanger: tableData.length > 5,
                    pageSizeOptions: ["5", "10", "20", "25", "50"],
                  }}
                />
              </div>
            )}

            {/* Comment Section - show in Level 2 (after proceeding with valid data) */}
            {showValidData && proceedWithValidData && (
              <CommentInput
                author="Himanshu Sharma"
                setCommentDataState={setComments}
                title="Comments"
              />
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

export default IdentifierManagementUpload;
