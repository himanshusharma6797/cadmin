import { NavigationItem } from "@/interfaces/interface";
import {
  ApartmentOutlined,
  AppstoreOutlined,
  BarChartOutlined,
  // ControlOutlined,
  DatabaseOutlined,
  FileSyncOutlined,
  FileTextOutlined,
  FolderOutlined,
  GoldOutlined,
  HistoryOutlined,
  LineChartOutlined,
  LogoutOutlined,
  MergeCellsOutlined,
  SlidersOutlined,
  TagsOutlined,
  UnorderedListOutlined,
  UserOutlined,
} from "@ant-design/icons";

const navigationData: NavigationItem[] = [
  {
    icon: <AppstoreOutlined style={{ fontSize: "20px" }} />,
    key: "/dashboard",
    label: "Dashboard",
  },
  {
    icon: <TagsOutlined style={{ fontSize: "20px" }} />,
    key: "/identifier-management",
    label: "Identifier Management",
    relatedroutes: [
      "/identifier-management",
      "/identifier-management/upload"
    ]
  },
  {
    icon: <DatabaseOutlined style={{ fontSize: "20px" }} />,
    key: "/vendor-data",
    label: "Vendor Data",
  },
  {
    icon: <ApartmentOutlined style={{ fontSize: "20px" }} />,
    key: "/corporate-actions/exceptional-handling",
    label: "Corporate Actions",
    // Define all routes that should make this menu item active
    // relatedroutes: [
    //   "/corporate-actions/exceptional-handling",
    //   "/corporate-actions/golden-copy"
    // ]
  },
  {
    icon: <FileSyncOutlined style={{ fontSize: "20px" }} />,
    key: "/manual-ca",
    label: "Manual CA",
    children: [
      {
        icon: <FileTextOutlined style={{ fontSize: "20px" }} />,
        label: "Single CA",
        key: "/manual-ca/single-ca",
        relatedroutes: ["/manual-ca/single-ca", "/manual-ca/single-ca-create"],
      },
      {
        icon: <FolderOutlined style={{ fontSize: "20px" }} />,
        label: "Bulk CA",
        key: "/manual-ca/bulk-ca",
        relatedroutes: [
          "/manual-ca/bulk-ca",
          "/manual-ca/bulk-ca-upload",
        ],
      },
    ],
  },
  {
    icon: <GoldOutlined style={{ fontSize: "20px" }} />,
    key: "/corporate-actions/golden-copy",
    label: "Golden Copy",
  },
  {
    icon: <BarChartOutlined style={{ fontSize: "20px" }} />,
    key: "/multiple-ca",
    label: "Multiple CA",
  },
  {
    icon: <UnorderedListOutlined style={{ fontSize: "20px" }} />,
    key: "/bulk-approval",
    label: "Bulk Approval",
  },
  {
    icon: <MergeCellsOutlined style={{ fontSize: "20px" }} />,
    key: "/mergers-and-acquisitions",
    label: "Mergers & Acquisitions",
  },
  {
    icon: <SlidersOutlined style={{ fontSize: "20px" }} />,
    key: "/ops-manager",
    label: "Ops Manager",
    relatedroutes: [
      "/reports",
      "/logs",
      "/audit-trail",
    ],
    children: [
      {
        icon: <HistoryOutlined style={{ fontSize: "20px" }} />,
        key: "/logs",
        label: "Logs",
      },
      {
        icon: <LineChartOutlined style={{ fontSize: "20px" }} />,
        key: "/reports",
        label: "Reports",
      },
      {
        icon: <HistoryOutlined style={{ fontSize: "20px" }} />,
        key: "/audit-trail",
        label: "Audit Trail",
      },
    ],
  },
  {
    icon: <UserOutlined style={{ fontSize: "20px" }} />,
    key: "/profile",
    label: "Profile",
  },
  {
    icon: <LogoutOutlined style={{ fontSize: "20px" }} />,
    key: "/logout",
    label: "Logout",
  },
];

export default navigationData;
