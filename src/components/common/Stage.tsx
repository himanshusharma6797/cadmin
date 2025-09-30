import { CheckOutlined, ClockCircleOutlined, CloseOutlined } from "@ant-design/icons";
import "./../../assets/css/components/statusBox.scss";

const AdminStatusBox = ({ status }: { status: string }) => {
  if (typeof status !== "string") {
    console.error("Status must be a string");
    return null;
  }
  const isApproved = status.includes("approved");

  const isRejected = status.includes("rejected");

  const isPending = status.includes("pending");

  const isCreated = status.includes("created");

  const capitalizedStatus = status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <>
      {isPending ? (
        <div className="awaiting-pending-admin DF AIC PL10 no-select"><ClockCircleOutlined />{capitalizedStatus}</div>
      ) : isRejected ? (
        <div className="rejected-admin DF AIC PL10 no-select"><CloseOutlined />{capitalizedStatus}</div>
      ) : isCreated ? (
        <div className="rejected-admin DF AIC PL10 no-select"><CloseOutlined />{capitalizedStatus}</div>
      ) : isApproved ? (
        <div className="active-approved-admin DF AIC PL10 no-select"><CheckOutlined />{capitalizedStatus}</div>
      ) : (
        // ) : isInactive ? (
        //   <div className="inactive">{capitalizedStatus}</div>
        // ) : isInvalidate ? (
        //   <div className="invalidate">{capitalizedStatus}</div>
        <div className="default no-select">{capitalizedStatus}</div>
      )}
    </>
  );
};

export default AdminStatusBox;
