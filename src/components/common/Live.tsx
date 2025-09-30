import { RocketOutlined } from "@ant-design/icons";
import "./../../assets/css/components/statusBox.scss";

const GoLiveStatus = (status: any) => {

  return (
    <>
      {status ? (
        <div className="is-not-live DF AIC PL10 no-select"><RocketOutlined />Go Live</div>
      ) : (
        <div className="is-live DF AIC PL10 no-select"><RocketOutlined />Live</div>
      )}
    </>
  );
};

export default GoLiveStatus;
