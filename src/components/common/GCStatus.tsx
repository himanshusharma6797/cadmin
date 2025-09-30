import "./../../assets/css/components/statusBox.scss";

// import {
//   PlusCircleOutlined,
//   SyncOutlined,
//   ExclamationCircleOutlined,
//   UndoOutlined,
// } from "@ant-design/icons";
import "./../../assets/css/components/statusBox.scss";

const GCStatus = ({ status }: { status: string }) => {
  if (typeof status !== "string") {
    console.error("Status must be a string");
    return null;
  }

  let label = "";
  // let IconComponent = null;

  switch (status) {
    case "0":
      label = "New CA";
      // IconComponent = <PlusCircleOutlined />;
      break;
    case "2":
      label = "Pullback due to update";
      // IconComponent = <SyncOutlined />;
      break;
    case "3":
      label = "Pullback due to delete";
      // IconComponent = <UndoOutlined />;
      break;
    case "4":
      label = "Invalidated";
      // IconComponent = <ExclamationCircleOutlined />;
      break;
    default:
      label = status;
      break;
  }

  return (
    <div>
      {/* {IconComponent} <span style={{ marginLeft: 6 }}>{label}</span> */}
      <span style={{ marginLeft: 6 }}>{label}</span>
    </div>
  );
};

export default GCStatus;
