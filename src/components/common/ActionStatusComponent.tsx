interface ActionStatusComponentProps {
  status: string;
}

const ActionStatusComponent: React.FC<ActionStatusComponentProps> = ({
  status,
}) => {
  const isAccept = status.includes("Accept");
  const isReject = status.includes("Reject");

  return (
    <>
      {isAccept ? (
        <div
          style={{
            marginLeft: "8px",
            color: "#366841",
            background: "#AFE7C8",
            textAlign: "center",
            borderRadius: "5px",
            width: "150px",
          }}
        >
          {status}
        </div>
      ) : isReject ? (
        <div
          style={{
            marginLeft: "8px",
            color: "#8F3131",
            background: "#FFDADA",
            textAlign: "center",
            borderRadius: "5px",
            width: "150px",
          }}
        >
          {status}
        </div>
      ) : (
        <div
          style={{
            marginLeft: "8px",
            alignItems: "center",
            textAlign: "center",
            borderRadius: "5px",
            width: "150px",
          }}
        >
          {status}
        </div>
      )}
    </>
  );
};

export default ActionStatusComponent;
