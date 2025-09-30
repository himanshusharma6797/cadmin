import { Avatar, List, Input } from "antd";
import React from "react";
const { TextArea } = Input;
import "./CommentView.scss";
// import commentIcon from "./../../assets/images/comments.png";
import { MessageOutlined } from "@ant-design/icons";

interface CommentRecord {
  Modified_Date?: string;
  Comment?: string;
  workflow_status?: string;
  system_comments?: string;
  Full_Name?: string;
  Short_Name?: string;
  Role?:string;
}

interface CommentViewProps {
  listComments: CommentRecord[];
  setComments: (comments: string) => void;
  showCommentInput: boolean;
}

interface CommentListProps {
  comments: CommentRecord[];
}

interface CommentItemProps {
  record: CommentRecord;
}

const CommentView: React.FC<CommentViewProps> = ({ 
  listComments, 
  setComments, 
  showCommentInput 
}) => {
  const CommentList: React.FC<CommentListProps> = ({ comments }) => (
    <List
      style={{ margin: "20px 0px", color:'white' }}
      dataSource={comments}
      itemLayout="horizontal"
      renderItem={(record: CommentRecord) => <CommentItem record={record} />}
    />
  );

  const CommentItem: React.FC<CommentItemProps> = ({ record }) => {
    return (
      <div
        className="commentItemMainContainer DF AIC JCSB"
        style={{
          backgroundColor: "rgba(217, 217, 217, 0.12)",
          borderRadius: "20px",
          // margin: "5px 0px 15/px",
        }}
      >
        <div className="commentDescriptionContainer">
          <p>
            {record?.Modified_Date}{" "}
            {/* ({record?.modified_date?.split(" ")[1]?.slice(0, 5)}) */}
          </p>
          <p>
            <b>Comment : </b>
            {record?.Comment}
          </p>
        </div>
        {/* <div className="commentDescriptionContainer">
          <p>
            <b>{record?.workflow_status}</b>
          </p>
          <p>
            <b>System Comment : </b>
            {record?.system_comments}
          </p>
        </div> */}
        <div className="commentDetailContainer DF AIC">
          <div>
            <p>
              <b>{record?.Full_Name}</b>
            </p>
            <p>{record?.Role}</p>
          </div>
          <Avatar
            style={{
              backgroundColor: "#FFDADA",
              marginLeft: "5px",
            }}
          >
            <span className="logoWords">
              {record?.Short_Name?.toUpperCase()}
            </span>
          </Avatar>
        </div>
      </div>
    );
  };

  return (
    <div className="identifierViewManagementComment" style={{ margin: "0" }}>
      {showCommentInput && (
        <div
          className="identifierViewManagementInputComment"
          style={{
            border: "1px solid rgba(200, 201, 201, .8)",
            borderRadius: "4px",
            margin: "20px",
          }}
        >
          {/* <Avatar
            src="https://zos.alipayobjects.com/rmsportal/ODTLcjxAfvqbxHnVXCYX.png"
            alt="Han Solo"
          /> */}
          <div className="commentIcon">
            {/* <img src={commentIcon} alt="" /> */}
            <MessageOutlined style={{ fontSize: "42px", color: "#CCCCCC" }} />
          </div>
          <TextArea
            rows={4}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
              setComments(e.target.value);
            }}
            placeholder="Add your comments"
            bordered={false}
          />
        </div>
      )}
      {listComments && listComments.length > 0 && (
        <CommentList comments={listComments} />
      )}
    </div>
  );
};

export default CommentView;