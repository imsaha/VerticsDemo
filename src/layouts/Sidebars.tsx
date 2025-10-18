import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppSelector } from "../hooks/redux"; // your typed redux hooks
import { useNavigate } from "@tanstack/react-router";
import { Layout, Menu, Typography } from "antd";

import baseConfig from "../config/baseConfig";
import {
  LayoutOutlined,
  DashboardOutlined,
  TeamOutlined,
  SettingOutlined,
  ShopOutlined,
  BarChartOutlined,
  FolderOutlined,
} from "@ant-design/icons";

const { Sider } = Layout;
const { Text } = Typography;

const iconMap: Record<string, React.ReactNode> = {
  dashboard: <DashboardOutlined />,
  users: <TeamOutlined />,
  settings: <SettingOutlined />,
  inventory: <ShopOutlined />,
  reports: <BarChartOutlined />,
  documents: <FolderOutlined />,
  layout: <LayoutOutlined />,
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
    retry: 0,
    enabled: !!localStorage.getItem("token"),
    //staleTime: 5000, // fresh for 5 seconds
   // refetchInterval: 5000,
    // only fetch if token exists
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
      onModuleSelect(selectedModule);
    }
  };

  return (
    <Sider
      collapsible
      collapsed={sidebarCollapsed}
      theme={theme === "dark" ? "dark" : "light"}
      width={250}
      collapsedWidth={80}
      style={{
        background: theme === "dark" ? "#23232b" : "#fff",
        color: theme === "dark" ? "#fff" : "#000",
        borderRight: `1px solid ${theme === "dark" ? "#333" : "#e5e7eb"}`,
      }}
    >
      <div
        style={{
          padding: 12,
          borderBottom: `1px solid ${theme === "dark" ? "#333" : "#e5e7eb"}`,
          textAlign: "center",
          cursor: "pointer",
        }}
        onClick={() => navigate({ to: "/dashboard" })}
      >
        {!sidebarCollapsed ? (
          <img
            src={theme === "dark" ? "/logo-white.png" : "/logo-dark.png"}
            alt="Logo"
            style={{ height: 44, objectFit: "contain" }}
          />
        ) : (
          <img
            src={
              theme === "dark"
                ? "/logo-small-white.png"
                : "/logo-small-dark.png"
            }
            alt="Logo Icon"
            style={{ height: 36, objectFit: "contain" }}
          />
        )}
      </div>

      {!sidebarCollapsed && (
        <div style={{ marginLeft: 14, marginTop: 16, marginBottom: 6 }}>
          <Text
            style={{
              color: "#888",
              fontWeight: 500,
              fontSize: 14,
              letterSpacing: 1,
            }}
          >
            Menu
          </Text>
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
