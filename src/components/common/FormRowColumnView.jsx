import { Form, Radio } from "antd";
import RenderDynamicForm from "./RenderDynamicForm";
import "./FormRowColumnView.scss";

const FormRowColumnComponent = ({
  optionalFields,
  rowHeaderName,
  title,
  companyData,
  mapDetail,
  formFieldInitialValues,
  form,
  handleSubmitForm,
  selectedColumnValue,
  handleRadioChange,
  differentDataDetail,
  getFormItemType,
  isMakeFormReadable,
}) => {
  return (
    <div
      style={{
        padding: "1% 1%",
        display: "flex",
        flexDirection: "row",
        justifyContent: "flex-start",
      }}
    >
      {/* Row Item Name */}
      <div
        style={{
          padding: "5px 2px",
          margin: "5px",
          background: "#fff",
          width: "130px",
        }}
      >
        <div style={{ height: "60px" }}></div>
        {rowHeaderName.length > 0 &&
          rowHeaderName.map((item, index) => {
            return (
              item !== "DataSource" &&
              item !== "Selected" && (
                <p
                  key={index}
                  style={{
                    color: "#919AA5",
                    textAlign: "right",
                    padding: "4px 0px",
                    margin: "8px 0px",
                    height: "55px",
                  }}
                >
                  {!optionalFields.includes(item) && (
                    <span
                      style={{
                        color: "red",
                        paddingRight: "4px",
                      }}
                    >
                      *
                    </span>
                  )}
                  {item}
                </p>
              )
            );
          })}
      </div>
      {/* Create Form Value */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          flexDirection: "column",
          padding: "5px 2px",
          margin: "5px",
          background: "#0039A6",
          height: `${rowHeaderName.count * 110}`,
          width: "230px",
          borderRadius: "5px",
        }}
      >
        <div
          style={{
            height: "60px",
            color: "#fff",
            textAlign: "center",
          }}
        >
          {title}
        </div>
        <div
          style={{
            height: "1px",
            backgroundColor: "white",
            width: "230px",
            marginBottom: "3px",
          }}
        />
        {/* Dynamic Form */}
        {companyData && (
          <Form
            className="dynamicForm"
            name="dynamicRegister"
            fields={formFieldInitialValues}
            form={form}
            onFinish={handleSubmitForm}
            style={{
              display: "flex",
              alignItems: "center",
              flexDirection: "column",
            }}
          >
            {rowHeaderName.map((item, index) => {
              return (
                item !== "DataSource" &&
                item !== "Selected" &&
                mapDetail.length > 0 && (
                  <RenderDynamicForm
                    optionalFields={optionalFields}
                    item={item}
                    index={index}
                    getFormItemType={getFormItemType}
                    isMakeFormReadable={isMakeFormReadable}
                  />
                )
              );
            })}
          </Form>
        )}
      </div>
      {/* Column Value */}
      {companyData &&
        companyData.data.map((item, index) => {
          return (
            <div
              key={index}
              style={{
                padding: "5px 2px",
                margin: "5px",
                background: "#ECF2FF",
                height: `${rowHeaderName.count * 100}`,
                width: "200px",
                borderRadius: "5px",
                border:
                  selectedColumnValue === index
                    ? "1.5px solid #0039A6"
                    : "1px solid #ECF2FF",
              }}
            >
              <div
                style={{
                  height: "60px",
                  color: "#081732",
                  textAlign: "center",
                }}
              >
                <Radio.Group
                  disabled={isMakeFormReadable}
                  name="radiogroup"
                  value={selectedColumnValue}
                  onChange={handleRadioChange}
                >
                  <Radio value={index}>{item.DataSource}</Radio>
                </Radio.Group>
              </div>
              <div
                style={{
                  height: "1px",
                  background: "#CCD7ED",
                }}
              ></div>
              {rowHeaderName.map((i, index) => {
                return (
                  i !== "DataSource" &&
                  i !== "Selected" && (
                    <p
                      key={index}
                      style={{
                        color: differentDataDetail[i] ? "#303F5B" : "#F7931A",
                        textAlign: "center",
                        // padding: "8px 0px",
                        margin: "8px 0px 24px 0px",
                        height: "40px",
                        differentDataDetail,
                      }}
                    >
                      {item[i]}
                    </p>
                  )
                );
              })}
            </div>
          );
        })}
    </div>
  );
};

export default FormRowColumnComponent;
