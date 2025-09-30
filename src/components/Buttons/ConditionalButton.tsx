import React from "react";
import { Button, Modal } from "antd";
import { ExclamationCircleOutlined } from "@ant-design/icons";

interface ConditionalActionButtonProps {
  type?: "primary" | "default" | "dashed" | "link" | "text";
  form: string;
  className?: string;
  stateOfTableActions: {
    update?: boolean;
    view?: boolean;
    role?: string;
  };
  status?: string;
  role?: string;
  formType: string;
  onClickSubmitButton: (action: "update" | "submit", formType: string) => void;
  buttonType: "update" | "submit";
}

const ConditionalActionButton: React.FC<ConditionalActionButtonProps> = ({
  type = "primary",
  form,
  className,
  stateOfTableActions,
  status,
  role,
  formType,
  onClickSubmitButton,
  buttonType,
}) => {
  const isUpdate = buttonType === "update";

  const shouldHide =
    (isUpdate &&
      (!stateOfTableActions?.update ||
        stateOfTableActions?.role === "Admin" ||
        status === "Inactive" ||
        role === "Admin")) ||
    (!isUpdate && (stateOfTableActions?.update || role === "Admin"));

  const visibilityStyle =
    !isUpdate && stateOfTableActions?.view ? "hidden" : undefined;

  const handleClick = () => {
    Modal.confirm({
      title: "Confirm",
      centered: true,
      icon: <ExclamationCircleOutlined />,
      content: "Do you want to submit data?",
      onOk() {
        onClickSubmitButton(buttonType, formType);
      },
    });
  };

  return (
    <Button
      type={type}
      form={form}
      className={className}
      style={{
        display: shouldHide ? "none" : "",
        visibility: visibilityStyle,
      }}
      onClick={handleClick}
    >
      {buttonType === "update" ? "Update" : "Submit"}
    </Button>
  );
};

export default ConditionalActionButton;
