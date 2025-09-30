import { DatePicker, Form, Input, InputNumber } from "antd";

const RenderDynamicForm = ({
  optionalFields,
  item,
  getFormItemType,
  isMakeFormReadable,
}) => {
  const formType = getFormItemType(item);
  const requiredField = optionalFields.includes(item) ? false : true;
  if (formType === "N") {
    return (
      <AddNumberInputItem
        requiredField={requiredField}
        name={item}
        isMakeFormReadable={isMakeFormReadable}
      />
    );
  } else if (formType === "A") {
    return (
      <AddAlphaNumericInputItem
        requiredField={requiredField}
        name={item}
        isMakeFormReadable={isMakeFormReadable}
      />
    );
  } else if (formType === "S") {
    return (
      <AddStringInputItem
        requiredField={requiredField}
        name={item}
        isMakeFormReadable={isMakeFormReadable}
      />
    );
  } else if (formType === "D") {
    return (
      <AddDatePickerItem
        requiredField={requiredField}
        name={item}
        isMakeFormReadable={isMakeFormReadable}
      />
    );
  } else {
    return (
      <AddStringInputItem
        requiredField={requiredField}
        name={item}
        isMakeFormReadable={isMakeFormReadable}
      />
    );
  }
};

const AddNumberInputItem = ({ requiredField, name, isMakeFormReadable }) => {
  return (
    <Form.Item
      style={{
        display: "flex",
        alignItems: "center",
      }}
      rules={[
        {
          required: requiredField,
          message: "Field value cannot be empty",
        },
      ]}
      name={name}
    >
      <InputNumber
        type="number"
        disabled={isMakeFormReadable}
        style={{ width: "180px" }}
      />
    </Form.Item>
  );
};
const AddAlphaNumericInputItem = ({
  requiredField,
  name,
  isMakeFormReadable,
}) => {
  return (
    <Form.Item
      style={{
        display: "flex",
        alignItems: "center",
      }}
      rules={[
        {
          required: requiredField,
          message: "Field value cannot be empty",
        },
      ]}
      name={name}
    >
      <Input disabled={isMakeFormReadable} style={{ width: "180px" }} />
    </Form.Item>
  );
};
const AddStringInputItem = ({ requiredField, name, isMakeFormReadable }) => {
  return (
    <Form.Item
      style={{
        display: "flex",
        alignItems: "center",
      }}
      rules={[
        {
          required: requiredField,
          message: "Field value cannot be empty",
        },
        {
          required: true,
          pattern: new RegExp("^[a-zA-Z]+$"),
          message: "Only Alphabets allowed",
        },
      ]}
      name={name}
    >
      <Input disabled={isMakeFormReadable} style={{ width: "180px" }} />
    </Form.Item>
  );
};

const AddDatePickerItem = ({ requiredField, name, isMakeFormReadable }) => {
  return (
    <Form.Item
      style={{
        display: "flex",
        alignItems: "center",
      }}
      rules={[
        {
          required: requiredField,
          message: "Field value cannot be empty",
        },
      ]}
      name={name}
    >
      <DatePicker
        disabled={isMakeFormReadable}
        style={{
          width: "180px",
        }}
        format={"DD-MM-YYYY"}
      />
    </Form.Item>
  );
};

export default RenderDynamicForm;
