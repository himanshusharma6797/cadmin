import "./../../assets/css/components/statusBox.scss";

const StageBox = ({ status }: { status: string }) => {
  const isETF = status.includes("etf");
  const isNew = status.includes("new");
  const isPending = status.includes("pending_live");
  const isUpcoming = status.includes("upcoming");

  return (
    <>
      {isPending ? (
        <div className=" DF AIC no-select">
          <div className="pending-stage"></div> 
          Pending
        </div>
      ) : isETF ? (
        <div className=" DF AIC no-select">
          <div className="etf-stage"></div> 
          ETF
        </div>
      ) : isNew ? (
        <div className=" DF AIC no-select">
          <div className="new-stage"></div> 
          New
        </div>
      ) : isUpcoming ? (
        <div className=" DF AIC no-select">
          <div className="upcoming-stage"></div> 
          Upcoming
        </div>
      ) : (
        <div className="default no-select">{status}</div>
      )}
    </>
  );
};

export default StageBox;
