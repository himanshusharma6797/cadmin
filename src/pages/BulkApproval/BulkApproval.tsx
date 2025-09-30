// import { useState } from "react";
import { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  Button,
  Input,
  message,
  Modal,
  Select,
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
  CheckOutlined,
  CloseOutlined,
  ExclamationCircleOutlined,
  FilterOutlined,
} from "@ant-design/icons";
import { PageHeader } from "@ant-design/pro-layout";
import { useNavigate } from "react-router-dom";
import BooleanStatus from "@/components/common/BooleanStatus";
import StatusBox from "@/components/common/StatusBox";
import { getMethodApi, postMethodApi } from "@/utils/commonAxios";
import AdminStatusBox from "@/components/common/Stage";
import StageBox from "@/components/common/StageBox";
import { useAuth } from "@/hooks/useAuth";
import {
  GET_CA_TYPES,
  POST_BULK_APPROVAL,
  POST_BULK_APPROVE_REJECT,
} from "@/api/endpoint/endpoints";
import { useDateRangeStore } from "@/stores/dateRangeStore";
import type { TableProps } from "antd";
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

interface ApiResponse {
  status: number;
  data: any;
}

interface FormattedCAType {
  value: string;
  label: string;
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

interface DataType {
  [key: string]: string;
}

type Item = {
  dataIndex: string;
};

type Props = {};

const BulkApproval = ({}: Props) => {
  const { logout } = useAuth();
  const { styles } = useStyle();
  const navigate = useNavigate();
  const [columns, setColumns] = useState([]);
  // const [selectedCAType, setSelectedCAType] = useState<string>("All");
  const [selectedCAType, setSelectedCAType] =
    useState<string>("ORD_DIV,SPL_DIV");
  // const [allData, setAllData] = useState<MainTableDataType[]>([]);
  const [isDataSource, setIsDataSource] = useState<MainTableDataType[]>([]);
  const [selectedRows, setSelectedRows] = useState<MainTableDataType[]>([]);
  const [displayColumns, setDisplayColumns] = useState([]);
  const [pageSize, setPageSize] = useState(10);
  const [count, setCount] = useState(0);
  // const [totalPage, setTotalPage] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isSpinning, setIsSpinning] = useState<boolean>(true);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  //   const [selectedRows, setSelectedRows] = useState<DataType[]>([]);
  const [selectCATypes, setSelectCATypes] = useState<
    { value: string; label: string }[]
  >([]);
  const [auditStatusFilterData, setAuditStatusFilterData] = useState<
    FilterOption[]
  >([]);
  const [ruleNameFilterData, setRuleNameFilterData] = useState<FilterOption[]>(
    []
  );
  const [messageApi, contextHolder] = message.useMessage();
  const [modal, contextHolder2] = Modal.useModal();
  const { startDate, endDate } = useDateRangeStore();
  const [searchValue, setSearchValue] = useState<string>("");

  const hasFetched = useRef(false);

  const warning = (msg: string) => {
    messageApi.open({
      type: "warning",
      content: msg,
    });
  };

  const rowSelection: TableProps<DataType>["rowSelection"] = {
    selectedRowKeys,
    onChange: (keys, rows) => {
      setSelectedRowKeys(keys);
      setSelectedRows(rows);
      console.log("Selected Rows:", rows);
    },
    getCheckboxProps: (record: DataType) => ({
      name: record.index_name,
      disabled: record.status === "Disabled",
    }),
  };

  useEffect(() => {
    if (columns?.length > 0) {
      const filterDisplayColumn = columns?.filter(
        (item: Item) => !excludedFields.has(item.dataIndex)
      );
      setDisplayColumns(filterDisplayColumn);
    }
  }, [columns]);

  // FIXED: Main data fetch useEffect with proper dependencies
  useEffect(() => {
    // Reset hasFetched when dependencies change
    hasFetched.current = false;
    fetchData();
  }, [startDate, endDate]);

  // Updated useEffect for date range changes
  useEffect(() => {
    if (!startDate || !endDate) {
      // Clear everything including columns when date range is incomplete
      clearTableData();
      return;
    }

    // Clear current data before fetching new data
    setIsDataSource([]);
    setCount(0);

    fetchCAType();
  }, [startDate, endDate]);

  const fetchCAType = async () => {
    setIsSpinning(true);
    try {
      const response: ApiResponse = await getMethodApi(GET_CA_TYPES, {});

      if (response.status === 200) {
        const formattedArray: FormattedCAType[] = response.data?.results.map(
          (ele: any) => ({ label: ele.name, value: ele.sub_category })
        );
        // formattedArray.unshift({ label: "All", value: "" });
        setSelectCATypes(formattedArray);
      } else {
        handleApiError(response);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      warning("Failed to load dashboard data");
    } finally {
      setIsSpinning(false);
    }
  };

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

  useEffect(() => {
    if (isDataSource && isDataSource.length > 0) {
      // IMPORTANT: Recreate columns with updated filter data if they exist
      if (columns.length > 0) {
        const firstItem = isDataSource[0];
        const columnKeys: string[] = Object.keys(firstItem).filter(
          (key: string) => key !== "key"
        );
        const updatedColumns = createColumns(columnKeys);
        setColumns(updatedColumns);
      }
    }
  }, [isDataSource]);

  const createColumns = (columnValues: any) => {
    return columnValues.map((columnValue: any) => {
      const COLUMN_STYLE = { width: "200%" };

      // Dynamic filter assignment
      let columnFilters: FilterOption[] | false = false;
      if (columnValue === "audit_status") {
        columnFilters = auditStatusFilterData;
      } else if (columnValue === "rule_name") {
        columnFilters = ruleNameFilterData;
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
          columnValue === "audit_status" ||
          columnValue === "rule_name"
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

  // Debounced search function
  const debouncedSearch = useMemo(
    () =>
      _.debounce((searchTerm: string) => {
        setCurrentPage(1);
        // Keep all existing parameters, just add search at the end
        fetchDataWithParams(1, pageSize, "", null, selectedCAType, searchTerm);
      }, 500),
    [pageSize, selectedCAType]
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
    caType: string = selectedCAType && selectedCAType !== ""
      ? `&ca_type=${selectedCAType}`
      : "",
    searchString: string = ""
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
      let apiUrl: string = `${POST_BULK_APPROVAL}?sort=${sortingParam}&page=${page}&page_size=${size}${caType}`;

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
      const response = await postMethodApi(apiUrl, params);

      if (response.status === 200) {
        console.log("API Response received:", response.data);

        if (!response.data || typeof response.data !== "object") {
          warning("Invalid data received from server");
          clearTableData();
          return;
        }

        const results: any[] = response.data.results || [];

        if (results.length === 0) {
          clearTableData();
          return;
        }

        // Add keys to each item
        const resultsWithKeys = results.map((item: any, index: number) => ({
          ...item,
          file_uploaded_date: item?.file_uploaded_date,
          modified_date: item?.modified_date,
          key: item?.global_ca_id?.toString() || `row-${index}`,
        }));

        console.log("Transformed Results:", resultsWithKeys);

        // Store all data (for current page)
        // setAllData(resultsWithKeys);
        setIsDataSource(resultsWithKeys);

        // Audit Status Filter
        if (response.data.audit_status_filter) {
          let auditStatusFilterOptions: FilterOption[] = [];
          response.data.audit_status_filter.forEach((data: string) => {
            auditStatusFilterOptions.push({
              text: data,
              value: String(data),
            });
          });
          setAuditStatusFilterData(auditStatusFilterOptions);
        }

        // Rule Name Filter
        if (response.data.rule_name_filter) {
          let ruleNameFilterOptions: FilterOption[] = [];
          response.data.rule_name_filter.forEach((data: string) => {
            ruleNameFilterOptions.push({
              text: data,
              value: String(data),
            });
          });
          setRuleNameFilterData(ruleNameFilterOptions);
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
      } else {
        console.error("API returned non-200 status:", response.status);
        clearTableData();
        handleApiError(response);
      }
    } catch (error) {
      console.error("Error in fetchDataWithParams:", error);
      clearTableData();
      warning("Failed to fetch data. Please try again.");
    } finally {
      setIsSpinning(false);
    }
  };

  const clearTableData = (): void => {
    setIsDataSource([]);
    setCount(0);
    setAuditStatusFilterData([]);
    setRuleNameFilterData([]);
    setColumns([]); // Clear columns
    setDisplayColumns([]); // Clear display columns
  };

  const handleChangeCAType = (value: string) => {
    setSelectedCAType(value);
    const caType = `&ca_type=${value}`;
    fetchDataWithParams(1, pageSize, "", null, caType);
  };

  const onChangePage = (pageNumber: any, pageSize: any) => {
    console.log("pageNumber", pageNumber);
    console.log("pageSize", pageSize);
  };

  // Updated approveRejectCA function with proper state clearing and refetch
  const approveRejectCA = (action: string) => {
    if (selectedRows.length === 0) {
      warning("Please select a row from the nested table.");
      return;
    }

    const updatedData = selectedRows?.map((element) => {
      return {
        global_ca_id: element.global_ca_id,
        flag: action,
        audit_status: element.audit_status,
      };
    });

    const params = {
      user_details: {
        user_role: "QC",
        useremail_id: "QC@indxx.com",
      },
      data: updatedData,
    };

    postMethodApi(POST_BULK_APPROVE_REJECT, params)
      .then((response) => {
        if (response.status === 200) {
          messageApi.success("Action completed successfully");

          // Clear selected rows and keys properly
          setSelectedRows([]);
          setSelectedRowKeys([]);

          // Reset hasFetched flag and refetch data
          hasFetched.current = false;
          fetchDataWithParams(currentPage, pageSize, "", null); // Use current pagination state
        } else {
          handleApiError(response);
        }
      })
      .catch((error) => {
        console.error("Error in approve/reject:", error);
        warning("An error occurred during the operation");
      });
  };

  return (
    <>
      <LayoutComponent>
        {contextHolder}
        {contextHolder2}

        <Spin spinning={isSpinning} size="small">
          <div>
            <PageHeader
              title="Bulk Approval"
              onBack={() => {
                // navigate to previous page
              }}
              className="containerAfterHeader formHeader"
              extra={[
                <div key="ca-type-select" className="DF AIC JCC MR20">
                  <Tooltip title="CA Type">
                    <Select
                      defaultValue="ORD_DIV,SPL_DIV"
                      style={{ width: 130 }}
                      onChange={handleChangeCAType}
                      listHeight={128} // Adjust as needed
                      options={selectCATypes}
                    />
                  </Tooltip>
                </div>,
                <Button
                  type={"dashed"}
                  className={"reload-btn approve_btn"}
                  disabled={selectedRows.length === 0}
                  onClick={() =>
                    modal.confirm({
                      title: "Confirm",
                      centered: true,
                      icon: <ExclamationCircleOutlined />,
                      content: "Do you want to approve?",
                      onOk() {
                        approveRejectCA("A");
                      },
                      okText: "Approve",
                      cancelText: "Cancel",
                    })
                  }
                >
                  Approve <CheckOutlined />
                </Button>,
                <Button
                  type={"dashed"}
                  disabled={selectedRows.length === 0}
                  className={"ML20 reload-btn reject_btn"}
                  onClick={() =>
                    modal.confirm({
                      title: "Confirm",
                      centered: true,
                      icon: <ExclamationCircleOutlined />,
                      content: "Do you want to Reject?",
                      onOk() {
                        approveRejectCA("R");
                      },
                    })
                  }
                >
                  Reject <CloseOutlined />
                </Button>,

                <div key="search-box" className="ML20">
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
              rowSelection={{ type: "checkbox", ...rowSelection }}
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

export default BulkApproval;
