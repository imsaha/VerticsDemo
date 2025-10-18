import "../styles/global-header.css";
import React from "react";
import {
  Layout,
  Button,
  Switch,
  Select,
  Typography,
  Dropdown,
  Avatar,
  Space,
  Badge,
} from "antd";
import {
  SunOutlined,
  MoonOutlined,
  GlobalOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  BellOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  ProfileOutlined,
  KeyOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { useNavigate } from "@tanstack/react-router";
import { useAppDispatch, useAppSelector } from "../hooks/redux";
import { setTheme, setLanguage, toggleSidebar } from "../store/Slices/appSlice";
import { logoutUser } from "../store/Slices/authSlice";

const { Header: AntHeader } = Layout;
const { Text } = Typography;

const Header: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { theme, language, sidebarCollapsed } = useAppSelector(
    (state) => state.app
  );
  const { user } = useAppSelector((state) => state.auth);

  const handleThemeChange = (checked: boolean) => {
    dispatch(setTheme(checked ? "dark" : "light"));
  };

  const handleLanguageChange = (value: "en" | "ar") => {
    dispatch(setLanguage(value));
    i18n.changeLanguage(value);
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate({ to: "/login" });
  };

  const handleToggleSidebar = () => {
    dispatch(toggleSidebar());
  };

  const profileMenuItems = [
    {
      key: "profile",
      icon: <ProfileOutlined />,
      label: t("navigation.profile"),
      onClick: () => navigate({ to: "/users/profile" }),
    },
    {
      key: "settings",
      icon: <SettingOutlined />,
      label: t("navigation.settings"),
      onClick: () => navigate({ to: "/settings" }),
    },
    {
      key: "security",
      icon: <KeyOutlined />,
      label: t("settings.security"),
      onClick: () => navigate({ to: "/settings/security" }),
    },
    {
      type: "divider" as const,
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: t("common.logout"),
      onClick: handleLogout,
      danger: true,
    },
  ];
  return (
    <AntHeader
      className={`header-bar${theme === "dark" ? " dark" : ""}`}
      style={{
        padding: 0,
        height: "50px",
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Button
          type="text"
          // icon={sidebarCollapsed ? <MenuUnfoldOutlined className="header-icon" /> : <MenuFoldOutlined className="header-icon" />}
          onClick={handleToggleSidebar}
          style={{ background: "none", padding: 0, height: 32 }}
        />
        {/* <Text strong className="header-title erp-h2" style={{fontSize: 'var(--erp-h2-size)', fontFamily: "'Inter', system-ui, sans-serif"}}>
          Admin Dashboard
        </Text> */}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 28,
          marginRight: 18,
        }}
      >
        {/* Language Selector */}
        {/* <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <GlobalOutlined className="header-icon" />
          <Select
            value={language}
            onChange={handleLanguageChange}
            size="small"
            style={{ width: 90 }}
            options={[
              { value: 'en', label: 'English' },
              { value: 'ar', label: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629' },
            ]}
          />
        </div> */}

        {/* Theme Toggle */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <SunOutlined className="header-icon" />
          <Switch
            checked={theme === "dark"}
            onChange={handleThemeChange}
            size="small"
            style={{
              transform: "scale(0.7)",
              // transformOrigin: 'left center',
            }}
          />
          <MoonOutlined className="header-icon" />
        </div>

        {/* Notifications */}
        <Badge count={5} size="small" color="#a53a74">
          <Button
            type="text"
            icon={<BellOutlined className="header-icon" />}
            style={{ background: "none", padding: 0, height: 32 }}
          />
        </Badge>

        {/* Profile Dropdown */}
        <Dropdown
          menu={{ items: profileMenuItems }}
          placement="bottomRight"
          trigger={["click"]}
        >
          <div
            className="header-profile"
            style={{
              padding: "4px 8px",
              borderRadius: 6,
              fontFamily: "'Inter', system-ui, sans-serif",
            }}
          >
            <Avatar
              src={user?.avatar}
              icon={<UserOutlined />}
              size="small"
              className="header-avatar"
            />
            <Space>
              <span className="header-title erp-text">{user?.username}</span>
            </Space>
          </div>
        </Dropdown>
      </div>
    </AntHeader>
  );
};

export default Header;
