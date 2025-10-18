//today
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  ColumnDef,
  SortingState,
  CellContext,
} from "@tanstack/react-table";
import {
  useParams,
  useSearch,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import { Modal, Spin, Input, Pagination, Button, Table, Dropdown, Menu } from "antd";
import { DownOutlined } from "@ant-design/icons";
import { ToastContainer } from "react-toastify";
import {
  useEntityData,
  useDeleteEntity,
  fetchEntityById,

  useAllPagedData,
} from "../../../../hooks/CommonApi";
import usePermissions from "../../../../hooks/usePermissions";

import {
  Config,
  inventoryconfigMap,
  inventoryScreenModule,
} from "../../../../config/inventoryApiConfig";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";



import {
  showSuccessPopup,
  showErrorPopup,
  showErrorsSequentially,
} from "../../../../components/Messages/Popup";
import { useAppSelector } from "../../../../hooks/redux";
import Toolbar from "../../../../layouts/Toolbar";
import { debounce } from "lodash";
import { ColumnFiltersState, filterFns, FilterFn } from "@tanstack/react-table";

import isEqual from "fast-deep-equal";
import { getErpTableStyles } from "../../../../styles/erpTableStyles";
import { useModules } from "../../../../hooks/useModules";


import { Segmented, DatePicker } from "antd";
import dayjs from "dayjs";
import { formatDateForDisplay } from "../../../../utils/dateFormatter";
import { GrnService } from "../../../../hooks/Inventory/GrnService";

const { RangePicker } = DatePicker;
interface BasePageProps {
  refScreenCode: string;
}

// Deep memo hook
function useDeepMemo<T>(value: T): T {
  const ref = useRef(value);
  const signalRef = useRef(0);

  if (!isEqual(value, ref.current)) {
    ref.current = value;
    signalRef.current++;
  }

  return useMemo(() => ref.current, [signalRef.current]);
}

function getDigitWidth(value: number, padding = 4): number {
  const digitCount = value.toString().length;
  return digitCount * 10 + padding;
}

const GRNList: React.FC<BasePageProps> = ({ refScreenCode }) => {

  const router = useRouter();
  const queryClient = useQueryClient();
  const match = router.state.matches.find(
    (m) =>
      m.routeId === "/erp/$moduleName/$menuName/$screenCode/add" ||
      m.routeId === "/erp/$moduleName/$menuName/$screenCode/purchaseorder"
  );
  const isPushPurchaseOrder =
    match?.routeId === "/erp/$moduleName/$menuName/$screenCode/purchaseorder";
  const params = match?.params ?? {};
  const search = match?.search ?? {};
  const { theme } = useAppSelector((state) => state.app);

  const { screenCode } = params as {

    // menuName?: string;
    screenCode: string;


  };

  const lowerKey = refScreenCode.toLowerCase();
  const config = (inventoryconfigMap as Record<string, Config>)[
    refScreenCode.toLowerCase()
  ];


  const { data: modules } = useModules();
  if (isPushPurchaseOrder) {
    const refScreenid = GrnService.getScreenIdByCode(
      modules ?? [],
      refScreenCode ?? screenCode
    );

    localStorage.setItem("selectedScreenId", String(refScreenid));
  }
  const screenId = localStorage.getItem("selectedScreenId");


  const storedName = localStorage.getItem("currentModuleName");
  const moduleName = storedName as keyof typeof inventoryconfigMap;
  const menuName = localStorage.getItem("currentMenuName") ?? "";


  if (!config) {
    return <div className="text-red-500">No config found for screen</div>;
  }

  const modulenames =
    typeof moduleName === "string"
      ? moduleName.toLowerCase().replace(/\s+/g, "")
      : "";
  const menuNames = menuName.toLowerCase().replace(/\s+/g, "");

  if (!config) {
    return (
      <div className="text-red-500">
        No config found for screen: {screenCode}
      </div>
    );
  }

  const { getScreenPermission } = usePermissions();
  const permission = getScreenPermission(refScreenCode);
  const navigate = useNavigate();


  const [mode, setMode] = useState<"add" | "edit" | null>(null);
  const [editData, setEditData] = useState<any>(null);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [searchText, setSearchText] = useState("");
  const [globalFilter, setGlobalFilter] = useState("");
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(30);
  const [fromDate, setFromDate] = useState<string | null>(null);
  const [toDate, setToDate] = useState<string | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const filters = useMemo(() => {
    const obj: Record<string, any> = {};
    columnFilters.forEach((f) => {
      obj[f.id] = f.value;
    });
    return obj;
  }, [columnFilters]);

  const [rowSelection, setRowSelection] = useState<{
    [rowId: string]: boolean;
  }>({});
  const firstSelectedRow = Object.keys(rowSelection)[0] ?? null;

  const searchRef = React.useRef(null);

  const {
    data: pagedResponse,
    isLoading: isPagedLoading,
    refetch: refetchPaged,
  } = useAllPagedData(
    config.allpaged ?? config.endpoint,
    pageIndex + 1,
    pageSize,
    globalFilter,
    filters,
    fromDate, 
    toDate,
    "",    
    "asc", 
  );

  const pagedData = pagedResponse?.data ?? { items: [], totalCount: 0 };

  useEffect(() => {
    refetchPaged();
  }, [fromDate, toDate, refetchPaged]);


  const deleteItem = useDeleteEntity();
  const getId = (row: any) => row[config.idField ?? 0];


  //Menu
  const handleMenuClick = ({ key }: { key: string }) => {
    switch (key) {
      case "grn":
        navigate({
          to: `/erp/${modulenames}/${menuNames}/${refScreenCode}`,
        });
        break;
      case "po":
        navigate({
          to: `/erp/${modulenames}/${menuNames}/${refScreenCode}/grnlist`,
        });
        break;
      case "convert":
        handlePOToGRN(); 
        break;
    }
  };

  const menu = (
    <Menu
      onClick={handleMenuClick}
      items={[
        { key: "convert", label: "Convert to GRN" },
        { key: "po", label: "Purchase Order List" },
        { key: "grn", label: "GRN List" },
      ]}
    />
  );


  const handleDelete = (row: any) => {
    const id = getId(row);
    Modal.confirm({
      title: "Delete",
      content: "Are you sure?",
      onOk: async () => {
        try {
          const res = await deleteItem.mutateAsync({
            entity: config.deleteEndpoint,
            id,
          });
          if (res.success) {
            showSuccessPopup("Deleted", "Item removed");

            if (tableData.length === 1 && pageIndex > 0) {
              setPageIndex(pageIndex - 1);
            }

            refetchPaged();
          }
        } catch (err: any) {
          const errors = err?.response?.data?.errors || [err.message];
          showErrorsSequentially(errors, "Delete failed");
        }
      },
    });
  };

  const handleAdd = () => {
    const mode = "EDIT";
    if (config.isPopupForm) {
      setEditData(null);
      setMode("add");
    } else {
      navigate({
        to: `/erp/${modulenames}/${menuNames}/${refScreenCode}/add`,
        search: () => ({ mode }),
      });
    }
  };

  const handleEdit = async (row: any, mode: any) => {
    const id = getId(row);

    if (!id) {
      showErrorPopup("Error", "ID is missing. Cannot edit this row.");
      return;
    }

    try {
      const res = await fetchEntityById(config.getByIdEndpoint, id);
      const entityData = res?.data;

      if (!entityData) {
        showErrorPopup("Error", "No data found for this record.");
        return;
      }

      if (config.isPopupForm) {
        setEditData(entityData);
        setMode("edit");
      } else {


        navigate({
          to: `/erp/${modulenames}/${menuNames}/${refScreenCode}/add`,
          search: () => ({ id, mode }),
        });
      }
    } catch (err) {
      console.error("Fetch error:", err);
      showErrorPopup("Error", "Could not fetch item.");
    }
  };


  const stableColumns = useDeepMemo(config.columns);

  const tableData = pagedData.items;
  const totalCount = pagedData.totalCount;

  const getEstimatedColumnWidth = useCallback((colDef: any, data: any[]) => {
    const headerText = typeof colDef.header === 'string' ? colDef.header : colDef.accessor || '';
    const headerWidth = headerText.length * 8 + 32; // Base width for header

    // Sample some data to estimate content width
    let maxContentWidth = headerWidth;
    const sampleSize = Math.min(data.length, 10); // Check first 10 rows for performance

    for (let i = 0; i < sampleSize; i++) {
      const row = data[i];
      let cellValue = '';

      if (colDef.accessor === null) {
        // Index column
        cellValue = String(i + 1);
      } else {
        const val = row?.[colDef.accessor];
        if (val != null) {
          if (typeof val === "string") {
            const isoRegex = /^\d{4}-\d{2}-\d{2}/;
            cellValue = isoRegex.test(val) ? val.substring(0, 10) : val;
          } else {
            cellValue = String(val);
          }
        }
      }

      const contentWidth = cellValue.length * 8 + 16; // Rough estimation
      maxContentWidth = Math.max(maxContentWidth, contentWidth);
    }

    // Set reasonable min/max bounds
    return Math.min(Math.max(maxContentWidth, 80), 300);
  }, [stableColumns]);

  const columns = useMemo<ColumnDef<any, any>[]>(() => {
    const selectCol: ColumnDef<any, any> = {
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
      size: 40,
      minSize: 40,
      maxSize: 40,
    };

    const dataCols = stableColumns
      .filter((col) => col.isVisible !== false)
      .map((col: { accessor: string | null; header: any }, idx: number) => {
        const estimatedWidth = getEstimatedColumnWidth(col, tableData);

        // Index column
        if (col.accessor === null) {
          return {
            id: `rowIndex-${idx}`,
            header: col.header,
            cell: ({ row }: { row: any }) =>
              row.index + 1 + pageIndex * pageSize,
            size: 35,
            minSize: 35,
            maxSize: 45,
          };
        } // Custom dropdown column (e.g. agentLocationId)



        return {
          accessorKey: col.accessor,
          header: col.header,
          cell: (info: { getValue: () => any }) => {
            const val = info.getValue();
            return formatDateForDisplay(val);
          },
          filterFn: filterFns.includesString,
          size: estimatedWidth,
          minSize: 80,
          maxSize: 300,
        };
      });

    return [selectCol, ...dataCols];
  }, [stableColumns, pageIndex, pageSize, theme, tableData, getEstimatedColumnWidth]);



  const debouncedSearch = useMemo(
    () =>
      debounce((value: string) => {
        setPageIndex(0);
        setGlobalFilter(value);
      }, 300),
    []
  );

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchText(e.target.value);
      debouncedSearch(e.target.value);
    },
    [debouncedSearch]
  );

  const table = useReactTable({
    data: tableData,
    columns,
    state: {
      sorting,
      rowSelection,
      columnFilters,
    },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: true,
    manualFiltering: true,
    pageCount: Math.ceil(totalCount / pageSize),
    enableRowSelection: true,
    autoResetPageIndex: false,
  });
  const selectedRow = table.getSelectedRowModel().rows[0]?.original;

  useEffect(() => {
    table.resetRowSelection();
  }, [screenCode]);

  const handlePOToGRN = useCallback(() => {
    if (firstSelectedRow === null) {
      showErrorPopup("Error", "Please select a PO to convert.");
      return;
    }

    const row = table.getRowModel().rows[Number(firstSelectedRow)];
    if (!row) {
      showErrorPopup("Error", "No row selected.");
      return;
    }

    const id = getId(row.original);
    if (!id) {
      showErrorPopup("Error", "ID is missing. Cannot convert this PO.");
      return;
    }
    const mode = "EDIT";
    navigate({
      to: `/erp/${modulenames}/${menuName}/${refScreenCode}/grn`,
      search: () => ({ id, mode }),
    });
  }, [firstSelectedRow, table, modulenames, menuName, refScreenCode]);

  // Convert React Table columns to Ant Design columns
  const antDColumns = table
    .getAllLeafColumns()
    .filter((col) => col.id !== "select")
    .map((col) => {
      const header = table
        .getHeaderGroups()
        .flatMap((hg) => hg.headers)
        .find((h) => h.column.id === col.id);

      let title: React.ReactNode;
      if (header) {
        title = flexRender(col.columnDef.header, header.getContext());
      } else if (typeof col.columnDef.header === "string") {
        title = col.columnDef.header;
      } else {
        title = col.id;
      }

      let width = col.columnDef.size;
      if (col.id === "select") {
        width = 30;
      } else if (col.id?.startsWith("rowIndex")) {
        width = getDigitWidth(pageIndex * pageSize + pageSize);
      } else if (col.id === config.idField) {
        width = 60;
      }

      return {
        title,
        dataIndex: col.id,
        key: col.id,
        width,
        render: (_: any, record: any, index: number) => {
          // Handle filter row
          if (record.key === "filter-row") {
            const filterValue = columnFilters.find(
              (f) => f.id === col.id
            )?.value;
            const currentFilterValue =
              typeof filterValue === "string" || typeof filterValue === "number"
                ? filterValue
                : "";

            // Don't show filter for index columns
            const canFilter = !col.id?.startsWith("rowIndex");

            return canFilter ? (
              <Input
                allowClear
                size="small"
                placeholder="Filter"
                value={currentFilterValue}
                onChange={(e) => {
                  const val = e.target.value;
                  setColumnFilters((prev) => {
                    const others = prev.filter((f) => f.id !== col.id);
                    return val
                      ? [...others, { id: col.id, value: val }]
                      : others;
                  });
                  setPageIndex(0);
                }}
                style={{ width: "100%" }}
              />
            ) : null;
          }

          // Handle regular data rows
          const adjustedIndex = index - 1;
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

  // Add a filter row to the beginning of dataSource
  const dataSourceWithFilter = [
    {
      key: "filter-row",
      isFilterRow: true,
    },
    ...dataSource,
  ];

  const antDRowSelection = {
    selectedRowKeys: Object.keys(rowSelection),
    columnWidth: 30,
    onChange: (selectedRowKeys: React.Key[]) => {
      const selection: { [rowId: string]: boolean } = {};
      selectedRowKeys.forEach((key) => {
        if (key !== "filter-row") {
          selection[key as string] = true;
        }
      });
      setRowSelection(selection);
    },
    getCheckboxProps: (record: any) => ({
      disabled: record.key === "filter-row",
    }),
  };

  const isInitialLoading = isPagedLoading && tableData.length === 0;

  if (isInitialLoading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "80vh",
          width: "100%",
        }}
      >
        <Spin tip="Loading..." />
      </div>
    );
  }

  if (!permission)
    return <div className="text-red-500">You do not have permission.</div>;

  const titleText = config.title.replace(" List", "");

  return (
    <div
      className="p-4"
      style={{
        height: "100%",
        width: "100%",
        maxWidth: "100vw",
        boxSizing: "border-box",
      }}
    >
      <ToastContainer />

      <div className="flex flex-col items-start w-full">
        <div
          style={{ minWidth: 500, width: "100%", margin: -2, marginTop: -12 }}
        >
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-1 pt-1">
            <h2
              className="erp-h2 text-left w-full text-indigo-600 dark:text-indigo-40"
              style={{ fontWeight: 500, fontSize: "1.4em" }}
            >
              {config.title}
            </h2>

            <div
              className="flex gap-2"
              style={{ minHeight: 32, alignItems: "center" }}
            >
              
              <Dropdown overlay={menu} placement="bottomLeft">
                <Button type="primary">
                  Actions <DownOutlined />
                </Button>
              </Dropdown>
              <Input
                ref={searchRef}
                placeholder="Search"
                value={searchText}
                onChange={handleSearchChange}
                allowClear
                size="small"
                style={{ width: 180, height: 28, marginBottom: 0, padding: 0 }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Segmented
              size="small"
              value={selectedPreset}
              options={[
                { label: "This Month", value: "month" },
                { label: "This Week", value: "week" },
                { label: "This Year", value: "year" },
                { label: "Last 10 Days", value: "10days" },
              ]}
              onChange={(val) => {
                let start: string | null = null;
                let end: string | null = null;

                if (val === "month") {
                  start = dayjs().startOf("month").format("YYYY-MM-DD");
                  end = dayjs().endOf("month").format("YYYY-MM-DD");
                } else if (val === "week") {
                  start = dayjs().startOf("week").format("YYYY-MM-DD");
                  end = dayjs().endOf("week").format("YYYY-MM-DD");
                } else if (val === "year") {
                  start = dayjs().startOf("year").format("YYYY-MM-DD");
                  end = dayjs().endOf("year").format("YYYY-MM-DD");
                } else if (val === "10days") {
                  start = dayjs().subtract(10, "day").startOf("day").format("YYYY-MM-DD");
                  end = dayjs().endOf("day").format("YYYY-MM-DD");
                }
                setSelectedPreset(val);
                setFromDate(start);
                setToDate(end);
                setPageIndex(0);
              }}
            />

            <RangePicker
              size="small"
              value={[
                fromDate ? dayjs(fromDate) : null,
                toDate ? dayjs(toDate) : null,
              ]}
              onChange={(dates) => {
                const newFrom = dates?.[0]?.format("YYYY-MM-DD") ?? null;
                const newTo = dates?.[1]?.format("YYYY-MM-DD") ?? null;
                setFromDate(newFrom);
                setToDate(newTo);
                setPageIndex(0);
              }}
            />
          </div>

          <Toolbar
            toolbarType="LIST"
            selectedRow={
              firstSelectedRow === null ? -1 : Number(firstSelectedRow)
            }
            allowCreate={permission.canAdd}
            allowUpdate={permission.canEdit}
            allowDelete={permission.canDelete}
            allowView={permission.canView}
            onDeleteRow={(rowIndex) => {
              const row = table.getRowModel().rows[rowIndex];
              if (row) handleDelete(row.original);
            }}
            onNewRow={handleAdd}
            onEditRow={(rowIndex) => {
              const row = table.getRowModel().rows[rowIndex];
              if (row) handleEdit(row.original, "EDIT");
            }}
            totalAttachments={3}
            allowPost
            allowPrint
            onViewRow={(rowIndex) => {
              const row = table.getRowModel().rows[rowIndex];
              if (row) handleEdit(row.original, "VIEW");
            }}
          />

          <div
            style={{
              flex: "1 1 auto",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                flex: "1 1 auto",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <style>{getErpTableStyles(theme)}</style>
              <Table
                columns={antDColumns}
                dataSource={dataSourceWithFilter}
                loading={isPagedLoading}
                pagination={false}
                rowSelection={antDRowSelection}
                bordered
                className={`erp-ant-table-compact ${theme === "dark" ? "erp-ant-table-dark" : ""
                  }`}
                style={{
                  width: "100%",
                  background: theme === "dark" ? "#23232b" : "#fff",
                  color: theme === "dark" ? "#e0e0e0" : "#222",
                  borderRadius: 8,
                  border:
                    theme === "dark"
                      ? "0.5px solid #2a2a2a"
                      : "0.5px solid #f0f0f0",
                }}
                scroll={{
                  y: "calc(100vh - 280px)",
                  x: "max-content",
                }}
                rowClassName={(record) =>
                  record.key === "filter-row" ? "filter-row" : ""
                }
              />

              {/* Pagination pinned below table */}
              <div className="pt-2 absolute bottom-4 right-4">
                <Pagination
                  current={pageIndex + 1}
                  pageSize={pageSize}
                  total={totalCount}
                  showSizeChanger
                  pageSizeOptions={["10", "20", "50", "100"]}
                  onChange={(page, size) => {
                    setPageIndex(page - 1);
                    setPageSize(size);
                  }}
                  onShowSizeChange={(current, size) => {
                    setPageIndex(0);
                    setPageSize(size);
                  }}
                  showTotal={(total, range) => {
                    if (total === 0) return null;
                    return `${range[0]}-${range[1]} of ${total} items`;
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GRNList;
