
const BooleanStatus = (status : any) => {
  return (
    <>
      {status ? (
        <div
          style={{
            color: "#366841",
            background: "#AFE7C8",
            textAlign: "center",
            borderRadius: "5px",
            width: "auto",
          }}
        >
          Yes
        </div>
      ) : (
        <div
          style={{
            color: "#8F3131",
            background: "#FFDADA",
            textAlign: "center",
            borderRadius: "5px",
            width: "auto",
            alignItems: "center",
          }}
        >
          No
        </div>
      )}
    </>
  );
};

export default BooleanStatus;
