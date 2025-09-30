// import { useState } from "react";
import { useState, useCallback, useRef } from "react";
import { Button, message, Modal, Spin, Upload, Table, MenuProps, Dropdown } from "antd";
// import "@/App.css";
import LayoutComponent from "@/components/Layout";
import {
  CheckOutlined,
  CloseOutlined,
  InboxOutlined,
  DownloadOutlined,
  DownOutlined,
} from "@ant-design/icons";
import { PageHeader } from "@ant-design/pro-layout";
import { useNavigate } from "react-router-dom";
import {
  downloadGetMethodApi,
  // downloadPostMethodApi,
  postFileUploadApi,
  // postFileUploadApiMinimal,
  postMethodApi,
} from "@/utils/commonAxios";
import { useAuth } from "@/hooks/useAuth";
import {
  GET_VENDOR_DATA_RAW_CA,
  GET_VENDOR_DATA_TEMPMLATE,
  // POST_DOWNLOAD_GC,
  // POST_DOWNLOAD_INPUT_FILE,
  // POST_SECURITY_FILE_UPLOAD,
  POST_SUBMIT_SECURITY_ADD_DELETE_REQUEST,
  POST_VENDOR_DATA_FILE_UPLOAD,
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

const VendorData = ({ }: Props) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [isSpinning, setIsSpinning] = useState<boolean>(false);

  // Upload states
  // const [uploadForValue, setUploadForValue] = useState<string>("addition");
  const [fileToUpload, setFileToUpload] = useState<any>(null);
  // const [isRadio, setIsRadio] = useState<boolean>(false);
  const [isUpload, setIsUpload] = useState<boolean>(false);
  const [fileList, setFileList] = useState<any>([]);

  // Validation result states
  // const [validData, setValidData] = useState<any[]>([]);
  const [invalidData, setInvalidData] = useState<any[]>([]);
  const [filename, setFilename] = useState<string>("");

  // UI states
  const [showValidData, setShowValidData] = useState<boolean>(false);
  const [showInvalidData, setShowInvalidData] = useState<boolean>(false);
  const [tableData, setTableData] = useState<any[]>([]);
  const [columns, setColumns] = useState<any[]>([]);
  const [tableDataInvalid, setTableDataInvalid] = useState<any[]>([]);
  const [columnsInvalid, setColumnsInvalid] = useState<any[]>([]);
  const [comments, setComments] = useState<string | undefined>("");

  // Modal states
  const [showOkModal, setShowOkModal] = useState<boolean>(false);
  const [displayMessage, setDisplayMessage] = useState<string>("");
  const [displayTitle, setDisplayTitle] = useState<string>("");
  // const [responseStatus, setResponseStatus] = useState<string>("");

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
        sorter: (a: any, b: any) =>
          typeof a[columnValue] === "string"
            ? a[columnValue].localeCompare(b[columnValue])
            : a[columnValue] - b[columnValue],
        ellipsis: true,
      };
    });
  }, []);

  // Handle API error - use useCallback to prevent recreation
  const errorToastShown = useRef(false);

const handleApiError = useCallback(
  (response: any) => {
    if (response.status === 401) {
      if (!errorToastShown.current) {
        messageApi.open({
          type: "warning",
          content: "Session Expired",
        });
        errorToastShown.current = true;
        setTimeout(() => {
          logout();
          errorToastShown.current = false;
        }, 2000);
      }
    } else if (response.status === 408) {
      if (!errorToastShown.current) {
        messageApi.open({
          type: "warning",
          content: "Token Expired",
        });
        errorToastShown.current = true;
        navigate("/");
      }
    } else if (response.status === 400) {
      if (!errorToastShown.current) {
        messageApi.open({
          type: "error",
          content: `${response?.data.message}`,
        });
        errorToastShown.current = true;
        // Reset after some time if needed:
        setTimeout(() => {
          errorToastShown.current = false;
        }, 3000);
      }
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

    // if (!uploadForValue) {
    //   warning("Please select upload type");
    //   return;
    // }

    setIsSpinning(true);

    try {
      const response = await postFileUploadApi(
        POST_VENDOR_DATA_FILE_UPLOAD,
        fileToUpload
        // {
        //   "form-request_type": uploadForValue,
        // }
      );

      if (response.status === 200) {
        const responseData = response.data;

        if (responseData.status === "SUCCESS") {
          setIsUpload(true);
          // setIsRadio(true);
          setFilename(fileToUpload.name);

          // Set validation results
          if (responseData.Valid_Data && responseData.Valid_Data.length > 0) {
            // setValidData(responseData.Valid_Data);
            setShowValidData(true);
            const newTableData = createTableData(responseData.Valid_Data);
            console.log(newTableData);
            setTableData(newTableData);
          }

          if (
            responseData.Invalid_Data &&
            responseData.Invalid_Data.length > 0
          ) {
            const newTableData = createTableData(responseData.Invalid_Data);
            setTableDataInvalid(newTableData);
            setInvalidData(responseData.Invalid_Data);
            setShowInvalidData(true);
          } else {
            setInvalidData([]);
            setShowInvalidData(false);
          }

          success("File validated successfully");
        }
        else {
          setDisplayTitle(responseData.status || "Validation Error");
          setDisplayMessage(responseData.message || "File validation failed");
          // setResponseStatus(responseData.status);
          setShowOkModal(true);
        }
      }
      else if (response.status === 201) {
        const responseData = response.data;

        if (responseData.status === "SUCCESS") {
          setDisplayTitle(responseData.status || "Submitted");
          setDisplayMessage(responseData.message || "File submitted successfully.");
          // setResponseStatus(responseData.status);
          setShowOkModal(true);
        }
      }
      else {
        handleApiError(response);
      }
    } catch (error: any) {
      console.error("Validation error:", error);

      if(error.response?.status === 400){
        handleApiError(error.response);
      }

      // Enhanced error handling
      if (error.message && error.message.includes("Access token is required")) {
        error("Please log in again");
      } else if (error.code === "ERR_NETWORK") {
        error(
          "Network error. Please check your connection and try again."
        );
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
  const submitVendorData = async () => {
    const submitParams = {
      file: filename,
      comment: comments,
      // state: uploadForValue,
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
        // setResponseStatus(responseData.status);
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

  // Download template file
  const downloadtemplatefile = async () => {
    try {
      setIsSpinning(true);
      const response = await downloadGetMethodApi(GET_VENDOR_DATA_TEMPMLATE);


      if (response.status === 200 && response.data instanceof Blob) {
        const contentDisposition = response.headers["content-disposition"];
        let filename = `Vendor_Data_template.xlsx`;

        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
          if (filenameMatch && filenameMatch[1]) {
            filename = filenameMatch[1];
          }
        }

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();

        link.remove();
        window.URL.revokeObjectURL(url);

        message.success("File downloaded successfully!");
      } else {
        handleApiError(response);
      }


    } catch (errors) {
      console.error("Download error:", errors);
      error("Failed to download file. Please try again.");
    } finally {
      setIsSpinning(false);
    }
  };


  // Download RAW CA DATA file
  const downloadrawcadata = async (key: string) => {
    try {
      setIsSpinning(true);

      const response = await downloadGetMethodApi(GET_VENDOR_DATA_RAW_CA + `?vendor=${key}/`);


      if (response.status === 200 && response.data instanceof Blob) {
        const contentDisposition = response.headers["content-disposition"];
        let filename = `Vendor_Data_${key}_CA_DATA.xlsx`;

        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
          if (filenameMatch && filenameMatch[1]) {
            filename = filenameMatch[1];
          }
        }

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();

        link.remove();
        window.URL.revokeObjectURL(url);

        message.success("File downloaded successfully!");
      } else {
        handleApiError(response);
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
    // setIsRadio(false);
    // setValidData([]);
    setInvalidData([]);
    setTableData([]);
    setColumns([]);
    // setUploadForValue("addition");
    setShowValidData(false);
    setShowInvalidData(false);
    setComments("");
    setFileList([]);
  };

  const handleOkClick = () => {
    setShowOkModal(false);
    // if (responseStatus === "SUCCESS") {
    resetStates();
    // navigate("/identifier-management");
    // }
  };

  const handleCancelClick = () => {
    resetStates();
    // navigate("/identifier-management/upload");
  };


  const handleMenuClick: MenuProps['onClick'] = (e) => {
    console.log('click', e.key);
    if (e.key == "EDI") {
      downloadrawcadata("EDI")
    }
    else if (e.key == "FDS") {
      downloadrawcadata("FDS")
    }
  };


  const items: MenuProps['items'] = [
    {
      label: 'Download EDI CA Data',
      key: 'EDI',
      icon: <DownloadOutlined />,
      // className:"reload-btn",
    },
    {
      label: 'Download FDS CA Data',
      key: 'FDS',
      icon: <DownloadOutlined />,
    },
  ];

  const menuProps = {
    items,
    onClick: handleMenuClick,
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
                showValidData ? "Identifier Management" : "Vendor Data"
              }
              // subTitle={
              //   showValidData ? uploadForValue?.toLocaleUpperCase() : ""
              // }
              onBack={() => {
                resetStates();
                navigate(-1);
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
                ) :


                  <Dropdown.Button
                    menu={menuProps}
                    className="downloadDropDOwn"
                    key="Download-btn-dropdown"
                    icon={<DownOutlined />}
                    buttonsRender={([leftButton, rightButton]) => [
                      leftButton,
                      rightButton,
                    ]}
                  >
                    Download Raw CA Data
                  </Dropdown.Button>,

                <Button
                  key="download-btn"
                  type="dashed"
                  className="reload-btn ML20"
                  onClick={downloadtemplatefile}
                >
                  <DownloadOutlined /> Download Template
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
                    <CheckOutlined /> Submit
                  </Button>
                ),

                // Submit Button - show after validation for valid data
                showValidData ? (

                  <>
                                  // Cancel Button
                    <Button
                      key="cancel-btn"
                      type="dashed"
                      className="reload-btn ML20"
                      onClick={handleCancelClick}
                    >
                      <CloseOutlined /> Cancel
                    </Button>,

                    <Button
                      key="submit-btn"
                      type="dashed"
                      className="reload-btn ML20"
                      onClick={submitVendorData}
                    >
                      <CheckOutlined /> Submit
                    </Button>
                  </>
                ) : null,

                // Download Button - show for invalid data
                showInvalidData ? (
                  <>
                    {/* <Button
                    key="download-btn"
                    type="dashed"
                    className="reload-btn ML20"
                    onClick={downloadtemplatefile}
                    >
                    <DownloadOutlined /> Download
                  </Button>, */}
                    <Button
                      key="cancel-btn"
                      type="dashed"
                      className="reload-btn ML20"
                      onClick={handleCancelClick}
                    >
                      <CloseOutlined /> Cancel
                    </Button>,
                  </>
                ) : null,

                !showValidData && (
                  <div className="pageDescriptionTable" key="page-description">
                    Onboard new vendor CA data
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

export default VendorData;

