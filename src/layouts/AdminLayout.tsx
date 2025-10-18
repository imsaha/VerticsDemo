import React, { useEffect, useState } from "react";
import { Layout, ConfigProvider } from "antd";
import { useQuery } from "@tanstack/react-query";
import { useAppSelector } from "../hooks/redux";
import Sidebar from "../layouts/Sidebar";
import Header from "../layouts/Header";
import LoginForm from "../pages/Auth/LoginForm";
import TopMenu from "../layouts/TopMenu";
import type { Module, MenuItem } from "../types/app";
import { lightTheme, darkTheme } from "../styles/antd-theme";
import { theme as antdTheme } from "antd";
import baseConfig from "../config/baseConfig";

const { Content } = Layout;

interface AdminLayoutProps {
  children: React.ReactNode;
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

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const { theme, direction } = useAppSelector((state) => state.app);
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [selectedMenu, setSelectedMenu] = useState<MenuItem | null>(null);

  const token = localStorage.getItem("token");

  // Fetch modules using the same query as Sidebar
  const { data: modules = [] } = useQuery({
    queryKey: ["userMenu"],
    queryFn: fetchUserMenu,
    enabled: !!token && isAuthenticated,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });

  useEffect(() => {
    document.documentElement.setAttribute("dir", direction);
  }, [direction]);

  // Restore selected module and menu from localStorage when modules are loaded
  useEffect(() => {
    if (modules.length > 0) {
      const storedModuleName = localStorage.getItem("currentModuleName");
      const storedMenuName = localStorage.getItem("currentMenuName");

      if (storedModuleName) {
        const module = modules.find(m => m.moduleName === storedModuleName);
        if (module) {
          setSelectedModule(module);

          if (storedMenuName && module.menus) {
            const menu = module.menus.find(m => m.menuName === storedMenuName);
            if (menu) {
              setSelectedMenu(menu);
            }
          }
        }
      }
    }
  }, [modules, isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setSelectedModule(null);
      setSelectedMenu(null);
    }
  }, [isAuthenticated]);

  if (!isAuthenticated || !token) {
    return <LoginForm />;
  }

  return (
    <ConfigProvider
      theme={{
        ...(theme === "dark" ? darkTheme : lightTheme),
        algorithm:
          theme === "dark"
            ? antdTheme.darkAlgorithm
            : antdTheme.defaultAlgorithm,
      }}
      direction={direction}
    >
      <div
        style={{
          background: theme === "dark" ? "#3d3d4eff" : "#f5f7fa",
          minHeight: "100vh",
        }}
      >
        <Layout style={{ minHeight: "100vh", background: "transparent" }}>
          <Sidebar onModuleSelect={(sidebarModule) => {
            // Find the full module data from our fetched modules
            const fullModule = modules.find(m => m.moduleName === sidebarModule.moduleName);
            if (fullModule) {
              setSelectedModule(fullModule);
            }
          }} />

          <Layout
            style={{
              background: "transparent",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Header />
            <TopMenu
              selectedModule={selectedModule}
              selectedMenu={selectedMenu}
            />

            <Content
              style={{
                flex: 1,
                overflow: "auto",
              }}
            >
              <div
                style={{
                  height: "100%",
                  background:
                    theme === "dark"
                      ? "rgba(36,36,44,0.85)"
                      : "rgba(255,255,255,0.85)",
                  color: theme === "dark" ? "#fff" : "#000",
                  backdropFilter: "blur(6px)",
                  borderRadius: 3,
                  boxShadow: "0 4px 32px 0 rgba(0,0,0,0.08)",
                  border:
                    theme === "dark" ? "1px solid #333" : "1px solid #e5e7eb",
                  width: "100%",
                  marginLeft: 0,
                }}
                className={theme === "dark" ? "dark" : ""}
              >
                {children}
              </div>
            </Content>
          </Layout>
        </Layout>
      </div>
    </ConfigProvider>
  );
};

export default AdminLayout;
