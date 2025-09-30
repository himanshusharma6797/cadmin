import React, { useEffect, useState } from "react";
import { Badge, Button, Popover, Space, Typography } from "antd";
import {
  BellOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  CloseOutlined,
  ReloadOutlined,
} from "@ant-design/icons";

const { Text, Title } = Typography;

interface TaskData {
  count: number;
  failedJobs: number;
  completed: number;
  status?: string;
}

interface TaskNotificationProps {
  taskData: TaskData | null;
  loading?: boolean;
  onRefresh?: () => void;
  onViewTasks?: () => void;
}

const TaskNotification: React.FC<TaskNotificationProps> = ({
  taskData,
  loading = false,
  onRefresh,
  onViewTasks,
}) => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (onRefresh) {
      onRefresh();
    }
  }, []);

  // Get notification status
  const getNotificationStatus = () => {
    if (!taskData) return "loading";
    if (taskData.failedJobs > 0) return "failed";
    if (taskData.count > 0) return "pending";
    return "success";
  };

  // Get bell icon color based on status
  const getBellColor = () => {
    const status = getNotificationStatus();
    switch (status) {
      case "failed":
        return "#ff4d4f";
      case "pending":
        return "#faad14";
      case "success":
        return "#b3b3b3ff";
      default:
        return "#b3b3b3ff";
    }
  };

  // Get popup content based on status
  const getPopupContent = () => {
    const status = getNotificationStatus();

    switch (status) {
      case "failed":
        return {
          icon: (
            <ExclamationCircleOutlined
              style={{ color: "#ff4d4f", fontSize: "20px" }}
            />
          ),
          title: "Job Failures Detected",
          message: `${taskData?.failedJobs} job(s) have failed. ${
            taskData?.count && taskData.count > 0
              ? `${taskData.count} job(s) are still pending.`
              : ""
          }`,
          type: "error" as const,
        };

      case "pending":
        return {
          icon: <BellOutlined style={{ color: "#faad14", fontSize: "20px" }} />,
          title: "Pending Tasks",
          message: `You have ${taskData?.count} task(s) pending.`,
          type: "warning" as const,
        };

      case "success":
        return {
          icon: (
            <CheckCircleOutlined
              style={{ color: "#b3b3b3ff", fontSize: "20px" }}
            />
          ),
          title: "All Jobs Working Fine",
          message: "All tasks are completed successfully. No pending jobs.",
          type: "success" as const,
        };

      default:
        return {
          icon: (
            <BellOutlined style={{ color: "#b3b3b3ff", fontSize: "20px" }} />
          ),
          title: "Loading...",
          message: "Fetching task status...",
          type: "info" as const,
        };
    }
  };

  const popupContent = getPopupContent();
  const totalIssues = taskData
    ? (taskData.count || 0) + (taskData.failedJobs || 0)
    : 0;

  const popoverContent = (
    <div style={{ width: 250 }} className="P4 taskNotificationContent">
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 0,
        }}
      >
        <Space>
          <BellOutlined style={{ color: "#000000ff", fontSize: "20px" }} />
          <Title level={5} className="M0 ML5">
            {popupContent.title}
          </Title>
        </Space>
        <Button
          type="text"
          size="small"
          icon={<CloseOutlined />}
          onClick={() => setOpen(false)}
        />
      </div>

      {/* Message */}
      <Text style={{ display: "block" }}>
        {popupContent.message}
      </Text>

      {/* Task Details */}
      {taskData && (
        <div className="M10" >
          <Space direction="vertical" size="small" style={{ width: "100%" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Text type="secondary">Pending:</Text>
              <Text strong>{taskData.count || 0}</Text>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Text type="secondary">Failed:</Text>
              <Text
                strong
                style={{
                  color: taskData.failedJobs > 0 ? "#ff4d4f" : undefined,
                }}
              >
                {taskData.failedJobs || 0}
              </Text>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Text type="secondary">Completed:</Text>
              <Text strong style={{ color: "black" }}>
                {taskData.completed || 0}
              </Text>
            </div>
          </Space>
        </div>
      )}

      {/* Actions */}
      <Space className="DF JCSE">
        <Button
          size="small"
           type="primary"
          icon={<ReloadOutlined />}
          loading={loading}
          onClick={onRefresh}
          className="MR20"
        >
          Refresh
        </Button>

        {taskData && totalIssues > 0 && (
          <Button
            type="primary"
            size="small"
            onClick={() => {
              setOpen(false);
              onViewTasks?.();
            }}
          >
            View Tasks
          </Button>
        )}
      </Space>
    </div>
  );

  return (
    <Popover
      content={popoverContent}
      title={null}
      trigger="click"
      open={open}
      onOpenChange={setOpen}
      placement="bottomRight"
      className="taskNotificationPopover"
      overlayStyle={{ zIndex: 1050 }}
    >
      <Badge
        className="MR20 notificationBadge"
        count={totalIssues > 0 ? (totalIssues > 99 ? "99+" : totalIssues) : 0}
        size="small"
        offset={[-2, 2]}
      >
        <Button
          type="text"
          shape="circle"
          icon={
            <BellOutlined
              style={{
                color: getBellColor(),
                fontSize: "18px",
              }}
            />
          }
          loading={loading}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        />
      </Badge>
    </Popover>
  );
};

export default TaskNotification;
