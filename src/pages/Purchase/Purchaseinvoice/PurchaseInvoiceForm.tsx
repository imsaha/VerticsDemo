import React, { useEffect, useState, useMemo, useRef } from "react";
import {
  Form,
  Input,
  Select,
  Row,
  Col,
  Collapse,
  Tabs,
  InputNumber,
  Spin,
  Button,
  Table as AntTable,
  Modal,
} from "antd";
import { MinusOutlined, PlusOutlined } from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  InitDataType,
  GRVDetails,
  GRVMaster,
  purchaseinvoiceService,
} from "../../../hooks/Purchase/PurchaseInvoice";
import { useLoadDefaultData } from "../../../hooks/loadDefaultdata";
import { useNavigate, useRouter } from "@tanstack/react-router";
import {
  useReactTable,
  getCoreRowModel,
  ColumnDef,
  VisibilityState,
} from "@tanstack/react-table";
import {
  showSuccessPopup,
  showErrorPopup,
} from "../../../components/Messages/Popup";
import dayjs from "dayjs";
import Toolbar from "../../../layouts/Toolbar";
import usePermissions from "../../../hooks/usePermissions";
import { useModules } from "../../../hooks/useModules";
import { useAppSelector } from "../../../hooks/redux";
import { Messages } from "../../../components/Messages/Messages";
import { getGridStyles } from "../../../styles/erpGridStyles";
import ItemAutoComplete from "../../../components/Master/ItemAutoComplete";
import CustomDatePicker from "../../../components/Master/CustomDatePicker";
import { useRouterState } from "@tanstack/react-router";

const { Panel } = Collapse;
const { TabPane } = Tabs;

interface FormProps {
  refpurchaseScreenCode?: string;
}

interface MyColumnMeta {
  style?: React.CSSProperties;
}

interface GRVData {
  master: GRVMaster;
  grvDetail: GRVDetails[];
}

const PurchaseInvoiceForm: React.FC<FormProps> = ({
  refpurchaseScreenCode,
}) => {
  // Constants and state initialization
  const token = localStorage.getItem("token") ?? "";
  const [form] = Form.useForm();
  const [grvDetails, setGrvDetails] = useState<GRVDetails[]>([]);
  const [grvData, setGrvData] = useState<GRVData | null>(null);
  const [filteredBinLocation, setFilteredBinLocation] = useState<
    Array<{ label: string; value: number }>
  >([]);
  const [rowErrors, setRowErrors] = useState<Record<string, string[]>>({});
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [activeKeys, setActiveKeys] = useState<string[]>(["1"]);
  // Add this state declaration near your other useState declarations
  const [defaultsInitialized, setDefaultsInitialized] = useState({
    currency: false,
    unit: false,
    warehouse: false,
    tax: false,
    setting: false,
    formReady: false,
  });

  const initialized = useRef(false);
  const currencyInitialized = useRef(false);
  const fieldChangedFields = [
    "grnid",
    "currencyId",
    "grvQty",
    "grvUnitPrice",
    "grvDiscounPercentage",
    "isActive",
  ];

  const navigate = useNavigate();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme } = useAppSelector((state) => state.app);
  const routerState = useRouterState();

  // Route matching and params extraction
  const match = router.state.matches.find(
    (m) =>
      m.routeId === "/erp/$moduleName/$menuName/$screenCode/add" ||
      m.routeId === "/erp/$moduleName/$menuName/$screenCode/purchaseinvoice"
  );

  const isPushPurchaseOrder =
    match?.routeId === "/erp/$moduleName/$menuName/$screenCode/purchaseinvoice";
  const params = match?.params ?? {};
  const search = match?.search ?? {};

  const { moduleName, menuName, screenCode } = params as {
    moduleName?: string;
    menuName?: string;
    screenCode: string;
  };

  const { id, mode } = search as {
    id?: number;
    mode?: "EDIT" | "VIEW";
  };

  // Screen ID handling
  const { data: modules } = useModules();
  const screenId = useMemo(() => {
    if (isPushPurchaseOrder) {
      const refScreenId = purchaseinvoiceService.getScreenIdByCode(
        modules ?? [],
        refpurchaseScreenCode ?? screenCode
      );
      localStorage.setItem("selectedScreenId", String(refScreenId));
      return refScreenId;
    }
    return localStorage.getItem("selectedScreenId");
  }, [isPushPurchaseOrder, modules, refpurchaseScreenCode, screenCode]);

  // Data fetching hooks
  const { loadData: defaultData, loading: loadingDefaults } =
    useLoadDefaultData(screenId);
  const { getScreenPermission } = usePermissions();
  const permission = getScreenPermission(screenCode);

  // Query for initial data
  const { data, isLoading, isSuccess, isFetching } = useQuery({
    queryKey: ["purchase-init-with-data", id, token],
    queryFn: async () => {
      const init = await purchaseinvoiceService.fetchGRVInitialize(token);
      const response =
        id && !isPushPurchaseOrder
          ? await purchaseinvoiceService.getById(id, token)
          : null;
      return { init, response };
    },
    enabled: !!token,
  });

  // Helper functions
  const generateSimpleKey = () =>
    Date.now().toString() + Math.random().toString(36).substring(2, 8);

  const getEmptyMasterData = (): GRVMaster => ({
    tenantID: 0,
    createdUser: 0,
    modifiedUser: 0,
    createdDate: new Date().toISOString(),
    modifiedDate: new Date().toISOString(),
    rowVersion: "",
    branchID: 0,
    finDepartmentID: 0,
    finDivisionID: 0,
    costCenterID: 0,
    currencyId: defaultData?.defaultCurrencyCode,
    grvid: 0,
    grvNumber: "",
    grvDate: new Date().toISOString(),
    grvSettingID: 0,
    grvRemarks: "",
    grvSupplierID: 0,
    grvCurrencyRate: 0,
    grvStatus: 0,
    isConverted: true,
    grvSubTotal: 0,
    grvDiscount: 0,
    grvTaxAmount: 0,
    grvNetTotal: 0,
    grvpoid: 0,
  });

  const navigateBack = () => {
    const routeModule = moduleName?.toLowerCase().replace(/\s+/g, "");
    const routeMenu = menuName?.toLowerCase().replace(/\s+/g, "");
    navigate({ to: `/erp/${routeModule}/${routeMenu}/${screenCode}` });
  };
  // Reset when opening a new record

  useEffect(() => {
    setIsInitialLoad(true);
    setGrvDetails([]); // clear old grid
    form.resetFields();
    queryClient.invalidateQueries({
      queryKey: ["purchase-init-with-data", id, token],
    });
  }, [routerState.location]);

  // Combined initialization and field change handling
  useEffect(() => {
    if (!data || !defaultData || !isInitialLoad) return;

    const { init, response } = data;
    const entity = response?.data;
     if (isPushPurchaseOrder) {
      const defaultGRVNo = defaultData?.autoDocumentNo ?? "";
      const defaultSetting = settingOptions.length > 0 ? settingOptions[0].value : 0;
      const defaultCurrency = defaultData?.defaultCurrencyCode || currencyOptions[0].value;
      const newMaster = {
        ...getEmptyMasterData(),
        grvNumber: defaultGRVNo,
        grnid: id ?? 0,
        currencyId: defaultData?.defaultCurrencyCode ?? "",
        grvSettingID: defaultSetting,
      };

      // Set state but preserve grvNumber in push mode
      setGrvData(prev => ({
        master: { ...newMaster, grvNumber: prev?.master?.grvNumber ?? defaultGRVNo },
        grvDetail: [],
      }));

      // Set form values
      form.setFieldsValue({
        ...newMaster,
        grvDate: dayjs(),
        grvNumber: newMaster.grvNumber, // preserve the number
      });

      setTimeout(() => {
        const values = form.getFieldsValue();

        // 1️⃣ currencyId first
        handleValuesChange(
          { currencyId: defaultCurrency , grvNumber: newMaster.grvNumber,
            grvSettingID: defaultSetting},
          {
            ...values,
            currencyId: defaultCurrency,
            grvNumber: newMaster.grvNumber,
            grvSettingID: defaultSetting
          }
        );

        // 2️⃣ grnid after (give React a tick to update)
        setTimeout(() => {
          const newValues = form.getFieldsValue();
          handleValuesChange(
            { grnid: newMaster.grnid,grvNumber: newMaster.grvNumber,
            grvSettingID: defaultSetting},
            {
              ...newValues,
              grnid: newMaster.grnid,
              currencyId: defaultCurrency,
              grvNumber: newMaster.grvNumber,
              grvSettingID: defaultSetting
            }
          );
          setIsInitialLoad(false);
        }, 10);
      }, 0);

    }

    if (entity?.master) {
      const sanitizedDetails = (entity.grvDetail || []).map((item: any) => ({
        ...item,
        key: generateSimpleKey(),
      }));

      setGrvData(entity);
      setGrvDetails(sanitizedDetails);
      setTimeout(() => {
        form.setFieldsValue({
          ...entity.master,
          grvDate: entity.master.grvDate ? dayjs(entity.master.grvDate) : null,
          grvDetail: sanitizedDetails,
          grvNumber:
            entity.master.grvNumber ?? defaultData?.autoDocumentNo ?? "",
          currencyId:
            entity.master.currencyId ?? defaultData?.defaultCurrencyCode ?? "",
        });
        setIsInitialLoad(false);
      }, 0);

      return;
    }

    if (init) {
      const defaultSetting =
        settingOptions.length > 0 ? settingOptions[0].value : 0;
      const defaultCurrency =
        defaultData?.defaultCurrencyCode || currencyOptions[0].value;
      const newMaster = {
        ...getEmptyMasterData(),
        grvNumber: defaultData?.autoDocumentNo ?? "",
        currencyId: defaultData?.defaultCurrencyCode ?? "",
      };

      setGrvData({ master: newMaster, grvDetail: [] });
      form.setFieldsValue({ ...newMaster, grvDate: dayjs() });
      setTimeout(() => {
        const values = form.getFieldsValue();
        handleValuesChange(
          {
            currencyId: defaultCurrency,
            grvNumber: defaultData?.autoDocumentNo ?? "",
            grvSettingID: defaultSetting,
          },
          {
            ...values,
            ...newMaster,
            grvNumber: defaultData?.autoDocumentNo ?? "",
            grvSettingID: defaultSetting,
            currencyId: defaultCurrency,
          }
        );
        setIsInitialLoad(false);
      }, 0);
      //setIsInitialLoad(false);
    }
  }, [data, isPushPurchaseOrder, defaultData, form]);

  // Options data preparation
  const initData = (data?.init ?? {}) as InitDataType;

  const itemOptions = useMemo(
    () =>
      (initData?.item ?? []).map((item) => ({
        label: `${item.code}-${item.name.trim()}`,
        value: item.id.toString(),
        code: item.code,
        name: item.name.trim(),
        id: item.id,
      })),
    [initData?.item]
  );

  const unitOptions = useMemo(() =>
     (initData?.itemUnit ?? []).map((item) => ({ label: item.unitName, value: item.unitID, itemID: item.itemID, unitType: item.unitType })),
     [initData?.itemUnit]);

  const supplierOptions = useMemo(() => {
    const realOptions =
      initData?.supplier?.map((item) => ({
        label: item.name,
        value: item.id,
      })) ?? [];

    // Prepend placeholder option with value = 0
    return [{ label: "Select Supplier", value: 0 }, ...realOptions];
  }, [initData?.supplier]);

  const currencyOptions = useMemo(
    () =>
      (initData?.currency ?? []).map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [initData?.currency]
  );

  const warehouseOptions = useMemo(
    () =>
      (initData?.warehouse ?? []).map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [initData?.warehouse]
  );

  const binLocationOptions = useMemo(
    () =>
      (initData?.binLocation ?? []).map((item) => ({
        label: item.name,
        value: item.id,
        grvWarehouseID: item.dependID,
      })),
    [initData?.binLocation]
  );

  const taxOptions = useMemo(
    () =>
      (initData?.tax ?? []).map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [initData?.tax]
  );

  const settingOptions = useMemo(
    () =>
      (initData?.setting ?? [])
        .filter((item) => item.dependID === (Number(screenId) ?? 0))
        .map((item) => ({ label: item.name, value: item.id })),
    [initData?.setting, screenId]
  );

  const filterBinLocation = (grvWarehouseID: number) => {
    const filtered = binLocationOptions
      .filter((binLocation) => binLocation.grvWarehouseID === grvWarehouseID)
      .map((binLocation) => ({
        label: binLocation.label,
        value: binLocation.value,
        grvWarehouseID: binLocation.grvWarehouseID,
      }));

    setFilteredBinLocation(filtered);
    return filtered;
  };

  useEffect(() => {
    // Don't initialize defaults if we have existing data from API
    if (!grvData || !initData || (id && !isPushPurchaseOrder)) return;

    const defaults: any = {};
    let updatedDefaults = { ...defaultsInitialized };

    // Unit, warehouse, tax defaults (only once)
    if (!initialized.current) {
    

      if (warehouseOptions.length > 0 && !defaultsInitialized.warehouse) {
        defaults.warehouseId = warehouseOptions[0]?.value ?? null;
        updatedDefaults.warehouse = true;
      }

      if (taxOptions.length > 0 && !defaultsInitialized.tax) {
        defaults.taxId = taxOptions[0]?.value ?? null;
        updatedDefaults.tax = true;
      }
    }

    // Currency default (handle separately) - only for new records
    if (
      currencyOptions.length > 0 &&
      !currencyInitialized.current &&
      !defaultsInitialized.currency
    ) {
      const defaultCurrency =
        defaultData?.defaultCurrencyCode || currencyOptions[0].value;
      defaults.currencyId = defaultCurrency;
      updatedDefaults.currency = true;
    }

    // GRV Setting default - only for new records
    if (settingOptions.length > 0 && !defaultsInitialized.setting) {
      defaults.grvSettingID = settingOptions[0].value;
      updatedDefaults.setting = true;
    }

    // Apply to form and state if we have defaults (only for new records)
    if (Object.keys(defaults).length > 0 && !id) {
      form.setFieldsValue(defaults);
      setGrvData((prev) =>
        prev ? { ...prev, master: { ...prev.master, ...defaults } } : prev
      );
      setDefaultsInitialized(updatedDefaults);
    }

    // Mark basic init done
    if (!initialized.current) initialized.current = true;
  }, [
    initData,
    grvData,
    unitOptions,
    warehouseOptions,
    taxOptions,
    settingOptions,
    currencyOptions,
    defaultData,
    form,
    defaultsInitialized,
    id,
    isPushPurchaseOrder,
  ]);

  const handleValuesChange = (
    changedValues: any,
    allValues: any,
    patchedEntity?: GRVDetails[]
  ) => {
    const fieldName = Object.keys(changedValues)[0];
    const newValue = changedValues[fieldName];

    // Update local state with changed values
    setGrvData((prev) =>
      prev ? { ...prev, master: { ...prev.master, ...changedValues } } : prev
    );

    if (!fieldChangedFields.includes(fieldName)) return;

    // Create the complete entity with all master fields, not just the changed ones
    const currentFormValues = form.getFieldsValue();
    const completeMaster = {
      ...grvData?.master,
      ...currentFormValues,
      ...changedValues,
    };

    const baseEntity = {
      ...grvData,
      master: completeMaster, // Include all master fields, not just the changed one
      grvDetail: patchedEntity || grvData?.grvDetail || [],
    };

    const payload = {
      fieldName,
      newValue: String(newValue ?? ""),
      entity: baseEntity,
      customeData: "string",
    };

    fieldChangeMutation.mutate(payload);
  };

  const fieldChangeMutation = useMutation({
    mutationFn: (payload: any) =>
      purchaseinvoiceService.fieldChanged(payload, token),
    onSuccess: (res) => {
      if (!res?.entity) {
        return showErrorPopup(
          "Failed to update field",
          res?.message || "No entity returned."
        );
      }

      const updatedEntity = {
        ...res.entity,
        grvDetail: (res.entity.grvDetail || []).map((item: any) => ({
          ...item,
          key: generateSimpleKey(),
        })),
      };

      setGrvData(updatedEntity);
      setGrvDetails(updatedEntity.grvDetail || []);
      form.setFieldsValue({
        ...updatedEntity.master,
        grvDate: updatedEntity.master.grvDate
          ? dayjs(updatedEntity.master.grvDate)
          : null,
        grvDetail: updatedEntity.grvDetail || [],
        grvNumber:
          updatedEntity.master.grvNumber ?? defaultData?.autoDocumentNo ?? "",
      });

      queryClient.setQueryData(["purchase-init-with-data", id], (old: any) => ({
        ...old,
        response: { ...old?.response, data: updatedEntity },
      }));
    },
    onError: (error) => {
      console.error("Field change failed:", error);
      showErrorPopup("Something went wrong while updating field.");
    },
  });

  // Table row management
  const createNewRow = (): GRVDetails => ({
    key: generateSimpleKey(),
    grvDetailID: 0,
    grvid: 0,
    grvItemID: 0,
    grvItemCode: "",
    grvItemDesc: "",
    grvUnitID:  0,
    grvWarehouseID: defaultData?.defaultwarehouseCode,
    grvTaxID: defaultData?.defaultTaxCode,
    grvQty: 0,
    grvgrnQty: 0,
    grvUnitPriceLC: 0,
    grvUnitPrice: 0,
    grvTaxRate: 0,
    grvTaxAmount: 0,
    grvLineSubTotal: 0,
    grvDiscounPercentage: 0,
    grvDiscountAmount: 0,
    grvLineTotal: 0,
    poDetailID: 0,
    grvpoQty: 0,
    grvPendingPOQty: 0,
    poNumber: "",
    grnNumber: "",
    poid: 0,
    grnid: 0,
    grnDetailID: 0,
    grvBinID: defaultData?.defaultBinLocationCode,
    isActive: true,
  });

  useEffect(() => {
    if (grvDetails.length === 0 && !isInitialLoad) {
      setGrvDetails([createNewRow()]);
    }
  }, [grvDetails.length, isInitialLoad]);

  const activePurchaseOrderDetails = grvDetails.filter(
    (row, index, self) =>
      row.isActive === true &&
      index === self.findIndex((r) => r.key === row.key)
  );

  const tableData =
    activePurchaseOrderDetails.length > 0
      ? activePurchaseOrderDetails
      : [createNewRow()];

  const handleAddRow = () => {
    setGrvDetails((prev) => [...prev, createNewRow()]);
  };

  const handleRemoveRow = (key: string | number) => {
    setGrvDetails((prev) =>
      prev.map((row) => (row.key === key ? { ...row, isActive: false } : row))
    );

    if (fieldChangedFields.includes("isActive")) {
      const updatedDetails = grvDetails.map((row) =>
        row.key === key ? { ...row, isActive: false } : row
      );

      const allValues = form.getFieldsValue();
      handleValuesChange(
        { isActive: false },
        { ...allValues, isActive: false },
        updatedDetails
      );
    }
  };

  const updateRowField = (key: string | number, field: string, value: any) => {
    setGrvDetails((prev) => {
      const updatedDetails = prev.map((row) =>
        row.key === key ? { ...row, [field]: value } : row
      );

      if (fieldChangedFields.includes(field)) {
        const allValues = form.getFieldsValue();
        handleValuesChange(
          { [field]: value },
          { ...allValues, [field]: value },
          updatedDetails
        );
      }

      return updatedDetails;
    });
  };

  // Table columns definition
  const documentColumnsTanstack: ColumnDef<GRVDetails>[] = [
    {
      header: "#",
      accessorKey: "siNo",
      size: 8,
      cell: ({ row }) => row.index + 1,
      meta: { style: { width: "8px" } } as MyColumnMeta,
    },
    {
      id: "grvItemID",
      header: "Item Code",
      accessorKey: "grvItemID",
      size: 100,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <Input
            value={row.original.grvItemCode || ""}
            style={{ width: "100%" }}
            onChange={(e) =>
              updateRowField(rowKey, "grvItemCode", e.target.value)
            }
          />
        );
      },
      meta: { style: { width: "60px" } },
    },
    {
      header: "Description",
      accessorKey: "grvItemDesc",
      size: 60,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <ItemAutoComplete
            value={row.original.grvItemDesc}
            options={itemOptions}
            error={rowErrors[rowKey]?.includes("poItemCode")}
            onChange={(text) => {
              updateRowField(rowKey, "grvItemCode", text);
              if (!text) {
                updateRowField(rowKey, "grvItemID", 0);
                updateRowField(rowKey, "grvItemDesc", "");
              }
            }}
            onSelect={(selected) => {
              updateRowField(rowKey, "grvItemID", selected.id);
              updateRowField(rowKey, "grvItemCode", selected.code);
              updateRowField(rowKey, "grvItemDesc", selected.name);

        // Filter units for this specific item
              const filtered = unitOptions
                .filter((u) => u.itemID === selected.id)
                .sort((a, b) => {
                  if (a.unitType === "B" && b.unitType !== "B") return -1;
                  if (a.unitType !== "B" && b.unitType === "B") return 1;
                  return 0;
                });

              if (filtered.length > 0) {
                // Prefer selecting the first "B" unit type
                const preferredUnit = filtered.find((u) => u.unitType === "B") || filtered[0];
                updateRowField(rowKey, "grvUnitID", preferredUnit.value);

              } else {
                // Clear unit if no match
                updateRowField(rowKey, "grvUnitID", undefined);

              }
            }}
          />
        );
      },
      meta: { style: { width: "60px" } },
    },
    {
      header: "Warehouse",
      accessorKey: "grvWarehouseID",
      size: 30,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <Select
            style={{ width: "100%" }}
            value={row.original.grvWarehouseID}
            onChange={(val) => {
              updateRowField(rowKey, "grvWarehouseID", val);
              const filtered = filterBinLocation(val);

              if (filtered.length > 0) {
                const binToSelect = filtered.find(
                  (bin) => bin.value === defaultData?.defaultBinLocationCode
                )
                  ? defaultData?.defaultBinLocationCode
                  : filtered[0]?.value;
                updateRowField(rowKey, "grvBinID", binToSelect);
              } else {
                updateRowField(rowKey, "grvBinID", undefined);
              }
            }}
            options={warehouseOptions}
          />
        );
      },
      meta: { style: { width: "38px" } },
    },
    {
      header: "Bin Location",
      accessorKey: "grvBinID",
      size: 30,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        const warehouseID = row.original.grvWarehouseID;

        let filteredBinOptions = warehouseID
          ? binLocationOptions.filter(
              (bin) => bin.grvWarehouseID === warehouseID
            )
          : [];

        const currentBinID = row.original.grvBinID;
        if (
          currentBinID &&
          !filteredBinOptions.find((bin) => bin.value === currentBinID)
        ) {
          const currentBin = binLocationOptions.find(
            (bin) => bin.value === currentBinID
          );
          if (currentBin) {
            filteredBinOptions = [...filteredBinOptions, currentBin];
          }
        }

        return (
          <Select
            style={{ width: "100%" }}
            placeholder="Select Bin Location"
            value={row.original.grvBinID}
            onChange={(val) => updateRowField(rowKey, "grvBinID", val)}
            options={filteredBinOptions}
            showSearch
            optionFilterProp="label"
            filterOption={(input, option) =>
              (option?.label as string)
                .toLowerCase()
                .includes(input.toLowerCase())
            }
          />
        );
      },
      meta: { style: { width: "40px" } },
    },
    {
      header: "GRN Number",
      accessorKey: "grnNumber",
      size: 200,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <Input
            value={row.original.grnNumber || ""}
            readOnly
            style={{ width: "100%" }}
            onChange={(e) =>
              updateRowField(rowKey, "grnNumber", e.target.value)
            }
          />
        );
      },
      meta: { style: { width: "25px" } },
    },
      {
          header: "Unit",
          accessorKey: "grvUnitID",
          size: 60,
          cell: ({ row }) => {
            const rowKey = row.original.key!;
            const itemID = row.original.grvItemID;
    
            // Dynamically filter units based on the itemID for this row
            const unitOptionsForItem = unitOptions
              .filter((unit) => unit.itemID === itemID)
              .sort((a, b) => {
                // Sort so that unitType "B" comes first
                if (a.unitType === "B" && b.unitType !== "B") return -1;
                if (a.unitType !== "B" && b.unitType === "B") return 1;
                return 0;
              })
              .map((unit) => ({
                label: unit.label,
                value: unit.value,
              }));
    
    
            // Find the currently selected unit label for proper display
            const selectedUnit =
              unitOptions.find(
                (u) => u.value === row.original.grvUnitID && u.itemID === itemID
              ) ||
              unitOptions.find((u) => u.value === row.original.grvUnitID); // fallback
    
            return (
              <Select
               key={itemID}
                style={{ width: "100%" }}
                placeholder="Select"
                labelInValue
                value={
                  row.original.grvUnitID
                    ? { value: row.original.grvUnitID, label: selectedUnit?.label }
                    : undefined
                }
                onChange={(option) => {
                  updateRowField(rowKey, "grvUnitID", option?.value);
                }}
                options={unitOptionsForItem}
              />
            );
          },
          meta: { style: { width: "20px" } },
        },
    
    {
      header: "GRV.Qty",
      accessorKey: "grvQty",
      size: 80,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <InputNumber
            value={row.original.grvQty}
            style={{ width: "100%" }}
            min={1}
            onKeyDown={(e) => {
              if (
                [
                  "Backspace",
                  "Tab",
                  "ArrowLeft",
                  "ArrowRight",
                  "Delete",
                ].includes(e.key)
              )
                return;
              if (/^\d$/.test(e.key)) return;
              if (
                e.key === "." &&
                !(e.target as HTMLInputElement).value.includes(".")
              )
                return;
              e.preventDefault();
            }}
            className={`form-inputs ${rowErrors[rowKey]?.includes("grvQty") ? "error-input" : ""}`}
            onBlur={(e) => {
              const val = Number(e.target.value) || 0;
              updateRowField(rowKey, "grvQty", val);
            }}
          />
        );
      },
      meta: { style: { width: "25px" } },
    },
    {
      header: "Unit Price",
      accessorKey: "grvUnitPrice",
      size: 80,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <InputNumber
            value={row.original.grvUnitPrice}
            style={{ width: "100%" }}
            onKeyDown={(e) => {
              if (
                [
                  "Backspace",
                  "Tab",
                  "ArrowLeft",
                  "ArrowRight",
                  "Delete",
                ].includes(e.key)
              )
                return;
              if (/^\d$/.test(e.key)) return;
              if (
                e.key === "." &&
                !(e.target as HTMLInputElement).value.includes(".")
              )
                return;
              e.preventDefault();
            }}
            className="form-inputs"
            onBlur={(e) => {
              const val = Number(e.target.value) || 0;
              updateRowField(rowKey, "grvUnitPrice", val);
            }}
          />
        );
      },
      meta: { style: { width: "25px" } },
    },
    {
      header: "U.Price.LC",
      accessorKey: "grvUnitPriceLC",
      size: 80,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <InputNumber
            value={row.original.grvUnitPriceLC}
            style={{ width: "100%" }}
            min={0}
            onKeyDown={(e) => {
              if (
                [
                  "Backspace",
                  "Tab",
                  "ArrowLeft",
                  "ArrowRight",
                  "Delete",
                ].includes(e.key)
              )
                return;
              if (/^\d$/.test(e.key)) return;
              if (
                e.key === "." &&
                !(e.target as HTMLInputElement).value.includes(".")
              )
                return;
              e.preventDefault();
            }}
            className={`form-inputs ${rowErrors[rowKey]?.includes("grvUnitPriceLC") ? "error-input" : ""}`}
            onChange={(val) =>
              updateRowField(rowKey, "grvUnitPriceLC", val ?? 0)
            }
          />
        );
      },
      meta: { style: { width: "25px" } },
    },
    {
      header: "Tax",
      accessorKey: "grvTaxID",
      size: 60,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <Select
            style={{ width: "100%" }}
            placeholder="Select"
            value={row.original.grvTaxID}
            onChange={(val) => updateRowField(rowKey, "grvTaxID", val)}
            options={taxOptions}
          />
        );
      },
      meta: { style: { width: "20px" } },
    },
    {
      header: "TaxAm..",
      accessorKey: "grvTaxAmount",
      size: 80,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <InputNumber
            value={row.original.grvTaxAmount}
            style={{ width: "100%" }}
            min={0}
            onKeyDown={(e) => {
              if (
                [
                  "Backspace",
                  "Tab",
                  "ArrowLeft",
                  "ArrowRight",
                  "Delete",
                ].includes(e.key)
              )
                return;
              if (/^\d$/.test(e.key)) return;
              if (
                e.key === "." &&
                !(e.target as HTMLInputElement).value.includes(".")
              )
                return;
              e.preventDefault();
            }}
            className={`form-inputs ${rowErrors[rowKey]?.includes("grvTaxAmount") ? "error-input" : ""}`}
            onChange={(val) => updateRowField(rowKey, "grvTaxAmount", val ?? 0)}
          />
        );
      },
      meta: { style: { width: "25px" } },
    },
    {
      header: "Discount%",
      accessorKey: "grvDiscounPercentage",
      size: 80,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <InputNumber
            value={row.original.grvDiscounPercentage}
            style={{ width: "100%" }}
            onKeyDown={(e) => {
              if (
                [
                  "Backspace",
                  "Tab",
                  "ArrowLeft",
                  "ArrowRight",
                  "Delete",
                ].includes(e.key)
              )
                return;
              if (/^\d$/.test(e.key)) return;
              if (
                e.key === "." &&
                !(e.target as HTMLInputElement).value.includes(".")
              )
                return;
              e.preventDefault();
            }}
            className="form-inputs"
            onBlur={(e) => {
              const val = Number(e.target.value) || 0;
              updateRowField(rowKey, "grvDiscounPercentage", val);
            }}
          />
        );
      },
      meta: { style: { width: "25px" } },
    },
    {
      header: "Dis.Amount",
      accessorKey: "grvDiscountAmount",
      size: 80,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <InputNumber
            value={row.original.grvDiscountAmount}
            style={{ width: "100%" }}
            onKeyDown={(e) => {
              if (
                [
                  "Backspace",
                  "Tab",
                  "ArrowLeft",
                  "ArrowRight",
                  "Delete",
                ].includes(e.key)
              )
                return;
              if (/^\d$/.test(e.key)) return;
              if (
                e.key === "." &&
                !(e.target as HTMLInputElement).value.includes(".")
              )
                return;
              e.preventDefault();
            }}
            className="form-inputs"
            onBlur={(e) => {
              const val = Number(e.target.value) || 0;
              updateRowField(rowKey, "grvDiscountAmount", val);
            }}
          />
        );
      },
      meta: { style: { width: "25px" } },
    },
    {
      header: "SubTotal",
      accessorKey: "grvLineSubTotal",
      size: 80,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <InputNumber
            value={row.original.grvLineSubTotal}
            style={{ width: "100%" }}
            onKeyDown={(e) => {
              if (
                [
                  "Backspace",
                  "Tab",
                  "ArrowLeft",
                  "ArrowRight",
                  "Delete",
                ].includes(e.key)
              )
                return;
              if (/^\d$/.test(e.key)) return;
              if (
                e.key === "." &&
                !(e.target as HTMLInputElement).value.includes(".")
              )
                return;
              e.preventDefault();
            }}
            className="form-inputs"
            onBlur={(e) => {
              const val = Number(e.target.value) || 0;
              updateRowField(rowKey, "grvLineSubTotal", val);
            }}
          />
        );
      },
      meta: { style: { width: "25px" } },
    },
    {
      header: "Total Amount",
      accessorKey: "grvLineTotal",
      size: 80,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <InputNumber
            value={row.original.grvLineTotal}
            style={{ width: "100%" }}
            onKeyDown={(e) => {
              if (
                [
                  "Backspace",
                  "Tab",
                  "ArrowLeft",
                  "ArrowRight",
                  "Delete",
                ].includes(e.key)
              )
                return;
              if (/^\d$/.test(e.key)) return;
              if (
                e.key === "." &&
                !(e.target as HTMLInputElement).value.includes(".")
              )
                return;
              e.preventDefault();
            }}
            className="form-inputs"
            onBlur={(e) => {
              const val = Number(e.target.value) || 0;
              updateRowField(rowKey, "grvLineTotal", val);
            }}
          />
        );
      },
      meta: { style: { width: "25px" } },
    },
    {
      header: "Action",
      id: "action",
      size: 100,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        const isLastRow = row.index === tableData.length - 1;

        return (
          <div style={{ display: "flex", gap: 4 }}>
            {tableData.length > 1 && (
              <Button
                type="dashed"
                icon={<MinusOutlined />}
                danger
                onClick={() => handleRemoveRow(rowKey)}
              />
            )}
            {isLastRow && (
              <Button
                type="dashed"
                icon={<PlusOutlined />}
                onClick={handleAddRow}
              />
            )}
          </div>
        );
      },
      meta: { style: { width: "20px" } },
    },
  ];

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    grvItemID: false,
    grvItemCode: false,
  });

  const table = useReactTable({
    data: tableData,
    columns: documentColumnsTanstack,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
  });

  // Form submission
  const mutation = useMutation({
    mutationFn: (payload: GRVData) =>
      purchaseinvoiceService.save(payload, token),
    onSuccess: (res: any) => {
      if (res && res.success) {
        showSuccessPopup(
          id ? Messages.updatedSuccess.title : Messages.savedSuccess.title,
          id ? Messages.updatedSuccess.message : Messages.savedSuccess.message
        );

        queryClient.invalidateQueries({ queryKey: ["employee-list"] });

        const routeModule = moduleName?.toLowerCase().replace(/\s+/g, "");
        const routeMenu = menuName?.toLowerCase().replace(/\s+/g, "");

        if (refpurchaseScreenCode) {
          localStorage.setItem("currentModuleName", "Procurement");
          localStorage.setItem("currentMenuName", "Transaction");
          const routeModule = "procurement";
          const routeMenu = "transaction";

          navigate({
            to: `/erp/${routeModule}/${routeMenu}/${refpurchaseScreenCode.toLowerCase()}`,
          });
        } else {
          navigate({ to: `/erp/${routeModule}/${routeMenu}/${screenCode}` });
        }
      } else {
        showErrorPopup(
          Messages.savedError.title,
          res.message + " " + (res.details ?? "")
        );
      }
    },
    onError: (error: any) => {
      showErrorPopup(
        Messages.savedError.title,
        error.message + "" + error.details
      );
      console.error("Save error:", error);
    },
  });

  const handleFinish = (values: any) => {
    if (!values?.grvSupplierID || values.grvSupplierID === 0) {
      showErrorPopup("Validation", "Supplier is required.");
      return;
    }

    const errors: Record<string, string[]> = {};
    let filteredRows = grvDetails.filter((row) => row.grvItemCode);
    filteredRows.forEach((row, index) => {
      const rowErr: string[] = [];

      // If no itemCode, just flag itemCode and skip other checks
      if (!row.grvItemCode) {
        // rowErr.push("itemCode");
      } else {
        if (!row.grvItemDesc) rowErr.push("grvItemDesc");
        if (!row.grvUnitID || row.grvUnitID === 0) rowErr.push("grvUnitID");
        if (!row.grvQty || row.grvQty <= 0) rowErr.push("grvQty");
      }

      if (rowErr.length > 0 && row.key !== undefined) errors[String(row.key)] = rowErr;
    });

    setRowErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const payload = {
      master: { ...values },
      grvDetail: filteredRows.map((doc) => ({
        ...doc,
        isActive: doc.isActive ?? true,
      })),
    };

    mutation.mutate(payload);
  };

  // Toolbar handlers
  const handleExpandAll = () => setActiveKeys(["1"]);
  const handleCollapseAll = () => setActiveKeys([]);

  const handleClear = () => {
    form.resetFields();
          //   setPropertyUnitData(null);
          setGrvDetails([]);
          setGrvData(null);
setIsInitialLoad(true);
          const routeModule = moduleName?.toLowerCase().replace(/\s+/g, "");
          const routeMenu = menuName?.toLowerCase().replace(/\s+/g, "");
          if (isPushPurchaseOrder) {
            navigate({
              to: `/erp/${routeModule}/${routeMenu}/${screenCode}/purchaseinvoice`,
              search: () => ({ id, mode }), // wipe the id param
              replace: true,
            });
            setIsInitialLoad(true);
          } else {
            const id = 0;
            navigate({
              to: `/erp/${routeModule}/${routeMenu}/${screenCode}/add`,
              search: () => ({ id, mode }), // wipe the id param
              replace: true,
            });
          }
  };

  const handleDelete = async () => {
     Modal.confirm({
                title: "Delete Puchase Invoice",
                content: "Are you sure you want to delete this Puchase Invoice?",
                okText: "Yes, Delete",
                cancelText: "Cancel",
                async onOk() {
                  try {
                    const employeeCode = form.getFieldValue("grvid");
                    const res: any = await purchaseinvoiceService.remove(
                      employeeCode,
                      token
                    );
    
                    if (res && res.success) {
                      showSuccessPopup(
                        Messages.deletedSuccess.title,
                        Messages.deletedSuccess.message
                      );
                      navigateBack();
                    } else {
                      showErrorPopup(
                        Messages.deletedError.title,
                        res.message + " " + (res.details ?? "")
                      );
                    }
                  } catch (err: any) {
                    const errors = err?.response?.data?.errors || [err.message];
                    showErrorPopup(Messages.deletedError.title, err.message);
                  }
                },
              });
    
  };

  if (isLoading || isFetching) return <Spin spinning />;

  return (
    <div className="employee-form-container">
      <Toolbar
        toolbarType={mode}
        selectedRow={42}
        allowCreate={permission?.canAdd}
        allowUpdate={permission?.canEdit}
        allowDelete={permission?.canDelete}
        totalAttachments={3}
        allowPost
        allowPrint
        onSave={() => form.submit()}
        onClear={handleClear}
        onDelete={handleDelete}
        onExpandAll={handleExpandAll}
        onCollapseAll={handleCollapseAll}
        onClose={navigateBack}
      />

      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        onValuesChange={handleValuesChange}
        onFinishFailed={(errorInfo) => {
          
        }}
        autoComplete="off"
      >
        {/* Collapse Section */}
        <Collapse
          defaultActiveKey={["1"]}
          activeKey={activeKeys}
          onChange={(keys) => setActiveKeys(keys as string[])}
          className="custom-collapse"
          expandIconPosition="end"
          expandIcon={({ isActive }) =>
            isActive ? (
              <MinusOutlined style={{ fontSize: 16, color: "#a11f5c" }} />
            ) : (
              <PlusOutlined style={{ fontSize: 16, color: "#a11f5c" }} />
            )
          }
        >
          <Panel header="Purchase Invoice" key="1">
            <Row gutter={[16, 16]}>
              {/* Hidden fields */}
              <Form.Item name="rowVersion" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="grvid" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="status" hidden>
                <Input />
              </Form.Item>

              {/* Visible fields */}
              <Col span={8}>
                <div className="formGroup">
                  <span className="formLabel">Purchase Invoice Code</span>
                  <Form.Item name="grvNumber" noStyle>
                    <Input readOnly className="formInput" />
                  </Form.Item>
                </div>
              </Col>

              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Supplier</label>
                  <Form.Item
                    name="grvSupplierID"
                    rules={[{ required: true }]}
                    noStyle
                  >
                    <Select
                      showSearch
                      placeholder="Select Supplier"
                      className="formSelect"
                      options={supplierOptions}
                      optionFilterProp="label"
                      filterOption={(input, option) =>
                        (option?.label as string)
                          .toLowerCase()
                          .includes(input.toLowerCase())
                      }
                    />
                  </Form.Item>
                </div>
              </Col>

              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Voucher</label>
                  {settingOptions.length > 0 && (
                    <Form.Item
                      name="grvSettingID"
                      rules={[{ required: true }]}
                      noStyle
                    >
                      <Select
                        showSearch
                        placeholder="Select settings"
                        className="formSelect"
                        options={settingOptions}
                        optionFilterProp="label"
                        filterOption={(input, option) =>
                          (option?.label as string)
                            .toLowerCase()
                            .includes(input.toLowerCase())
                        }
                      />
                    </Form.Item>
                  )}
                </div>
              </Col>

              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Currency</label>
                  <Form.Item
                    name="currencyId"
                    rules={[{ required: true }]}
                    noStyle
                  >
                    <Select
                      showSearch
                      placeholder="Select Currency"
                      className="formSelect"
                      options={currencyOptions}
                      optionFilterProp="label"
                      filterOption={(input, option) =>
                        (option?.label as string)
                          .toLowerCase()
                          .includes(input.toLowerCase())
                      }
                    />
                  </Form.Item>
                </div>
              </Col>

              <Form.Item name="grvCurrencyRate" hidden noStyle>
                <InputNumber className="formInput" />
              </Form.Item>

              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Date</label>
                  <Form.Item name="grvDate" noStyle>
                    <CustomDatePicker
                      className="formInput"
                      style={{ width: "100%" }}
                      placeholder="Select Date"
                    />
                  </Form.Item>
                </div>
              </Col>

              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Remarks</label>
                  <Form.Item name="grvRemarks" noStyle>
                    <Input className="formInput" />
                  </Form.Item>
                </div>
              </Col>
            </Row>
          </Panel>
        </Collapse>

        {/* Tabs Section */}
        <Tabs className="employee-tabs" defaultActiveKey="1">
          <TabPane tab="Item Details" key="1">
            <style>{getGridStyles(theme)}</style>

            <div
              style={{
                height: "450px",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Table container */}
              <div style={{ flex: 1, overflowY: "auto" }}>
                <AntTable
                  columns={table
                    .getAllColumns()
                    .filter((column) => column.getIsVisible())
                    .map((column) => ({
                      title: column.columnDef.header as string,
                      dataIndex: column.id,
                      key: column.id,
                      width:
                        (column.columnDef.meta as MyColumnMeta)?.style?.width ||
                        column.columnDef.size,
                      render: (_: any, row: GRVDetails, index: number) =>
                        typeof column.columnDef.cell === "function"
                          ? column.columnDef.cell({
                              row: { ...row, index, original: row },
                            } as any)
                          : null,
                    }))}
                  dataSource={tableData}
                  pagination={false}
                  rowKey="key"
                  className={`erp-ant-table-compact ${theme === "dark" ? "erp-ant-table-dark" : ""}`}
                  rowClassName={(record) => {
                    const hasError =
                      !record.grvItemCode ||
                      !record.grvItemDesc ||
                      !record.grvQty ||
                      record.grvQty <= 0;
                    return hasError ? "row-has-error" : "";
                  }}
                />
              </div>

              {/* Summary section */}
              <div
                style={{
                  marginTop: 24,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: 12,
                }}
              >
                {[
                  {
                    label: "Sub Total Amount",
                    name: "grvSubTotal",
                    readOnly: true,
                  },
                  { label: "Discount Amount", name: "grvDiscount" },
                  { label: "Tax Amount", name: "grvTaxAmount" },
                  {
                    label: "Total Net Amount",
                    name: "grvNetTotal",
                    readOnly: true,
                  },
                ].map(({ label, name, readOnly }) => (
                  <div
                    key={name}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      width: 350,
                    }}
                  >
                    <div className="formGroup">
                      <label className="formLabel">{label}</label>
                      <Form.Item name={name} noStyle>
                        <InputNumber
                          className="formInput"
                          placeholder={label}
                          readOnly={readOnly}
                        />
                      </Form.Item>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabPane>
        </Tabs>

        {/* Additional tabs placeholder */}
        <Tabs className="employee-tabs" defaultActiveKey="1"></Tabs>
      </Form>
    </div>
  );
};

export default PurchaseInvoiceForm;
