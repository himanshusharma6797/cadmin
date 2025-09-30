const RenderPageHeaderDynamicData = ({ headerDynamicData, companyData }) => {
  return (
    <div
      style={{
        background: "#fff",
        flexDirection: "row",
        display: "flex",
      }}
    >
      {headerDynamicData.map((item) => {
        return renderDataItem(item, companyData.header[0].Data[0][item]);
      })}
      {renderDataItem("Effective_Date", companyData.header[0].Effective_Date)}
    </div>
  );
};

const renderDataItem = (key, value) => {
  return (
    <div
      style={{
        background: "#ECF2FF",
        display: "flex",
        justifyContent: "flex-start",
        flexDirection: "column",
        width: "125px",
        margin: "4px 8px",
        padding: "5px",
        borderRadius: "8px",
      }}
    >
      <p style={{ margin: "1px", color: "#444" }}>{key}</p>
      <p style={{ margin: "3px", color: "#130F26" }}>{value}</p>
    </div>
  );
};

export default RenderPageHeaderDynamicData;
