import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppSelector } from "../hooks/redux"; // your typed redux hooks
import { useNavigate } from "@tanstack/react-router";
import { Layout, Menu, Typography } from "antd";
import logoWhite from "../assets/logoWhite.png";
import logoDark from "../assets/logoDark.png";
import logoSmallDark from "../assets/logoSmallDark.png";
import logoSmallWhite from "../assets/logoSmallWhite.png";
import "../styles/global-header.css";

import baseConfig from "../config/baseConfig";
import {
  LayoutOutlined,
  DashboardOutlined,
  TeamOutlined,
  SettingOutlined,
  ShopOutlined,
  BarChartOutlined,
  FolderOutlined,
  BankOutlined,
  ToolOutlined,
  DollarOutlined,
  ShoppingCartOutlined,
  DropboxOutlined,
  CreditCardOutlined,
  GatewayOutlined,
  AppstoreOutlined,
  BuildOutlined,
} from "@ant-design/icons";

const { Sider } = Layout;
const { Text } = Typography;

const iconMap: Record<string, React.ReactNode> = {
  dashboard: <DashboardOutlined />,
  users: <TeamOutlined />,
  settings: <SettingOutlined />,
  inventory: <DropboxOutlined />,
  reports: <BarChartOutlined />,
  documents: <FolderOutlined />,
  layout: <LayoutOutlined />,
  "properties & leasing ": <BankOutlined />,
  maintenance: <ToolOutlined />,
  financials: <DollarOutlined />,
  procurement: <ShoppingCartOutlined />,
  "human resources": <TeamOutlined />,
  payroll: <CreditCardOutlined />,
  "portal (or self-service)": <AppstoreOutlined />,
  utilities: <SettingOutlined />,
};

interface Module {
  moduleId: number;
  moduleName: string;
}

interface SidebarProps {
  onModuleSelect: (module: Module) => void;
}

const fetchUserMenu = async (): Promise<Module[]> => {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("No token found");

  const res = await fetch(`${baseConfig.baseURL}/api/Menu/UserMenu`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) throw new Error("Failed to fetch menu");

  return res.json();
};

const Sidebar: React.FC<SidebarProps> = ({ onModuleSelect }) => {
  const navigate = useNavigate();

  // Read theme and sidebar collapsed state from Redux
  const { theme, sidebarCollapsed } = useAppSelector((state) => state.app);

  // Fetch modules using React Query
const {
  data: modules = [],
  isLoading,
  isError,
  error,
} = useQuery({
  queryKey: ["userMenu"],
  queryFn: fetchUserMenu,
  enabled: !!localStorage.getItem("token"),
  staleTime: Infinity,        // never considered stale
  gcTime: Infinity,           // keep in cache indefinitely
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
  retry: false,               // optional: disable retry
});


  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  const moduleMenuItems = modules.map((module) => ({
    key: `module-${module.moduleId}`,
    icon: iconMap[module.moduleName.toLowerCase()] || <LayoutOutlined />,
    label: module.moduleName,
  }));

  const handleMenuClick = ({ key }: { key: string }) => {
    const moduleId = parseInt(key.replace("module-", ""), 10);
    const selectedModule = modules.find((m) => m.moduleId === moduleId);
    if (selectedModule) {
      setSelectedKeys([key]);
      localStorage.setItem("currentModuleName", selectedModule.moduleName);
       navigate({ to: "/dashboard" });
      onModuleSelect(selectedModule);
    }
  };

  return (
    <Sider
      trigger={null}
      collapsible
      collapsed={sidebarCollapsed}
      theme={theme === "dark" ? "dark" : "light"}
      className={`h-screen sticky top-0 shadow-2xl font-sans border-r bg-white border-[#e5e7eb] ${
        theme === "dark" ? "dark bg-[#23232b] border-[#333]" : ""
      }`}
      width={250}
      collapsedWidth={80}
      style={{
        background:
          theme === "dark" ? "var(--header-bg-dark)" : "var(--header-bg-light)",
        borderRight: `1px solid ${
          theme === "dark"
            ? "var(--header-border-dark)"
            : "var(--header-border-light)"
        }`,
        fontFamily: "'Inter', system-ui, sans-serif",
        fontSize: "13px",
        color: theme === "dark" ? "#fff" : "#000", // text color
        fontWeight: 500,
      }}
    >
      <div
        className="p-2 border-b"
        style={{
          borderBottom: `1px solid ${theme === "dark" ? "#333" : "#e5e7eb"}`,
        }}
      >
        <div
          className="flex items-center justify-center cursor-pointer"
          onClick={() => navigate({ to: "/dashboard" })}
        >
          {!sidebarCollapsed ? (
            <img
              src={theme === "dark" ? logoWhite : logoDark}
              alt="Logo"
              className="h-11 object-contain"
            />
          ) : (
            <img
              src={theme === "dark" ? logoSmallWhite : logoSmallDark}
              alt="Logo Icon"
              className="h-9 object-contain m-1"
            />
          )}
        </div>
      </div>

      {!sidebarCollapsed && (
        <div style={{ marginTop: 16, marginLeft: 14, marginBottom: 3 }}>
          <span
            style={{
              color: "#888",
              fontWeight: 500,
              fontSize: 14,
              letterSpacing: 1,
            }}
          >
            Menu
          </span>
        </div>
      )}

      <div style={{ overflowY: "auto", height: "calc(100% - 100px)" }}>
        {isLoading && (
          <div
            style={{ padding: 12, color: theme === "dark" ? "#fff" : "#000" }}
          >
            Loading menu...
          </div>
        )}

        {isError && <div style={{ padding: 12, color: "red" }}></div>}

        {!isLoading && !isError && (
          <Menu
            mode="inline"
            selectedKeys={selectedKeys}
            items={moduleMenuItems}
            onClick={handleMenuClick}
            style={{ borderRight: "none" }}
            inlineIndent={16}
          />
        )}
      </div>
    </Sider>
  );
};

export default Sidebar;