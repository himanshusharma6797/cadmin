import { useState, useEffect } from "react";
import { Layout, Menu, Avatar, Modal, DatePicker, Button } from "antd";
import dayjs, { Dayjs } from "dayjs";
import { PageHeader } from "@ant-design/pro-layout";
import { useNavigate, useLocation } from "react-router-dom";
import indxx_Menu_logo from "@/assets/images/indxx.png";
import indxx_Menu_logo_small from "@/assets/images/indxx_small.png";
import collapseBtn from "@/assets/svg/collapseBtn.svg";
import navigationData from "./data";
// import TaskNotification from "../Notification/TaskNotification";
import { useDateRangeStore } from "@/stores/dateRangeStore";
import { NavigationItem } from "@/interfaces/interface";
const { Sider, Content } = Layout;

const submenuKeys = ["1", "5", "14", "18", "4"];

interface LayoutComponentProps {
  children: React.ReactNode;
}

// interface TaskData {
//   count: number;
//   failedJobs: number;
//   completed: number;
//   status?: string;
// }

// const sampleTaskData: TaskData = {
//   count: 5, // Pending tasks
//   failedJobs: 0, // Failed tasks
//   completed: 10, // Completed tasks
//   status: "pending", // Optional status
// };

const LayoutComponent: React.FC<LayoutComponentProps> = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(true);
  const [selectedMenuItem, setSelectedMenuItem] = useState<string[]>([]);
  const [openKeys, setOpenKeys] = useState<string[]>([""]);
  const [pageTitle, setPageTitle] = useState<string>("");
  const [hostName, setHostName] = useState<string>(window.location.host);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  // In header component
  // const [taskData, setTaskData] = useState<TaskData | null>(null);
  // const [loading, setLoading] = useState(false);
  const location = useLocation();
  const [role, setRole] = useState<string | null>("");
  const navigate = useNavigate();
  const email = localStorage.getItem("email");
  const emailId = email?.toLowerCase().split("@")[0];
  const { startDate, endDate, setDates } = useDateRangeStore();
  // Convert to [Dayjs, Dayjs] for controlled RangePicker
  const dateRangeValue: [Dayjs | null, Dayjs | null] =
    startDate && endDate ? [dayjs(startDate), dayjs(endDate)] : [null, null];

  const { RangePicker } = DatePicker;
  const [showDatePicker, setShowDatePicker] = useState(true); // Default to show

  // Define blocked URLs where DatePicker should be hidden
  const blockedUrls = [
    '/reports',
    '/manual-ca',
    '/identifier-management',
    '/login',
    '/logs',
    '/vendor-data',
    '/mergers-and-acquisitions',
    '/help'
  ];

  useEffect(() => {
    const currentPath = location.pathname;
    
    // Check if current path contains any blocked URL
    const isBlocked = blockedUrls.some(blockedUrl => 
      currentPath.includes(blockedUrl)
    );
    
    // Show DatePicker unless it's blocked
    setShowDatePicker(!isBlocked);
    
  }, [location.pathname]);

  // const fetchTaskData = async (): Promise<TaskData> => {
  //   // Replace this with your actual API call logic
  //   // For now, returning sampleTaskData as a mock
  //   return Promise.resolve(sampleTaskData);
  // };

  // const handleRefresh = async () => {
  //   setLoading(true);
  //   // Your API call logic here
  //   const data = await fetchTaskData();
  //   setTaskData(data);
  //   setLoading(false);
  // };

  // const handleViewTasks = () => {
  //   // Navigate to tasks page
  //   navigate("/tasks");
  // };

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate("/logout");
    setIsModalOpen(false);
  };

  const SomeComponent: React.FC = () => {
    return (
      <div>
        <Avatar
          onClick={() => {
            navigate("/profile");
          }}
          style={{ marginTop: "0px", cursor: "pointer" }}
        >
          H
        </Avatar>
      </div>
    );
  };

  const DatePickerComponent: React.FC = () => {
    return (
      <div className="DF JCSB">
        <RangePicker
          className="custom-range-picker"
          placeholder={["Start Date", "End Date"]}
          value={dateRangeValue}
          onChange={(
            dates: [Dayjs | null, Dayjs | null] | null,
            dateStrings: [string, string]
          ) => {
            if (dates && dates[0] && dates[1]) {
              setDates(dateStrings[0], dateStrings[1]);
            }
          }}
        />
      </div>
    );
  };

  const handleMenuClick = (e: { key: string }) => {
    const links = [e.key];

    if (links[0] === "/logout") {
      setIsModalOpen(true);
    } else {
      setSelectedMenuItem(links);
      navigate(e.key);
    }
  };

  // Helper function to find the menu item that should be active for current route
  const findActiveMenuItem = (
    currentPath: string,
    navData: NavigationItem[]
  ): string => {
    for (const item of navData) {
      // Check if current path matches the main key
      if (currentPath === item.key) {
        return item.key;
      }

      // Check if current path matches any related routes
      if (item.relatedroutes && item.relatedroutes.includes(currentPath)) {
        return item.key;
      }

      // Check children if they exist
      if (item.children) {
        for (const child of item.children) {
          if (currentPath === child.key) {
            return item.key; // Return parent key for submenu items
          }
          // Also check child's related routes if they exist
          if (
            child.relatedroutes &&
            child.relatedroutes.includes(currentPath)
          ) {
            return item.key;
          }
        }
      }
    }

    // If no exact match found, try to find partial match
    for (const item of navData) {
      if (currentPath.startsWith(item.key + "/")) {
        return item.key;
      }
    }

    return currentPath; // fallback to current path
  };

  // Updated useEffect in your LayoutComponent
  // useEffect(() => {
  //   const currentPath = location.pathname;

  //   // Find the active menu item using the helper function
  //   const activeKey = findActiveMenuItem(currentPath, navigationData);

  //   // Set page title
  //   const pathSegments = currentPath.split("/");
  //   let pageTitle = pathSegments[1]?.replace(/([A-Z])/g, " $1").trim() || "";
  //   pageTitle = pageTitle.split("-").join(" ");
  //   setPageTitle(pageTitle);
// Title.includes('ca')) {
// =======
  //   if (pageTitle.includes('Ca')) {

  //     pageTitle = pageTitle.replace(/\bca\b/gi, 'CA');
  //   }

  //   // Set selected menu item
  //   setSelectedMenuItem([activeKey]);
  // }, [location.pathname]); // Add location.pathname as dependency



  useEffect(() => {
    const currentPath = location.pathname;

    // Find the active menu item using the helper function
    const activeKey = findActiveMenuItem(currentPath, navigationData);

    // Set page title
    const pathSegments = currentPath.split("/");
    let pageTitle = pathSegments[1]?.replace(/([A-Z])/g, " $1").trim() || "";
    pageTitle = pageTitle.split("-").join(" ");
    
    // Convert "ca" to uppercase "CA" in the page title
    if (pageTitle.toLowerCase().includes('ca')) {
        pageTitle = pageTitle.replace(/\bca\b/gi, 'CA');
    }
    
    setPageTitle(pageTitle);

    // Set selected menu item
    setSelectedMenuItem([activeKey]);
}, [location.pathname]);

  const onOpenChange = (keys: any[]) => {
    const latestOpenKey = keys.find((key) => openKeys.indexOf(key) === -1);
    if (submenuKeys.indexOf(latestOpenKey) === -1) {
      setOpenKeys(keys);
    } else {
      setOpenKeys(latestOpenKey ? [latestOpenKey] : []);
    }
  };

  useEffect(() => {
    // If not set, initialize with defaults (e.g., last 30 days up to today)
    if (!startDate || !endDate) {
      const today: Dayjs = dayjs();
      const defaultStart = today.subtract(30, "day");
      const defaultEnd = today.add(30, "day");

      setDates(
        defaultStart.format("YYYY-MM-DD"),
        defaultEnd.format("YYYY-MM-DD")
      );
    }
    // Only run on mount
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    if (hostName.includes("enterpriseapp2")) {
      setHostName("http://deventerprise.s3-website-us-east-1.amazonaws.com");
    } else if (hostName.includes("localhost:8484")) {
      setHostName("http://localhost:8443");
    }
  }, []);

  useEffect(() => {
    if (!role) {
      setTimeout(() => {
        const storedRole = localStorage.getItem("Roles");
        setRole(storedRole);
      }, 500);
    }
  }, []);

  return (
    <Layout>
      <Sider
        className={isCollapsed ? "sider" : "sider-expanded"}
        style={{ zIndex: 1000 }}
        collapsed={isCollapsed}
        onBreakpoint={(broken) => {
          setTimeout(() => {
            setIsCollapsed(broken);
          }, 10000);
        }}
      >
        <div className="indxx_Menu_logo_container MB10 MT10">
          {isCollapsed ? (
            <div className="indxx_Menu_logo_small">
              <img src={indxx_Menu_logo_small} alt="logo" />
            </div>
          ) : (
            <img src={indxx_Menu_logo} alt="logo" />
          )}
        </div>
        {!isCollapsed ? (
          <div className="DF FFC AIC JCSB">
            <div className="DF JCC AIC slide_name_logo">
              {Array.from(
                localStorage.getItem("email") || ""
              )[0]?.toUpperCase()}
              H
            </div>
            <p className="full_name MT10">{emailId}</p>
            <p className="roles">
              {true
                ? role === "Admin,Analyst"
                  ? "Admin and Analyst"
                  : role === "Admin"
                  ? "Admin"
                  : "Analyst"
                : ""}
            </p>
          </div>
        ) : (
          <div className="DF FFC AIC JCSB MB60">
            <p className="full_name_small MT10">{emailId}</p>
            <p className="roles_small">
              {(role ?? "").length > 0
                ? role === "Admin,Analyst"
                  ? "Admin and Analyst"
                  : role === "Admin"
                  ? "Admin"
                  : "Analyst"
                : "Admin"}
            </p>
          </div>
        )}
        {!isCollapsed ? (
          <div
            style={{
              position: "fixed",
              top: "135px",
              left: "265px",
              padding: "3px",
              cursor: "pointer",
            }}
          >
            <div>
              <img
                onClick={() => {
                  setIsCollapsed(true);
                }}
                className={"animationFadeIn"}
                src={collapseBtn}
                alt=""
              />
            </div>
          </div>
        ) : (
          <div
            style={{
              position: "fixed",
              top: "135px",
              left: "75px",
              cursor: "pointer",
              animation: "fadeIn 1s",
            }}
            className={!isCollapsed ? "" : "animationFade"}
          >
            <div>
              <img
                onClick={() => {
                  setIsCollapsed(false);
                }}
                src={collapseBtn}
                alt=""
              />
            </div>
          </div>
        )}
        <p
          className={isCollapsed ? "slide_section_small TAC" : "slide_section"}
        >
          Administrator
        </p>
        {/* <Menu
          theme="dark"
          mode="inline"
          openKeys={openKeys}
          onOpenChange={onOpenChange}
          className="sider_menu sidebar-menu MR8"
          selectedKeys={selectedMenuItem}
          onClick={(e) => handleMenuClick(e)}
        >
          {navigationData?.map((item) => {
            if (item.items) {
              return (
                <Menu.SubMenu
                  key={item.key}
                  icon={item.icon}
                  title={item.name}
                  className="sidebar_menu_item"
                >
                  {item.items?.map((child) => (
                    <Menu.Item key={child.key} icon={child.icon}>
                      {child.name}
                    </Menu.Item>
                  ))}
                </Menu.SubMenu>
              );
            }
            return (
              <Menu.Item
                className="sidebar_menu_item"
                key={item.key}
                icon={item.icon}
              >
                {item.name}
              </Menu.Item>
            );
          })}
        </Menu> */}
        <Menu
          theme="dark"
          mode="inline"
          openKeys={openKeys}
          onOpenChange={onOpenChange}
          className="sider_menu sidebar-menu MR8"
          selectedKeys={selectedMenuItem}
          onClick={(e) => handleMenuClick(e)}
          items={navigationData}
        />
      </Sider>

      <Layout className={`site_layout ${!isCollapsed ? "expanded" : ""}`}>
        <PageHeader
          className="layoutTitle MT20"
          title={pageTitle}
          ghost={false}
          extra={[
            <div className="MR20">
              {showDatePicker  && (
                <DatePickerComponent />
              )}
            </div>,
            location.pathname.includes("dashboard") ? (
              <div>
                <Button
                  type={"primary"}
                  className={"headerButton MR20"}
                  onClick={() => navigate("/audit-trail")}
                >
                  Audit Trail
                </Button>
              </div>
            ) : (
              ""
            )
            // location.pathname.includes("dashboard") ? (
            //   <div>
            //     <TaskNotification
            //       taskData={taskData}
            //       loading={loading}
            //       onRefresh={handleRefresh}
            //       onViewTasks={handleViewTasks}
            //     />
            //   </div>
            // ) : (
            //   ""
            // ),
            ,
            <SomeComponent />,
          ]}
        ></PageHeader>
        <Modal
          open={isModalOpen}
          onOk={handleLogout}
          okText="Yes"
          cancelText="No"
          width={250}
          centered={true}
          closeIcon={false}
          title="Confirm Logout?"
          onCancel={() => setIsModalOpen(false)}
        >
          <p className="MB30" />
        </Modal>
        <Content className="site_layout_background DF FFC JCSB">
          <div className="site_layout_container">{children}</div>
          <footer className="DF JCC AIC PT1 PB20">
            <a
              href="https://www.indxx.com/"
              target="_blank"
              className="footerLink"
            >
              © All Copyright, Indxx 2025 All Rights Reserved.
            </a>
          </footer>
        </Content>
      </Layout>
    </Layout>
  );
};

export default LayoutComponent;
