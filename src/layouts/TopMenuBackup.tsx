/** @jsxImportSource @emotion/react */
import React from "react";
import { Menu } from "antd";
import { FileTextOutlined } from "@ant-design/icons";
import { useNavigate } from "@tanstack/react-router";
import { css } from "@emotion/react";
import type { Module, MenuItem, Screen } from "../types/app";

interface CustomMenuItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  screenId?: string;
  children?: CustomMenuItem[];
}

interface TopMenuProps {
  selectedModule: Module | null;
  selectedMenu: MenuItem | null;
}

const TopMenu: React.FC<TopMenuProps> = ({ selectedModule, selectedMenu }) => {
  const navigate = useNavigate();

  if (!selectedModule) return null;

  // Provide a fallback slug for menuName if selectedMenu is null
  const selectedMenuSlug = selectedMenu
    ? selectedMenu.menuName.toLowerCase().replace(/\s+/g, "")
    : "defaultmenu";

  const items: CustomMenuItem[] = selectedModule.menus.map((menu) => ({
    key: menu.menuId.toString(),
    label: menu.menuName,
    children: menu.screens.map((screen) => ({
      key: JSON.stringify({
        path: `/erp/${selectedModule.moduleName.toLowerCase().replace(/[\s&]+/g, "")}/${menu.menuName.toLowerCase().replace(/[\s&]+/g, "")}/${screen.screenCode.toLowerCase().replace(/[\s&]+/g, "")}`,
        screenId: screen.screenId,
        menuName: menu.menuName,
      }),

      label: screen.screenName,
      icon: <FileTextOutlined />,
    })),
  }));

  const storeModuleName = () =>
    selectedModule?.moduleName
      ? localStorage.setItem("currentModuleName", selectedModule.moduleName)
      : localStorage.removeItem("currentModuleName");

  const storeModuleId = () =>
    selectedModule?.moduleId
      ? localStorage.setItem(
          "currentModuleId",
          String(selectedModule.moduleId)
        )
      : localStorage.removeItem("currentModuleId");

  const storeMenuName = () => {
    if (selectedMenu?.menuName) {
      localStorage.setItem("currentMenuName", selectedMenu.menuName);
    } else {
      localStorage.removeItem("currentMenuName");
    }
  };

  return (
    <div
      css={css`
        .ant-menu-horizontal {
          line-height: 32px !important;
          height: 44px !important;
        }

        .ant-menu-item,
        .ant-menu-submenu {
          padding-inline: 12px !important;
          display: flex;
          align-items: center;
          height: 44px !important;
          font-weight: 500;
          color: #666 !important;
        }

        .ant-menu-item:hover,
        .ant-menu-submenu:hover {
          color: #a53a74 !important;
        }

        .ant-menu-item-selected,
        .ant-menu-item-active {
          color: #a53a74 !important;
          font-weight: 600;
        }

        .ant-menu-submenu-popup {
          .ant-menu-item {
            padding-top: 2px !important;
            padding-bottom: 2px !important;
            font-weight: 600;
            color: #666 !important;
          }
          .ant-menu-item:hover {
            background-color: transparent !important;
            color: #a53a74 !important;
          }
          .ant-menu-item-selected {
            color: #a53a74 !important;
            font-weight: 600;
          }
        }
      `}
    >
      <Menu
        mode="horizontal"
        items={items}
        onClick={(info) => {
          try {
            const { path, screenId, menuName } = JSON.parse(info.key);
            if (screenId) {
              localStorage.setItem("selectedScreenId", screenId);
            }
            if (menuName) {
              localStorage.setItem("currentMenuName", menuName);
            }
            storeModuleName();
            storeModuleId();
            navigate({ to: path });
          } catch (e) {
            console.error("Failed to parse menu key:", e);
          }
        }}
        style={{ lineHeight: "32px", minHeight: 44 }} // reduce height
        className="erp-text"
      />
    </div>
  );
};

export default TopMenu;
