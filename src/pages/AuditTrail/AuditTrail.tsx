import { useEffect, useMemo, useRef, useState } from "react";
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
import LayoutComponent from "@/components/Layout";
import { DataType } from "@/interfaces/interface";
import {
  // AuditOutlined,
  DownloadOutlined,
  FilterOutlined,
  // InfoCircleOutlined,
  // UploadOutlined,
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
  GET_AUDIT_TRAIL,
  GET_DOWNLOAD_AUDIT_TRAIL_TEMPLATE,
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

const excludedFields = new Set([
  "id",
  "user_fields",
  "external_index",
  "is_active",
  "output_file_format",
  "parent_index",
  "review_live_date",
  "run_index_date",
  "gc_status",
  "global_ca_id",
]);

const excludedPopupFields = new Set([
  // "new",
  "old",
]);

type Item = {
  dataIndex: string;
};

type Props = {};

const AuditTrail = ({}: Props) => {
  const { logout } = useAuth();
  const { styles } = useStyle();
  const navigate = useNavigate();
  const [columns, setColumns] = useState([]);
  const [popupcolumns, setPopupColumns] = useState([]);
  const [isDataSource, setIsDataSource] = useState<MainTableDataType[]>([]);
  const [ispopupDataSource, setIspopupDataSource] = useState<
    MainTableDataType[]
  >([]);
  const [displayColumns, setDisplayColumns] = useState([]);
  // const [isDownloading, setIsDownloading] = useState(false);
  const [isDownloadingSample, setIsDownloadingSample] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [count, setCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isSpinning, setIsSpinning] = useState<boolean>(true);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [open, setOpen] = useState<boolean>(false);
  const [searchValue, setSearchValue] = useState<string>("");

  // Modal states

  // const [selectedRecord, setSelectedRecord] = useState<MainTableDataType | null>(null);

  const [messageApi, contextHolder] = message.useMessage();
  const [, contextHolder2] = Modal.useModal();
  const { startDate, endDate } = useDateRangeStore();

  const hasFetched = useRef(false);

  // Handle row click to show modal
  const handleRowClick = (record: MainTableDataType) => {
    record = record.user_fields;

    if (!Array.isArray(record)) {
      record = [record];
    }
    console.log(record);
    if (!record || !Array.isArray(record)) {
      messageApi.warning("No details available");
      return;
    }
    setOpen(true);
    setIspopupDataSource(record);

    const filtersList = Object.keys(record[0])?.filter((key) => key !== "key");
    console.log("filter", filtersList);

    setPopupColumns(
      createPopupColumns(
        filtersList.filter((item: string) => !excludedPopupFields.has(item))
      )
    );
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

  const handleDownloadSample = async () => {
    try {
      setIsDownloadingSample(true);

      const response = await downloadGetMethodApi(
        GET_DOWNLOAD_AUDIT_TRAIL_TEMPLATE
      );

      if (response.status === 200 && response.data instanceof Blob) {
        const contentDisposition = response.headers["content-disposition"];
        let filename = `audit_trail_${startDate}_to_${endDate}.xlsx`;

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

  useEffect(() => {
    hasFetched.current = false;
    fetchData();
  }, [startDate, endDate]);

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
    if (hasFetched.current) {
      return;
    }

    hasFetched.current = true;
    await fetchDataWithParams(1, pageSize, "");
  };

  //POPUP COLUMNS
  const createPopupColumns = (columnValues: any) => {
    return columnValues.map((columnValue: any) => {
      const COLUMN_STYLE = { width: "200%" };
      return {
        title: (
          <Typography.Text
            ellipsis={true}
            style={COLUMN_STYLE}
            key={columnValue}
          >
            {columnValue.replaceAll("_", " ").toUpperCase()}
          </Typography.Text>
        ),
        dataIndex: columnValue,
        key: columnValue,
        ellipsis: true,
        width: "auto",
        sorter: false,
        filters: false,
        fixed:
          columnValue === "actions"
            ? "right"
            : columnValue === "index_ticker" || columnValue === "index_name"
            ? "left"
            : false,
        onFilter: (value: any, record: any) => {
          return record[columnValue] === value;
        },
        // render: (value: any) => {
        //   return <div>{value}</div>;
        // },
        render: (value: any) => {
          // If column is 'commenturl' and value is array, join using commas
          if (columnValue === "comment_url" && Array.isArray(value)) {
            return <div>{value.join(", ")}</div>;
          }
          return <div>{value}</div>;
        },
      };
    });
  };

  // Fixed createColumns function without modal logic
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
    searchString: string = ""
  ): Promise<void> => {
    try {
      setIsSpinning(true);
      setDataLoaded(false);

      let sortingParam: string = "";
      if (sorting && sorting.field) {
        const sortPrefix: string = sorting.order === "descend" ? "-" : "";
        sortingParam = `${sortPrefix}${sorting.field}`;
      } else {
        sortingParam = "";
      }

      let apiUrl: string = `${GET_AUDIT_TRAIL}?sort=${sortingParam}&page=${page}&page_size=${size}`;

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

      console.log(params);

      const dateParams = `&from_date=${startDate}&to_date=${endDate}`;

      const response = await getMethodApi(apiUrl + dateParams, params);

      if (response.status === 200) {
        console.log("API Response received:", response.data);

        if (!response.data || typeof response.data !== "object") {
          warning("Invalid data received from server");
          return;
        }

        const results: any[] = response.data.results || [];

        if (results.length === 0) {
          setIsDataSource([]);
          setDataLoaded(true);
          return;
        }

        const resultsWithKeys = results.map((item: any, index: number) => ({
          ...item,
          action_taken_date: item.action_taken_date.split("T")[0],
          key: item.global_ca_id?.toString() || `row-${index}`,
        }));

        console.log("Transformed Results:", resultsWithKeys);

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
              title="Audit Trail"
              onBack={() => {
                navigate("/dashboard");
              }}
              className="containerAfterHeader formHeader"
              extra={[
                <Button
                  key="Download-btn"
                  type="dashed"
                  className="reload-btn ML20"
                  icon={<DownloadOutlined />}
                  onClick={handleDownloadSample}
                  loading={isDownloadingSample}
                  disabled={!dataLoaded || isDownloadingSample}
                >
                  {isDownloadingSample
                    ? "Downloading..."
                    : "Download Audit Trail"}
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
                  From first change to final approval—all in one trail.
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
              }
              pagination={{
                pageSize: pageSize,
                total: count,
                current: currentPage,
                onChange: (page, pageSize) => onChangePage(page, pageSize),
                pageSizeOptions: ["5", "10", "20", "30", "40", "50", "100"],
              }}
            />

            {/* Modal for displaying selected record details */}
            {/* {selectedRecord && (
                <TableModal
                  tableData={[selectedRecord]}
                  heading={'Recorod Details'}
                  graph={false}
                  defaultopen={true}
                />
              )} */}

            <Modal
              title={<p className="PB10">{"Record Details"}</p>}
              footer={null}
              // loading={loading}
              open={open}
              onCancel={() => setOpen(false)}
              width="80%"
            >
              <Table<DataType>
                className={styles.customTable}
                columns={popupcolumns}
                dataSource={ispopupDataSource}
                scroll={{ x: "max-content", y: 55 * 5 }}
                pagination={false}
              />
            </Modal>
          </div>
        </Spin>
      </LayoutComponent>
    </>
  );
};

export default AuditTrail;
