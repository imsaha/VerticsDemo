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
    Modal,
    Spin,
    Tooltip,
    Input,
    Pagination,
    InputRef,
    Button,
    Table,
} from "antd";
import { ToastContainer } from "react-toastify";
import {
    useEntityData,
    useDeleteEntity,
    fetchEntityById,

    useAllPagedData,
} from "../../../hooks/CommonApi";
import usePermissions from "../../../hooks/usePermissions";

import {
    Config,
    purchaseconfigMap,
    purchaseScreenModule,
} from "../../../config/purchaseApiConfig";

import { useNavigate, useParams } from "@tanstack/react-router";

import {
    showSuccessPopup,
    showErrorPopup,
    showErrorsSequentially,
} from "../../../components/Messages/Popup";
import { useAppSelector } from "../../../hooks/redux";
import Toolbar from "../../../layouts/Toolbar";
import { debounce } from "lodash";
import { ColumnFiltersState, filterFns, FilterFn } from "@tanstack/react-table";
import { getErpTableStyles } from "../../../styles/erpTableStyles";

import isEqual from "fast-deep-equal";
import { Messages } from "../../../components/Messages/Messages";
import { formatDateForDisplay } from "../../../utils/dateFormatter";

interface BasePageProps {
    screenCode: string;
}

// Deep memo hook
function useDeepMemo<T>(value: T): T {
    const ref = useRef(value);
    const signalRef = useRef(0);

    if (!isEqual(value, ref.current)) {
        ref.current = value;
        signalRef.current++;
    }

    // Change memo only when value content actually changes
    return useMemo(() => ref.current, [signalRef.current]);
}

const MaterialRequestList: React.FC<BasePageProps> = () => {
    const storedName = localStorage.getItem("currentModuleName");
    const menuName = localStorage.getItem("currentMenuName");

    if (!storedName || !menuName) {
        return <div className="text-red-500">Invalid module/menu</div>;
    }
    const { screenCode } = useParams({
        from: "/erp/$moduleName/$menuName/$screenCode/",
    });
    const lowerKey = screenCode.toLowerCase();
    const config = (purchaseconfigMap as Record<string, Config>)[
        screenCode.toLowerCase()
    ];
    const moduleName = storedName as keyof typeof purchaseconfigMap;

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
    const permission = getScreenPermission(screenCode);
    const navigate = useNavigate();
    const { theme } = useAppSelector((state) => state.app);

    const [mode, setMode] = useState<"add" | "edit" | null>(null);
    const [editData, setEditData] = useState<any>(null);
    const [sorting, setSorting] = useState<SortingState>([]);
    const [searchText, setSearchText] = useState("");
    const [globalFilter, setGlobalFilter] = useState("");
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(30);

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
        filters
    );

    const pagedData = pagedResponse?.data ?? { items: [], totalCount: 0 };



    const deleteItem = useDeleteEntity();
    const getId = (row: any) => row[config.idField];

    const handleAdd = () => {
        const mode = "EDIT";
        if (config.isPopupForm) {
            setEditData(null);
            setMode("add");
        } else {
            navigate({
                to: `/erp/${modulenames}/${menuNames}/${screenCode}/add`,
                search: () => ({ mode }),
            });
        }
    };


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
                        showSuccessPopup(Messages.deletedSuccess.title, Messages.deletedSuccess.message);
                        if (table.getRowModel().rows.length === 1 && pageIndex > 0) {
                            setPageIndex(pageIndex - 1);
                        }

                        refetchPaged();
                    }
                    else {
                        showErrorPopup(Messages.deletedError.title, res.message + " " + (res.details ?? ""));
                    }
                } catch (err: any) {
                    const errors = err?.response?.data?.errors || [err.message];
                    showErrorsSequentially(errors, "Delete failed");
                }
            },
        });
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
                    to: `/erp/${modulenames}/${menuNames}/${screenCode}/add`,
                    search: () => ({ id, mode }),
                });
            }
        } catch (err) {
            console.error("Fetch error:", err);
            showErrorPopup("Error", "Could not fetch item.");
        }
    };

    useEffect(() => {
        table.resetRowSelection();
    }, [screenCode]);


    const stableColumns = useDeepMemo(config.columns);


    const tableData = pagedData.items;
    const totalCount = pagedData.totalCount;

    // Helper function to estimate column width based on content
    const getEstimatedColumnWidth = useCallback(
        (colDef: any, data: any[]) => {
            const headerText =
                typeof colDef.header === "string"
                    ? colDef.header
                    : colDef.accessor || "";
            const headerWidth = headerText.length * 8 + 32; // Base width for header

            // Sample some data to estimate content width
            let maxContentWidth = headerWidth;
            const sampleSize = Math.min(data.length, 10); // Check first 10 rows for performance

            for (let i = 0; i < sampleSize; i++) {
                const row = data[i];
                let cellValue = "";

                if (colDef.accessor === null) {
                    // Index column
                    cellValue = String(i + 1);
                }  else {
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
        },
        [stableColumns]
    );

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
                }

                // Custom dropdown column (e.g. agentLocationId)


                // Default column with text filter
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
    }, [
        stableColumns,

        pageIndex,
        pageSize,
        theme,
        tableData,
        getEstimatedColumnWidth,
    ]);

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

    const handleRequestToRFQ = useCallback(() => {
        if (firstSelectedRow === null) {
            showErrorPopup("Error", "Please Select a Material Request.");
            return;
        }

        const row = table.getRowModel().rows[Number(firstSelectedRow)];
        if (!row) {
            showErrorPopup("Error", "No row selected.");
            return;
        }

        const id = getId(row.original);
        if (!id) {
            showErrorPopup("Error", "ID is missing. Cannot create RFQ");
            return;
        }
        const mode = "EDIT";
        navigate({
            to: `/erp/${modulenames}/${menuNames}/${screenCode}/rfq`,
            search: () => ({ id, mode }),
        });
    }, [firstSelectedRow, table, modulenames, menuNames, screenCode]);

     const handleRequestToPurchaseOrder =useCallback(() =>{

             if (firstSelectedRow === null) {
                showErrorPopup("Error", "Please Select a Material Request.");
                return;
            }

            const row = table.getRowModel().rows[Number(firstSelectedRow)];
            if (!row) {
                showErrorPopup("Error", "No row selected.");
                return;
            }

            const id = getId(row.original);
            if (!id) {
                showErrorPopup("Error", "ID is missing. Cannot create Purchase Order");
                return;
            }
            const mode = "EDIT";
            navigate({
                to: `/erp/${modulenames}/${menuNames}/${screenCode}/purchaseorder`,
                search: () => ({ id, mode }),
            });

        },[firstSelectedRow, table, modulenames, menuNames, screenCode]);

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
                // Just render the header text without filter
                title = flexRender(col.columnDef.header, header.getContext());
            } else if (typeof col.columnDef.header === "string") {
                title = col.columnDef.header;
            } else {
                title = col.id;
            }

            // Use the calculated width from column definition
            const width = col.columnDef.size || col.getSize();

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
                                    setPageIndex(0); // Reset pagination on filter
                                }}
                                style={{ width: "100%" }}
                            />
                        ) : null;
                    }

                    // Handle regular data rows
                    const adjustedIndex = index - 1; // Subtract 1 because filter row is at index 0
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
        columnWidth: 40,
        onChange: (selectedRowKeys: React.Key[]) => {
            const selection: { [rowId: string]: boolean } = {};
            selectedRowKeys.forEach((key) => {
                if (key !== "filter-row") {
                    // Don't select filter row
                    selection[key as string] = true;
                }
            });
            setRowSelection(selection);
        },
        getCheckboxProps: (record: any) => ({
            disabled: record.key === "filter-row", // Disable checkbox for filter row
        }),
    };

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
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-1 pt-1">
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
                         {/* Buttons when status is "New Request" and not converted */}
{selectedRow?.isConverted !== true && selectedRow?.status === "New Request" && (
  <>
    <Button type="primary" onClick={handleRequestToRFQ}>
      Request For Quotation
    </Button>

    <Button type="primary" onClick={handleRequestToPurchaseOrder}>
      Generate For Purchase Order
    </Button>
  </>
)}

{/* Button when status is "RFQ Draft" OR "RFQ Sent" */}
{(selectedRow?.status === "RFQ Draft" || selectedRow?.status === "RFQ Sent" || selectedRow?.status ==="Under Evaluation") && (
  <Button type="primary" onClick={handleRequestToPurchaseOrder}>
    Request For Purchase Order
  </Button>
)}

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
                        className="flex flex-col"
                        style={{
                            height: "100%", // Adjust to fit header/search/toolbar height
                            width: "100%",
                            overflow: "hidden",
                            flex: 1,
                        }}
                    >
                        <style>{getErpTableStyles(theme)}</style>
                        {/* Table with both horizontal and vertical scroll */}
                        <div
                            style={{
                                flex: "1 1 auto",
                                overflow: "hidden",
                                display: "flex",
                                flexDirection: "column",
                            }}
                        >
                            {/* Table with scroll.x and scroll.y set */}
                            <Table
                                columns={antDColumns}
                                dataSource={dataSourceWithFilter}
                                loading={isInitialLoading}
                                pagination={false}
                                rowSelection={antDRowSelection}
                                bordered
                                className={`erp-ant-table-compact ${theme === "dark" ? "erp-ant-table-dark" : ""}`}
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
                                    x: "max-content", // Enable horizontal scrolling when columns overflow
                                    y: "calc(100vh - 280px)", // Keep vertical scrolling for rows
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
                    {/* Custom styles for compact header and filter fields, dark mode aware */}
                </div>
            </div>
        </div>
    );
};

export default MaterialRequestList;