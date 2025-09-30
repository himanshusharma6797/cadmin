import Approved from "../../assets/images/accepted.png";
import Rejected from "../../assets/images/rejected.png";
import Failed from "../../assets/images/fail.png";
import Submit from "../../assets/images/submit.png";
import { Button } from "antd";
import { FC } from "react";

interface DetailModalProps {
  message: string;
  title: string;
  status: "SUCCESS" | "FAIL";
  handleOkClick: () => void;
}

const DetailModal: FC<DetailModalProps> = ({ message, title, status, handleOkClick }) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {status === "SUCCESS" && (
        <img
          alt="submit"
          style={{ height: "50px", width: "40px" }}
          src={
            title === "Accepted"
              ? Approved
              : title === "Rejected"
              ? Rejected
              : Submit
          }
        />
      )}
      {status === "FAIL" && (
        <img
          alt="fail"
          style={{ height: "50px", width: "40px" }}
          src={Failed}
        />
      )}
      <h2>{title}</h2>
      <p>{message}</p>
      <Button type="primary" onClick={handleOkClick}>
        OK
      </Button>
    </div>
  );
};

export default DetailModal;
