import { RedoOutlined, WarningOutlined } from "@ant-design/icons";
import "./../../assets/css/components/statusBox.scss";

interface ActiveDeActivateBtnProps {
  status: boolean;
}

const ActiveDeActivateBtn = ({ status }: ActiveDeActivateBtnProps) => {
  return (
    <>
      {status ? (
        <div className="is-live DF AIC PL10 no-select">
          <WarningOutlined />
          De-Activate
        </div>
      ) : (
        <div className="is-not-live DF AIC PL10 no-select">
          <RedoOutlined />
          Re-Activate
        </div>
      )}
    </>
  );
};

export default ActiveDeActivateBtn;
