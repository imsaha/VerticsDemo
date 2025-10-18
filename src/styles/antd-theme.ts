// Centralized Ant Design theme tokens and component overrides
import type { ThemeConfig } from "antd/es/config-provider";

const lightTheme: ThemeConfig = {
  token: {
    colorPrimary: "#a53a74",
    borderRadius: 6,
    fontFamily: "Inter, Arial, sans-serif",
    fontSize: 13,
    colorSuccess: "#52c41a",
    colorInfo: "#1677ff",
    colorError: "#ff4d4f",
    colorWarning: "#faad14",
    colorText: "#1a1a1a",
    colorBgContainer: "#fff",
    colorBgElevated: "#f5f7fa",
    colorBorder: "#e5e7eb",
    colorBgLayout: "#f5f7fa",
  },
  components: {
    Button: {
      colorPrimary: "#a53a74",
      borderRadius: 6,
      fontWeight: 600,
      colorText: "#fff",
      colorPrimaryHover: "#b41165",
      colorPrimaryActive: "#8e2c5a",
    },
    Table: {
      borderRadius: 8,
      headerBg: "#f5f7fa",
      headerColor: "#222",
      rowHoverBg: "#e6f7ff",
      colorBgContainer: "#fff",
      colorBorderSecondary: "#e5e7eb",
    },
    Modal: {
      borderRadius: 12,
      headerBg: "#f5f7fa",
      colorBgElevated: "#fff",
      colorText: "#222",
    },
    Input: {
      borderRadius: 6,
      colorBgContainer: "#fff",
      colorBorder: "#e5e7eb",
      colorText: "#222",
    },
    Pagination: {
      colorPrimary: "#a53a74",
      itemActiveBg: "#f5f7fa",
      borderRadius: 6,
    },
    Select: {
      borderRadius: 6,
      colorBgContainer: "#fff",
      colorBorder: "#e5e7eb",
      colorText: "#222",
    },
    Menu: {
      colorItemText: "#222",
      colorItemTextHover: "#a53a74", //top menu hover color
      colorItemTextSelected: "#a53a74",
      colorBgContainer: "#fff",
      colorItemBgHover: "transparent",
      colorItemBgSelected: "transparent",
    },
  },
};

const darkTheme: ThemeConfig = {
  token: {
    colorPrimary: "#f543a5ff",
    borderRadius: 6,
    fontFamily: "Inter, Arial, sans-serif", // match table font
    fontSize: 13, // match table font size
    colorSuccess: "#52c41a",
    colorInfo: "#1677ff",
    colorError: "#ff4d4f",
    colorWarning: "#faad14",
    colorText: "#1a1a1a", // darker grey for font
    colorBgContainer: "#18181c",
    colorBgElevated: "#23232b",
    colorBorder: "#333",
    colorBgLayout: "#18181c",
  },
  components: {
    Button: {
      colorPrimary: "#a53a74",
      borderRadius: 6,
      fontWeight: 600,
      colorText: "#fff",
      colorPrimaryHover: "#b41165",
      colorPrimaryActive: "#8e2c5a",
    },
    Table: {
      borderRadius: 8,
      headerBg: "#23232b",
      headerColor: "#fff",
      rowHoverBg: "#23232b",
      colorBgContainer: "#18181c",
      colorBorderSecondary: "#333",
    },
    Modal: {
      borderRadius: 12,
      headerBg: "#23232b",
      colorBgElevated: "#23232b",
      colorText: "#fff",
    },
    Input: {
      borderRadius: 6,
      colorBgContainer: "#23232b",
      colorBorder: "#333",
      colorText: "#fff",
    },
    Pagination: {
      colorPrimary: "#a53a74",
      colorText: "#ccc",
      // colorTextActive: "#fff",
      colorTextDisabled: "#555",
      colorBgTextHover: "#2a2a2f",
      colorBgTextActive: "#23232b",
      itemActiveBg: "#23232b",
      itemLinkBg: "#18181c",
      // itemLinkHoverBg: "#2c2c34",
      borderRadius: 6,
      fontSize: 13,
    },
    Select: {
      borderRadius: 6,
      colorBgContainer: "#23232b",
      colorBorder: "#333",
      colorText: "#fff",
    },
    Menu: {
      colorItemText: "#e6e7e9ff",
      colorItemTextHover: "#a53a74",
      colorItemTextSelected: "#a53a74",
      colorBgContainer: "#23232b",
      colorItemBgHover: "transparent",
      colorItemBgSelected: "transparent",
    },
    Collapse: {
      colorBorder: "#444",
      colorTextHeading: "#f0f0f0",
      headerBg: "#242323ff",
      contentBg: "#1e1e24",
      headerPadding: "12px 16px",
      borderRadiusLG: 8,
      fontSize: 13,
    },
  },
};

export { lightTheme, darkTheme };
