import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Button,
  Input,
  message,
  Modal,
  Radio,
  Spin,
  Table,
  Tooltip,
  Typography,
} from "antd";
import type { RadioChangeEvent } from "antd";
import { createStyles } from "antd-style";
import type { FullToken } from "antd-style";
import LayoutComponent from "@/components/Layout";
import {
  CloseOutlined,
  DoubleRightOutlined,
  FilterOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { PageHeader } from "@ant-design/pro-layout";
import { useNavigate, useLocation } from "react-router-dom";
import BooleanStatus from "@/components/common/BooleanStatus";
import StatusBox from "@/components/common/StatusBox";
import { getMethodApi, postMethodApi } from "@/utils/commonAxios";
import AdminStatusBox from "@/components/common/Stage";
import StageBox from "@/components/common/StageBox";
import MultiColorValues from "@/components/common/MultiColorValues";
import { useAuth } from "@/hooks/useAuth";
import {
  GET_CA_COLUMN_BY_CA_TYPE,
  POST_SEARCH_SECURITY,
  POST_SINGLE_MANUAL_CA_DETAILS,
} from "@/api/endpoint/endpoints";
import { useDateRangeStore } from "@/stores/dateRangeStore";
import _ from "lodash";
import SingleCASubmission from "./SingleCASubmission";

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

interface EventType {
  Data: string[];
  Optional: string[];
}

type CorporateActionsResponse = Record<string, EventType>;

interface SorterParams {
  field?: string;
  order?: "ascend" | "descend";
}

interface ApiResponse {
  status: number;
  data: any;
}

interface MainTableDataType {
  [key: string]: any;
}

const excludedFields = new Set([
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

export const getFieldTypeFromName = (fieldName: string): string => {
  const lowerName = fieldName.toLowerCase();

  if (lowerName.includes("date")) return "D";
  if (
    lowerName.includes("amount") ||
    lowerName.includes("price") ||
    lowerName.includes("rate") ||
    lowerName.includes("ratio") ||
    lowerName.includes("factor")
  )
    return "N";
  if (
    lowerName.includes("description") ||
    lowerName.includes("summary") ||
    lowerName.includes("reference")
  )
    return "A";
  if (
    lowerName.includes("name") ||
    lowerName.includes("currency") ||
    lowerName.includes("mic") ||
    lowerName.includes("isin")
  )
    return "S";

  return "A"; // Default to alphanumeric
};

const SingleCACreation = ({}: Props) => {
  const { logout } = useAuth();
  const { styles } = useStyle();
  const navigate = useNavigate();
  const location = useLocation();

  // Check if we're in view mode (coming from landing page with record data)
  const viewModeRecord = location.state?.record;
  const isViewMode = !!viewModeRecord;

  const [columns, setColumns] = useState([]);
  const [currentStep, setCurrentStep] = useState<number>(isViewMode ? 3 : 1); // Start at step 2 if viewing
  const [selectedRecord, setSelectedRecord] =
    useState<MainTableDataType | null>(isViewMode ? viewModeRecord : null);
  const [isDataSource, setIsDataSource] = useState<MainTableDataType[]>([]);
  const [displayColumns, setDisplayColumns] = useState([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>(
    isViewMode && viewModeRecord ? [getRecordKey(viewModeRecord)] : []
  );
  const [filtersListData, setFiltersListData] = useState<string[]>([]);
  const [selectedCAType, setSelectedCAType] = useState<string>(
    isViewMode && viewModeRecord?.ca_type ? viewModeRecord.ca_type : "All"
  );
  const [pageSize, setPageSize] = useState(10);
  const [columnByTypeData, setColumnByTypeData] =
    useState<CorporateActionsResponse>({});
  const [count, setCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isSpinning, setIsSpinning] = useState<boolean>(true);
  const [searchValue, setSearchValue] = useState<string>("");

  // View mode specific states
  const [viewModeData, setViewModeData] = useState<any>(null);
  // const [viewModeComments, setViewModeComments] = useState<any[]>([]);
  // const [viewModeHeader, setViewModeHeader] = useState<any>(null);

  const [messageApi, contextHolder] = message.useMessage();
  const [, contextHolder2] = Modal.useModal();
  const { startDate, endDate } = useDateRangeStore();

  const hasFetched = useRef(false);

  // Helper function to get record key
  function getRecordKey(record: MainTableDataType): string {
    const possibleKeyFields = [
      "global_ca_id",
      "global_security_id",
      "ca_id",
      "security_id",
      "id",
      "isin",
      "parent_index",
      "external_index",
      "key",
    ];

    for (const fieldName of possibleKeyFields) {
      if (record[fieldName]) {
        return record[fieldName].toString();
      }
    }

    const fallbackKey = `row-${JSON.stringify(record).slice(0, 20)}`;
    return fallbackKey;
  }

  const handleRowClick = (record: MainTableDataType) => {
    console.log("=== DEBUG: Row clicked ===");
    console.log("Full record:", record);

    const recordKey = getRecordKey(record);
    console.log("Using recordKey:", recordKey);

    setSelectedRecord(record);
    setSelectedRowKeys([recordKey]);
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!selectedRecord) {
        warning("Please select an identifier first");
        return;
      }
      setCurrentStep(2);
      fetchCAType();
    } else if (currentStep === 2) {
      if (!selectedCAType) {
        warning("Please select a CA type first");
        return;
      }
      setCurrentStep(3);
    }
  };

  const handleBackStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const getCurrentStepTitle = () => {
    const baseTitle = isViewMode ? "View" : "Create";
    switch (currentStep) {
      case 1:
        return `${baseTitle} - Select Identifier`;
      case 2:
        return `${baseTitle} - Select CA Type`;
      case 3:
        return `${baseTitle} - Corporate Action Details`;
      default:
        return `${baseTitle} - Select Identifier`;
    }
  };

  // Initialize view mode
  useEffect(() => {
    if (isViewMode) {
      console.log("Initializing view mode with record:", viewModeRecord);
      fetchDataByID();
    }
  }, [isViewMode]);

  // Add the fetchDataByID function
  const fetchDataByID = async (): Promise<void> => {
    try {
      setIsSpinning(true);

      const apiUrl: string = `${POST_SINGLE_MANUAL_CA_DETAILS}`;
      console.log("API URL:", apiUrl);

      const params = {
        id: viewModeRecord.id,
        ca_type: viewModeRecord.ca_type,
      };

      const response = await postMethodApi(apiUrl, params);

      if (response.status === 200) {
        console.log("API Response received:", response.data);

        const { data, optional, comments, header } = response.data;

        // Store the fetched data in viewModeData for passing to SingleCASubmission
        setViewModeData({
          formData: data[0] || {},
          optional: optional || [],
          comments: comments || [],
          header: header[0] || {},
        });

        // Update selectedCAType from header
        if (header && header[0] && header[0].ca_type) {
          setSelectedCAType(header[0].ca_type);
        }

        // Update selectedRecord with header info for display
        if (header && header[0]) {
          setSelectedRecord({ ...viewModeRecord, ...header[0] });
        }

        // Fetch CA column types to get field definitions
        await fetchCAType();
      } else {
        console.error("API returned non-200 status:", response.status);
        handleApiError(response);
      }
    } catch (error) {
      console.error("Error in fetchDataByID:", error);
      warning("Failed to fetch data. Please try again.");
    } finally {
      setIsSpinning(false);
    }
  };

  useEffect(() => {
    if (currentStep === 2) {
      fetchCAType();
    }
  }, [currentStep]);

  const getFormFields = (): string[] => {
    if (selectedCAType && columnByTypeData[selectedCAType]) {
      return columnByTypeData[selectedCAType].Data || [];
    }
    return [];
  };

  const getOptionalFields = (): string[] => {
    if (selectedCAType && columnByTypeData[selectedCAType]) {
      return columnByTypeData[selectedCAType].Optional || [];
    }
    return [];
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

  // Only fetch data if not in view mode
  useEffect(() => {
    if (!isViewMode) {
      hasFetched.current = false;
      fetchData();
    } else {
      setIsSpinning(false); // Stop spinning in view mode
    }
  }, [startDate, endDate, isViewMode]);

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

  const fetchData = async () => {
    if (hasFetched.current || isViewMode) {
      return;
    }

    hasFetched.current = true;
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
        filters: false,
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
          } else if (columnValue === "client") {
            return <MultiColorValues data={value?.split(",")} />;
          } else {
            return <div>{value}</div>;
          }
        },
      };
    });
  };

  function handleTableData(pagination: any, filters: any, sorter: any): void {
    setPageSize(pagination.pageSize);
    setCurrentPage(pagination.current);

    let filterString: string = "";
    const filterParams: string[] = [];

    if (Object.keys(filters).length > 0) {
      if (filters.gc_status && filters.gc_status.length > 0) {
        filterParams.push(`gc_status=${filters.gc_status.join(",")}`);
      }

      if (filters.audit_status && filters.audit_status.length > 0) {
        const auditStatus: string = filters.audit_status.join(",");
        filterParams.push(`audit_status=${encodeURIComponent(auditStatus)}`);
      }

      if (filters.rule_name && filters.rule_name.length > 0) {
        const ruleName: string = filters.rule_name.join(",");
        filterParams.push(`rule_name=${encodeURIComponent(ruleName)}`);
      }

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
    fetchDataWithParams(
      pagination.current,
      pagination.pageSize,
      filterString,
      sorter
    );
  }

  const fetchDataWithParams = async (
    page: number = currentPage,
    size: number = pageSize,
    filterString: string = "",
    sorting: SorterParams | null = null,
    caType: string = selectedCAType && selectedCAType !== "All"
      ? `&ca_type=${selectedCAType}`
      : "",
    searchString: string = ""
  ): Promise<void> => {
    try {
      setIsSpinning(true);

      let sortingParam: string = "";
      if (sorting && sorting.field) {
        const sortPrefix: string = sorting.order === "descend" ? "-" : "";
        sortingParam = `${sortPrefix}${sorting.field}`;
      } else {
        sortingParam = "";
      }

      let apiUrl: string = `${POST_SEARCH_SECURITY}?sort=${sortingParam}&page=${page}&page_size=${size}${caType}`;

      if (filterString) {
        apiUrl += `&${filterString}`;
      }

      if (searchString) {
        apiUrl += `&search=${encodeURIComponent(searchString)}`;
      }

      const params = {
        key: "all",
        search: searchString,
      };

      const response = await postMethodApi(apiUrl, params);

      if (response.status === 200) {
        if (!response.data || typeof response.data !== "object") {
          warning("Invalid data received from server");
          return;
        }

        const results: any[] = response.data.results || [];

        if (results.length === 0) {
          setIsDataSource([]);
          return;
        }

        const resultsWithKeys = results.map((item: any, index: number) => ({
          ...item,
          key: item.global_ca_id?.toString() || `row-${index}`,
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

  const fetchCAType = async () => {
    setIsSpinning(true);
    try {
      const response: ApiResponse = await getMethodApi(
        GET_CA_COLUMN_BY_CA_TYPE,
        {}
      );

      if (response.status === 200) {
        setColumnByTypeData(response.data);
        const filtersList = Object.keys(response.data);
        setFiltersListData(filtersList);

        // In view mode, keep the existing CA type if it exists in the filters
        if (!isViewMode || !filtersList.includes(selectedCAType)) {
          setSelectedCAType(filtersList[0]);
        }
      } else {
        console.log("API Response: error");
        handleApiError(response);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      warning("Failed to load dashboard data");
    } finally {
      setIsSpinning(false);
    }
  };

  const handleRadioChange = (e: RadioChangeEvent) => {
    const caTypeValue = e.target.value;
    setSelectedCAType(caTypeValue);
  };

  const RenderFilterItem = ({
    item,
    index,
  }: {
    item: string;
    index: number;
  }) => {
    return (
      <div className="multi-radio-group-btn" key={index}>
        <Radio.Group
          name="radiogroup"
          value={selectedCAType}
          onChange={handleRadioChange}
          disabled={isViewMode} // Disable in view mode
        >
          <Radio value={item}>{item}</Radio>
        </Radio.Group>
      </div>
    );
  };

  const rowSelectionConfig = {
    type: "radio" as const,
    selectedRowKeys,
    onChange: (keys: React.Key[], rows: MainTableDataType[]) => {
      if (!isViewMode) {
        // Only allow selection changes if not in view mode
        setSelectedRowKeys(keys);
        setSelectedRecord(rows[0] || null);
      }
    },
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        // Don't render step 1 in view mode
        if (isViewMode) return null;

        return (
          <Table<MainTableDataType>
            className={styles.customTable}
            columns={displayColumns}
            dataSource={isDataSource}
            scroll={{ x: "max-content", y: 55 * 5 }}
            onChange={handleTableData}
            onRow={(record) => ({
              onClick: () => handleRowClick(record),
              onKeyDown: (e) => {
                if (e.key === "Enter") {
                  handleRowClick(record);
                }
              },
              tabIndex: 0,
              className: `clickable-row ${
                selectedRowKeys.includes(getRecordKey(record))
                  ? "ant-table-row-selected"
                  : ""
              }`,
            })}
            rowKey={(record) => getRecordKey(record)}
            rowSelection={rowSelectionConfig}
            pagination={{
              pageSize: pageSize,
              total: count,
              current: currentPage,
              pageSizeOptions: ["5", "10", "20", "30", "40", "50", "100"],
            }}
          />
        );

      case 2:
        return (
          <div className="P35 drag-container">
            <div className="MB25">
              <Typography.Title level={4} className="whiteColor">
                {isViewMode ? "Viewing" : "Selected"} Identifier:{" "}
                {selectedRecord?.name || "N/A"}
              </Typography.Title>
              <Typography.Text type="secondary" className="whiteColor">
                ISIN: {selectedRecord?.isin || "N/A"} | MIC:{" "}
                {selectedRecord?.mic || "N/A"}
              </Typography.Text>
            </div>
            <div
              style={{
                height: "2px",
                background: "rgba(245, 247, 250, 0.2)",
              }}
              className="MB25"
            ></div>
            <div className="DF FWW FDR FG16">
              {filtersListData.map((item, index) => {
                return (
                  <RenderFilterItem item={item} index={index} key={item} />
                );
              })}
            </div>
          </div>
        );

      case 3:
        return renderStep3Content();

      default:
        return null;
    }
  };

  const renderStep3Content = () => {
    console.log("=== DEBUG: Rendering step 3 ===");
    console.log("selectedRecord for step 3:", selectedRecord);

    let actualGlobalCaId = null;
    if (selectedRecord) {
      const possibleIdFields = [
        "global_ca_id",
        "global_security_id",
        "ca_id",
        "security_id",
        "id",
        "parent_index",
        "external_index",
      ];

      for (const fieldName of possibleIdFields) {
        if (selectedRecord[fieldName]) {
          actualGlobalCaId = selectedRecord[fieldName];
          console.log(
            `Found ID for submission in field "${fieldName}":`,
            actualGlobalCaId
          );
          break;
        }
      }
    }

    return (
      <SingleCASubmission
        selectedRecord={selectedRecord ? selectedRecord : undefined}
        selectedGlobalCaId={actualGlobalCaId}
        selectedCAType={selectedCAType ?? undefined}
        formFields={getFormFields()}
        optionalFields={getOptionalFields()}
        onBack={handleBackStep}
        isViewMode={isViewMode}
        viewModeData={viewModeData} // Pass the fetched data
      />
    );
  };

  const debouncedSearch = useMemo(
    () =>
      _.debounce((searchTerm: string) => {
        setCurrentPage(1);
        fetchDataWithParams(1, pageSize, "", null, selectedCAType, searchTerm);
      }, 500),
    [pageSize, selectedCAType]
  );

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  const onSearch = (value: string) => {
    setSearchValue(value);
    if (!isViewMode) {
      debouncedSearch(value);
    }
  };

  const getBackNavigation = () => {
    if (isViewMode) {
      return () => navigate(-1); // Go back to previous page (landing page)
    }
    if (currentStep > 1) {
      return handleBackStep;
    }
    return () => navigate("/manual-ca/single-ca");
  };

  return (
    <>
      <LayoutComponent>
        {contextHolder}
        {contextHolder2}

        <Spin spinning={isSpinning} size="small">
          <div>
            <PageHeader
              title={getCurrentStepTitle()}
              onBack={getBackNavigation()}
              className={`containerAfterHeader formHeader ${
                currentStep === 3 ? "DN" : ""
              }`}
              extra={[
                currentStep === 1 && !isViewMode && (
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
                  </div>
                ),
                <Button
                  key="cancel-btn"
                  type="dashed"
                  className="reload-btn ML20"
                  onClick={() => navigate(-1)}
                >
                  <CloseOutlined /> {isViewMode ? "Close" : "Cancel"}
                </Button>,
                currentStep < 3 && !isViewMode && (
                  <Button
                    key="next-btn"
                    type="dashed"
                    className="reload-btn ML20"
                    onClick={handleNextStep}
                    disabled={
                      (currentStep === 1 && !selectedRecord) ||
                      (currentStep === 2 && !selectedCAType)
                    }
                  >
                    <DoubleRightOutlined /> Next
                  </Button>
                ),
                currentStep === 2 && isViewMode && (
                  <Button
                    key="view-btn"
                    type="dashed"
                    className="reload-btn ML20"
                    onClick={handleNextStep}
                    disabled={!selectedCAType}
                  >
                    <EyeOutlined /> View Details
                  </Button>
                ),
                <div className="pageDescriptionTable" key="page-description">
                  {currentStep === 1 &&
                    !isViewMode &&
                    "Select an identifier to proceed."}
                  {currentStep === 2 &&
                    !isViewMode &&
                    "Choose the Corporate Action type."}
                  {currentStep === 2 &&
                    isViewMode &&
                    "Corporate Action type for this record."}
                  {currentStep === 3 &&
                    !isViewMode &&
                    "Fill in the Corporate Action details."}
                  {currentStep === 3 &&
                    isViewMode &&
                    "View Corporate Action details."}
                </div>,
              ].filter(Boolean)}
            />
            {renderStepContent()}
          </div>
        </Spin>
      </LayoutComponent>
    </>
  );
};

export default SingleCACreation;
