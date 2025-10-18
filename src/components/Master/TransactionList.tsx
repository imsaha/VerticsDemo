import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { SortingState, OnChangeFn, Updater } from "@tanstack/react-table";
import { Modal, Spin, Input } from "antd";
import { ToastContainer } from "react-toastify";
import {
  useDeleteEntity,
  fetchEntityById,
  useAllPagedData,

} from "../../hooks/CommonApi";
import usePermissions from "../../hooks/usePermissions";

import {
  inventoryconfigMap,
  inventoryScreenModule,
} from "../../config/inventoryApiConfig";
import CommonForm from "./MasterForm";
import { useNavigate } from "@tanstack/react-router";
import {
  showSuccessPopup,
  showErrorPopup,
  showErrorsSequentially,
} from "../Messages/Popup";
import { useAppSelector } from "../../hooks/redux";
import Toolbar from "../../layouts/Toolbar";
import { debounce } from "lodash";
import { ColumnFiltersState } from "@tanstack/react-table";
import isEqual from "fast-deep-equal";
import CommonDataTable, { CommonTableColumn } from "./CommonDataTable";
import DataNotFound from "./DataNotFound";
import {
  purchaseconfigMap,
  purchaseScreenModule,
} from "../../config/purchaseApiConfig";

import { Messages } from "../Messages/Messages";
import { Segmented } from "antd";

//added by shifa 29092025

import { DatePicker } from "antd";
import dayjs from "dayjs";

const { RangePicker } = DatePicker;

interface BasePageProps {
  screenCode: string;
}

const configMaps = {
 
  [inventoryScreenModule]: inventoryconfigMap,
  [purchaseScreenModule]: purchaseconfigMap,
} as const;

type ModuleName = keyof typeof configMaps;

function getConfig<M extends ModuleName>(
  moduleName: M,
  menuName: string,
  screenCode: string
): (typeof configMaps)[M][any] | undefined {
  const key = screenCode.toLowerCase();
  const map = configMaps[moduleName] as Record<
    any,
    (typeof configMaps)[M][any]
  >;
  return map[key];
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

const TransactionList: React.FC<BasePageProps> = ({ screenCode }) => {
  const storedName = localStorage.getItem("currentModuleName");
  const menuName = localStorage.getItem("currentMenuName");

  if (!storedName || !menuName) {
    return <div className="text-red-500">Invalid module/menu</div>;
  }

  const moduleName = storedName as ModuleName;
  const config = getConfig(moduleName, menuName, screenCode);

  if (!config) {
    return <DataNotFound message="No config found for this screen." />;
  }

  const modulenames = moduleName.toLowerCase().replace(/\s+/g, "");
  const menuNames = menuName.toLowerCase().replace(/\s+/g, "");
  const lowerKey = screenCode.toLowerCase();

  const { getScreenPermission } = usePermissions();
  const permission = getScreenPermission(screenCode);
  const navigate = useNavigate();
  const { theme } = useAppSelector((state) => state.app);

  const [mode, setMode] = useState<"add" | "edit" | null>(null); ``
  const [editData, setEditData] = useState<any>(null);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [searchText, setSearchText] = useState("");
  const [globalFilter, setGlobalFilter] = useState("");
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(30);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [rowSelection, setRowSelection] = useState<{
    [rowId: string]: boolean;
  }>({});
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const firstSelectedRow = Object.keys(rowSelection)[0] ?? null;
  const searchRef = React.useRef(null);
  const containerRef = useRef<HTMLDivElement>(null);

  //added by shifa 29092025
  const [fromDate, setFromDate] = useState<string | null>(null);
  const [toDate, setToDate] = useState<string | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);

  const filters = useMemo(() => {
    const obj: Record<string, any> = {};
    columnFilters.forEach((f) => {
      obj[f.id] = f.value;
    });
    return obj;
  }, [columnFilters]);


  const isPush = Boolean(config.pushAllPaged);
  const {
    data: pagedResponse,
    isLoading: isPagedLoading,
    refetch: refetchPaged,
  } = useAllPagedData(
    isPush ? config.pushAllPaged : config.allpaged, // pick which API name
    pageIndex + 1,
    pageSize,
    globalFilter,
    filters,
    fromDate, //  modified by shifa 29092025
    toDate,//  modified by shifa 29092025
    "",    // sortBy
    "asc", // sortDir
    isPush ? 1 : 0 //  pageType (1 = old useAllPagedDatas, 0 = old useAllPagedData)
  );

  //  modified by shifa 29092025
  // useEffect(() => {
  //   refetchPaged();
  // }, [fromDate, toDate, refetchPaged]);


  //For All Paged





  const pagedData = pagedResponse?.data ?? { items: [], totalCount: 0 };
  //const { data: initData } = useInitializeData(config.initpoint);

  const deleteItem = useDeleteEntity();
  const getId = (row: any) => row[config.idField];

  useEffect(() => {
    setRowSelection({});
  }, [screenCode]);

  const handleEdit = async (row: any, mode: any) => {
    const id = getId(row);
    setSelectedId(id);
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

      if (config.isPopupForm || config.openCustomFormAsPopup) {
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

            if (pagedData.items.length === 1 && pageIndex > 0) {
              setPageIndex(pageIndex - 1);
            }

            refetchPaged();
          }
          else {
            showErrorPopup(Messages.deletedError.title, res.message + " " + (res.details ?? ""));
          }
        } catch (err: any) {
          const errors = err?.response?.data?.errors || [err.message];
          showErrorPopup(Messages.deletedError.title, err.message);
        }
      },
    });
  };

  const handleAdd = () => {
    const mode = "EDIT";
    if (config.isPopupForm || config.openCustomFormAsPopup) {
      setEditData(null);
      setMode("add");
    } else {
      navigate({
        to: `/erp/${modulenames}/${menuNames}/${screenCode}/add`,
        search: () => ({ mode }),
      });
    }
  };

  const handleCloseForm = () => {
    setEditData(null);
    setMode(null);
    setPageIndex(0);
    setSelectedId(null);
    refetchPaged();
  };

  const handlePageChange = useCallback((page: number, size: number) => {
    setPageIndex(page);
    setPageSize(size);
  }, []);

  const handleColumnFiltersChange: OnChangeFn<ColumnFiltersState> = useCallback(
    (updaterOrValue) => {
      const newFilters =
        typeof updaterOrValue === "function"
          ? updaterOrValue(columnFilters)
          : updaterOrValue;
      setColumnFilters(newFilters);
      setPageIndex(0); // Reset pagination on filter
    },
    [columnFilters]
  );

  const handleRowSelectionChange: OnChangeFn<{ [rowId: string]: boolean }> =
    useCallback(
      (updaterOrValue) => {
        const newSelection =
          typeof updaterOrValue === "function"
            ? updaterOrValue(rowSelection)
            : updaterOrValue;
        setRowSelection(newSelection);
      },
      [rowSelection]
    );

  const handleSortingChange: OnChangeFn<SortingState> = useCallback(
    (updaterOrValue) => {
      const newSorting =
        typeof updaterOrValue === "function"
          ? updaterOrValue(sorting)
          : updaterOrValue;
      setSorting(newSorting);
    },
    [sorting]
  );

  // const locationOptions: { id: number; name: string }[] =
  //   initData?.propertyLocation || [];
  const stableColumns = useDeepMemo(config.columns);
  // const stableLocations = useDeepMemo(locationOptions);

  // Convert config columns to CommonTableColumn format
  const tableColumns: CommonTableColumn[] = useMemo(() => {
    return stableColumns.map((col: any) => ({
      accessor: col.accessor,
      header: col.header,
      //added by shifa 29092025
      type: col.type,
      cell: col.cell,
      filter: (filterProps: { value: any; setFilter: (arg0: string | undefined) => void; }) => {
        // Only for date columns

        // if (col.columnDef?.type === "date") {
        //   return (
        //     <RangePicker
        //       size="small"
        //       style={{ width: "100%" }}
        //       value={
        //         fromDate && toDate
        //           ? [dayjs(fromDate), dayjs(toDate)]
        //           : undefined
        //       }
        //       onChange={(dates) => {
        //         if (dates && dates.length === 2) {
        //           setFromDate(dates[0] ? dates[0].startOf("day").toISOString() : null);
        //           setToDate(dates[1] ? dates[1].startOf("day").toISOString() : null);
        //         } else {
        //           setFromDate(null);
        //           setToDate(null);
        //         }
        //         setPageIndex(0);
        //       }}
        //     />
        //   );
        // }

        // default text filter for other fields
        return (
          <Input
            size="small"
            allowClear
            placeholder="Filter"
            value={filterProps.value || ""}
            onChange={(e) => {
              filterProps.setFilter(e.target.value || undefined);
              setPageIndex(0);
            }}
          />
        );
      },
    }));
  }, [stableColumns, fromDate, toDate]);

  const tableData = pagedData.items;
  const totalCount = pagedData.totalCount;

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
  const FormComponent = config?.formComponent;

  return (
    <div
      ref={containerRef}
      className="p-4"
      style={{
        height: "87vh",
        width: "100%",
        maxWidth: "100vw",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <ToastContainer />

      {/* Modals */}
      <Modal
        title={mode === "add" ? `Add ${titleText}` : `Edit ${titleText}`}
        open={!!mode && config.isPopupForm}
        onCancel={handleCloseForm}
        footer={null}
        destroyOnClose
        width={600}
      >
        {config.isPopupForm && CommonForm && (
          <CommonForm
            mode={mode!}
            initialData={editData}
            onClose={handleCloseForm}
            idField={config.idField}
            addpoint={config.addpoint}
            screenCode={lowerKey}
            columns={config.columns}
            dropdownFieldMap={config.dropdownFieldMap}
          />
        )}
      </Modal>

      <Modal
        title={mode === "add" ? `Add ${titleText}` : `Edit ${titleText}`}
        open={!!mode && config.openCustomFormAsPopup}
        onCancel={handleCloseForm}
        footer={null}
        destroyOnClose
        width={1000}
      >
        {config.openCustomFormAsPopup && FormComponent && (
          <FormComponent
            mode={mode!}
            onClose={handleCloseForm}
            idField={config.idField}
            screenCode={lowerKey}
            id={selectedId}
          />
        )}
      </Modal>

      {/* Header Section */}
      <div
        style={{
          minWidth: 500,
          width: "100%",
          margin: -2,
          marginTop: -12,
          flexShrink: 0,
        }}
      >
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-1 pt-1">
          <h2
            className="text-left w-full text-indigo-600 dark:text-indigo-400"
            style={{
              fontWeight: 500,
              fontSize: "1.4em",
              color: theme === "dark" ? "#e0e0e0" : "#3b3b3b",
            }}
          >
            {config.title}
          </h2>

          <div
            className="flex gap-2"
            style={{ minHeight: 32, alignItems: "center" }}
          >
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
        {/* Row 2: Date Filters */}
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
          totalAttachments={3}
          allowPost
          allowPrint
          onDeleteRow={(rowIndex) => {
            if (rowIndex >= 0 && rowIndex < tableData.length) {
              handleDelete(tableData[rowIndex]);
            }
          }}
          onNewRow={handleAdd}
          onEditRow={(rowIndex) => {
            if (rowIndex >= 0 && rowIndex < tableData.length) {
              handleEdit(tableData[rowIndex], "EDIT");
            }
          }}
          onViewRow={(rowIndex) => {
            if (rowIndex >= 0 && rowIndex < tableData.length) {
              handleEdit(tableData[rowIndex], "VIEW");
            }
          }}
        />
      </div>


      {/* Table Section */}
      <div
        style={{
          flex: "1 1 auto",
          minHeight: 0,
          width: "100%",
          overflow: "hidden",
        }}
      >
        <CommonDataTable
          data={tableData}
          columns={tableColumns}
          //added by shifa
          rowClassName={(record) =>
            record.key === "filter-row" ? "filter-row" : ""
          }
          isLoading={isPagedLoading}
          pageIndex={pageIndex}
          pageSize={pageSize}
          totalCount={totalCount}
          columnFilters={columnFilters}
          rowSelection={rowSelection}
          sorting={sorting}
          // locationOptions={stableLocations}
          onPageChange={handlePageChange}
          onColumnFiltersChange={handleColumnFiltersChange}
          onRowSelectionChange={handleRowSelectionChange}
          onSortingChange={handleSortingChange}
          enableRowSelection={true}
          showPagination={true}
          enableFiltering={true}
          onDateChange={(f, t) => {
            setFromDate(f);
            setToDate(t);

          }}
          fromDate={fromDate}
          toDate={toDate}
        />
      </div>
    </div>
  );
};

export default TransactionList;
