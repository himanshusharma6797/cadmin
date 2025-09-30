// import { useState } from "react";
import React, { ReactNode, useEffect, useMemo, useRef, useState } from "react";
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
// import type { TableColumnsType } from "antd";
import type { TableProps } from "antd";
import { createStyles } from "antd-style";
import type { FullToken } from "antd-style";
// import "@/App.css";
import LayoutComponent from "@/components/Layout";
import {
  DownloadOutlined,
  ExclamationCircleOutlined,
  FilterOutlined,
  StopOutlined,
} from "@ant-design/icons";
import { PageHeader } from "@ant-design/pro-layout";
import { useNavigate } from "react-router-dom";
import BooleanStatus from "@/components/common/BooleanStatus";
import StatusBox from "@/components/common/StatusBox";
import {
  downloadPostMethodApi,
  getMethodApi,
  postMethodApi,
} from "@/utils/commonAxios";
import AdminStatusBox from "@/components/common/Stage";
import StageBox from "@/components/common/StageBox";
import MultiColorValues from "@/components/common/MultiColorValues";
import CommentInput from "@/components/common/CommentComponent";
import { useAuth } from "@/hooks/useAuth";
import {
  GET_CA_TYPES,
  POST_DOWNLOAD_GC,
  POST_GC_INVALIDATE,
  POST_GET_GC_CA,
  POST_GET_MASTER_CA_DETAILS,
  POST_GET_SEARCH_OPTIONS,
} from "@/api/endpoint/endpoints";
import { useDateRangeStore } from "@/stores/dateRangeStore";
import { PulseLoader } from "@/components/Loaders/Loaders";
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

// Define types for the function parameters
// interface PaginationParams {
//   current: number;
//   pageSize: number;
//   total?: number;
// }

// interface FilterParams {
//   [key: string]: string[] | null;
//   gc_status?: string[] | null;
//   audit_status?: string[] | null;
//   rule_name?: string[] | null;
// }

interface FilterOption {
  text: ReactNode;
  value: string;
}

interface SorterParams {
  field?: string;
  order?: "ascend" | "descend";
}

// interface ExtraParams {
//   currentDataSource?: any[];
//   action?: "paginate" | "sort" | "filter";
// }

interface FormattedCAType {
  value: string;
  label: string;
}

interface ApiResponse {
  status: number;
  data: any;
}

// interface DataType {
//   key: string;
//   index_ticker: string;
//   index_name: string;
//   client_name: string;
//   status: string;
//   pre_opening: string;
//   opening: string;
//   submit: string;
//   admin_approval: string;
//   live_status: string;
// }

interface MainTableDataType {
  [key: string]: any;
}

interface NestedTableDataType {
  key: string;
  [key: string]: any; // Dynamic fields based on API response
}

// interface Comment {
//   id: string;
//   author: string;
//   content: string;
//   timestamp: string;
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

// Excluded fields for nested table
const excludedNestedFields = new Set([
  "id",
  "created_at",
  "updated_at",
  "internal_id",
  "global_ca_id",
  "global_security_id",
  "ca_id",
  "name",
  "ca_type",
  "adjustment_factor",
  "ratio",
  "offered_price",
  "old_value",
  "new_value",
  "spunoff_name",
  "start_subscription",
  "end_subscription",
  "created_date",
  "created_by",
  "modified_date",
  "modified_by",
  "state",
  "status",
  "selected",
  "gc_status",
  "flag",
  "comment",
  "gc_stage",
  "audit_status",
  "action",
]);

type Item = {
  dataIndex: string;
};

type Props = {};

const GoldenCopy = ({}: Props) => {
  const { logout } = useAuth();
  const { styles } = useStyle();
  const navigate = useNavigate();
  const [columns, setColumns] = useState([]);
  const [nestedColumns, setNestedColumns] = useState([]);
  const [selectCATypes, setSelectCATypes] = useState<
    { value: string; label: string }[]
  >([]);
  const [selectedCAType, setSelectedCAType] = useState<string>("");
  const [searchoptions, setSearchOptions] = useState<FormattedCAType[]>([]);
  const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([]);
  const [commentData, setCommentData] = useState<string>();
  const [allData, setAllData] = useState<MainTableDataType[]>([]);
  const [isDataSource, setIsDataSource] = useState<MainTableDataType[]>([]);
  // Add state to track pre-selected keys for each nested table
  const [preSelectedKeys, setPreSelectedKeys] = useState<{
    [key: string]: React.Key[];
  }>({});
  const [displayColumns, setDisplayColumns] = useState([]);
  // const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isDownloading, setIsDownloading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [count, setCount] = useState(0);
  // const [totalPage, setTotalPage] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [auditStatusFilterData, setAuditStatusFilterData] = useState<
    FilterOption[]
  >([]);
  const [ruleNameFilterData, setRuleNameFilterData] = useState<FilterOption[]>(
    []
  );
  // const [selectedRows, setSelectedRows] = useState<DataType[]>([]);
  const [selectedRowsNested, setSelectedRowsNested] = useState<
    NestedTableDataType[]
  >([]);
  const [isSpinning, setIsSpinning] = useState<boolean>(true);
  const [searchValue, setSearchValue] = useState<string>("");
  // const [iconFilterData, setIconFilterData] = useState([
  //   {
  //     text: "One",
  //     value: "one",
  //   },
  //   {
  //     text: "Two",
  //     value: "two",
  //   },
  // ]);

  // Add state to track data loading status
  const [dataLoaded, setDataLoaded] = useState(false);

  const [messageApi, contextHolder] = message.useMessage();
  const [modal, contextHolder2] = Modal.useModal();
  const { startDate, endDate } = useDateRangeStore();

  // Change this to store nested data dynamically
  const [nestedTableData, setNestedTableData] = useState<{
    [key: string]: NestedTableDataType[];
  }>({});

  // Add loading state for nested tables
  const [nestedTableLoading, setNestedTableLoading] = useState<{
    [key: string]: boolean;
  }>({});

  const hasFetched = useRef(false);

  const handleRowClick = (record: MainTableDataType) => {
    // Use global_ca_id as the primary key, fallback to key
    const uniqueKey = record.global_ca_id?.toString() || record.key;

    if (expandedRowKeys.includes(uniqueKey)) {
      setExpandedRowKeys([]);
    } else {
      setExpandedRowKeys([uniqueKey]);
      // Fetch nested data if not already loaded
      if (!nestedTableData[uniqueKey]) {
        fetchNestedData(record, uniqueKey);
      }
    }
  };

  // Function to ensure Final row exists
  const ensureFinalRow = (
    data: NestedTableDataType[],
    mainKey: string
  ): NestedTableDataType[] => {
    const finalRowExists = data.some(
      (item) => item.datasource === "Final" || item.datasource === "Final"
    );

    if (!finalRowExists && data.length > 0) {
      // Create Final row with same structure as other rows but empty values
      const sampleRow = data[0];
      const finalRow: NestedTableDataType = {
        key: `${mainKey}-final`,
        ...Object.keys(sampleRow).reduce((acc, key) => {
          if (key === "key") return acc;
          if (key === "datasource") {
            acc[key] = "Final";
          } else if (typeof sampleRow[key] === "number") {
            acc[key] = 0;
          } else {
            acc[key] = "";
          }
          return acc;
        }, {} as any),
      };

      return [...data, finalRow];
    }

    return data;
  };

  // Updated fetchNestedData function to regenerate columns for each unique data structure
  const fetchNestedData = async (
    record: MainTableDataType,
    uniqueKey: string
  ) => {
    setNestedTableLoading((prev) => ({ ...prev, [uniqueKey]: true }));

    try {
      const payload = {
        global_ca_id: record.global_ca_id || parseInt(record.key || "0"),
      };
      const response = await postMethodApi(POST_GET_MASTER_CA_DETAILS, payload);

      if (response.status === 200) {
        let transformedNestedData = response.data.data.map(
          (item: any, index: number) => ({
            key: `${uniqueKey}-${index + 1}`,
            ...item, // Keep all fields as they come from API
            ...response.data?.optional_fields[0][index],
          })
        );

        // Ensure Final row exists
        transformedNestedData = ensureFinalRow(
          transformedNestedData,
          uniqueKey
        );

        setNestedTableData((prev) => ({
          ...prev,
          [uniqueKey]: transformedNestedData,
        }));

        // IMPORTANT: Always regenerate columns based on the current nested data structure
        // This ensures columns match the data structure for different CA types
        if (transformedNestedData.length > 0) {
          const nestedFiltersList = Object.keys(
            transformedNestedData[0]
          )?.filter(
            (fieldKey) =>
              !excludedNestedFields.has(fieldKey) && fieldKey !== "key"
          );

          // Create new columns for this specific nested table structure
          const newNestedColumns = createNestedColumns(nestedFiltersList);
          setNestedColumns(newNestedColumns);

          console.log(
            "Generated nested columns for CA type:",
            record.ca_type,
            newNestedColumns
          );
          console.log(
            "Nested data structure:",
            Object.keys(transformedNestedData[0])
          );
        }
      } else if (response.status === 401) {
        warning("Session Expired");
        setTimeout(() => {
          logout();
        }, 2000);
      } else if (response.status === 408) {
        warning("Token Expired");
        navigate("/");
      } else {
        warning("Failed to load nested data");
        console.error("API Error:", response);
      }
    } catch (error) {
      console.error("Error fetching nested data:", error);
      warning("Error loading nested data");
    } finally {
      setNestedTableLoading((prev) => ({ ...prev, [uniqueKey]: false }));
    }
  };

  const warning = (msg: string) => {
    messageApi.open({
      type: "warning",
      content: msg,
    });
  };

  // const rowSelection: TableProps<DataType>["rowSelection"] = {
  //   selectedRowKeys,
  //   onChange: (keys, rows) => {
  //     setSelectedRowKeys(keys);
  //     setSelectedRows(rows);
  //   },
  //   getCheckboxProps: (record: DataType) => ({
  //     name: record.index_name,
  //     disabled: record.status === "Disabled",
  //   }),
  // };

  // FIXED: Separate useEffect for search options - don't interfere with main loading
  useEffect(() => {
    const fetchSearchOptions = async () => {
      try {
        const response = await postMethodApi(POST_GET_SEARCH_OPTIONS, {});

        if (response.status === 200) {
          const updatedOptions = response.data.SEARCH.map((option: any) => ({
            value: option.toLowerCase(),
            label: option,
          }));
          setSearchOptions(updatedOptions);
        } else {
          handleApiError(response);
        }
      } catch (error) {
        console.error("Error fetching search options:", error);
        warning("Failed to load search options");
      } finally {
        // setSearchOptionsLoading(false);
      }
    };

    fetchSearchOptions();
  }, []);

  useEffect(() => {
    // Only update display columns if we have both columns and data
    if (columns?.length > 0 && isDataSource?.length > 0) {
      const filterDisplayColumn = columns?.filter(
        (item: Item) => !excludedFields.has(item.dataIndex)
      );
      setDisplayColumns(filterDisplayColumn);
    }
  }, [columns, isDataSource]);

  useEffect(() => {
    postMethodApi(POST_GET_SEARCH_OPTIONS, {}).then((response) => {
      if (response.status === 200) {
        setIsSpinning(false);
        const updatedOptions = response.data.SEARCH.map((option: any) => ({
          value: option.toLowerCase(),
          label: option,
        }));
        setSearchOptions(updatedOptions);
      } else if (response.status === 401) {
        warning("Session Expired");
        setTimeout(() => {
          logout();
        }, 2000);
      } else if (response.status === 408) {
        warning("Token Expired");
        navigate("/");
      } else {
        warning("An unexpected error occurred");
      }
    });
  }, []);

  const handleDownload = async () => {
    try {
      setIsDownloading(true);

      const params = {
        from_date: startDate,
        to_date: endDate,
        export_type: "excel",
        table_flag: "G",
        data_flag: "",
      };

      const response = await downloadPostMethodApi(POST_DOWNLOAD_GC, params);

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

  // Updated useEffect for date range changes
  useEffect(() => {
    if (!startDate || !endDate) {
      // Clear everything including columns when date range is incomplete
      clearTableData();
      return;
    }

    // Clear current data before fetching new data
    setAllData([]);
    setIsDataSource([]);
    setCount(0);
    setExpandedRowKeys([]); // Clear expanded rows
    setNestedTableData({}); // Clear nested table data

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
        formattedArray.unshift({ label: "All", value: "" });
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
          columnValue === "audit_status" || columnValue === "rule_name"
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
        filterMultiple: true,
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
        render: (value: any, _: any) => {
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
          } else if (columnValue === "client") {
            return <MultiColorValues data={value?.split(",")} />;
          } else {
            return <div>{value}</div>;
          }
        },
      };
    });
  };

  // Create dynamic columns for nested table
  const createNestedColumns = (columnValues: any) => {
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
        width: 130,
        render: (value: any, record: any) => {
          const isVendorFinal = record.datasource === "Final";

          if (isVendorFinal) {
            return (
              <EditableCell
                value={value}
                onChange={(newValue) =>
                  handleNestedEdit(
                    record.key.split("-")[0],
                    record.key,
                    columnValue,
                    newValue
                  )
                }
              />
            );
          } else {
            return <div style={{ padding: "5px" }}>{value || "-"}</div>;
          }
        },
      };
    });
  };

  // Handle editing of nested table cells
  const handleNestedEdit = (
    mainKey: string,
    nestedKey: string,
    field: string,
    value: string
  ) => {
    setNestedTableData((prev) => ({
      ...prev,
      [mainKey]: prev[mainKey].map((item) =>
        item.key === nestedKey ? { ...item, [field]: value } : item
      ),
    }));
  };

  // Handle row selection - copy selected row data to Final row
  const handleRowSelection = (
    mainKey: string,
    selectedRow: NestedTableDataType
  ) => {
    const isSelectedRowFinal = selectedRow.datasource === "Final";

    if (!isSelectedRowFinal) {
      setNestedTableData((prev) => ({
        ...prev,
        [mainKey]: prev[mainKey].map((item) => {
          const isItemFinal = item.datasource === "Final";
          if (isItemFinal) {
            // Copy all data from selected row to Final row, but keep the vendor name as "Final"
            const updatedItem = { ...selectedRow };
            updatedItem.key = item.key; // Keep original key
            if (updatedItem.datasource) {
              updatedItem.datasource = "Final";
            }
            return updatedItem;
          }
          return item;
        }),
      }));
    }
  };

  // Updated editable cell component
  const EditableCell: React.FC<{
    value: string;
    onChange: (value: string) => void;
    editable?: boolean;
  }> = ({ value, onChange, editable = true }) => {
    const [editing, setEditing] = useState(false);
    const [inputValue, setInputValue] = useState(value);

    useEffect(() => {
      setInputValue(value);
    }, [value]);

    const handleSave = () => {
      onChange(inputValue);
      setEditing(false);
    };

    const handleClick = () => {
      if (editable) {
        setEditing(true);
      }
    };

    return editing && editable ? (
      <Input
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onPressEnter={handleSave}
        onBlur={handleSave}
        autoFocus
      />
    ) : (
      <div
        onClick={handleClick}
        style={{
          padding: "5px",
          cursor: editable ? "pointer" : "default",
          opacity: editable ? 1 : 0.6,
          backgroundColor: editable ? "transparent" : "#f5f5f5",
        }}
      >
        {value || "-"}
      </div>
    );
  };

  // Update the rowSelectionNested function to use pre-selected keys
  const rowSelectionNested = (
    mainKey: string
  ): TableProps<NestedTableDataType>["rowSelection"] => ({
    type: "radio", // This creates radio button selection
    selectedRowKeys: preSelectedKeys[mainKey] || [], // Pre-select based on API response
    onChange: (
      selectedRowKeys: React.Key[],
      selectedRows: NestedTableDataType[]
    ) => {
      // Update the pre-selected keys state
      setPreSelectedKeys((prev) => ({
        ...prev,
        [mainKey]: selectedRowKeys,
      }));

      setSelectedRowsNested(selectedRows);

      // Handle row selection - copy data to Final row
      if (selectedRows.length > 0) {
        handleRowSelection(mainKey, selectedRows[0]);
      }
    },
    getCheckboxProps: (record: NestedTableDataType) => ({
      disabled: record.datasource === "Final", // Final row cannot be selected
    }),
  });

  // Update the expandedRowRender to use the updated rowSelection
  const expandedRowRender = (record: any) => {
    const uniqueKey = record.global_ca_id?.toString() || record.key;
    const data = nestedTableData[uniqueKey] || [];
    const isLoading = nestedTableLoading[uniqueKey] || false;

    if (isLoading) {
      return <PulseLoader size="sm" color="primary" />;
    }

    return (
      <div key={`expanded-${uniqueKey}`}>
        <Table<NestedTableDataType>
          columns={nestedColumns}
          rowSelection={rowSelectionNested(uniqueKey)} // Use updated rowSelection
          dataSource={data}
          pagination={false}
          size="small"
          className="nestedTable"
          rowKey="key"
          loading={isLoading}
        />

        <CommentInput
          author="Himanshu Sharma"
          setCommentDataState={setCommentData}
          title={`Comments for ${record.Name || record.name || "Record"}`}
        />

        <div className="DF JCSB AIC MT20">
          <div className="DF AIC FG16 IStretchF MR20">
            <Input
              disabled={false}
              width={"350px"}
              className="link_input"
              placeholder="Reference Link..."
            />
          </div>
          <div>
            <Button
              type={"primary"}
              className={"invalidate_btn"}
              onClick={() =>
                modal.confirm({
                  title: "Confirm",
                  centered: true,
                  icon: <ExclamationCircleOutlined />,
                  content: "Do you want to invalidate?",
                  onOk() {
                    invalidateCA("A", record);
                  },
                })
              }
            >
              Invalidate <StopOutlined />
            </Button>
          </div>
        </div>
      </div>
    );
  };

  const handleChangeCAType = (value: string) => {
    setSelectedCAType(value);
    setExpandedRowKeys([]);
    setNestedTableData({});
    setNestedColumns([]); // Clear nested columns
    setNestedTableLoading({});
    setSelectedRowsNested([]);

    const caType = `&ca_type=${value}`;
    fetchDataWithParams(1, pageSize, "", null, caType);
  };

  // Add this useEffect to sync isDataSource when allData changes
  useEffect(() => {}, [allData, selectedCAType]);

  const handleChangePage = (value: string) => {
    navigate(`/corporate-actions/${value}`);
  };

  const invalidateCA = (_: string, record: any) => {
    if (!commentData || commentData.trim() === "") {
      warning("Please enter a comment before proceeding.");
      return;
    }
    if (selectedRowsNested.length === 0) {
      warning("Please select a row from the nested table.");
      return;
    }

    const params = {
      global_ca_id: record.global_ca_id || parseInt(record.key),
      datasource: "MM",
      usermail_id: "test@indxx.com",
    };

    postMethodApi(POST_GC_INVALIDATE, params)
      .then((response) => {
        if (response.status === 200) {
          messageApi.success("Action completed successfully");
          setExpandedRowKeys([]);

          console.log(searchoptions);

          // Reset and refetch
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
      let apiUrl: string = `${POST_GET_GC_CA}?sort=${sortingParam}&page=${page}&page_size=${size}${caType}`;

      // Add filter parameter
      if (filterString) {
        apiUrl += `&${filterString}`; // Changed from &filter= to direct append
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
          key: item.global_ca_id?.toString() || `row-${index}`,
        }));

        console.log("Transformed Results:", resultsWithKeys);

        // Store all data (for current page)
        setAllData(resultsWithKeys);
        setIsDataSource(resultsWithKeys);

        // Audit Status Filter
        if (response.data.audit_status_filter) {
          let auditStatusFilterOptions: FilterOption[] = [];
          response.data.audit_status_filter.forEach((data: string) => {
            auditStatusFilterOptions.push({
              text: data, // Or use appropriate component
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
              text: data, // Assuming rule names are displayed as is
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
        if (resultsWithKeys.length > 0) {
          const firstItem = resultsWithKeys[0];
          const columnKeys: string[] = Object.keys(firstItem).filter(
            (key: string) => key !== "key"
          );
          const newColumns = createColumns(columnKeys);
          setColumns(newColumns);

          // Also update display columns
          const filterDisplayColumn = newColumns.filter(
            (item: Item) => !excludedFields.has(item.dataIndex)
          );
          setDisplayColumns(filterDisplayColumn);
        }

        setDataLoaded(true);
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
    setAllData([]);
    setIsDataSource([]);
    setCount(0);
    setAuditStatusFilterData([]);
    setRuleNameFilterData([]);
    setColumns([]);
    setDisplayColumns([]);
    setNestedColumns([]); // Clear nested columns
    setExpandedRowKeys([]);
    setNestedTableData({}); // Clear nested data
    setNestedTableLoading({}); // Clear nested loading states
    setSelectedRowsNested([]); // Clear selected nested rows
    setDataLoaded(true);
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

        {/* {!isSpinning ? ( */}
        <Spin spinning={isSpinning} size="small">
          <div>
            <PageHeader
              title="Golden Copy"
              onBack={() => {
                // navigate to previous page
              }}
              className="containerAfterHeader formHeader"
              extra={[
                <Button
                  key="reload-btn"
                  type="dashed"
                  className="reload-btn ML20"
                  icon={<DownloadOutlined />}
                  onClick={handleDownload}
                  loading={isDownloading}
                  disabled={!dataLoaded || isDownloading}
                  // style={{ marginLeft: 10 }}/
                >
                  {isDownloading ? "Downloading..." : "Download"}
                </Button>,
                <div key="ca-type-select" className="DF AIC JCC ML20">
                  <Tooltip title="CA Type">
                    <Select
                      defaultValue="All"
                      style={{ width: 130 }}
                      onChange={handleChangeCAType}
                      listHeight={128} // Adjust as needed
                      options={selectCATypes}
                    />
                  </Tooltip>
                </div>,
                <div key="page-select" className="DF AIC JCC ML20">
                  <Select
                    defaultValue="golden-copy"
                    style={{ width: 170 }}
                    onChange={handleChangePage}
                    options={[
                      {
                        value: "exceptional-handling",
                        label: "Exception Handling",
                      },
                      { value: "golden-copy", label: "Golden Copy" },
                    ]}
                  />
                </div>,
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
                  Approved & validated CA data.
                </div>,
              ]}
            />

            <Table<MainTableDataType>
              className={styles.customTable}
              columns={displayColumns}
              dataSource={isDataSource}
              scroll={{ x: "max-content", y: 55 * 5 }}
              onChange={handleTableData}
              expandable={{
                expandedRowRender,
                expandedRowKeys,
                onExpand: (expanded, record) => {
                  // Use the same unique key logic here
                  const uniqueKey =
                    record.global_ca_id?.toString() || record.key;
                  if (expanded) {
                    setExpandedRowKeys([uniqueKey]);
                    // Fetch nested data if not already loaded
                    if (!nestedTableData[uniqueKey]) {
                      fetchNestedData(record, uniqueKey);
                    }
                  } else {
                    setExpandedRowKeys([]);
                  }
                },
              }}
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
        {/* ) : (
          <PulseLoader size="lg" color="primary" />
        )} */}
      </LayoutComponent>
    </>
  );
};

export default GoldenCopy;
