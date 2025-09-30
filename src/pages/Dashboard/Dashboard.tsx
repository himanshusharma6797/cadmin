import LayoutComponent from "@/components/Layout";
import Wallet from "@/assets/svg/wallet.svg";
import File from "@/assets/svg/file.svg";
import Refresh from "@/assets/svg/refresh.svg";
import Web from "@/assets/svg/web.svg";
import expandArrow from "@/assets/svg/expandArrow.svg";
import expandArrow2 from "@/assets/svg/expandArrow2.svg";
import VariableThicknessPieChart from "@/components/Graphs/PieChart/VariableThicknessPieChart";
import HorizontalBarChart from "@/components/Graphs/BarChart/HorizontalBarChart";
import VerticalBarChart from "@/components/Graphs/BarChart/VerticalBarChart";
import CountUp from "react-countup";
import { useEffect, useState } from "react";
import { getMethodApi } from "@/utils/commonAxios";
import {
  GET_DASHBOARD_CA_AUTO_APPROVED,
  GET_DASHBOARD_CA_TYPE,
  GET_DASHBOARD_COUNTS_SECTION,
  GET_DASHBOARD_PENDING_TASKS,
  GET_DASHBOARD_USER_MANAGED,
} from "@/api/endpoint/endpoints";
import { message } from "antd";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useDateRangeStore } from "@/stores/dateRangeStore";
import TableModal from "@/components/modal/TableModal";
import { InfoCircleOutlined } from "@ant-design/icons";
import { PulseLoader } from "@/components/Loaders/Loaders";
import { Table } from "antd";
import type { TableColumnsType, TableProps } from "antd";
import { createStyles } from "antd-style";
import type { FullToken } from "antd-style";

type Props = {};

interface countSectionData {
  Title: string;
  Value: number;
}

const Icons = [Wallet, File, Web, Refresh];

interface DataType {
  key: React.Key;
  job: string;
  'date/time': string;
  status: string;
}

const columns: TableColumnsType<DataType> = [
  {
    title: "Job",
    dataIndex: "job",
    showSorterTooltip: { target: "full-header" },
    width: "50px",
    // filters: [
    //   {
    //     text: "Joe",
    //     value: "Joe",
    //   },
    //   {
    //     text: "Jim",
    //     value: "Jim",
    //   },
    //   {
    //     text: "Submenu",
    //     value: "Submenu",
    //     children: [
    //       {
    //         text: "Green",
    //         value: "Green",
    //       },
    //       {
    //         text: "Black",
    //         value: "Black",
    //       },
    //     ],
    //   },
    // ],
    // specify the condition of filtering result
    // here is that finding the name started with `value`
    onFilter: (value, record) => record.job.indexOf(value as string) === 0,
    sorter: (a, b) => a.job.length - b.job.length,
    sortDirections: ["descend"],
  },
  {
    title: "Date/Time",
    dataIndex: "date/time",
    // defaultSortOrder: "descend",
    sorter: (a, b) => a['date/time'].length - b['date/time'].length,
  },
  {
    title: "Status",
    dataIndex: "status",
    // filters: [
    //   {
    //     text: "London",
    //     value: "London",
    //   },
    //   {
    //     text: "New York",
    //     value: "New York",
    //   },
    // ],
    onFilter: (value, record) => record.status.indexOf(value as string) === 0,
  },
];

const data = [
  {
    key: "1",
    job: "Euronext CA EDI Download",
    'date/time': "2025-08-21  |  9:00AM",
    status: "Success ✔️",
  },
  {
    key: "2",
    job: "Euronext CA EDI Upload",
    'date/time': "2025-08-21  |  9:15AM",
    status: "Success ✔️",
  },
  {
    key: "3",
    job: "EDI_PROC_Job for Euronext",
    'date/time': "2025-08-21  |  9:30AM",
    status: "Success ✔️",
  },
  {
    key: "4",
    job: "Euronext CA FDS Upload",
    'date/time': "2025-08-21  |  9:45AM",
    status: "Failed ❌",
  },
];

const onChange: TableProps<DataType>["onChange"] = (
  pagination,
  filters,
  sorter,
  extra
) => {
  console.log("params", pagination, filters, sorter, extra);
};

interface ExtendedToken extends FullToken {
  antCls: string;
}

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

const Dashboard = ({}: Props) => {
  const [isSpinning, setIsSpinning] = useState<boolean>(true);
  const [dataCountSection, setDataCountSection] = useState<any>(null);
  const [dataPendingTasks, setDataPendingTasks] = useState<any>(null);
  const [dataUserManaged, setDataUserManaged] = useState<any>(null);
  const [tableDataUserManaged, setTableDataUserManaged] = useState<any>(null);
  const [dataCAType, setDataCAType] = useState<any>(null);
  const [totalCAType, setTotalCAType] = useState<any>(null);
  const [tableDataCAType, setTableDataCAType] = useState<any>(null);
  const [dataCAAutoApproved, setDataCAAutoApproved] = useState<any>(null);
  const [totalCAAutoApproved, setTotalCAAutoApproved] = useState<any>(null);
  const [tableDataCAAutoApproved, setTableDataCAAutoApproved] =
    useState<any>(null);
  const [totalUserManaged, setTotalUserManaged] = useState<any>(null);
  const { styles } = useStyle();
  const { startDate, endDate } = useDateRangeStore();
  const [messageApi, contextHolder] = message.useMessage();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const warning = (msg: string) => {
    messageApi.open({
      type: "warning",
      content: msg,
    });
  };

  // Single useEffect that calls all APIs
  useEffect(() => {
    if (!startDate || !endDate) return;

    interface ApiResponse {
      status: number;
      data: any;
    }

    interface CATypeData {
      Audit_status?: string | null;
      TOTAL?: number;
      [key: string]: string | number | null | undefined;
    }
    interface UserManagedData {
      ["Audit status"]?: string | null;
      Total?: number;
      [key: string]: string | number | null | undefined;
    }

    interface FormattedCAType {
      name: string;
      Value: number;
      label: number;
    }
    interface FormattedUserManaged {
      name: string;
      value: number;
    }
    interface FormattedCAAutoApproved {
      name: string;
      Value: number;
    }

    const handleApiError = (response: ApiResponse): void => {
      if (response.status === 401) {
        warning("Session Expired");
        setTimeout(logout, 2000);
      } else if (response.status === 408) {
        warning("Token Expired");
        navigate("/");
      } else {
        warning("An unexpected error occurred");
      }
    };

    const fetchAllDashboardData = async () => {
      try {
        setIsSpinning(true);
        const dateParams = `?from_date=${startDate}&to_date=${endDate}`;

        const [
          countsResponse,
          caTypeResponse,
          pendingTasksResponse,
          caAutoApprovedResponse,
          userManagedResponse,
        ]: ApiResponse[] = await Promise.all([
          getMethodApi(GET_DASHBOARD_COUNTS_SECTION + dateParams, {}),
          getMethodApi(GET_DASHBOARD_CA_TYPE + dateParams, {}),
          getMethodApi(GET_DASHBOARD_PENDING_TASKS + dateParams, {}),
          getMethodApi(GET_DASHBOARD_CA_AUTO_APPROVED + dateParams, {}),
          getMethodApi(GET_DASHBOARD_USER_MANAGED + dateParams, {}),
        ]);

        // Process responses
        if (countsResponse.status === 200) {
          setDataCountSection(countsResponse.data.data);
        } else {
          handleApiError(countsResponse);
        }

        if (caTypeResponse.status === 200) {
          setTableDataCAType(caTypeResponse.data);
          const tableData: CATypeData[] = caTypeResponse.data.table_data;
          const totalEntry = tableData.find(
            (item: CATypeData) => item.Audit_status === "TOTAL"
          );

          if (totalEntry) {
            setTotalCAType(totalEntry.TOTAL as number);
            const formattedArray: FormattedCAType[] = Object.entries(totalEntry)
              .filter(([key]) => key !== "Audit_status" && key !== "TOTAL")
              .map(([key, value]) => ({
                name: key,
                Value: Number(value),
                label: Number(value),
              }));
            setDataCAType(formattedArray);
          }
        } else {
          handleApiError(caTypeResponse);
        }

        if (pendingTasksResponse.status === 200) {
          setDataPendingTasks(pendingTasksResponse.data.data);
        } else {
          handleApiError(pendingTasksResponse);
        }

        if (caAutoApprovedResponse.status === 200) {
          setTableDataCAAutoApproved(caAutoApprovedResponse.data);
          const tableData: UserManagedData[] =
            caAutoApprovedResponse.data.graph_data;
          const totalEntry = tableData.find(
            (item: UserManagedData) => item["Audit status"] === "Total"
          );

          if (totalEntry) {
            setTotalCAAutoApproved(totalEntry.Total as number);
            const formattedArray: FormattedCAAutoApproved[] = Object.entries(
              totalEntry
            )
              .filter(([key]) => key !== "Audit status" && key !== "Total")
              .map(([key, value]) => ({
                name: key,
                Value: Number(value),
              }));
            setDataCAAutoApproved(formattedArray);
          }
        } else {
          handleApiError(caAutoApprovedResponse);
        }

        if (userManagedResponse.status === 200) {
          const tableData: UserManagedData[] =
            userManagedResponse.data.graph_data;
          const totalEntry = tableData.find(
            (item: UserManagedData) => item["Audit status"] === "Total"
          );
          setTableDataUserManaged(userManagedResponse.data);

          if (totalEntry) {
            setTotalUserManaged(totalEntry.Total as number);
            const formattedArray: FormattedUserManaged[] = Object.entries(
              totalEntry
            )
              .filter(([key]) => key !== "Audit status" && key !== "Total")
              .map(([key, value]) => ({
                name: key,
                value: Number(value),
              }));
            setDataUserManaged(formattedArray);
          }
        } else {
          handleApiError(userManagedResponse);
        }
      } catch (error: unknown) {
        console.error("Error fetching dashboard data:", error);
        warning("Failed to load dashboard data");
      } finally {
        setIsSpinning(false);
      }
    };

    fetchAllDashboardData();
  }, [startDate, endDate]);

  return (
    <>
      <LayoutComponent>
        {contextHolder}
        {!isSpinning ? (
          <div className="DF FG20 H100">
            <div className="DF FFC FG20 IStretchF">
              <div className="DF FG20 AIStretch">
                {dataCountSection &&
                  dataCountSection?.map(
                    (item: countSectionData, index: number) =>
                      item.Title.includes("Accuracy") ? (
                        ""
                      ) : (
                        <div
                          key={index}
                          className="DF JCSB topBoxesDashboard PL25 PR25 PT10 PB10 AIC"
                        >
                          <div>
                            <div className="topHeading MB10">{item.Title}</div>
                            <div className="count">
                              <CountUp
                                start={0}
                                end={item.Value}
                                duration={3}
                              />
                              {item.Title.includes("Accuracy") ? "%" : " "}
                              {/* <span>
                      +<CountUp start={0} end={55} duration={3} />%
                    </span> */}
                            </div>
                          </div>
                          <div>
                            <div className="svgLogoContainerBlue DF JCC AIC">
                              <img src={Icons[index]} alt="" />
                            </div>
                          </div>
                        </div>
                      )
                  )}
              </div>
              <div className="DF FG20 AIStretch IStretchF">
                <div className="graphsContainer">
                  <div className="header DF">
                    <div className="heading IStretchF MR10">
                      User Managed (Total CA : {totalUserManaged}){" "}
                      <TableModal
                        tableData={tableDataUserManaged?.info}
                        heading={tableDataUserManaged?.IN_PROGRESS}
                      >
                        <InfoCircleOutlined className="infoIcon cursorPointer" />
                      </TableModal>
                    </div>
                    <div>
                      <TableModal
                        tableData={tableDataUserManaged?.graph_data}
                        heading={`User Managed (Total CA : ${totalUserManaged})`}
                        graph={
                          dataUserManaged && (
                            <VariableThicknessPieChart
                              data={dataUserManaged}
                              height={280}
                            />
                          )
                        }
                      >
                        <img
                          src={expandArrow}
                          alt=""
                          className="cursorPointer"
                        />
                      </TableModal>
                    </div>
                  </div>
                  <div>
                    {dataUserManaged && (
                      <VariableThicknessPieChart
                        data={dataUserManaged}
                        height={280}
                        // outerRadius={100}
                      />
                    )}
                  </div>
                </div>
                <div className="graphsContainer">
                  <div className="header DF">
                    <div className="heading IStretchF MR10">
                      CA Auto Approved (Total CA : {totalCAAutoApproved}){" "}
                      <TableModal
                        tableData={tableDataCAAutoApproved?.info}
                        heading={tableDataCAAutoApproved?.AUTO_APPROVED}
                      >
                        <InfoCircleOutlined className="infoIcon cursorPointer" />
                      </TableModal>
                    </div>
                    <div>
                      <TableModal
                        tableData={tableDataCAAutoApproved?.graph_data}
                        heading={`CA Auto Approved (Total CA : ${totalCAAutoApproved})`}
                        graph={
                          dataCAAutoApproved && (
                            <HorizontalBarChart
                              data={dataCAAutoApproved}
                              className="H100 W100"
                            />
                          )
                        }
                      >
                        <img
                          src={expandArrow2}
                          alt=""
                          className="cursorPointer"
                        />
                      </TableModal>
                    </div>
                  </div>
                  <div>
                    {dataCAAutoApproved && (
                      <HorizontalBarChart
                        data={dataCAAutoApproved}
                        className="H100 W100"
                      />
                    )}
                  </div>
                </div>
              </div>
              <div className="DF FG20 AIStretch IStretchF">
                <div className="IStretchF graphsContainer">
                  <div className="header DF">
                    <div className="heading IStretchF MR10">
                      CA Type (Total CA : {totalCAType}){" "}
                      <TableModal
                        tableData={tableDataCAType?.audit_info}
                        heading={tableDataCAType?.AUDIT_STATUS[0]}
                      >
                        <InfoCircleOutlined className="infoIcon cursorPointer" />
                      </TableModal>
                    </div>
                    <div>
                      <TableModal
                        tableData={tableDataCAType?.table_data}
                        heading={`CA Type (Total CA : ${totalCAType})`}
                        graph={
                          dataCAType && <VerticalBarChart data={dataCAType} />
                        }
                      >
                        <img
                          src={expandArrow2}
                          alt=""
                          className="cursorPointer"
                        />
                      </TableModal>
                    </div>
                  </div>
                  <div>
                    {dataCAType && <VerticalBarChart data={dataCAType} />}
                  </div>
                </div>
                <div className="IStretchF graphsContainer">
                  <div className="header DF MB10">
                    <div className="heading IStretchF MR10">
                      Data Accuracy {" "}
                      <TableModal
                        tableData={tableDataCAType?.audit_info}
                        heading={tableDataCAType?.AUDIT_STATUS[0]}
                      >
                        <InfoCircleOutlined className="infoIcon cursorPointer" />
                      </TableModal>
                    </div>
                    <div>
                      <TableModal
                        tableData={data}
                        heading={`Data Accuracy`}
                        graph={
                          false
                        }
                      >
                        <img
                          src={expandArrow2}
                          alt=""
                          className="cursorPointer"
                        />
                      </TableModal>
                    </div>
                  </div>
                  <div>
                    {/* {dataCAType && <VerticalBarChart data={dataCAType} />} */}
                    <Table<DataType>
                      className={`${styles.customTable} dashboard-table`}
                      columns={columns}
                      dataSource={data}
                      onChange={onChange}
                      showSorterTooltip={{ target: "sorter-icon" }}
                      pagination={false}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="DF FFC FG20 AIStretch">
              <div className="verticalDetailBox">
                <div className="header DF AIC">
                  <div className="heading IStretchF MR10">
                    CA Approval Status
                  </div>
                  <div>
                    <TableModal
                      tableData={tableDataCAType?.table_data}
                      heading={tableDataCAType?.AUDIT_STATUS[0]}
                      graph={false}
                    >
                      <img src={expandArrow} alt="" className="cursorPointer" />
                    </TableModal>
                  </div>
                </div>
                <div className="P20 P20 DF FFC FG10 records">
                  {tableDataCAType &&
                    tableDataCAType?.graph_data?.map(
                      (item: any, index: number) => (
                        <div key={index}>
                          <div className="count">{item.TOTAL}</div>
                          <div className="text">{item.Audit_status}</div>
                        </div>
                      )
                    )}
                </div>
              </div>
              <div className="verticalDetailBox">
                <div className="header DF AIC">
                  <div className="heading IStretchF MR10">Pending Task</div>
                  <div>
                    <TableModal
                      tableData={dataPendingTasks}
                      heading={`Pending Tasks `}
                      graph={false}
                    >
                      <img src={expandArrow} alt="" className="cursorPointer" />
                    </TableModal>
                  </div>
                </div>
                <div className="P20 DF FFC FG10 records">
                  {dataPendingTasks &&
                    dataPendingTasks.map((item: any, index: number) => (
                      <div key={index}>
                        <div className="count">{item.Count}</div>
                        <div className="text">{item.Pending_Task}</div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <PulseLoader size="lg" color="primary" />
        )}
      </LayoutComponent>
    </>
  );
};

export default Dashboard;
