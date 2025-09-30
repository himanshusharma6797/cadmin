import React from "react";

interface StatusComponentProps {
  status: string | number;
}

const StatusComponent: React.FC<StatusComponentProps> = ({ status }) => {
  const statusString = String(status);
  const isAwaiting = statusString.includes("Awaiting");
  const isRejected = statusString.includes("2") || statusString.includes("Rejected");
  const isApproved = statusString.includes("1") || statusString.includes("Approved");
  const isPending = statusString.includes("0") || statusString.toUpperCase() === "PENDING";

  const baseStyle: React.CSSProperties = {
    alignItems: "center",
    textAlign: "center",
    borderRadius: "5px",
    width: "120px",
    padding: "4px 8px",
    fontSize: "12px",
    fontWeight: "500",
  };

  if (isAwaiting) {
    return (
      <div
        style={{
          ...baseStyle,
          color: "#815B22",
          background: "#FDDAA5",
        }}
      >
        {statusString}
      </div>
    );
  }

  if (isRejected) {
    return (
      <div
        style={{
          ...baseStyle,
          color: "#8F3131",
          background: "#FFDADA",
        }}
      >
        {"Rejected"}
      </div>
    );
  }

  if (isApproved) {
    return (
      <div
        style={{
          ...baseStyle,
          color: "#366841",
          background: "#AFE7C8",
        }}
      >
        {"Approved"}
      </div>
    );
  }

  if (isPending) {
    return (
      <div
        style={{
          ...baseStyle,
          color: "#0063DA",
          backgroundColor: "#D2E7FF",
          marginLeft: "5px",
        }}
      >
        {"Pending"}
      </div>
    );
  }

  return (
    <div
      style={{
        ...baseStyle,
        marginLeft: "5px",
        border: "1px solid #d9d9d9",
        color: "#666",
      }}
    >
      {statusString}
    </div>
  );
};

export default StatusComponent;