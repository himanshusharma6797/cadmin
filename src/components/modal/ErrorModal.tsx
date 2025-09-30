import { Button } from "antd";
import { FC } from "react";

interface Handle500ErrorModalProps {
  handleErrorModalOk: () => void;
}

const Handle500ErrorModal: FC<Handle500ErrorModalProps> = ({ handleErrorModalOk }) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        zIndex: 999,
      }}
    >
      <h2>Error</h2>
      <h3>Unexpected Error occurred. Please try again after some time.</h3>
      <Button
        type="primary"
        onClick={() => {
          handleErrorModalOk();
          window.location.href = "/";
        }}
      >
        Ok
      </Button>
    </div>
  );
};

export default Handle500ErrorModal;
