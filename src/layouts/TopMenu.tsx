/** @jsxImportSource @emotion/react */
import React from "react";
import { Menu } from "antd";
import { CaretRightOutlined } from "@ant-design/icons";
import { useNavigate } from "@tanstack/react-router";
import { css, Global, css as globalCss } from "@emotion/react";
import type { Module, MenuItem } from "../types/app";

interface CustomMenuItem {
  key: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  screenId?: string;
  children?: CustomMenuItem[];
}

interface TopMenuProps {
  selectedModule: Module | null;
  selectedMenu: MenuItem | null;
  storeModuleId:Module | null;
}

const TopMenu: React.FC<TopMenuProps> = ({ selectedModule, selectedMenu }) => {
  const navigate = useNavigate();

  if (!selectedModule) return null;

  const selectedMenuSlug = selectedMenu
    ? selectedMenu.menuName.toLowerCase().replace(/\s+/g, "")
    : "defaultmenu";

  // Store module/menu in localStorage
  const storeModuleId = () => {
    if (selectedModule?.moduleId != null) {
      localStorage.setItem("currentModuleId", String(selectedModule.moduleId));
    } else {
      localStorage.removeItem("currentModuleId");
    }
  };

  const storeModuleName = () => {
    if (selectedModule?.moduleName) {
      localStorage.setItem("currentModuleName", selectedModule.moduleName);
    } else {
      localStorage.removeItem("currentModuleName");
    }
  };

  const storeMenuName = () => {
    if (selectedMenu?.menuName) {
      localStorage.setItem("currentMenuName", selectedMenu.menuName);
    } else {
      localStorage.removeItem("currentMenuName");
    }
  };

  // Build menu items
  const items: CustomMenuItem[] = selectedModule.menus.map((menu) => ({
    key: menu.menuId.toString(),
    label: menu.menuName,
    children: menu.screens.map((screen) => {
      const path = `/erp/${selectedModule.moduleName.toLowerCase().replace(/[\s&]+/g, "")}/${menu.menuName.toLowerCase().replace(/[\s&]+/g, "")}/${screen.screenCode.toLowerCase().replace(/[\s&]+/g, "")}`;

      return {
        key: JSON.stringify({
          path,
          screenId: screen.screenId,
          menuName: menu.menuName,
          screenType: screen.screenType,
        }),
        label: (
          <a
            href={path}
            target={screen.screenType === 2 ? "_blank" : "_self"}
            rel="noopener noreferrer"
            onClick={(e) => {
              e.preventDefault();
              localStorage.setItem("selectedScreenId", String(screen.screenId));
              localStorage.setItem("currentMenuName", menu.menuName);
              localStorage.setItem("screenType", String(screen.screenType || 0));
              localStorage.setItem("currentModuleId", String(selectedModule.moduleId));
              storeModuleName();
              storeModuleId();

              if (screen.screenType === 2) {
                window.open(path, "_blank");
              } else {
                navigate({ to: path });
              }
            }}
            style={{ color: "inherit", textDecoration: "none" }}
          >
            {screen.screenName}
          </a>
        ),
        icon: <CaretRightOutlined style={{ fontSize: "10px" }} />,
      };
    }),
  }));

  return (
    <>
      <Global
        styles={globalCss`
          .ant-menu-submenu-popup .ant-menu-item {
            height: 24px !important;
            line-height: 24px !important;
            font-weight: 400;
          }
        `}
      />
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
        `}
      >
        <Menu
          mode="horizontal"
          items={items}
          style={{ minHeight: 44 }}
          className="erp-text"
        />
      </div>
    </>
  );
};

export default TopMenu;
