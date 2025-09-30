import { Modal } from "antd";

// Define a palette of random colors
const colorPalette = [
  "#E3F2FD", // Light Blue
  "#FFF3E0", // Light Orange
  "#F1F8E9", // Light Green
  "#FCE4EC", // Light Pink
  "#EDE7F6", // Lavender
  "#F9FBE7", // Lemon
  "#E0F2F1", // Aqua
  "#FFFDE7", // Pale Yellow
  "#F3E5F5", // Light Purple
  "#F5F5F5", // Light Gray
  "#FFEBEE", // Blush
  "#FBE9E7", // Peach
  "#E8F5E9", // Mint
  "#E1F5FE", // Ice Blue
  "#ECEFF1", // Cloud Gray
];

const getRandomColor = (index: number) => {
  return colorPalette[index % colorPalette.length];
};

interface MultiColorValuesProps {
  data: string[];
}

const MultiColorValues: React.FC<MultiColorValuesProps> = ({ data }) => {
  const [modal, contextHolder2] = Modal.useModal();
  return (
    <>
      {" "}
      {contextHolder2}
      <div
        className="multi_data"
        onClick={() => {
          const clientData = data?.map((e, ind) => <div key={ind}>- {e}</div>);
          modal.info({
            title: "Client Names",
            content: clientData,
            centered: true,
            className: "modalHeading",
            width: "250px",
          });
        }}
      >
        {data?.map((ele, ind) => (
          <span
            key={ind}
            style={{
              background: getRandomColor(ind),
            }}
            className="multi_color_data_span"
          >
            {ele}
          </span>
        ))}
      </div>
    </>
  );
};

export default MultiColorValues;
