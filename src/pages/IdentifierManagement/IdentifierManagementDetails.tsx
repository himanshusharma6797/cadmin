// import { useState } from "react";
import { useEffect, useRef, useState } from "react";
import {
  Button,
  message,
  Modal,
  Spin,
  Table,
  Tooltip,
  Typography,
} from "antd";
import { createStyles } from "antd-style";
import type { FullToken } from "antd-style";
// import "@/App.css";
import LayoutComponent from "@/components/Layout";
import {
  // DownloadOutlined,
  FilterOutlined,
  // UploadOutlined,
} from "@ant-design/icons";
import { PageHeader } from "@ant-design/pro-layout";
import { useLocation, useNavigate } from "react-router-dom";
import BooleanStatus from "@/components/common/BooleanStatus";
import StatusBox from "@/components/common/StatusBox";
import {
  // downloadGetMethodApi,
  // getMethodApi,
  postMethodApi,
} from "@/utils/commonAxios";
import AdminStatusBox from "@/components/common/Stage";
import StageBox from "@/components/common/StageBox";
import { useAuth } from "@/hooks/useAuth";
import {
  // GET_DOWNLOAD_IDENTIFIER,
  // GET_DOWNLOAD_IDENTIFIER_TEMPLATE,
  // GET_IDENTIFIER_MANAGEMENT_SECURITIES,
  POST_APPROVE_REJECT_SECURITY_FILE,
  POST_SECURITY_BY_ID,
} from "@/api/endpoint/endpoints";
import { useDateRangeStore } from "@/stores/dateRangeStore";
import CommentInput from "@/components/common/CommentComponent";
import CommentView from "@/components/common/CommentView";

interface ExtendedToken extends FullToken {
  antCls: string;
}

// const { Search } = Input;

const useStyle = createStyles((utils) => {
  const { css, token } = utils as unknown as { css: any; token: ExtendedToken };
  const { antCls } = token;
  return {
    customTable: css`
      ${antCls}-table {
        ${antCls}-table-container {
          ${antCls}-table-body,
          ${antCls}-table-content {
            scrollbar-width: thin;
            scrollbar-color: #eaeaea transparent;
            scrollbar-gutter: stable;
          }
        }
      }
      .clickable-row {
        cursor: pointer;
        transition: background-color 0.2s ease;
        &:hover {
          background-color: #f5f5f5;
        }
      }
    `,
  };
});

interface SorterParams {
  field?: string;
  order?: "ascend" | "descend";
}
interface MainTableDataType {
  [key: string]: any;
}

// interface NestedTableDataType {
//   key: string;
//   [key: string]: any; // Dynamic fields based on API response
// }

const excludedFields = new Set([
  "id",
  "external_index",
  "is_active",
  "output_file_format",
  "parent_index",
  "review_live_date",
  "run_index_date",
  "gc_status",
  "global_ca_id",
]);

type Item = {
  dataIndex: string;
};

type Props = {};

const IdentifierManagementDetails = ({}: Props) => {
  const { logout } = useAuth();
  const { styles } = useStyle();
  const navigate = useNavigate();
  const location = useLocation();
  const [columns, setColumns] = useState([]);
  const [isDataSource, setIsDataSource] = useState<MainTableDataType[]>([]);
  const [displayColumns, setDisplayColumns] = useState([]);
  const [isAuditStatus, setIsAuditStatus] = useState("Pending");
  const [pageSize, setPageSize] = useState(10);
  const [count, setCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isSpinning, setIsSpinning] = useState<boolean>(true);
  const [commentData, setCommentData] = useState<string>();
  const [commentList, setCommentList] = useState<any>();
  const [messageApi, contextHolder] = message.useMessage();
  const [, contextHolder2] = Modal.useModal();
  const { startDate, endDate } = useDateRangeStore();

  const hasFetched = useRef(false);

  const warning = (msg: string) => {
    messageApi.open({
      type: "warning",
      content: msg,
    });
  };

  useEffect(() => {
    if (columns?.length > 0) {
      const filterDisplayColumn = columns?.filter(
        (item: Item) => !excludedFields.has(item.dataIndex)
      );
      setDisplayColumns(filterDisplayColumn);
    }
  }, [columns]);

  const handleApproveReject = async (action: string) => {
    if (!commentData || commentData.trim() === "") {
      warning("Please enter a comment before proceeding.");
      return;
    }

    const params = {
      id: location.state.record.id,
      role: "Admin",
      status: location.state.record.audit_status,
      flag: action,
      filepath: location.state.record.input_file_path,
      state: location.state.record.action,
      comment: commentData,
      usermail_id: 'admin@indxx.com'
    };

    postMethodApi(POST_APPROVE_REJECT_SECURITY_FILE, params)
      .then((response) => {
        if (response.status === 200) {
          messageApi.success("Action completed successfully");
          // Reset and refetch
          setTimeout(() => {
            navigate('/identifier-management')
          }, 1000);
          hasFetched.current = false;
          fetchData();
        } else {
          handleApiError(response);
        }
      })
      .catch((error) => {
        console.error("Error in approve/reject:", error);
        warning("An error occurred during the operation");
      });
  };

  // FIXED: Main data fetch useEffect with proper dependencies
  useEffect(() => {
    // Reset hasFetched when dependencies change
    hasFetched.current = false;
    fetchData();
  }, [startDate, endDate]);

  // Add helper function for API error handling
  const handleApiError = (response: any) => {
    if (response.status === 401) {
      warning("Session Expired");
      setTimeout(() => logout(), 2000);
    } else if (response.status === 408) {
      warning("Token Expired");
      navigate("/");
    } else {
      warning("An unexpected error occurred");
    }
  };

  // Simplified fetchData function for simple array approach
  const fetchData = async () => {
    if (hasFetched.current) {
      return;
    }

    hasFetched.current = true;

    // Call the new function with default parameters
    await fetchDataWithParams(1, pageSize, "");
  };

  const createColumns = (columnValues: any) => {
    return columnValues.map((columnValue: any) => {
      const COLUMN_STYLE = { width: "200%" };
      return {
        title: (
          <Typography.Text
            ellipsis={true}
            style={COLUMN_STYLE}
            key={columnValue}
          >
            <Tooltip
              title={columnValue.replaceAll("_", " ").toUpperCase()}
              placement="bottom"
            >
              {columnValue.replaceAll("_", " ").toUpperCase()}
            </Tooltip>
          </Typography.Text>
        ),
        dataIndex: columnValue,
        key: columnValue,
        ellipsis: true,
        width:
          columnValue === "name"
            ? 150
            : columnValue === "ca_type" || columnValue === "action"
            ? 110
            : columnValue === "mic"
            ? 80
            : 160,
        sorter:
          columnValue === "actions" || columnValue === "live_date"
            ? false
            : (a: any, b: any) => {
                const valA = a[columnValue];
                const valB = b[columnValue];

                if (typeof valA === "number" && typeof valB === "number") {
                  return valA - valB;
                }

                return String(valA).localeCompare(String(valB));
              },
        filters: columnValue === "name" ? [] : false,
        filterIcon: () => (
          <Tooltip title="Filter on Data">
            <FilterOutlined />
          </Tooltip>
        ),
        fixed:
          columnValue === "actions"
            ? "right"
            : columnValue === "index_ticker" || columnValue === "index_name"
            ? "left"
            : false,
        onFilter: (value: any, record: any) => {
          return record[columnValue] === value;
        },
        render: (value: any) => {
          if (columnValue === "created_date" || columnValue === "launch_date") {
            return value?.includes(" ") ? value.split(" ")[0] : value;
          } else if (columnValue === "stage") {
            return <StageBox status={value} />;
          } else if (typeof value === "boolean") {
            return <BooleanStatus status={value} />;
          } else if (columnValue === "admin_approval") {
            return <AdminStatusBox status={value} />;
          } else if (columnValue === "status") {
            return <StatusBox status={value} />;
          } else {
            return <div>{value}</div>;
          }
        },
      };
    });
  };

  // Updated handleTableData function with integrated filtering and pagination
  function handleTableData(
    pagination: any,
    filters: any,
    sorter: any,
    extra: any
  ): void {
    console.log("pagination", pagination);
    console.log("filters", filters);
    console.log("sorter", sorter);
    console.log("extra", extra);

    // Update pagination state
    setPageSize(pagination.pageSize);
    setCurrentPage(pagination.current);

    // Process filters for the specific API format
    let filterString: string = "";
    const filterParams: string[] = [];

    if (Object.keys(filters).length > 0) {
      // Handle gc_status filter
      if (filters.gc_status && filters.gc_status.length > 0) {
        filterParams.push(`gc_status=${filters.gc_status.join(",")}`);
      }

      // Handle audit_status filter
      if (filters.audit_status && filters.audit_status.length > 0) {
        const auditStatus: string = filters.audit_status.join(",");
        filterParams.push(`audit_status=${encodeURIComponent(auditStatus)}`);
      }

      // Handle rule_name filter
      if (filters.rule_name && filters.rule_name.length > 0) {
        const ruleName: string = filters.rule_name.join(",");
        filterParams.push(`rule_name=${encodeURIComponent(ruleName)}`);
      }

      // Handle any other filters dynamically
      Object.keys(filters).forEach((key: string) => {
        if (
          filters[key] &&
          filters[key]!.length > 0 &&
          !["gc_status", "audit_status", "rule_name"].includes(key)
        ) {
          const value: string = Array.isArray(filters[key])
            ? filters[key]!.join(",")
            : (filters[key] as string);
          filterParams.push(`${key}=${encodeURIComponent(value)}`);
        }
      });
    }

    filterString = filterParams.join("&");

    // Call the updated fetchData function with pagination and filters
    fetchDataWithParams(
      pagination.current,
      pagination.pageSize,
      filterString,
      sorter
    );
  }

  // Updated fetchData function to handle pagination and filtering with GET method
  const fetchDataWithParams = async (
    page: number = currentPage,
    size: number = pageSize,
    filterString: string = "",
    sorting: SorterParams | null = null,
    caType: string = "All"
  ): Promise<void> => {
    try {
      setIsSpinning(true);

      // Build ordering parameter for sorting
      let sortingParam: string = "";
      if (sorting && sorting.field) {
        // For descending, add minus (-) prefix, for ascending no prefix
        const sortPrefix: string = sorting.order === "descend" ? "-" : "";
        sortingParam = `${sortPrefix}${sorting.field}`;
      } else {
        // Default sorting - you can customize this based on your needs
        sortingParam = ""; // example from your URL
      }

      // Build the complete URL with query parameters
      let apiUrl: string = `${POST_SECURITY_BY_ID}?sort=${sortingParam}&page=${page}&page_size=${size}${caType}`;

      // Add filter parameter
      if (filterString) {
        apiUrl += `&filter=${filterString}`;
      } else {
        apiUrl += `&filter=`;
      }

      console.log("API URL:", apiUrl);
      const params = {
        id: location.state.record.id, // Example static ID, replace with dynamic if needed
      };
      // Use GET method instead of POST since you're using query parameters
      const response = await postMethodApi(apiUrl, params);

      if (response.status === 200) {
        console.log("API Response received:", response.data);

        if (!response.data || typeof response.data !== "object") {
          warning("Invalid data received from server");
          return;
        }

        const results: any[] = response.data.security_data || [];

        if (results.length === 0) {
          // setAllData([]);
          setIsDataSource([]);
          setIsAuditStatus("No data available");
          return;
        }

        // Add keys to each item
        const resultsWithKeys = results.map((item: any, index: number) => ({
          ...item,
          key: item.global_ca_id?.toString() || `row-${index}`,
        }));

        console.log("Transformed Results:", resultsWithKeys);

        // Store all data (for current page)
        // setAllData(resultsWithKeys);
        setIsDataSource(resultsWithKeys);
        setCommentList(response.data.audit_data)

        // Update pagination info
        const totalCount: number = response.data.count || 0;
        setCount(totalCount);
        // setTotalPage(Math.ceil(totalCount / size));

        // Create columns if needed
        if (resultsWithKeys.length > 0 && columns.length === 0) {
          const firstItem = resultsWithKeys[0];
          const columnKeys: string[] = Object.keys(firstItem).filter(
            (key: string) => key !== "key"
          );
          const newColumns = createColumns(columnKeys);
          setColumns(newColumns);
        }

        // setDataLoaded("Build & manage the security universe.");
      } else {
        console.error("API returned non-200 status:", response.status);
        handleApiError(response);
      }
    } catch (error) {
      console.error("Error in fetchDataWithParams:", error);
      warning("Failed to fetch data. Please try again.");
    } finally {
      setIsSpinning(false);
    }
  };

  const onChangePage = (pageNumber: any, pageSize: any) => {
    console.log("pageNumber", pageNumber);
    console.log("pageSize", pageSize);
  };

  return (
    <>
      <LayoutComponent>
        {contextHolder}
        {contextHolder2}

        <Spin spinning={isSpinning} size="small">
          <div>
            <PageHeader
              title="Identifier Details"
              onBack={() => {
                // navigate to previous page
                navigate("/identifier-management");
              }}
              className="containerAfterHeader formHeader"
              extra={[
                <Button
                  key="Download-btn-all"
                  type="dashed"
                  className="reload-btn ML20"
                  onClick={() => handleApproveReject("A")}
                  disabled={isAuditStatus !== "Pending"}
                  // style={{ marginLeft: 10 }}/
                >
                  Approve
                </Button>,
                <Button
                  key="Download-btn"
                  type="dashed"
                  className="reload-btn ML20"
                  onClick={() => handleApproveReject("R")}
                  disabled={isAuditStatus !== "Pending" && isDataSource.length > 0}
                  // style={{ marginLeft: 10 }}/
                >
                  Reject
                </Button>,
                <div
                  className={`pageDescriptionTable ${
                    isAuditStatus === "Pending"
                      ? "auditStatusPending"
                      : isAuditStatus === "Approved"
                      ? "auditStatusApproved"
                      : "auditStatusRejected"
                  }`}
                  key="page-description"
                >
                  {isAuditStatus}
                </div>,
              ]}
            />

            <Table<MainTableDataType>
              className={`MB20 ${styles.customTable}`}
              columns={displayColumns}
              dataSource={isDataSource}
              scroll={{ x: "max-content", y: 55 * 5 }}
              onChange={handleTableData}
              rowSelection={{ type: "checkbox" }}
              rowKey={(record) =>
                record.global_ca_id?.toString() || record.isin || record.key
              } // Use global_ca_id as rowKey
              pagination={{
                pageSize: pageSize,
                total: count,
                current: currentPage,
                onChange: (page, pageSize) => onChangePage(page, pageSize),
                // showSizeChanger: true,
                pageSizeOptions: ["5", "10", "20", "30", "40", "50", "100"],
              }}
            />
            {isDataSource.length > 0 &&<CommentInput
              author="Himanshu Sharma"
              setCommentDataState={setCommentData}
              noMarginTop={true}
              title={`Comments for Record ID: ${location.state.record.id}`}
            />}
            <CommentView
            listComments={commentList}
            setComments={setCommentData}
            showCommentInput={false}
            />
          </div>
        </Spin>
      </LayoutComponent>
    </>
  );
};

export default IdentifierManagementDetails;
