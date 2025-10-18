//todo
import React, { useMemo, useRef, useEffect, useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  ColumnDef,
  SortingState,
  CellContext,
  OnChangeFn,
} from "@tanstack/react-table";
import { Input, Pagination, Table } from "antd";
import { ColumnFiltersState } from "@tanstack/react-table";
import { useAppSelector } from "../../hooks/redux";
//added by shifa 29092025

import { DatePicker } from "antd";
import dayjs from "dayjs";

const { RangePicker } = DatePicker;

export interface CommonTableColumn<T = any> {
  accessor: string | null;
  header: string;
  cell?: (info: CellContext<T, any>) => React.ReactNode;
  // Loosen filter type to avoid TS incompatibilities across versions of @tanstack/react-table
  filterFn?: any;
  type?: string;
  size?: number;
  minSize?: number;
  maxSize?: number;
}

export interface CommonDataTableProps<T = any> {
  data: T[];
  columns: CommonTableColumn<T>[];
  isLoading?: boolean;
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  columnFilters: ColumnFiltersState;
  rowSelection: { [rowId: string]: boolean };
  sorting: SortingState;
  locationOptions?: { id: number; name: string }[];
  onPageChange: (page: number, size: number) => void;
  onColumnFiltersChange: OnChangeFn<ColumnFiltersState>;
  onRowSelectionChange: OnChangeFn<{ [rowId: string]: boolean }>;
  onSortingChange: OnChangeFn<SortingState>;
  enableRowSelection?: boolean;
  showPagination?: boolean;
  height?: string;
  minHeight?: string; // New prop for minimum height
  className?: string;
  style?: React.CSSProperties;
  rowClassName?: (record: any, index: number) => string;
  enableFiltering?: boolean;
  /** 🔹 New Props for Date Filtering */
  fromDate?: string | null;
  toDate?: string | null;
  onDateChange?: (fromDate: string | null, toDate: string | null) => void;

}

function getDigitWidth(value: number, padding = 4): number {
  const digitCount = value.toString().length;
  return digitCount * 10 + padding;
}

const CommonDataTable = <T extends Record<string, any>>({
  data,
  columns: tableColumns,
  isLoading = false,
  pageIndex,
  pageSize,
  totalCount,
  columnFilters,
  rowSelection,
  sorting,
  locationOptions = [],
  onPageChange,
  onColumnFiltersChange,
  onRowSelectionChange,
  onSortingChange,
  enableRowSelection = true,
  showPagination = true,
  height,
  minHeight = "400px", // Default minimum height
  className = "",
  style = {},
  rowClassName,
  enableFiltering = false,
  fromDate,
  toDate,
  onDateChange,
}: CommonDataTableProps<T>) => {
  const { theme } = useAppSelector((state) => state.app);
  const containerRef = useRef<HTMLDivElement>(null);
  const paginationRef = useRef<HTMLDivElement>(null);
  const [hasHorizontalScroll, setHasHorizontalScroll] = useState(false);
  const [tableContainerHeight, setTableContainerHeight] = useState<string>(
    height || "75vh"
  );
  const [tableBodyHeight, setTableBodyHeight] = useState<string>("60vh");

  // Check for horizontal scroll and calculate proper table height
  useEffect(() => {
    const checkScrollState = () => {
      if (containerRef.current) {
        const tableElement =
          containerRef.current.querySelector(".ant-table-body");
        if (tableElement) {
          const hasHScroll =
            tableElement.scrollWidth > tableElement.clientWidth;
          setHasHorizontalScroll(hasHScroll);
        }
      }
    };

    // Calculate table height to fit available screen space using actual DOM measurements
    const calculateHeight = () => {
      if (!height) {
        const containerEl = containerRef.current;
        const rectHeight = containerEl?.getBoundingClientRect().height || 0;
        const parentHeight = containerEl?.parentElement?.clientHeight || 0;
        const containerHeight =
          rectHeight || parentHeight || window.innerHeight;

        // Measure header (thead) height
        const theadEl = containerEl?.querySelector(
          ".ant-table-thead"
        ) as HTMLElement | null;
        const theadHeight = theadEl?.getBoundingClientRect().height || 40;

        // Measure filter row height if present
        const filterRowEl = enableFiltering
          ? (containerEl?.querySelector(".filter-row") as HTMLElement | null) ||
          null
          : null;
        const filterRowHeight =
          filterRowEl?.getBoundingClientRect().height ||
          (enableFiltering ? 28 : 0);

        // Do not reserve space for pagination when it is overlaid
        const paginationHeight = 0;

        // Small extra spacing to avoid any clipping due to borders/margins
        const extraSpacing = 8;

        // First compute full table container height (header + body inside)
        const minHeightValue = parseInt(minHeight.replace(/\D/g, "")) || 400;
        const containerTarget = Math.max(
          minHeightValue,
          Math.max(200, containerHeight - paginationHeight - extraSpacing)
        );

        // Then compute scrollable body height by subtracting table header/filter rows
        const bodyTarget = Math.max(
          120,
          containerTarget - theadHeight - filterRowHeight
        );

        setTableContainerHeight(`${containerTarget}px`);
        setTableBodyHeight(`${bodyTarget}px`);
      } else {
        setTableContainerHeight(height);
        // When explicit height is provided, still estimate a sensible body height
        const explicitNum = parseInt(height.replace(/\D/g, "")) || 600;
        const bodyTarget = Math.max(120, explicitNum - 80);
        setTableBodyHeight(`${bodyTarget}px`);
      }
    };

    const handleResize = () => {
      calculateHeight();
      // Delay scroll check to allow layout to settle
      setTimeout(checkScrollState, 100);
    };

    handleResize();

    const resizeObserver = new ResizeObserver(handleResize);
    const handleWindowResize = () => calculateHeight();

    window.addEventListener("resize", handleWindowResize);

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Also check on data changes
    setTimeout(checkScrollState, 100);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", handleWindowResize);
    };
  }, [height, minHeight, showPagination, enableFiltering, data, tableColumns]);

  const columns = useMemo<ColumnDef<T, any>[]>(() => {
    const selectCol: ColumnDef<T, any> = {
      id: "select",
      header: ({ table }) => (
        <input
          type="checkbox"
          checked={table.getIsAllRowsSelected()}
          onChange={table.getToggleAllRowsSelectedHandler()}
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          checked={row.getIsSelected()}
          onChange={row.getToggleSelectedHandler()}
        />
      ),
      size: 32,
      minSize: 32,
      maxSize: 36,
    };

    const dataCols = tableColumns.map(
      (col: CommonTableColumn<T>, idx: number) => {
        // Index column
        if (col.accessor === null) {
          return {
            id: `rowIndex-${idx}`,
            header: col.header,
            cell: ({ row }: { row: any }) =>
              row.index + 1 + pageIndex * pageSize,
            size: getDigitWidth(pageIndex * pageSize + pageSize),
          };
        }

        // Location column with dropdown mapping
        if (col.accessor === "agentLocationId" && locationOptions.length > 0) {
          return {
            accessorKey: col.accessor,
            header: col.header,
            cell: (info: CellContext<T, any>) => {
              const id = info.getValue();
              return (
                locationOptions.find((loc: any) => loc.id === id)?.name || id
              );
            },
            // Cast to satisfy different @tanstack/react-table typings across versions
            filterFn: "equals" as any,
          };
        }

        // Custom cell renderer
        if (col.cell) {
          return {
            accessorKey: col.accessor,
            header: col.header,
            cell: col.cell,
            filterFn: (col.filterFn || "includesString") as any,
            size: col.size,
            minSize: col.minSize,
            maxSize: col.maxSize,
          };
        }

        // Default column with text filter
        return {
          accessorKey: col.accessor,
          header: col.header,
          cell: (info: { getValue: () => any }) => {
            const val = info.getValue();
            if (val == null) return "";

            if (typeof val === "string") {
              const isoRegex = /^\d{4}-\d{2}-\d{2}/;
              if (isoRegex.test(val)) {
                const dateStr = val.substring(0, 10); // Get YYYY-MM-DD part
                const [year, month, day] = dateStr.split("-");
                return `${day}-${month}-${year}`; // Convert to DD-MM-YYYY
              }
            }

            return val;
          },
          filterFn: enableFiltering
            ? ((col.filterFn || "includesString") as any)
            : undefined,
          size: col.size,
          minSize: col.minSize,
          maxSize: col.maxSize,
        };
      }
    );

    return enableRowSelection ? [selectCol, ...dataCols] : dataCols;
  }, [tableColumns, locationOptions, pageIndex, pageSize, enableRowSelection]);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      rowSelection,
      columnFilters,
    },
    onSortingChange,
    onRowSelectionChange,
    onColumnFiltersChange,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: true,
    manualFiltering: true,
    pageCount: Math.ceil(totalCount / pageSize),
    enableRowSelection,
    autoResetPageIndex: false,
  });

  const antDColumns = table
    .getAllLeafColumns()
    .filter((col) => !enableRowSelection || col.id !== "select")
    .map((col) => {
      const header = table
        .getHeaderGroups()
        .flatMap((hg) => hg.headers)
        .find((h) => h.column.id === col.id);

      let title: React.ReactNode;
      if (header) {
        const isSortable = col.getCanSort?.() ?? false;
        title = (
          <div
            style={{
              cursor: isSortable ? "pointer" : "default",
              userSelect: "none",
            }}
            onClick={isSortable ? col.getToggleSortingHandler() : undefined}
          >
            {flexRender(col.columnDef.header, header.getContext())}
            {col.getIsSorted?.() === "asc"
              ? " 🔼"
              : col.getIsSorted?.() === "desc"
                ? " 🔽"
                : ""}
          </div>
        );
      } else if (typeof col.columnDef.header === "string") {
        title = col.columnDef.header;
      } else {
        title = col.id;
      }

      let width: number | undefined;
      if (col.id === "select") {
        width = 36;
      } else if (col.id?.startsWith("rowIndex")) {
        width = getDigitWidth(pageIndex * pageSize + pageSize);
      } else {
        // Let columns auto-size to content to ensure horizontal scrollbar when needed
        width = undefined;
      }

      return {
        title,
        dataIndex: col.id,
        key: col.id,
        width,
        className: col.id?.startsWith("rowIndex") ? "index-column" : undefined,
        render: (_: any, record: any, index: number) => {
          // Handle filter row
          if (record.key === "filter-row") {
            if (!enableFiltering) return null;

            //added by shifa 29092025
            const colDef = table.getAllLeafColumns().find((c) => c.id === col.id);
            const filterValue = columnFilters.find(
              (f) => f.id === col.id
            )?.value;

            // Check if column is date type using original tableColumns definition
            const originalColDef = tableColumns.find(
              (c) => c.accessor === col.id || c.header === col.id
            );

            if (originalColDef?.type === "date") {
              const [from, to] = Array.isArray(filterValue) ? filterValue : [null, null];

              return (
                <RangePicker
                  size="small"
                  style={{ width: "100%" }}
                  value={[
                    fromDate ? dayjs(fromDate) : null,
                    toDate ? dayjs(toDate) : null,
                  ]}
                  onChange={(dates) => {
                    // Call your external handler instead of directly updating column filters
                    const newFrom = dates?.[0]?.startOf("day").toISOString() ?? null;
                    const newTo = dates?.[1]?.endOf("day").toISOString() ?? null;

                    // 🔹 just call your callback:
                    onDateChange?.(newFrom, newTo);

                    // 🔹 if you also want to still update column filters, keep this:
                    // const newFilters = columnFilters.filter((f) => f.id !== col.id);
                    // onColumnFiltersChange([
                    //   ...newFilters,
                    //   { id: col.id, value: [newFrom, newTo] },
                    // ]);
                  }}
                />
              );
            }


            const currentFilterValue =
              typeof filterValue === "string" || typeof filterValue === "number"
                ? filterValue
                : "";

            const canFilter = !col.id?.startsWith("rowIndex");

            return canFilter ? (
              <Input
                allowClear
                size="small"
                placeholder="Filter"
                value={currentFilterValue}
                onChange={(e) => {
                  const val = e.target.value;
                  const newFilters = columnFilters
                    .filter((f) => f.id !== col.id)
                    .concat(val ? [{ id: col.id, value: val }] : []);
                  onColumnFiltersChange(newFilters);
                }}
                style={{ width: "100%" }}
              />
            ) : null;
          }

          // Handle regular data rows
          const adjustedIndex = enableFiltering ? index - 1 : index;
          const row = table.getRowModel().rows[adjustedIndex];
          if (!row) return null;
          const cell = row
            .getVisibleCells()
            .find((c) => c.column.id === col.id);
          return cell
            ? flexRender(cell.column.columnDef.cell, cell.getContext())
            : null;
        },
      };
    });

  const dataSource = table.getRowModel().rows.map((row) => ({
    key: row.id,
    ...row.original,
  }));

  const dataSourceWithFilter = enableFiltering
    ? [{ key: "filter-row", isFilterRow: true }, ...dataSource]
    : dataSource;

  const antDRowSelection = enableRowSelection
    ? {
      selectedRowKeys: Object.keys(rowSelection),
      columnWidth: 30,
      onChange: (selectedRowKeys: React.Key[]) => {
        const selection: { [rowId: string]: boolean } = {};
        selectedRowKeys.forEach((key) => {
          if (key !== "filter-row") {
            selection[key as string] = true;
          }
        });
        onRowSelectionChange(selection);
      },
      getCheckboxProps: (record: any) => ({
        disabled: record.key === "filter-row",
      }),
    }
    : undefined;

  // Calculate scroll configuration for table body only
  const scrollConfig = {
    x: "100%",
    y: tableBodyHeight, // Scroll only the table body
  } as any;

  return (
    <div
      ref={containerRef}
      style={{
        height: "100%", // Respect parent container height
        width: "100%",
        display: "flex",
        flexDirection: "column",
        // overflow: "hidden", // Prevent page scrolling
        padding: "0px",
        boxSizing: "border-box",
        ...style,
      }}
      className={className}
    >
      <div
        style={{
          flex: "1 1 auto",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
        }}
      >
        <Table
          columns={antDColumns}
          dataSource={dataSourceWithFilter}
          loading={isLoading}
          pagination={false}
          rowSelection={antDRowSelection}
          bordered
          className={`common-data-table ${theme === "dark" ? "common-data-table-dark" : ""} ${hasHorizontalScroll ? "has-horizontal-scroll" : ""}`}
          style={{
            width: "100%",
            background: theme === "dark" ? "#23232b" : "#fff",
            color: theme === "dark" ? "#e0e0e0" : "#222",
            borderRadius: "8px 8px 0 0", // Only top corners rounded
            border:
              theme === "dark" ? "0.5px solid #2a2a2a" : "0.5px solid #f0f0f0",
            borderBottom: "none", // Remove bottom border from table
            height: tableContainerHeight,
            // overflow: "hidden",
          }}
          scroll={scrollConfig}
          rowClassName={(record, index) => {
            let baseClassName = record.key === "filter-row" ? "filter-row" : "";
            if (rowClassName) {
              baseClassName += ` ${rowClassName(record, index)}`;
            }
            return baseClassName;
          }}
          tableLayout={"auto"}
        />

        {showPagination && (
          <div
            ref={paginationRef}
            style={{
              flexShrink: 0,
              padding: "1px 16px",
              borderTop: "none",
              border: `0.5px solid ${theme === "dark" ? "#2a2a2a" : "#f0f0f0"}`,
              background: theme === "dark" ? "#23232b" : "#fff",
              borderBottomLeftRadius: 8,
              borderBottomRightRadius: 8,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              minHeight: "45px",
            }}
          >
            <div style={{ fontSize: 12, opacity: 0.8 }}>
              {(() => {
                const hasData = totalCount > 0 && data.length > 0;
                const start = hasData ? pageIndex * pageSize + 1 : 0;
                const end = hasData
                  ? Math.min(pageIndex * pageSize + data.length, totalCount)
                  : 0;
                return `Showing ${start}-${end} of ${totalCount}`;
              })()}
            </div>
            <Pagination
              current={pageIndex + 1}
              pageSize={pageSize}
              total={totalCount}
              showSizeChanger
              pageSizeOptions={["10", "20", "50", "100"]}
              onChange={(page, size) => {
                onPageChange(page - 1, size);
              }}
              onShowSizeChange={(_current, size) => {
                onPageChange(0, size);
              }}
              showTotal={(total, range) => {
                if (total === 0) return null;
                return `${range[0]}-${range[1]} of ${total} items`;
              }}
            />
          </div>
        )}
      </div>

      {/* Common Table Styles */}
      <style>{`
        .common-data-table {
          height: ${tableContainerHeight};
        }

        .common-data-table .ant-table-container {
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .common-data-table .ant-table {
          height: 100%;
          display: flex;
          flex-direction: column;
          border: none;
          border-radius: 8px;
        }

        .common-data-table .ant-table-content {
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .common-data-table .ant-table-thead {
          flex-shrink: 0;
        }

        .common-data-table .ant-table-thead > tr > th {
          background: ${theme === "dark" ? "#23232b" : "rgba(250, 249, 249, 1)"} !important;
          color: ${theme === "dark" ? "#e0e0e0" : "#222"} !important;
          padding: 2px 4px !important;
          height: 28px !important;
          vertical-align: middle !important;
          font-weight: 500 !important;
          border-right: 1px solid ${theme === "dark" ? "#333" : "#e0e0e0"} !important;
          border-bottom: 1px solid ${theme === "dark" ? "#333" : "#e0e0e0"} !important;
        }

        .common-data-table .ant-table-thead > tr > th:last-child {
          border-right: none !important;
        }

        /* Style for filter row - fixed positioning */
        .common-data-table .filter-row > td {
          background: ${theme === "dark" ? "#2a2a32" : "#f8f8f8"} !important;
          border-bottom: 1px solid ${theme === "dark" ? "#333" : "#e0e0e0"} !important;
          padding: 2px 4px !important;
          height: 28px !important;
        }

        /* Filter input styling */
        .filter-row input[type="text"] {
          height: 20px !important;
          font-size: 12px !important;
          font-weight: 400 !important;
          box-shadow: none !important;
          background: ${theme === "dark" ? "#23232B" : "#fff"} !important;
          color: ${theme === "dark" ? "#e0e0e0" : "#222"} !important;
          border-radius: 4px !important;
        }

        .filter-row input[type="text"]:focus {
          outline: none !important;
          border-color: ${theme === "dark" ? "#4a4a4a" : "#40a9ff"} !important;
        }

        .filter-row input[type="text"]::placeholder {
          font-weight: 300 !important;
          color: ${theme === "dark" ? "#888" : "#b0b0b0"} !important;
          opacity: 1 !important;
        }

        /* Table body scrolling */
        .common-data-table .ant-table-body {
          flex: 1;
          overflow-y: auto !important;
          overflow-x: auto !important;
          scrollbar-width: thin;
          scrollbar-color: ${theme === "dark" ? "#666 #333" : "#c1c1c1 #f5f5f5"};
        }

        .common-data-table .ant-table-body::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }

        .common-data-table .ant-table-body::-webkit-scrollbar-track {
          background: ${theme === "dark" ? "#333" : "#f5f5f5"};
          border-radius: 4px;
        }

        .common-data-table .ant-table-body::-webkit-scrollbar-thumb {
          background: ${theme === "dark" ? "#666" : "#c1c1c1"};
          border-radius: 4px;
        }

        .common-data-table .ant-table-body::-webkit-scrollbar-thumb:hover {
          background: ${theme === "dark" ? "#777" : "#a8a8a8"};
        }

        .common-data-table .ant-table-body::-webkit-scrollbar-corner {
          background: ${theme === "dark" ? "#333" : "#f5f5f5"};
        }

        .common-data-table .ant-table-tbody > tr > td {
          padding: 2px 6px !important;
          font-size: 12px;
          height: 22px;
          border-radius: 0 !important;
          background: ${theme === "dark" ? "#23232b" : "#fff"};
          color: ${theme === "dark" ? "#e0e0e0" : "#222"} !important;
          border-bottom: 0.5px solid ${theme === "dark" ? "#2a2a2a" : "#f0f0f0"} !important;
        }

        .common-data-table-dark .ant-table-row-selected > td {
          background: #333 !important;
          color: #fff !important;
        }

        .common-data-table .ant-table-tbody > tr.ant-table-row:hover > td {
          background: ${theme === "dark" ? "#3a3a42" : "#f5f5f5"} !important;
        }

        .common-data-table .ant-table-thead > tr > th {
          font-weight: 400 !important;
        }

        .common-data-table .ant-table-cell {
          white-space: nowrap;
          text-overflow: ellipsis;
          overflow: hidden; /* allow cells to shrink until content min-width */
          min-width: max-content; /* prevent shrinking below content width; triggers horizontal scroll when needed */
        }

        .common-data-table .ant-table-cell.index-column {
          min-width: 28px !important;
          max-width: 50px !important;
          width: 42px !important;
          text-align: left;
        }

        .common-data-table .ant-table-selection-column {
          width: 36px !important;
          min-width: 36px !important;
          max-width: 36px !important;
          text-align: center;
        }

        /* Ensure proper column alignment */
        .common-data-table .ant-table-thead th,
        .common-data-table .ant-table-tbody td {
          text-align: left;
          vertical-align: middle;
        }

        /* Pagination styling */
        .ant-pagination {
          margin: 0 !important;
        }

        .ant-pagination .ant-pagination-total-text {
          color: ${theme === "dark" ? "#e0e0e0" : "#666"} !important;
          font-size: 12px;
        }

        .ant-pagination .ant-pagination-item {
          background: ${theme === "dark" ? "#2a2a32" : "#fff"} !important;
          border-color: ${theme === "dark" ? "#333" : "#d9d9d9"} !important;
        }

        .ant-pagination .ant-pagination-item a {
          color: ${theme === "dark" ? "#e0e0e0" : "#222"} !important;
        }

        .ant-pagination .ant-pagination-item-active {
          background: ${theme === "dark" ? "#fff" : "#fff"} !important;
          border-color: ${theme === "dark" ? "#a53a74" : "#a53a74"} !important;
        }

        .ant-pagination .ant-pagination-item-active a {
          color: #a53a74 !important;
        }

        /* Handle empty state */
        .common-data-table .ant-empty {
          padding: 20px;
        }

        .filter-row td {
  height: 60px !important; /* increase as needed */
  padding: 8px !important;
}
      `}</style>
    </div>
  );
};

export default CommonDataTable;
