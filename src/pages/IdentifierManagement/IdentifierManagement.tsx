// import { useState } from "react";
import { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  Button,
  Input,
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
  DownloadOutlined,
  FilterOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { PageHeader } from "@ant-design/pro-layout";
import { useNavigate } from "react-router-dom";
import BooleanStatus from "@/components/common/BooleanStatus";
import StatusBox from "@/components/common/StatusBox";
import { downloadGetMethodApi, getMethodApi } from "@/utils/commonAxios";
import AdminStatusBox from "@/components/common/Stage";
import StageBox from "@/components/common/StageBox";
import { useAuth } from "@/hooks/useAuth";
import {
  GET_DOWNLOAD_IDENTIFIER,
  GET_DOWNLOAD_IDENTIFIER_TEMPLATE,
  GET_IDENTIFIER_MANAGEMENT_SECURITIES,
} from "@/api/endpoint/endpoints";
import { useDateRangeStore } from "@/stores/dateRangeStore";
import _ from "lodash";

interface ExtendedToken extends FullToken {
  antCls: string;
}

const { Search } = Input;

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

interface FilterOption {
  text: ReactNode;
  value: string;
}

const excludedFields = new Set([
  "id",
  "short_name",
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

const IdentifierManagement = ({}: Props) => {
  const { logout } = useAuth();
  const { styles } = useStyle();
  const navigate = useNavigate();
  const [columns, setColumns] = useState([]);
  // const [selectedCAType, setSelectedCAType] = useState<string>("All");

  // const [allData, setAllData] = useState<MainTableDataType[]>([]);
  const [isDataSource, setIsDataSource] = useState<MainTableDataType[]>([]);
  const [displayColumns, setDisplayColumns] = useState([]);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDownloadingSample, setIsDownloadingSample] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [count, setCount] = useState(0);
  // const [totalPage, setTotalPage] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isSpinning, setIsSpinning] = useState<boolean>(true);
  const [auditStatusFilterData, setAuditStatusFilterData] = useState<
    FilterOption[]
  >([]);
  const [searchValue, setSearchValue] = useState<string>("");
  // Add state to track data loading status
  const [dataLoaded, setDataLoaded] = useState(false);

  const [messageApi, contextHolder] = message.useMessage();
  const [, contextHolder2] = Modal.useModal();
  const { startDate, endDate } = useDateRangeStore();

  const hasFetched = useRef(false);

  const handleRowClick = (record: MainTableDataType) => {
    navigate(`/identifier-management/details`, { state: { record: record } });
  };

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

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      const response = await downloadGetMethodApi(GET_DOWNLOAD_IDENTIFIER);

      if (response.status === 200 && response.data instanceof Blob) {
        const contentDisposition = response.headers["content-disposition"];
        let filename = `report_${startDate}_to_${endDate}.xlsx`;

        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
          if (filenameMatch && filenameMatch[1]) {
            filename = filenameMatch[1];
          }
        }

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();

        link.remove();
        window.URL.revokeObjectURL(url);

        message.success("File downloaded successfully!");
      } else {
        handleApiError(response);
      }
    } catch (error) {
      console.error("Download error:", error);
      message.warning("Failed to download file. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };
  const handleDownloadSample = async () => {
    try {
      setIsDownloadingSample(true);

      const response = await downloadGetMethodApi(
        GET_DOWNLOAD_IDENTIFIER_TEMPLATE
      );

      if (response.status === 200 && response.data instanceof Blob) {
        const contentDisposition = response.headers["content-disposition"];
        let filename = `report_${startDate}_to_${endDate}.xlsx`;

        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
          if (filenameMatch && filenameMatch[1]) {
            filename = filenameMatch[1];
          }
        }

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();

        link.remove();
        window.URL.revokeObjectURL(url);

        message.success("File downloaded successfully!");
      } else {
        handleApiError(response);
      }
    } catch (error) {
      console.error("Download error:", error);
      message.warning("Failed to download file. Please try again.");
    } finally {
      setIsDownloadingSample(false);
    }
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

      // Dynamic filter assignment
      let columnFilters: FilterOption[] | false = false;
      if (columnValue === "audit_status") {
        columnFilters = auditStatusFilterData;
      }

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
          columnValue === "actions" ||
          columnValue === "action" ||
          columnValue === "audit_status"
            ? false
            : (a: any, b: any) => {
                const valA = a[columnValue];
                const valB = b[columnValue];

                if (typeof valA === "number" && typeof valB === "number") {
                  return valA - valB;
                }

                return String(valA).localeCompare(String(valB));
              },
        filters: columnFilters,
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

  // const handleChangePage = (value: string) => {
  //   navigate(`/corporate-actions/${value}`);
  // };

  // Debounced search function
    const debouncedSearch = useMemo(
        () =>
          _.debounce((searchTerm: string) => {
            setCurrentPage(1);
            // Keep all existing parameters, just add search at the end
            fetchDataWithParams(1, pageSize, "", null, searchTerm);
          }, 500),
        [pageSize]
      );
  
    // Cleanup debounced function
    useEffect(() => {
      return () => {
        debouncedSearch.cancel();
      };
    }, [debouncedSearch]);
  
    const onSearch = (value: string) => {
      setSearchValue(value);
      debouncedSearch(value);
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
    caType: string = "",
    searchString: string = ""
  ): Promise<void> => {
    try {
      setIsSpinning(true);
      setDataLoaded(false);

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
      let apiUrl: string = `${GET_IDENTIFIER_MANAGEMENT_SECURITIES}?sort=${sortingParam}&page=${page}&page_size=${size}${caType}`;

      // Add filter parameter
      if (filterString) {
        apiUrl += `&filter=${filterString}`;
      } else {
        apiUrl += `&filter=`;
      }

      if (searchString) {
        apiUrl += `&search=${encodeURIComponent(searchString)}`;
      }

      console.log("API URL:", apiUrl);
      const params = {
        from_date: startDate,
        to_date: endDate,
      };
      // Use GET method instead of POST since you're using query parameters
      const response = await getMethodApi(apiUrl, params);

      if (response.status === 200) {
        console.log("API Response received:", response.data);

        if (!response.data || typeof response.data !== "object") {
          warning("Invalid data received from server");
          return;
        }

        const results: any[] = response.data.results || [];

        if (results.length === 0) {
          // setAllData([]);
          setIsDataSource([]);
          setDataLoaded(true);
          return;
        }

        // Add keys to each item
        const resultsWithKeys = results.map((item: any, index: number) => ({
          ...item,
          file_uploaded_date: item.file_uploaded_date.split("T")[0],
          modified_date: item.modified_date.split("T")[0],
          key: item.global_ca_id?.toString() || `row-${index}`,
        }));

        console.log("Transformed Results:", resultsWithKeys);

        // Store all data (for current page)
        // setAllData(resultsWithKeys);
        setIsDataSource(resultsWithKeys);

        // Audit Status Filter - fix the processing
        if (response.data.audit_status_filter) {
          let auditStatusFilterOptions: FilterOption[] = [];
          response.data.audit_status_filter?.forEach((data: string) => {
            auditStatusFilterOptions.push({
              text: data, // This should display in the filter dropdown
              value: String(data), // This is used for filtering
            });
          });
          setAuditStatusFilterData(auditStatusFilterOptions);
        }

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

        setDataLoaded(true);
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
              title="Identifier Management"
              onBack={() => {
                // navigate to previous page
              }}
              className="containerAfterHeader formHeader"
              extra={[
                <Button
                  key="Download-btn-all"
                  type="dashed"
                  className="reload-btn ML20"
                  icon={<DownloadOutlined />}
                  onClick={handleDownload}
                  loading={isDownloading}
                  disabled={!dataLoaded || isDownloading}
                  // style={{ marginLeft: 10 }}/
                >
                  {isDownloading
                    ? "Downloading..."
                    : "Download All Identifiers"}
                </Button>,
                <Button
                  key="Download-btn"
                  type="dashed"
                  className="reload-btn ML20"
                  icon={<DownloadOutlined />}
                  onClick={handleDownloadSample}
                  loading={isDownloadingSample}
                  disabled={!dataLoaded || isDownloadingSample}
                  // style={{ marginLeft: 10 }}/
                >
                  {isDownloadingSample ? "Downloading..." : "Download Sample"}
                </Button>,
                <Button
                  key="Upload-btn"
                  type="dashed"
                  className="reload-btn ML20"
                  icon={<UploadOutlined />}
                  onClick={() => {
                    navigate("/identifier-management/upload");
                  }} // Update with actual navigation
                  disabled={!dataLoaded || isDownloading}
                  // style={{ marginLeft: 10 }}/
                >
                  {"Upload"}
                </Button>,

                <div key="search-box" className="ML20">
                  {/* <Select
                    defaultValue="all"
                    style={{ width: 70 }}
                    className="MR10"
                    onChange={(value) => setCurrentSearchColumn(value)}
                    options={searchoptions}
                  /> */}
                  <Tooltip title="Search by Name, ISIN, MIC">
                    <Search
                      placeholder={`Search`}
                      onChange={(e) => onSearch(e.target.value)}
                      onSearch={onSearch}
                      allowClear
                      style={{ width: 150 }}
                      value={searchValue}
                    />
                  </Tooltip>
                </div>,
                <div className="pageDescriptionTable" key="page-description">
                  Build & manage the security universe.
                </div>,
              ]}
            />

            <Table<MainTableDataType>
              className={styles.customTable}
              columns={displayColumns}
              dataSource={isDataSource}
              scroll={{ x: "max-content", y: 55 * 5 }}
              onChange={handleTableData}
              rowSelection={{ type: "checkbox" }}
              onRow={(record) => ({
                onClick: () => handleRowClick(record),
                onKeyDown: (e) => {
                  if (e.key === "Enter") {
                    handleRowClick(record);
                  }
                },
                tabIndex: 0,
                className: "clickable-row",
              })}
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
          </div>
        </Spin>
      </LayoutComponent>
    </>
  );
};

export default IdentifierManagement;
