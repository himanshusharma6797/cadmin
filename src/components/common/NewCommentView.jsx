import {
  Avatar,
  List,
  Input,
  Form,
  Card,
  Upload,
  Button,
  message,
  Tooltip,
  Modal,
  Collapse,
} from "antd";
import React, { useState } from "react";
const { TextArea } = Input;
import "./CommentView.scss";
import JoditEditor from "jodit-react";
import { Interweave } from "interweave";
// import GenerateUrl from "../../Applications/IndxxWebsiteAdmin/pages/GenerateUrl";
import {
  DownloadOutlined,
  EyeOutlined,
  FileImageOutlined,
  FolderOpenOutlined,
  PaperClipOutlined,
} from "@ant-design/icons";
// import { POST_GENERATEFILEIMAGEURL } from "../../Applications/ITICS_NEW/api/endpoints";
import { postMethodApi } from "../../utils/commonAxios";
import {
  downloadAllFile,
  downloadFilePdf,
  downloadFileWithFilename,
} from "../../utils/commonHelpers";

const NewCommentView = ({
  listComments,
  setComments,
  showCommentInput,
  setImage,
}) => {
  const [fileToUpload1, setFileToUpload1] = useState([]);
  const [imageUrl, setImageUrl] = useState([]);
  const [files, setFiles] = useState([]);
  const [generateBtn, setGenerateBtn] = useState(false);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [showfiles, setShowfiles] = useState(true);
  const [collapsefiles, setCollapsefiles] = useState(true);
  const [fileUploadedModal, setFileUploadedModal] = useState(false);
  const [commenturldata, setCommenturldata] = useState("");

  const allowedFileTypes1 = [
    "image/svg+xml",
    "image/svg",
    "image/png",
    "image/jpeg",
    "video/mp4",
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ];

  function uploadFile1(options) {
    setShowfiles(true);
    const { onSuccess, file } = options;
    setFileToUpload1([...fileToUpload1, file]);
    onSuccess("OK");
    setGenerateBtn(false);
  }

  const fileprops = {
    name: "file",
    multiple: true,
    customRequest: uploadFile1,
    onChange(info) {
      const { status } = info.file;
      if (status !== "uploading") {
      }
      if (status === "done") {
        message.success(`${info.file.name} file uploaded successfully.`);
        setFiles(info.fileList);
      } else if (status === "error") {
        message.error(`${info.file.name} file upload failed.`);
      }
    },

    onRemove(e) {
      if (!e.error) {
        let filter = fileToUpload1.filter((x) => x.name != e.name);
        setFileToUpload1(filter);
        setFiles(filter);
      }
    },
  };

  const uploadHandler = () => {
    if (fileToUpload1.length > 10) {
      Modal.warning({
        centered: true,
        title: "Warning",
        content: `Maximun 10 files can be attached.`,
      });
      return;
    }

    setLoading(true);
    if (fileToUpload1.length > 0) {
      let formData = new FormData();
      fileToUpload1.forEach((item) => {
        formData.append("file", item);
      });
      // postMethodApi(POST_GENERATEFILEIMAGEURL, formData).then((res) => {
      //   if (res.status === 200) {
      //     setImageUrl(res.data);
      //     let arr = [];
      //     for (let i = 0; i < files.length; i++) {
      //       let file = files[i].name;
      //       let key = { [file]: res.data[i] };
      //       arr.push(key);
      //     }
      //     setImage(arr);
      //     setShowfiles(false);
      //     setGenerateBtn(true);
      //     form.resetFields(["image"]);
      //     setFileToUpload1([]);
      //     setLoading(false);
      //     Modal.success({
      //       title: "Success",
      //       content: "File uploaded successfully.",
      //       onOk() {},
      //     });
      //   }
      // });
    }
  };

  const CommentList = ({ comments }) => (
    <List
      style={{ padding: "2%" }}
      dataSource={comments}
      itemLayout="horizontal"
      renderItem={(record) => <CommentItem record={record} />}
    />
  );
  const CommentItem = ({ record }) => {
    return (
      <div
        style={{
          backgroundColor: "#ECF2FF",
          borderRadius: "8px",
          margin: "5px 0px 15px",
          padding: "25px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div>
            <p style={{ margin: "0px" }}>{record.modified_date}</p>
            <p style={{ margin: "0px" }}>
              {record.audit_status && <b>{record.audit_status}</b>}
              {record.status && <b>{record.status}</b>}
            </p>
          </div>

          <div
            style={{
              width: "50%",
              display: "flex",
              // flexDirection: "row-reverse",
              justifyContent: "right",
              alignItems: "right",
            }}
          >
            <div
              style={{
                width: "50%",
                textAlign: "right",
                marginRight: "10px",
              }}
            >
              <p style={{ margin: "0px" }}>
                {record.user_name && record.user_name}
              </p>
              <p style={{ margin: "0px" }}>
                {record.modified_by && <b>{record.modified_by}</b>}
                {record.created_by && <b>{record.created_by}</b>}
              </p>
            </div>
            <div>
              <Avatar
                style={{
                  backgroundColor: "#F5CD47",
                  marginTop: "10px",
                }}
              >
                {record.created_by &&
                  record.created_by.slice(0, 2).toUpperCase()}
                {record.modified_by &&
                  record.modified_by.slice(0, 2).toUpperCase()}
              </Avatar>
            </div>
          </div>
        </div>

        <div style={{ marginTop: "5px" }}>
          <Interweave style={{ margin: "0px" }} content={record.comments} />
        </div>

        {JSON.parse(record.comments_url)?.length > 0 && (
          <div style={{ display: "flex", marginTop: "1.5rem" }}>
            <h3>Attachments :</h3>

            <Tooltip title="View attachments">
              <EyeOutlined
                onClick={() => {
                  setCommenturldata(record.comments_url);
                  setFileUploadedModal(true);
                }}
                style={{
                  fontSize: "20px",
                  marginLeft: "1rem",
                  marginTop: "0.25rem",
                }}
              ></EyeOutlined>
            </Tooltip>

            <Modal
              title="Attachments"
              onCancel={() => setFileUploadedModal(false)}
              className="headerStyle"
              visible={fileUploadedModal}
              width="50%"
              centered={true}
              footer={[
                <Button
                  form="Keywords"
                  onClick={() => setFileUploadedModal(false)}
                >
                  Cancel
                </Button>,
              ]}
            >
              {commenturldata !== "" ? (
                <div>
                  <ol style={{ margin: "0px" }}>
                    {JSON.parse(commenturldata).map((x) => {
                      return (
                        <li>
                          <span>
                            {Object.keys(x)[0].length > 20
                              ? Object.keys(x)[0].slice(0, 14) +
                                "..." +
                                Object.keys(x)[0].slice(-4)
                              : Object.keys(x)[0]}
                          </span>
                          {Object.keys(x)[0].slice(-4) == ".pdf" && (
                            <Tooltip title="View">
                              <a
                                href={x[Object.keys(x)[0]]}
                                target="_blank"
                                style={{
                                  color: "black",
                                  marginLeft: "10px",
                                }}
                              >
                                <EyeOutlined
                                  style={{ fontSize: "20px" }}
                                ></EyeOutlined>
                              </a>
                            </Tooltip>
                          )}
                          <Tooltip title="Download">
                            <DownloadOutlined
                              onClick={() => {
                                downloadFileWithFilename(
                                  x[Object.keys(x)[0]],
                                  Object.keys(x)[0]
                                );
                              }}
                              twoToneColor="#eb2f96"
                              style={{ fontSize: "20px", marginLeft: "10px" }}
                            />
                          </Tooltip>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ) : null}
            </Modal>

            {/* <hr/> */}

            {/* {JSON.parse(record.comments_url).map((x) =>
          <div style={{display: "flex", marginTop: "1rem", height: "1rem", width: "40%"}}>

          <div style={{display: "flex" , width: "70%"}}>
          <FileImageOutlined />
          <p style={{marginLeft: "5px", marginTop: "-2.5px"}}>{Object.keys(x)[0].length > 20 ? Object.keys(x)[0].slice(0,14) + "..." + Object.keys(x)[0].slice(-4) : Object.keys(x)[0]}</p>
          </div>

          <div style={{display: "flex", width: "20%", justifyContent: "space-evenly"}}>
            
          <Tooltip title="View">
                            <EyeOutlined
                              onClick={() => {
                                window.open(`${x[Object.keys(x)[0]]}`, 'noreferrer')
                                // downloadAllFile(`${x[Object.keys(x)[0]]}`,'adtt', Object.keys(x)[0].split(".")[1] );
                              }}
                            ></EyeOutlined>
                          </Tooltip>
          <Tooltip title="download">
                            <DownloadOutlined
                              // onClick={()=>downloadReportfile(url, 'filename')}
                            ></DownloadOutlined>
                          </Tooltip>
          </div>

          <div style={{height: "2rem", border:"1px solid red", borderRadius: "5px", margin: "2px", padding: "0.2rem", cursor: "pointer", marginTop: "0px"}}>
              <span style={{color: "red"}} >+ {5}</span>
          </div> 
          
        </div>
        )} */}
          </div>
        )}
      </div>
    );
  };

  const descriptionFieldChanaged = (data) => {
    if (data.trim() == "<p><br></p>") {
      setComments("");
    } else {
      setComments(data);
    }
  };

  return (
    <div className="identifierViewManagementComment" style={{ padding: "2%" }}>
      {showCommentInput && (
        <div
          // className="identifierViewManagementInputComment"
          style={{
            border: "15px solid #ECF2FF",
            borderRadius: "8px",
            margin: "0% 2%",
          }}
        >
          <div>
            <div style={{ display: "flex" }}>
              {/* <Avatar
            src="https://zos.alipayobjects.com/rmsportal/ODTLcjxAfvqbxHnVXCYX.png"
            alt="Han Solo"
          /> */}
              <h2 style={{ marginLeft: "0.5rem" }}>Add your comments</h2>
            </div>
          </div>
          <Form.Item
            name="commentarea"
            style={{ width: "100%", margin: "0px" }}
          >
            {/* <TextArea
              rows={4}
              onChange={(e) => {
                setComments(e.target.value);
              }}
              placeholder="Add your comments"
              bordered={false}
            /> */}
            <JoditEditor
              // config={{placeholder : "Add your comments"}}
              onChange={(newDescription) => {
                descriptionFieldChanaged(newDescription);
              }}
            />
          </Form.Item>

          {/* <Card
          style={{
            
            backgroundColor: "#DFE8F3",
            // width: "55%",
            

          }}
        > */}
          <Form form={form}>
            <Form.Item name="image">
              <div className="uploadAttachedFile">
                <Upload {...fileprops}>
                  <Button icon={<PaperClipOutlined />}>Add Attachments</Button>
                </Upload>
              </div>
              {fileToUpload1.length > 0 && (
                <Button
                  type="primary"
                  style={{ marginTop: "10px" }}
                  onClick={uploadHandler}
                  disabled={generateBtn}
                  loading={loading}
                >
                  Add
                </Button>
              )}
            </Form.Item>

            {collapsefiles == true ? (
              <div style={{ overflowWrap: "anywhere" }} hidden={showfiles}>
                {files.length > 0 && files.length < 6 ? (
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      borderRadius: "5px",
                      margin: "1%",
                    }}
                  >
                    {files.map((item, index) => {
                      return (
                        // <ol style={{ marginTop: "7px", padding: "0px" }}>
                        <span
                          style={{
                            border: "1px solid grey",
                            borderRadius: "5px",
                            margin: "2px",
                            padding: "0.2rem",
                          }}
                        >
                          <span>
                            {item.name.length > 20
                              ? item.name.slice(0, 15) +
                                "..." +
                                item.name.slice(-4)
                              : item.name}
                          </span>
                        </span>
                        // </ol>
                      );
                    })}
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      borderRadius: "5px",
                      margin: "1%",
                    }}
                  >
                    {files.map((item, index) => {
                      if (index < 5) {
                        return (
                          // <ol style={{ marginTop: "7px", padding: "0px" }}>
                          <span
                            style={{
                              border: "1px solid grey",
                              borderRadius: "5px",
                              margin: "2px",
                              padding: "0.2rem",
                            }}
                          >
                            <span>
                              {item.name.length > 20
                                ? item.name.slice(0, 15) +
                                  "..." +
                                  item.name.slice(-4)
                                : item.name}
                            </span>
                          </span>
                          // </ol>
                        );
                      }
                    })}
                    <div
                      style={{
                        border: "1px solid red",
                        borderRadius: "5px",
                        margin: "2px",
                        padding: "0.2rem",
                        cursor: "pointer",
                      }}
                    >
                      <span
                        style={{ color: "red" }}
                        onClick={() => setCollapsefiles(false)}
                      >
                        + {files.length - 5}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ overflowWrap: "anywhere" }} hidden={showfiles}>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    borderRadius: "5px",
                    margin: "1%",
                  }}
                >
                  {files.map((item, index) => {
                    return (
                      // <ol style={{ marginTop: "7px", padding: "0px" }}>
                      <span
                        style={{
                          border: "1px solid grey",
                          borderRadius: "5px",
                          margin: "2px",
                          padding: "0.2rem",
                        }}
                      >
                        <span>
                          {item.name.length > 20
                            ? item.name.slice(0, 15) +
                              "..." +
                              item.name.slice(-4)
                            : item.name}
                        </span>
                      </span>
                      // </ol>
                    );
                  })}
                </div>
              </div>
            )}
          </Form>
          {/* </Card> */}
        </div>
      )}
      {listComments && listComments.length > 0 && (
        <CommentList comments={listComments} />
      )}
    </div>
  );
};

export default NewCommentView;
