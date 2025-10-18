import React, { useState, useCallback } from "react";
import { Button, Tooltip, Space } from "antd";
import {
  PlusSquareOutlined,
  EditOutlined,
  DeleteOutlined,
  SaveOutlined,
  PaperClipOutlined,
  DownloadOutlined,
  EyeOutlined,
  PrinterOutlined,
  HistoryOutlined,
  SettingOutlined,
  CloseOutlined,
  ExpandOutlined,
  CompressOutlined,
  SearchOutlined,
  DatabaseOutlined,
  RestOutlined,
  ClearOutlined,
} from "@ant-design/icons";
import { useAppSelector } from "../hooks/redux";

export interface ToolbarProps {
  toolbarType?: "LIST" | "EDIT" | "VIEW" | "TRANSACTION";
  selectedRow?: number;
  allowCreate?: boolean;
  allowUpdate?: boolean;
  allowDelete?: boolean;
  totalAttachments?: number;
  allowPost?: boolean;
  allowPrint?: boolean;
  allowView?: boolean;

  onSearch?: () => void;
  onAttach?: () => void;
  onClose?: () => void;
  onCollapseAll?: () => void;
  onCustomize?: () => void;
  onDeleteRow?: (row: number) => void;
  onEditRow?: (row: number) => void;
  onViewRow?: (row: number) => void;
  onExpandAll?: () => void;
  onFirstRow?: () => void;
  onHelp?: () => void;
  onHistory?: () => void;
  onLastRow?: () => void;
  onNewRow?: () => void;
  onNextRow?: () => void;
  onPreviousRow?: () => void;
  onPrint?: () => void;
  onSave?: () => void;
  onPost?: () => void;
  onClear?: () => void;
  onDelete?: () => void;
  onShowAttachments?: () => void;
}

const Toolbar: React.FC<ToolbarProps> = ({
  toolbarType = "LIST",
  selectedRow = 0,
  allowCreate = false,
  allowUpdate = false,
  allowDelete = false,
  totalAttachments = 0,
  allowPost = false,
  allowPrint = false,
  allowView = false,
  onSearch,
  onAttach,
  onClose,
  onCollapseAll,
  onCustomize,
  onDeleteRow,
  onEditRow,
  onViewRow,
  onExpandAll,
  onFirstRow,
  onHelp,
  onHistory,
  onLastRow,
  onNewRow,
  onNextRow,
  onPreviousRow,
  onPrint,
  onSave,
  onPost,
  onClear,
  onDelete,
  onShowAttachments,
}) => {
  const [waiting, setWaiting] = useState(false);
  const [isEditingInView, setIsEditingInView] = useState(false);

  // Get theme from Redux
  const { theme } = useAppSelector((state) => state.app);

  // Global icon size for the toolbar (px)
  const ICON_SIZE = 16;
  // Helper to attach uniform fontSize to every Ant icon
  const withSize = (IconComp: React.ElementType) => (
    <IconComp style={{ fontSize: ICON_SIZE }} />
  );

  const debounceClick = useCallback(
    (cb?: (...args: any[]) => void, ...args: any[]) => {
      if (!cb) return;
      setWaiting(true);
      cb(...args);
      setTimeout(() => setWaiting(false), 500);
    },
    []
  );

  const makeBtn = (
    key: string,
    title: string,
    icon: React.ReactNode,
    show: boolean,
    disabled: boolean,
    onClick?: () => void
  ) =>
    show ? (
      <Tooltip key={key} title={title}>
        <Button
          type="text"
          size="small"
          icon={icon}
          disabled={disabled || waiting}
          onClick={() => debounceClick(onClick)}
        />
      </Tooltip>
    ) : null;

  const leftButtons: React.ReactNode[] = [];
  const rightButtons: React.ReactNode[] = [];

  switch (toolbarType) {
    case "LIST":
      leftButtons.push(
        makeBtn(
          "new",
          "New",
          withSize(PlusSquareOutlined),
          allowCreate,
          false,
          onNewRow
        ),
        makeBtn(
          "view",
          "View",
          withSize(EyeOutlined),
          allowView && selectedRow >= 0,
          false,
          () => onViewRow?.(selectedRow)
        ),
        makeBtn(
          "edit",
          "Edit",
          withSize(EditOutlined),
          allowUpdate && selectedRow >= 0,
          false,
          () => onEditRow?.(selectedRow)
        ),
        makeBtn(
          "delete",
          "Delete",
          withSize(DeleteOutlined),
          allowDelete && selectedRow >= 0,
          false,
          () => onDeleteRow?.(selectedRow)
        )
      );
      break;
    case "EDIT":
      leftButtons.push();
      rightButtons.push(
        makeBtn(
          "save",
          "Save",
          withSize(SaveOutlined),
          allowCreate,
          false,
          onSave
        ),
        makeBtn(
          "clear",
          "Clear",
          withSize(ClearOutlined),
          true,
          false,
          onClear
        ),
        makeBtn(
          "delete",
          "Delete",
          withSize(DeleteOutlined),
          allowDelete,
          false,
          onDelete
        ),
        makeBtn(
          "print",
          "Print",
          withSize(PrinterOutlined),
          allowPrint,
          false,
          onPrint
        ),
        makeBtn(
          "history",
          "History",
          withSize(HistoryOutlined),
          true,
          false,
          onHistory
        ),
        // makeBtn("customize", "Customize", withSize(SettingOutlined), true, false, onCustomize),
        makeBtn(
          "expandAll",
          "Expand All",
          withSize(ExpandOutlined),
          true,
          false,
          onExpandAll
        ),
        makeBtn(
          "collapseAll",
          "Collapse All",
          withSize(CompressOutlined),
          true,
          false,
          onCollapseAll
        ),
        makeBtn("close", "Close", withSize(CloseOutlined), true, false, onClose)
      );
      break;
    case "VIEW":
      leftButtons.push();

      rightButtons.push(
        makeBtn(
          "edit",
          "Edit",
          withSize(EditOutlined),
          allowUpdate,
          false,
          () => setIsEditingInView(true)
        ),
        makeBtn(
          "save",
          "Save",
          withSize(SaveOutlined),
          isEditingInView,
          false,
          onSave
        ),
        makeBtn(
          "expandAll",
          "Expand All",
          withSize(ExpandOutlined),
          true,
          false,
          onExpandAll
        ),
        makeBtn(
          "collapseAll",
          "Collapse All",
          withSize(CompressOutlined),
          true,
          false,
          onCollapseAll
        ),
        makeBtn("close", "Close", withSize(CloseOutlined), true, false, onClose)
      );
      break;
      break;
    case "TRANSACTION":
      leftButtons.push(
        makeBtn(
          "new",
          "New",
          withSize(PlusSquareOutlined),
          true,
          false,
          onNewRow
        ),
        makeBtn(
          "search",
          "Search",
          withSize(SearchOutlined),
          true,
          false,
          onSearch
        ),
        makeBtn("save", "Save", withSize(SaveOutlined), true, false, onSave),
        makeBtn("delete", "Delete", withSize(DeleteOutlined), true, false, () =>
          onDeleteRow?.(selectedRow)
        ),
        makeBtn(
          "close",
          "Close",
          withSize(CloseOutlined),
          true,
          false,
          onClose
        ),
        makeBtn(
          "attach",
          "Attach",
          withSize(PaperClipOutlined),
          true,
          false,
          onAttach
        ),
        makeBtn(
          "showAttach",
          "Show Attachments",
          withSize(EyeOutlined),
          totalAttachments > 0,
          false,
          onShowAttachments
        ),
        makeBtn(
          "print",
          "Print",
          withSize(PrinterOutlined),
          allowPrint,
          false,
          onPrint
        ),
        makeBtn(
          "history",
          "History",
          withSize(HistoryOutlined),
          true,
          false,
          onHistory
        ),
        makeBtn(
          "customize",
          "Customize",
          withSize(SettingOutlined),
          true,
          false,
          onCustomize
        )
      );
      break;
  }

  // Optional Post button (commented out by default)
  // const postButton = makeBtn("post", "Post", withSize(DatabaseOutlined), allowPost, false, onPost);

  return (
    <div
      className={`erp-toolbar-root${theme === "dark" ? " erp-toolbar-dark" : ""}`}
      style={{
        background: theme === "dark" ? "#23232b" : "#f5f5f5",
        borderRadius: 4,
        marginBottom: 8,
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        boxShadow: theme === "dark" ? "0 1px 4px 0 #1118" : "0 1px 4px 0 #0001",
        border: theme === "dark" ? "1px solid #333" : "1px solid #e0e0e0",
      }}
    >
      <style>{`
        .erp-toolbar-root {
          transition: background 0.2s, color 0.2s;
        }
        .erp-toolbar-dark {
          background: #23232b !important;
          color: #e0e0e0 !important;
        }
        .erp-toolbar-dark .ant-btn {
          color: #e0e0e0 !important;
          background: transparent !important;
          border-color: transparent !important;
        }
        .erp-toolbar-dark .ant-btn[disabled] {
          color: #888 !important;
          background: transparent !important;
          border-color: transparent !important;
        }
    
        .erp-toolbar-dark .anticon {
          color: #e0e0e0 !important;
        }
        .erp-toolbar-dark .ant-tooltip-inner {
          background: #23232b !important;
          color: #e0e0e0 !important;
        }
        .erp-toolbar-root:not(.erp-toolbar-dark) .anticon {
          color: #a53a74 !important;
        }
      `}</style>
      <Space size={4} className="left-items">
        {/* {postButton} */}
        {leftButtons}
      </Space>
      <div className="ml-auto right-items">
        <Space size={4}>{rightButtons}</Space>
      </div>
    </div>
  );
};

export default Toolbar;
