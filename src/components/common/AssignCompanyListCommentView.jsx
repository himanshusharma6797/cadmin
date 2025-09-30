import { Avatar, List, Input, Form, message } from "antd";
import React, { useState } from "react";
const { TextArea } = Input;
import "./CommentView.scss";

const AssignCompanyListCommentView = ({
  listComments,
  setComments,
  showCommentInput,
  ShowCommentWithFunctionality,
}) => {
  const CommentList = ({ comments }) => (
    <List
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
          padding: "25px",
          marginBottom: "20px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <p style={{ margin: "0px" }}>
            <b> Company Name :</b> {record.company_name}
          </p>
          <p style={{ margin: "0px" }}>
            <b> Modified Date :</b> {record.modified_date}
          </p>
          <p style={{ margin: "0px" }}>
            <b> Publish Date :</b> {record.publish_date}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="identifierViewManagementComment">
      {showCommentInput &&
        (ShowCommentWithFunctionality == true ? (
          <div
            className="identifierViewManagementInputComment"
            style={{
              border: "15px solid #ECF2FF",
              borderRadius: "8px",
              margin: "0% 2%",
            }}
          >
            <Avatar
              src="https://zos.alipayobjects.com/rmsportal/ODTLcjxAfvqbxHnVXCYX.png"
              alt="Han Solo"
            />
            <Form.Item name="commentarea" style={{ width: "100%" }}>
              <TextArea
                rows={4}
                onChange={(e) => {
                  setComments(e.target.value);
                }}
                placeholder="Add your comments"
                bordered={false}
              />
            </Form.Item>
          </div>
        ) : (
          <div
            className="commentUploadFileDiv"
            style={{
              border: "15px solid #ECF2FF",
              borderRadius: "8px",
              margin: "0% 2%",
            }}
          >
            <div className="identifierViewManagementInputComment">
              <Avatar
                src="https://zos.alipayobjects.com/rmsportal/ODTLcjxAfvqbxHnVXCYX.png"
                alt="Han Solo"
              />
              <Form.Item name="commentarea" style={{ width: "100%" }}>
                <TextArea
                  rows={4}
                  onChange={(e) => {
                    setComments(e.target.value);
                  }}
                  placeholder="Add your comments"
                  bordered={false}
                />
              </Form.Item>
            </div>
          </div>
        ))}
      {listComments && listComments.length > 0 && (
        <CommentList comments={listComments} />
      )}
    </div>
  );
};

export default AssignCompanyListCommentView;
