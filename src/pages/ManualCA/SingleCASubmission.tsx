import React, { useState, useMemo, useEffect } from "react";
import {
  Button,
  Input,
  Form,
  InputNumber,
  DatePicker,
  Modal,
  Spin,
  message,
  Typography,
  Row,
  Col,
} from "antd";
import {
  ExclamationCircleOutlined,
  CheckOutlined,
  CloseOutlined,
  // EditOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { PageHeader } from "@ant-design/pro-layout";
import { useNavigate } from "react-router-dom";
import CommentInput from "@/components/common/CommentComponent";
import moment from "moment";
import _ from "lodash";
import { POST_SUBMIT_SINGLE_MANUAL_CA } from "@/api/endpoint/endpoints";
import { useAuth } from "@/hooks/useAuth";
import { postMethodApi } from "@/utils/commonAxios";
import { getFieldTypeFromName } from "./SingleCACreation";

const { TextArea } = Input;

interface SelectedRecord {
  [key: string]: any;
}

interface CAFieldMapping {
  ColumnName: string;
  Type: string;
  Required: boolean;
}

interface SingleCASubmissionProps {
  selectedRecord?: SelectedRecord;
  selectedGlobalCaId?: any;
  selectedCAType?: string;
  formFields?: string[];
  optionalFields?: string[];
  fieldMappings?: CAFieldMapping[];
  onBack?: () => void;
  isViewMode?: boolean;
  viewModeData?: any; // Add viewModeData prop
}

const SingleCASubmission: React.FC<SingleCASubmissionProps> = ({
  selectedRecord,
  selectedGlobalCaId,
  selectedCAType,
  formFields = [],
  optionalFields = [],
  fieldMappings: propFieldMappings = [],
  onBack,
  isViewMode = false,
  viewModeData, // Add viewModeData parameter
}) => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [comments, setComments] = useState<string | undefined>("");
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [referenceLink, setReferenceLink] = useState<string | undefined>("");
  const [messageApi, contextHolder] = message.useMessage();
  const [modal, modalContextHolder] = Modal.useModal();
  const { logout } = useAuth();
  const [isEditMode, setIsEditMode] = useState<boolean>(!isViewMode);

  // Memoize field mappings to prevent infinite loops
  const fieldMappings = useMemo((): CAFieldMapping[] => {
    if (propFieldMappings && propFieldMappings.length > 0) {
      return propFieldMappings;
    }

    const mappings: CAFieldMapping[] = [];

    formFields.forEach((fieldName) => {
      mappings.push({
        ColumnName: fieldName,
        Type: getFieldTypeFromName(fieldName),
        Required: true,
      });
    });

    optionalFields.forEach((fieldName) => {
      mappings.push({
        ColumnName: fieldName,
        Type: getFieldTypeFromName(fieldName),
        Required: false,
      });
    });

    if (!mappings.find((m) => m.ColumnName === "effective_date")) {
      mappings.push({
        ColumnName: "effective_date",
        Type: "D",
        Required: true,
      });
    }

    return mappings;
  }, [formFields, optionalFields, propFieldMappings]);

  // Memoize header dynamic keys
  const headerDynamicKeys = useMemo((): string[] => {
    if (selectedRecord) {
      return Object.keys(selectedRecord).filter(
        (key) => !['id',"key", "global_ca_id",'ca_type', 'audit_status', 'comment_url', 'modified_date', 'comment', 'effective_date'].includes(key)
      );
    }
    return [];
  }, [selectedRecord]);

  // Memoize all form fields to display
  const allFormFields = useMemo((): string[] => {
    const allFields = [...new Set([...formFields, ...optionalFields])];
    return allFields.filter(field => field !== "effective_date");
  }, [formFields, optionalFields]);

  // Populate form with existing data in view mode
  useEffect(() => {
    console.log('viewModeData',viewModeData);
    
    if (isViewMode && viewModeData) {
      const formData: any = {};
      const { formData: apiFormData, comments: apiComments } = viewModeData;
      
      console.log("Populating form with viewModeData:", viewModeData);
      
      // Set all form fields from API response
      Object.keys(apiFormData).forEach((fieldName) => {
        const value = apiFormData[fieldName];
        if (value !== undefined && value !== null) {
          if (getFormItemType(fieldName) === "D" && value) {
            formData[fieldName] = moment(value);
          } else {
            formData[fieldName] = value;
          }
        }
      });

      // Set comments and reference link if they exist
      if (apiComments && apiComments.length > 0) {
        const latestComment = apiComments[0]; // Get the latest comment
        const commentText = latestComment.comment || "";
        const referenceUrl = latestComment.comment_url && Array.isArray(latestComment.comment_url) && latestComment.comment_url.length > 0 
          ? latestComment.comment_url[0] 
          : "";
        
        setComments(commentText);
        setReferenceLink(referenceUrl);
        
        // Also set them in form fields
        formData.comments = commentText;
        formData.reference_link = referenceUrl;
      }

      form.setFieldsValue(formData);
      console.log("Form populated with:", formData);
    }
  }, [isViewMode, viewModeData, form]);

  const warning = (msg: string) => {
    messageApi.open({
      type: "warning",
      content: msg,
    });
  };

  const getFormItemType = (formName: string): string => {
    const mapping = fieldMappings.find((item) => item.ColumnName === formName);
    return mapping?.Type || "A";
  };

  const isFieldRequired = (formName: string): boolean => {
    if (formName === "effective_date") {
      return true;
    }

    if (formFields.includes(formName)) {
      return true;
    }

    if (optionalFields.includes(formName)) {
      return false;
    }

    const mapping = fieldMappings.find((item) => item.ColumnName === formName);
    if (mapping) {
      return mapping.Required;
    }

    return false;
  };

  const handleApiResponse = async (response: any) => {
    setIsSpinning(false);

    if (!response) {
      throw new Error("No response received from server");
    }

    const { status, data } = response;

    switch (status) {
      case 200:
      case 201:
        messageApi.success(
          data?.message || "Corporate Action submitted successfully!"
        );
        navigate("/manual-ca/single-ca");
        break;

      case 400:
        const validationMessage =
          data?.message || data?.error || "Invalid data submitted";
        messageApi.error(validationMessage);
        break;

      case 401:
        warning("Session Expired");
        setTimeout(() => logout(), 2000);
        break;

      case 403:
        messageApi.error("You don't have permission to perform this action");
        break;

      case 404:
        messageApi.error("The requested resource was not found");
        break;

      case 408:
        warning("Token Expired");
        navigate("/");
        break;

      case 422:
        const fieldErrors = data?.errors || {};
        if (Object.keys(fieldErrors).length > 0) {
          Object.entries(fieldErrors).forEach(([field, errors]) => {
            const errorList = Array.isArray(errors) ? errors : [errors];
            messageApi.error(`${field}: ${errorList.join(", ")}`);
          });
        } else {
          messageApi.error(data?.message || "Validation failed");
        }
        break;

      case 429:
        messageApi.error("Too many requests. Please try again later.");
        break;

      case 500:
      case 502:
      case 503:
      case 504:
        messageApi.error(
          "Server error. Please try again later or contact support."
        );
        break;

      default:
        const defaultMessage =
          data?.message || data?.error || "An unexpected error occurred";
        messageApi.error(defaultMessage);
        console.error(`Unexpected status code: ${status}`, data);
    }
  };

  const handleApiError = (response: any) => {
    if (response.status === 401) {
      warning("Session Expired");
      setTimeout(() => logout(), 2000);
    } else if (response.status === 408) {
      warning("Token Expired");
      navigate("/");
    } else {
      warning("An unexpected error occurred");
    }
  };

  const validateUrl = (url: string): boolean => {
    const pattern = /^(https?:\/\/)/;
    return pattern.test(url);
  };

  const handleSubmitForm = async () => {
    try {
      const mainFormValues = await form.validateFields();

      modal.confirm({
        title: "Submit Corporate Action",
        content: "Are you sure you want to submit this Corporate Action?",
        icon: <ExclamationCircleOutlined className="" />,
        centered: true,
        onOk: async () => {
          setIsSpinning(true);

          try {
            const possibleIdFields = [
              "global_ca_id",
              "global_security_id",
              "ca_id",
              "security_id",
              "id",
              "index",
              "parent_index",
              "external_index",
            ];

            let globalSecurityId = selectedGlobalCaId;

            if (!globalSecurityId && selectedRecord) {
              for (const fieldName of possibleIdFields) {
                if (selectedRecord[fieldName]) {
                  globalSecurityId = selectedRecord[fieldName];
                  console.log(
                    `Found ID in field "${fieldName}":`,
                    globalSecurityId
                  );
                  break;
                }
              }
            }

            if (!globalSecurityId) {
              messageApi.error(
                `No security ID found. Available fields: ${
                  selectedRecord
                    ? Object.keys(selectedRecord).join(", ")
                    : "None"
                }`
              );
              setIsSpinning(false);
              return;
            }

            const formResponse: any = {
              global_security_id: globalSecurityId,
              role: "Analyst",
              flag: "A",
              audit_status: "Pending",
              comment: comments,
              ca_type: selectedCAType,
              usermail_id: "analyst@example.com",
              comment_url: [referenceLink],
            };

            if (!comments) {
              messageApi.error("Add a valid Comment.");
              setIsSpinning(false);
              return;
            }
            if ((referenceLink ?? "").length > 0 && !validateUrl(referenceLink ?? "")) {
              messageApi.error("Add a valid Reference Link.");
              setIsSpinning(false);
              return;
            }

            Object.keys(mainFormValues).forEach((key) => {
              const fieldType = getFormItemType(key);
              if (fieldType === "D") {
                if (mainFormValues[key]) {
                  formResponse[key] = moment(mainFormValues[key]).format(
                    "YYYY-MM-DD"
                  );
                }
              } else {
                formResponse[key] = mainFormValues[key];
              }
            });

            const response = await postMethodApi(
              POST_SUBMIT_SINGLE_MANUAL_CA,
              formResponse
            );

            await handleApiResponse(response);
          } catch (error: any) {
            console.error("Submission error:", error);
            setIsSpinning(false);

            if (error?.response) {
              handleApiError(error.response);
            } else if (error?.request) {
              messageApi.error(
                "Network error. Please check your connection and try again."
              );
            } else {
              const errorMessage =
                error instanceof Error
                  ? error.message
                  : "Failed to submit Corporate Action";
              messageApi.error(errorMessage);
            }
          }
        },
      });
    } catch (validationError: any) {
      console.error("Form validation error:", validationError);
      messageApi.error("Please fill in all required fields");
    }
  };

  const handleToggleEditMode = () => {
    setIsEditMode(!isEditMode);
  };

  const renderFormField = (fieldName: string) => {
    const required = isFieldRequired(fieldName);
    const fieldType = getFormItemType(fieldName);
    const disabled = isViewMode && !isEditMode; // Simply disable when in view mode but not edit mode

    const commonProps = {
      style: { width: "100%" },
      placeholder: `Enter ${fieldName.replace(/_/g, " ")}`,
      disabled,
    };

    switch (fieldType) {
      case "D":
        return (
          <Form.Item
            label={fieldName.replace(/_/g, " ")}
            name={fieldName}
            className="formItem MB30"
            rules={[
              {
                required,
                message: `${fieldName.replace(/_/g, " ")} is required`,
              },
            ]}
          >
            <DatePicker
              {...commonProps}
              className="formDatePicker"
              format="YYYY-MM-DD"
              placeholder={`Select ${fieldName.replace(/_/g, " ")}`}
            />
          </Form.Item>
        );

      case "N":
        return (
          <Form.Item
            label={fieldName.replace(/_/g, " ")}
            name={fieldName}
            className="formItem"
            rules={[
              {
                required,
                message: `${fieldName.replace(/_/g, " ")} is required`,
              },
              {
                type: "number",
                min: 0,
                message: "Value must be a positive number",
              },
            ]}
          >
            <InputNumber className="formItemInput" {...commonProps} min={0} />
          </Form.Item>
        );

      case "S":
        return (
          <Form.Item
            label={fieldName.replace(/_/g, " ")}
            name={fieldName}
            className="formItem"
            rules={[
              {
                required,
                message: `${fieldName.replace(/_/g, " ")} is required`,
              },
              {
                pattern: /^[a-zA-Z\s]+$/,
                message: "Only alphabetic characters allowed",
              },
            ]}
          >
            <Input className="formItemInput" {...commonProps} />
          </Form.Item>
        );

      case "A":
      default:
        return (
          <Form.Item
            label={fieldName.replace(/_/g, " ")}
            name={fieldName}
            className="formItem"
            rules={[
              {
                required,
                message: `${fieldName.replace(/_/g, " ")} is required`,
              },
            ]}
          >
            {fieldName.toLowerCase().includes("description") ? (
              <TextArea
                rows={3}
                {...commonProps}
                className="formItemInput"
                placeholder={`Enter ${fieldName.replace(/_/g, " ")}`}
              />
            ) : (
              <Input className="formItemInput" {...commonProps} />
            )}
          </Form.Item>
        );
    }
  };

  const renderEffectiveDateField = () => {
    const isReadOnly = isViewMode && !isEditMode;

    // if (isReadOnly) {
    //   const value = selectedRecord?.effective_date;
    //   return (
    //     <div style={{ marginBottom: "24px" }}>
    //       <Typography.Text strong style={{ display: "block", marginBottom: "8px" }}>
    //         EFFECTIVE DATE <span style={{ color: "red" }}>*</span>
    //       </Typography.Text>
    //       <div style={{ 
    //         padding: "8px 12px", 
    //         border: "1px solid #d9d9d9", 
    //         borderRadius: "6px",
    //         backgroundColor: "#f5f5f5",
    //         color: "#000"
    //       }}>
    //         {value ? moment(value).format("YYYY-MM-DD") : "-"}
    //       </div>
    //     </div>
    //   );
    // }

    return (
      <Form.Item
        label="Effective Date"
        name="effective_date"
        className="formItem MB30"
        rules={[
          {
            required: true,
            message: "Effective Date is required",
          },
        ]}
      >
        <DatePicker
          style={{ width: "100%" }}
          className="formDatePicker"
          format="YYYY-MM-DD"
          value={
            form.getFieldValue("effective_date")
              ? moment(form.getFieldValue("effective_date"))
              : undefined
          }
          placeholder="Select Effective Date"
          disabled={isReadOnly}
        />
      </Form.Item>
    );
  };

  const renderHeaderInfo = () => {
    if (!selectedRecord) {
      return (
        <div className="DF FG20 PL20 PR20 MT10 PB10">
          <Typography.Text type="secondary" style={{ color: "#fff" }}>
            No record selected
          </Typography.Text>
        </div>
      );
    }

    return (
      <div className="DF FWW FG20 PL20 PR20 MT10 PB10">
        {headerDynamicKeys.map((key) => (
          <div key={key}>
            <div className="detailsSingleCAHeader DF AIC JCC FG10">
              <Typography.Text
                type="secondary"
                style={{ fontSize: "16px", display: "block", color: "#fff" }}
              >
                {key.replace(/_/g, " ").toUpperCase()}:{" "}
              </Typography.Text>
              <Typography.Text
                strong
                style={{ fontSize: "14px", color: "#fff" }}
              >
                {" "}
                {selectedRecord[key] || "-"}
              </Typography.Text>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderCommentSection = () => {
    // const isReadOnly = isViewMode && !isEditMode;

    // if (isReadOnly) {
    //   return (
    //     <div className="ML1 MB1 MR20 MB2">
    //       <Typography.Text strong style={{ display: "block", marginBottom: "8px" }}>
    //         COMMENTS
    //       </Typography.Text>
    //       <div style={{ 
    //         padding: "8px 12px", 
    //         border: "1px solid #d9d9d9", 
    //         borderRadius: "6px",
    //         backgroundColor: "#f5f5f5",
    //         minHeight: "80px",
    //         color: "#000"
    //       }}>
    //         {comments || "No comments"}
    //       </div>
    //     </div>
    //   );
    // }

    return (
      <div className="MB20">
        <CommentInput
          author="Himanshu Sharma"
          setCommentDataState={setComments}
          title="Comments"
          initialComment={comments}
          noMarginTop={true}
        />
      </div>
    );
  };

  const renderReferenceLinkSection = () => {
    // const isReadOnly = isViewMode && !isEditMode;

    // if (isReadOnly) {
    //   return (
    //     <div className="ML1 MB1 MR20">
    //       <Typography.Text strong style={{ display: "block", marginBottom: "8px" }}>
    //         REFERENCE LINK
    //       </Typography.Text>
    //       <div style={{ 
    //         padding: "8px 12px", 
    //         border: "1px solid #d9d9d9", 
    //         borderRadius: "6px",
    //         backgroundColor: "#f5f5f5",
    //         color: "#000"
    //       }}>
    //         {referenceLink ? (
    //           <a href={referenceLink} target="_blank" rel="noopener noreferrer">
    //             {referenceLink}
    //           </a>
    //         ) : "No reference link"}
    //       </div>
    //     </div>
    //   );
    // }

    return (
      <div className="MB1">
        <div className="DF AIC FG16 IStretchF">
          <Input
            disabled={false}
            width={"350px"}
            className="link_input"
            placeholder="Reference Link..."
            value={referenceLink}
            onChange={(e) => setReferenceLink(e.target.value)}
          />
        </div>
      </div>
    );
  };

  // Show loading or error state if no required data
  if (!selectedRecord && !selectedGlobalCaId) {
    return (
      <div style={{ padding: "24px", textAlign: "center" }}>
        <Typography.Title level={4} type="secondary">
          No record selected. Please go back and select a record.
        </Typography.Title>
        <Button onClick={onBack || (() => navigate(-1))}>Go Back</Button>
      </div>
    );
  }

  const getPageTitle = () => {
    const action = isViewMode ? (isEditMode ? "Edit" : "View") : "Create";
    return `${action} ${selectedCAType || "Corporate Action"} - ${
      selectedRecord?.name || "Unknown"
    }`;
  };

  const getPageHeaderExtras = () => {
    const extras = [
      <Button
        key="cancel"
        type="dashed"
        icon={<CloseOutlined />}
        className="reload-btn ML20"
        onClick={() => navigate("/manual-ca/single-ca")}
      >
        {isViewMode ? "Close" : "Cancel"}
      </Button>,
    ];

    // if (isViewMode && !isEditMode) {
    //   extras.unshift(
    //     <Button
    //       key="edit"
    //       type="dashed"
    //       className="reload-btn ML20"
    //       icon={<EditOutlined />}
    //       onClick={handleToggleEditMode}
    //     >
    //       Edit
    //     </Button>
    //   );
    // }

    if (isViewMode && isEditMode) {
      extras.unshift(
        <Button
          key="view"
          type="dashed"
          className="reload-btn ML20"
          icon={<EyeOutlined />}
          onClick={handleToggleEditMode}
        >
          View Mode
        </Button>
      );
    }

    if (!isViewMode || isEditMode) {
      extras.unshift(
        <Button
          key="submit"
          type="dashed"
          className="reload-btn ML20"
          icon={<CheckOutlined />}
          onClick={handleSubmitForm}
        >
          {isViewMode ? "Update CA" : "Submit CA"}
        </Button>
      );
    }

    const statusText = isViewMode 
      ? (isEditMode ? "Edit Mode" : "View Mode")
      : "Pending Action";
    
    extras.push(
      <div
        className={`pageDescriptionTable ${!isViewMode ? 'auditStatusPending' : ''}`}
        key="page-description"
      >
        {statusText}
      </div>
    );

    return extras;
  };

  return (
    <div>
      {contextHolder}
      {modalContextHolder}
      <Spin spinning={isSpinning} size="small">
        <PageHeader
          title={getPageTitle()}
          onBack={onBack || (() => navigate(-1))}
          className="containerAfterHeader formHeader"
          extra={getPageHeaderExtras()}
        />

        <div style={{ padding: "24px" }} className="drag-container">
          {renderHeaderInfo()}

          <div
            style={{
              height: "2px",
              background: "rgba(245, 247, 250, 0.2)",
            }}
            className="M20 MB30"
          ></div>

          <Row gutter={24} className="MT20">
            <Col xs={24} lg={24}>
              <Form form={form} layout="vertical" scrollToFirstError>
                <Row gutter={24}>
                  <Col xs={8} md={8}>
                    {renderEffectiveDateField()}
                  </Col>
                  
                  {allFormFields.map((fieldName) => (
                    <Col xs={8} md={8} key={fieldName}>
                      {renderFormField(fieldName)}
                    </Col>
                  ))}
                
                </Row>
                    {renderCommentSection()}
                    {renderReferenceLinkSection()}
              </Form>
            </Col>
          </Row>

          {/* Remove the separate comment and reference sections - they're now part of the form */}
        </div>
      </Spin>
    </div>
  );
};

export default SingleCASubmission;