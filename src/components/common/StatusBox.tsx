import './../../assets/css/components/statusBox.scss'

const StatusBox = ({ status }: { status: string }) => {
  if (typeof status !== 'string') {
    console.error('Status must be a string');
    return null;
  }

  const isRejected = status.includes("Rejected");
  const isActive =
    status.includes("Active") ||
    status === "Verified" ||
    status.includes("Successful") ||
    status.includes("successful");
  const isApproved = status.includes("Approved");
  const isInactive = status.includes("Inactive");
  const isAwaiting =
    status.includes("In Progress") || status.includes("InProgress");
  const isPending = status.includes("Pending");
  const isInvalidate = status.includes("Invalidated") || status.includes("Not Verified");

  return (
    <>
      {isAwaiting || isPending ? (
        <div className="awaiting-pending">
          {status}
        </div>
      ) : isRejected ? (
        <div className="rejected">
          {status}
        </div>
      ) : isActive || isApproved ? (
        <div className="active-approved">
          {status}
        </div>
      ) : isInactive ? (
        <div className="inactive">
          {status}
        </div>
      ) : isInvalidate ? (
        <div className="invalidate">
          {status}
        </div>
      ) : (
        <div className="default">
          {status}
        </div>
      )}
    </>
  );
};

export default StatusBox;
