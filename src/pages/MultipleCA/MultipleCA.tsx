// Updated Multiple CA Component with fixes
import React, { useEffect, useMemo, useRef, useState } from "react";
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
import type { TableProps } from "antd";
import { createStyles } from "antd-style";
import type { FullToken } from "antd-style";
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
import { postMethodApi } from "@/utils/commonAxios";
import AdminStatusBox from "@/components/common/Stage";
import StageBox from "@/components/common/StageBox";
import MultiColorValues from "@/components/common/MultiColorValues";
import CommentInput from "@/components/common/CommentComponent";
import { useAuth } from "@/hooks/useAuth";
import {
  POST_APPROVE_MASTER_CA,
  POST_GET_MASTER_CA_DETAILS,
  POST_MULTIPLE_CA,
} from "@/api/endpoint/endpoints";
import { useDateRangeStore } from "@/stores/dateRangeStore";
import { PulseLoader } from "@/components/Loaders/Loaders";
import _ from "lodash";
import GCStatus from "@/components/common/GCStatus";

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

interface FilterOption {
  text: React.ReactNode;
  value: string;
}

interface SorterParams {
  field?: string;
  order?: "ascend" | "descend";
}

interface MainTableDataType {
  [key: string]: any;
  children?: Array<{
    global_ca_id: number;
    ca_type: string;
    effective_date: string;
    audit_status: string;
  }>;
}

interface NestedTableDataType {
  key: string;
  selected?: boolean;
  [key: string]: any;
}

const excludedFields = new Set([
  "global_ca_id",
  "children",
  "audit_status",
  "ca_type",
  "effective_date",
]);

const excludedNestedFields = new Set([
  "id",
  "created_at",
  "updated_at",
  "internal_id",
  "global_ca_id",
  "global_security_id",
  "ca_id",
  "name",
  "offered_price",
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
  "action",
]);

const MultipleCA = () => {
  const { logout } = useAuth();
  const { styles } = useStyle();
  const navigate = useNavigate();

  // State variables
  const [columns, setColumns] = useState([]);
  const [nestedColumns, setNestedColumns] = useState([]);
  const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([]);
  const [expandedChildKeys, setExpandedChildKeys] = useState<React.Key[]>([]);
  const [commentData, setCommentData] = React.useState<string>();
  const [isDataSource, setIsDataSource] = useState<MainTableDataType[]>([]);
  const [displayColumns, setDisplayColumns] = useState([]);
  const [pageSize, setPageSize] = useState(10);
  const [count, setCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [auditStatusFilterData, setAuditStatusFilterData] = useState<
    FilterOption[]
  >([]);
  const [ruleNameFilterData, setRuleNameFilterData] = useState<FilterOption[]>(
    []
  );
  const [gcStatusFilterData, setGcStatusFilterData] = useState<FilterOption[]>(
    []
  );
  const [searchValue, setSearchValue] = useState<string>("");
  // const [selectedRowsNested, setSelectedRowsNested] = useState<
  //   NestedTableDataType[]
  // >([]);
  const [isSpinning, setIsSpinning] = useState<boolean>(true);

  const [messageApi, contextHolder] = message.useMessage();
  const [modal, contextHolder2] = Modal.useModal();
  const { startDate, endDate } = useDateRangeStore();

  const [nestedTableData, setNestedTableData] = useState<{
    [key: string]: NestedTableDataType[];
  }>({});

  const [nestedTableLoading, setNestedTableLoading] = useState<{
    [key: string]: boolean;
  }>({});

  // Track which child key has selected row data for approval
  const [selectedChildData, setSelectedChildData] = useState<{
    [childKey: string]: {
      selectedRow: NestedTableDataType | null;
      child: any;
      parentRecord: any;
    };
  }>({});

  const hasFetched = useRef(false);

  // Safe unique key generation helper function
  const getUniqueKey = (record: MainTableDataType): string => {
    if (
      record?.children &&
      Array.isArray(record.children) &&
      record.children.length > 0
    ) {
      return (
        record.children[0].global_ca_id?.toString() ||
        record.key?.toString() ||
        `row-${Math.random()}`
      );
    }
    return (
      record.key?.toString() ||
      record.global_security_id?.toString() ||
      `row-${Math.random()}`
    );
  };

  const getChildUniqueKey = (child: any, parentKey: string): string => {
    return `${parentKey}-child-${child.global_ca_id}`;
  };

  const handleRowClick = (record: MainTableDataType) => {
    const uniqueKey = getUniqueKey(record);

    if (expandedRowKeys.includes(uniqueKey)) {
      setExpandedRowKeys([]);
    } else {
      setExpandedRowKeys([uniqueKey]);
    }
  };

  const handleChildRowClick = (child: any, parentRecord: MainTableDataType) => {
    // Validate child data before proceeding
    if (!child || !child.global_ca_id) {
      console.warn("Invalid child data:", child);
      return;
    }

    const parentKey = getUniqueKey(parentRecord);
    const childKey = getChildUniqueKey(child, parentKey);

    console.log("Child row clicked:", { childKey, child });

    // Collapse all other child rows - only one can be expanded at a time
    setExpandedChildKeys([childKey]);

    // Fetch nested data if not already loaded
    if (!nestedTableData[childKey]) {
      fetchNestedData(child, childKey, parentRecord);
    }
  };

  // Function to ensure Final row exists
  const ensureFinalRow = (
    data: NestedTableDataType[],
    mainKey: string
  ): NestedTableDataType[] => {
    const finalRowExists = data.some((item) => item.datasource === "Final");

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

  const fetchNestedData = async (
    child: any,
    childKey: string,
    parentRecord: any
  ) => {
    setNestedTableLoading((prev) => ({
      ...prev,
      [childKey]: true,
    }));

    try {
      const payload = {
        global_ca_id: child.global_ca_id,
      };
      const response = await postMethodApi(POST_GET_MASTER_CA_DETAILS, payload);

      if (response.status === 200) {
        let transformedNestedData =
          response.data?.data.map((item: any, index: number) => ({
            key: `${childKey}-nested-${index + 1}`,
            ...item,
            ...response.data.optional_fields?.[0]?.[index],
          })) || [];

        transformedNestedData = ensureFinalRow(transformedNestedData, childKey);

        setNestedTableData((prev) => ({
          ...prev,
          [childKey]: transformedNestedData,
        }));

        // Store child data for approval process
        setSelectedChildData((prev) => ({
          ...prev,
          [childKey]: {
            selectedRow: null,
            child,
            parentRecord,
          },
        }));

        // Always regenerate columns based on the current nested data structure
        if (transformedNestedData.length > 0) {
          const nestedFiltersList = Object.keys(
            transformedNestedData[0]
          )?.filter(
            (fieldKey) =>
              !excludedNestedFields.has(fieldKey) && fieldKey !== "key"
          );
          const newNestedColumns = createNestedColumns(nestedFiltersList);
          setNestedColumns(newNestedColumns);
        }
      } else {
        handleApiError(response);
      }
    } catch (error) {
      console.error("Error fetching nested data:", error);
      warning("Error loading nested data");
    } finally {
      setNestedTableLoading((prev) => ({
        ...prev,
        [childKey]: false,
      }));
    }
  };

  const warning = (msg: string) => {
    messageApi.open({
      type: "warning",
      content: msg,
    });
  };

  // Handle editing of nested table cells
  const handleNestedEdit = (
    childKey: string,
    nestedKey: string,
    field: string,
    value: string
  ) => {
    setNestedTableData((prev) => {
      // Safety check to ensure the childKey exists and has data
      if (!prev[childKey] || !Array.isArray(prev[childKey])) {
        console.warn(`No data found for childKey: ${childKey}`);
        return prev;
      }

      return {
        ...prev,
        [childKey]: prev[childKey].map((item) =>
          item.key === nestedKey ? { ...item, [field]: value } : item
        ),
      };
    });
  };

  // Handle row selection - copy selected row data to Final row
  const handleRowSelection = (
    childKey: string,
    selectedRow: NestedTableDataType
  ) => {
    const isSelectedRowFinal = selectedRow.datasource === "Final";

    if (!isSelectedRowFinal) {
      setNestedTableData((prev) => {
        // Safety check to ensure the childKey exists and has data
        if (!prev[childKey] || !Array.isArray(prev[childKey])) {
          console.warn(
            `No data found for childKey during row selection: ${childKey}`
          );
          return prev;
        }

        return {
          ...prev,
          [childKey]: prev[childKey].map((item) => {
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
        };
      });

      // Update selected child data for approval
      setSelectedChildData((prev) => ({
        ...prev,
        [childKey]: {
          ...prev[childKey],
          selectedRow,
        },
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
          // Extract childKey correctly from the record key
          // Format should be like: "parentKey-child-123-nested-1" -> extract "parentKey-child-123"
          const keyParts = record.key.split("-nested-");
          const childKey = keyParts[0]; // This gives us the childKey

          if (isVendorFinal) {
            return (
              <EditableCell
                value={value}
                onChange={(newValue) =>
                  handleNestedEdit(childKey, record.key, columnValue, newValue)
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

  // Updated rowSelection for nested table
  const rowSelectionNested = (
    childKey: string
  ): TableProps<NestedTableDataType>["rowSelection"] => ({
    type: "radio",
    onChange: (_: React.Key[], selectedRows: NestedTableDataType[]) => {
      // setSelectedRowsNested(selectedRows);

      // Handle row selection - copy data to Final row
      if (selectedRows.length > 0) {
        handleRowSelection(childKey, selectedRows[0]);
      }
    },
    getCheckboxProps: (record: NestedTableDataType) => ({
      disabled: record.datasource === "Final", // Final row cannot be selected
    }),
  });

  // Create children table data source
  const createChildrenTableData = (record: MainTableDataType) => {
    if (
      !record.children ||
      !Array.isArray(record.children) ||
      record.children.length === 0
    ) {
      return [];
    }

    // Filter out any invalid children and ensure they have required properties
    return record.children
      .filter(
        (child) =>
          child &&
          child.global_ca_id &&
          child.ca_type &&
          child.effective_date !== undefined &&
          child.audit_status !== undefined
      )
      .map((child, _) => ({
        key: `${getUniqueKey(record)}-child-${child.global_ca_id}`,
        ca_type: child.ca_type,
        effective_date: child.effective_date,
        audit_status: child.audit_status,
        global_ca_id: child.global_ca_id,
      }));
  };

  // Create children table columns
  const childrenColumns = [
    {
      title: "CA Type",
      dataIndex: "ca_type",
      key: "ca_type",
      width: 150,
      render: (value: any) => (
        <span
          style={{
            background:
              value === "DELISTING"
                ? "#ff4d4f"
                : value === "ORD_DIV"
                ? "#52c41a"
                : value === "SPL_DIV"
                ? "#1890ff"
                : value === "SPIN"
                ? "#722ed1"
                : "#fa8c16",
            color: "white",
            padding: "4px 8px",
            borderRadius: "4px",
            fontSize: "12px",
            fontWeight: "bold",
          }}
        >
          {value}
        </span>
      ),
    },
    {
      title: "Effective Date",
      dataIndex: "effective_date",
      key: "effective_date",
      width: 150,
    },
    {
      title: "Audit Status",
      dataIndex: "audit_status",
      key: "audit_status",
      width: 150,
      render: (value: any) => <GCStatus status={value} />,
    },
  ];

  // Render nested table for a child
  const renderNestedTable = (
    childKey: string,
    child: any,
    parentRecord: MainTableDataType
  ) => {
    const data = nestedTableData[childKey] || [];
    const isLoading = nestedTableLoading[childKey] || false;
    console.log(parentRecord);

    if (isLoading) {
      return <PulseLoader size="sm" color="primary" />;
    }

    if (data.length === 0) {
      return <div>No nested data available</div>;
    }

    return (
      <div key={`expanded-${childKey}`}>
        <Table<NestedTableDataType>
          columns={nestedColumns}
          rowSelection={rowSelectionNested(childKey)}
          dataSource={data}
          pagination={false}
          className="nestedTable"
          size="small"
          rowKey="key"
          loading={isLoading}
        />

        <CommentInput
          author="Himanshu Sharma"
          setCommentDataState={setCommentData}
          title={`Comments for ${child.ca_type}`}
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
              className={"approve_btn"}
              onClick={() =>
                modal.confirm({
                  title: "Confirm",
                  centered: true,
                  icon: <ExclamationCircleOutlined />,
                  content: "Do you want to approve?",
                  onOk() {
                    approveRejectCA("A", childKey);
                  },
                  okText: "Approve",
                  cancelText: "Cancel",
                })
              }
            >
              Approve <CheckOutlined />
            </Button>
            <Button
              type={"primary"}
              className={"ML20 reject_btn"}
              onClick={() =>
                modal.confirm({
                  title: "Confirm",
                  centered: true,
                  icon: <ExclamationCircleOutlined />,
                  content: "Do you want to Reject?",
                  onOk() {
                    approveRejectCA("R", childKey);
                  },
                })
              }
            >
              Reject <CloseOutlined />
            </Button>
          </div>
        </div>
      </div>
    );
  };

  // Expanded row render function
  const expandedRowRender = (record: MainTableDataType) => {
    const uniqueKey = getUniqueKey(record);
    const childrenData = createChildrenTableData(record);

    if (childrenData.length === 0) {
      return (
        <div style={{ padding: "20px", textAlign: "center", color: "#999" }}>
          No child corporate actions available for this security
        </div>
      );
    }

    return (
      <div key={`expanded-${uniqueKey}`}>
        <Table
          columns={childrenColumns}
          dataSource={childrenData}
          className="nestedTable"
          pagination={false}
          size="small"
          rowKey="key"
          locale={{ emptyText: "No child data available" }}
          onRow={(childRecord) => {
            const child = record.children?.find(
              (c) =>
                c &&
                c.global_ca_id &&
                c.global_ca_id.toString() === childRecord.key.split("-").pop()
            );

            if (!child) {
              return {
                style: { display: "none" }, // Hide invalid rows
              };
            }

            return {
              onClick: () => {
                handleChildRowClick(child, record);
              },
              className: "clickable-row child-row",
              style: { cursor: "pointer" },
            };
          }}
          expandable={{
            expandedRowKeys: expandedChildKeys,
            expandedRowRender: (childRecord) => {
              const child = record.children?.find(
                (c) =>
                  c &&
                  c.global_ca_id &&
                  c.global_ca_id.toString() === childRecord.key.split("-").pop()
              );

              if (!child) {
                return <div>Invalid child data</div>;
              }

              const childKey = getChildUniqueKey(child, uniqueKey);

              if (expandedChildKeys.includes(childKey)) {
                return renderNestedTable(childKey, child, record);
              }
              return null;
            },
            onExpand: (_, childRecord) => {
              const child = record.children?.find(
                (c) =>
                  c &&
                  c.global_ca_id &&
                  c.global_ca_id.toString() === childRecord.key.split("-").pop()
              );
              if (child) {
                handleChildRowClick(child, record);
              }
            },
            rowExpandable: (childRecord) => {
              // Only allow expansion if the child data is valid
              const child = record.children?.find(
                (c) =>
                  c &&
                  c.global_ca_id &&
                  c.global_ca_id.toString() === childRecord.key.split("-").pop()
              );
              return !!child;
            },
          }}
        />
      </div>
    );
  };

  // Create columns function
  const createColumns = (columnValues: any) => {
    return columnValues.map((columnValue: any) => {
      const COLUMN_STYLE = { width: "200%" };

      let columnFilters: FilterOption[] | false = false;
      if (columnValue === "gc_status") {
        columnFilters = gcStatusFilterData;
      } else if (columnValue === "audit_status") {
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
            : columnValue === "ca_type" || columnValue === "isin"
            ? 110
            : 160,
        sorter:
          columnValue === "gc_status" ||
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
        filterMultiple: true,
        filterIcon: () => (
          <Tooltip title="Filter on Data">
            <FilterOutlined />
          </Tooltip>
        ),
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
          } else if (columnValue === "gc_status") {
            return <GCStatus status={value} />;
          } else if (columnValue === "client") {
            return <MultiColorValues data={value?.split(",")} />;
          } else {
            return <div>{value}</div>;
          }
        },
      };
    });
  };

  const getFilterValues = (
    exceptionList: any[],
    keyValue: string
  ): FilterOption[] => {
    const distinctValues = [
      ...new Set(exceptionList?.map((data) => data[keyValue])),
    ].filter(Boolean);

    let filterOptions: FilterOption[] = [];
    distinctValues.forEach((value) => {
      filterOptions.push({
        text: <GCStatus status={value} />,
        value: String(value),
      });
    });
    return filterOptions;
  };

  // API error handler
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

  // Updated Approve/Reject CA function
  const approveRejectCA = (action: string, childKey: string) => {
    if (!commentData || commentData.trim() === "") {
      warning("Please enter a comment before proceeding.");
      return;
    }

    const childData = selectedChildData[childKey];
    if (!childData || !childData.selectedRow) {
      warning("Please select a row from the nested table.");
      return;
    }

    const { selectedRow, child, parentRecord } = childData;

    const params = {
      global_ca_id: child.global_ca_id,
      user_role: "Analyst",
      flag: action,
      datasource: selectedRow.datasource,
      Currency: selectedRow.currency,
      Gross_Amount: selectedRow.gross_amount,
      Payment_Date: selectedRow.payment_date,
      Record_Date: selectedRow.record_date,
      audit_status: child.audit_status,
      ca_type: child.ca_type,
      comment: commentData,
      name: parentRecord.name,
      useremail_id: "QC@indxx.com",
    };

    postMethodApi(POST_APPROVE_MASTER_CA, params)
      .then((response) => {
        if (response.status === 200) {
          messageApi.success("Action completed successfully");
          setExpandedRowKeys([]);
          setExpandedChildKeys([]);
          setSelectedChildData({});
          setNestedTableData({});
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

  // Fetch data function
  const fetchData = async () => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    await fetchDataWithParams(1, pageSize, "");
  };

  // Fetch data with parameters
  const fetchDataWithParams = async (
    page: number = currentPage,
    size: number = pageSize,
    filterString: string = "",
    sorting: SorterParams | null = null,
    caType: string = `&ca_type=${""}`,
    searchString: string = ""
  ): Promise<void> => {
    try {
      setIsSpinning(true);

      let sortingParam: string = "";
      if (sorting && sorting.field) {
        const sortPrefix: string = sorting.order === "descend" ? "-" : "";
        sortingParam = `${sortPrefix}${sorting.field}`;
      }

      let apiUrl: string = `${POST_MULTIPLE_CA}?sort=${sortingParam}&page=${page}&page_size=${size}${caType}`;

      if (filterString) {
        apiUrl += `&${filterString}`;
      }

      if (searchString) {
        apiUrl += `&search=${encodeURIComponent(searchString)}`;
      }

      const params = {
        from_date: startDate,
        to_date: endDate,
      };

      const response = await postMethodApi(apiUrl, params);

      if (response.status === 200) {
        const results: any[] = response.data.results || [];

        if (results.length === 0) {
          setIsDataSource([]);
          return;
        }

        const resultsWithKeys = results.map((item: any, index: number) => ({
          ...item,
          key: item.global_security_id?.toString() || `row-${index}`,
        }));

        setIsDataSource(resultsWithKeys);

        const totalCount: number = response.data.count || 0;
        setCount(totalCount);

        if (resultsWithKeys.length > 0 && columns.length === 0) {
          const firstItem = resultsWithKeys[0];
          const columnKeys: string[] = Object.keys(firstItem).filter(
            (key: string) => key !== "key"
          );
          const newColumns = createColumns(columnKeys);
          setColumns(newColumns);
        }
      } else {
        handleApiError(response);
      }
    } catch (error) {
      console.error("Error in fetchDataWithParams:", error);
      warning("Failed to fetch data. Please try again.");
    } finally {
      setIsSpinning(false);
    }
  };

  // Search functionality
  const debouncedSearch = useMemo(
    () =>
      _.debounce((searchTerm: string) => {
        setCurrentPage(1);
        fetchDataWithParams(1, pageSize, "", null, "", searchTerm);
      }, 500),
    [pageSize]
  );

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  const onSearch = (value: string) => {
    setSearchValue(value);
    debouncedSearch(value);
  };

  // Table change handler
  function handleTableData(pagination: any, filters: any, sorter: any): void {
    setPageSize(pagination.pageSize);
    setCurrentPage(pagination.current);

    let filterString: string = "";
    const filterParams: string[] = [];

    if (Object.keys(filters).length > 0) {
      Object.keys(filters).forEach((key: string) => {
        if (filters[key] && filters[key]!.length > 0) {
          const value: string = Array.isArray(filters[key])
            ? filters[key]!.join(",")
            : (filters[key] as string);
          filterParams.push(`${key}=${encodeURIComponent(value)}`);
        }
      });
    }

    filterString = filterParams.join("&");
    fetchDataWithParams(
      pagination.current,
      pagination.pageSize,
      filterString,
      sorter
    );
  }

  // Effects
  useEffect(() => {
    if (columns?.length > 0) {
      const filterDisplayColumn = columns?.filter(
        (item: any) => !excludedFields.has(item.dataIndex)
      );
      setDisplayColumns(filterDisplayColumn);
    }
  }, [columns]);

  useEffect(() => {
    if (isDataSource && isDataSource.length > 0) {
      setAuditStatusFilterData(getFilterValues(isDataSource, "audit_status"));
      setRuleNameFilterData(getFilterValues(isDataSource, "rule_name"));
      setGcStatusFilterData(getFilterValues(isDataSource, "gc_status"));
    }
  }, [isDataSource]);

  useEffect(() => {
    if (!startDate || !endDate) return;

    // Clear data when date range changes
    setIsDataSource([]);
    setCount(0);
    setExpandedRowKeys([]);
    setExpandedChildKeys([]);
    setNestedTableData({});
    setSelectedChildData({});

    hasFetched.current = false;
    fetchData();
  }, [startDate, endDate]);

  return (
    <>
      <LayoutComponent>
        {contextHolder}
        {contextHolder2}

        <Spin spinning={isSpinning} size="small">
          <div>
            <PageHeader
              title="Multiple CA"
              onBack={() => navigate(-1)}
              className="containerAfterHeader formHeader"
              extra={[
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
                  Securities with multiple CAs in a given period.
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
                  const uniqueKey = getUniqueKey(record);
                  if (expanded) {
                    setExpandedRowKeys([uniqueKey]);
                    // Clear child expansions when parent changes
                    setExpandedChildKeys([]);
                  } else {
                    setExpandedRowKeys([]);
                    setExpandedChildKeys([]);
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
              rowKey={(record) => {
                if (
                  record?.children &&
                  Array.isArray(record.children) &&
                  record.children.length > 0
                ) {
                  return (
                    record.children[0].global_ca_id?.toString() ||
                    record.key?.toString() ||
                    `row-${Math.random()}`
                  );
                }
                return (
                  record.key?.toString() ||
                  record.global_security_id?.toString() ||
                  `row-${Math.random()}`
                );
              }}
              pagination={{
                pageSize: pageSize,
                total: count,
                current: currentPage,
                onChange: (page, pageSize) => {
                  console.log("pageNumber", page);
                  console.log("pageSize", pageSize);
                },
                pageSizeOptions: ["5", "10", "20", "30", "40", "50", "100"],
              }}
            />
          </div>
        </Spin>
      </LayoutComponent>
    </>
  );
};

export default MultipleCA;
