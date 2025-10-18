import React, {
  useEffect,
  useState,
  useMemo,
  useRef,
  useCallback,
} from "react";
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
  Modal,
  Table as AntTable,
} from "antd";
import { MinusOutlined, PlusOutlined } from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  InitDataType,
  GRNDetails,
  GRNMaster,
  GrnService,
} from "../../../hooks/Inventory/GrnService";
import { useLoadDefaultData } from "../../../hooks/loadDefaultdata";
import { useNavigate, useRouter } from "@tanstack/react-router";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  ColumnDef,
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

const { Panel } = Collapse;
const { TabPane } = Tabs;

type FormProps = {
  refScreenCode?: string;
};

interface MyColumnMeta {
  style?: React.CSSProperties;
}

interface GRNData {
  master: GRNMaster;
  grnDetail: GRNDetails[];
}

const GrnForm: React.FC<FormProps> = ({ refScreenCode }) => {
  const token = localStorage.getItem("token") ?? "";
  const [form] = Form.useForm();

  const [grnDetails, setGrnDetails] = useState<any[]>([]);
  const [grnData, setGrnData] = useState<GRNData | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [hasLoadedEditData, setHasLoadedEditData] = useState(false);
  const [filteredBinLocation, setFilteredBinLocation] = useState<
    Array<{ label: string; value: number }>
  >([]);
  const [hasReceivedInitialFieldChange, setHasReceivedInitialFieldChange] =
    useState(false);
  // Guard to avoid onValuesChange feedback loop when applying server response
  const isApplyingServerResponseRef = useRef(false);

  const navigate = useNavigate();
  const router = useRouter();
  const queryClient = useQueryClient();
  const match = router.state.matches.find(
    (m) =>
      m.routeId === "/erp/$moduleName/$menuName/$screenCode/add" ||
      m.routeId === "/erp/$moduleName/$menuName/$screenCode/grn"
  );
  const isPushPO =
    match?.routeId === "/erp/$moduleName/$menuName/$screenCode/grn";

  const params = match?.params ?? {};
  const search = match?.search ?? {};
  const { theme } = useAppSelector((state) => state.app);

  const { moduleName, menuName, screenCode } = params as {
    moduleName?: string;
    menuName?: string;
    screenCode: string;
  };
  const { id, mode } = search as {
    id?: number;
    mode?: "EDIT" | "VIEW";
  };

  const { data: modules } = useModules();
  if (isPushPO) {
    const refScreenid = GrnService.getScreenIdByCode(
      modules ?? [],
      refScreenCode ?? screenCode
    );
    localStorage.setItem("selectedScreenId", String(refScreenid));
  }
  // Get the correct GRN screenId dynamically
  const grnScreenId = GrnService.getScreenIdByCode(modules ?? [], screenCode);
  const screenId = grnScreenId
    ? String(grnScreenId)
    : localStorage.getItem("selectedScreenId");

  const { loadData: defaultData, loading: loadingDefaults } =
    useLoadDefaultData(screenId);

  const { getScreenPermission } = usePermissions();
  const permission = getScreenPermission(screenCode);

  const [activeKeys, setActiveKeys] = useState<string[]>(["1"]);
  const ALL_KEYS = ["1"];

  const generateSimpleKey = () =>
    Date.now().toString() + Math.random().toString(36).substring(2, 8);

  const [rowErrors, setRowErrors] = useState<Record<string, string[]>>({});

  // Main query for initialization and data fetching
  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ["grn-init-with-data", id, token],
    queryFn: async () => {
      const init = await GrnService.fetchGRNInitialize(token);
      const response =
        id && !isPushPO ? await GrnService.getById(id, token) : null;
      return { init, response };
    },
    enabled: !!token,
  });

  const initData = (data?.init ?? {}) as InitDataType;

  // Memoize options to prevent unnecessary recalculations
  const settingOptions = useMemo(() => {
    if (!initData?.setting || !screenId) return [];

    const screenIdNumber = Number(screenId);
    const filteredSettings = (initData.setting ?? []).filter(
      (item: { dependID: number }) => item.dependID === screenIdNumber
    );

    // If in edit mode and current grnSettingID doesn't exist in filtered options, add it
    const currentSettingID =
      form.getFieldValue("grnSettingID") || grnData?.master?.grnSettingID;
    if (
      currentSettingID &&
      !filteredSettings.find(
        (item: { id: number }) => item.id === currentSettingID
      )
    ) {
      const currentSetting = (initData.setting ?? []).find(
        (item: { id: number }) => item.id === currentSettingID
      );
      if (currentSetting) {
        filteredSettings.push(currentSetting);
      }
    }

    return filteredSettings.map((item: { name: string; id: number }) => ({
      label: item.name,
      value: item.id,
    }));
  }, [initData?.setting, screenId, form, grnData?.master?.grnSettingID]);

  const itemsWithCode = (initData?.item ?? []) as {
    id: any;
    name: string;
    code: string;
  }[];

  const ItemOptionOptions = itemsWithCode.map((item) => ({
    label: `${item.code} - ${item.name.trim()}`,
    value: item.id.toString(),
    code: item.code,
    name: item.name.trim(),
    id: item.id,
  }));

  const unitOptions = useMemo(
    () =>
      (initData?.itemUnit ?? []).map((item) => ({
        label: item.unitName,
        value: item.unitID,
        itemID: item.itemID,
        unitType: item.unitType,
      })),
    [initData?.itemUnit]
  );

  const supplierOptions = (initData?.supplier ?? []).map(
    (item: { name: any; id: any }) => ({
      label: item.name,
      value: item.id,
    })
  );

  const currencyOptions = (initData?.currency ?? []).map(
    (item: { name: any; id: any }) => ({
      label: item.name,
      value: item.id,
    })
  );

  const warehouseOptions = (initData?.warehouse ?? []).map(
    (item: { name: any; id: any }) => ({
      label: item.name,
      value: item.id,
    })
  );

  const binlocationOptions = (initData?.binLocation ?? []).map(
    (item: { name: any; id: any; dependID: any }) => ({
      label: item.name,
      value: item.id,
      grnWarehouseID: item.dependID,
    })
  );

  const taxOptions = (initData?.tax ?? []).map(
    (item: { name: any; id: any }) => ({
      label: item.name,
      value: item.id,
    })
  );

  // Field change mutation
  const fieldChangedFields = [
    "poid",
    "currencyId",
    "grnQty",
    "grnUnitPrice",
    "grnTaxRate",
    "grnDiscounPercentage",
    "isActive",
  ];

  const fieldChangeMutation = useMutation({
    mutationFn: (payload: any) => GrnService.fieldChanged(payload, token),
    onSuccess: (res) => {
      if (!res?.entity) {
        showErrorPopup(
          "Failed to update field",
          res?.message || "No entity returned."
        );
        return;
      }

      const updatedEntity = res.entity;
      // Update local state
      const sanitizedEntity = {
        ...res.entity,
        grnDetail: (res.entity.grnDetail || []).map((item: any, index: any) => {
          const existingRow = grnDetails.find(
            (existing) =>
              existing.grnDetailID === item.grnDetailID ||
              existing.key === item.key
          );
          return {
            ...item,
            key: item.key || generateSimpleKey(),
            grnWarehouseID:
              item.grnWarehouseID ||
              existingRow?.grnWarehouseID ||
              defaultData?.defaultwarehouseCode,
            grnBinID:
              item.grnBinID ||
              existingRow?.grnBinID ||
              defaultData?.defaultBinLocationCode,
            grnTaxID:
              item.grnTaxID ||
              existingRow?.grnTaxID ||
              defaultData?.defaultTaxCode,
            grnUnitID: item.grnUnitID || existingRow?.grnUnitID || 0,
          };
        }),
      };

      setGrnData(sanitizedEntity);
      setGrnDetails(sanitizedEntity.grnDetail || []);

      isApplyingServerResponseRef.current = true;
      const currentValues = form.getFieldsValue();
      form.setFieldsValue({
        ...updatedEntity.master,
        grnDate: updatedEntity.master.grnDate
          ? dayjs(updatedEntity.master.grnDate)
          : null,
        grnDetail: updatedEntity.grnDetail || [],
        grnNumber:
          updatedEntity.master.grnNumber || defaultData?.autoDocumentNo || "",
        grnWarehouseID:
          updatedEntity.master.grnWarehouseID ||
          currentValues.grnWarehouseID ||
          defaultData?.defaultwarehouseCode,
        grnBinID:
          updatedEntity.master.grnBinID ||
          currentValues.grnBinID ||
          defaultData?.defaultBinLocationCode,
        grnTaxID:
          updatedEntity.master.grnTaxID ||
          currentValues.grnTaxID ||
          defaultData?.defaultTaxCode,
        currencyId:
          updatedEntity.master.currencyId ||
          currentValues.currencyId ||
          defaultData?.defaultCurrencyCode,
        grnSettingID:
          updatedEntity.master.grnSettingID ||
          currentValues.grnSettingID ||
          settingOptions?.[0]?.value,
        grnSubTotal:
          updatedEntity.master.grnSubTotal ?? grnData?.master?.grnSubTotal ?? 0,
        grnDiscount:
          updatedEntity.master.grnDiscount ?? grnData?.master?.grnDiscount ?? 0,
        grnTaxAmount:
          updatedEntity.master.grnTaxAmount ??
          grnData?.master?.grnTaxAmount ??
          0,
        grnNetTotal:
          updatedEntity.master.grnNetTotal ?? grnData?.master?.grnNetTotal ?? 0,
      });

      Promise.resolve().then(() => {
        isApplyingServerResponseRef.current = false;
      });

      if (isPushPO && !hasReceivedInitialFieldChange) {
        setHasReceivedInitialFieldChange(true);
      }

      queryClient.setQueryData(["grn-init-with-data", id], (old: any) => ({
        ...old,
        response: { ...old?.response, data: updatedEntity },
      }));
    },
    onError: (error) => {
      console.error("Field change failed:", error);
      showErrorPopup("Something went wrong while updating field.");
    },
  });

  // Consolidated main initialization effect
  useEffect(() => {
    if (!data || !defaultData || loadingDefaults) return;

    console.log("🔍 Main initialization effect", {
      data,
      defaultData,
      isPushPO,
      isInitialLoad,
      settingOptions,
    });

    const { init, response } = data;
    const entity = response?.data;

    if (isPushPO) {
      // Handle push PO mode separately
      if (isInitialLoad) {
        const initialMaster = {
          ...getEmptyMasterData(),
          grnNumber: defaultData?.autoDocumentNo ?? "",
          currencyId: defaultData?.defaultCurrencyCode ?? "",
          grnWarehouseID: defaultData?.defaultwarehouseCode ?? "",
          grnBinID: defaultData?.defaultBinLocationCode ?? "",
          grnSettingID: settingOptions?.[0]?.value ?? 0,
        };

        const initialFormValues = {
          ...initialMaster,
          grnDate: dayjs(),
        };

        isApplyingServerResponseRef.current = true;
        form.setFieldsValue(initialFormValues);

        setGrnData({
          master: initialMaster,
          grnDetail: [],
        });

        Promise.resolve().then(() => {
          isApplyingServerResponseRef.current = false;

          // Trigger field change if we have an ID
          if (id && !hasReceivedInitialFieldChange) {
            setTimeout(() => {
              handleValuesChange(
                { poid: id },
                { ...initialFormValues, poid: id }
              );
              setHasReceivedInitialFieldChange(true);
            }, 100);
          }
        });

        setIsInitialLoad(false);
      }
      return;
    }

    // Regular mode (not push PO)
    if (entity?.master) {
      // EDIT MODE

      const sanitizedDetails = (entity.grnDetail || []).map((item: any) => ({
        ...item,
        key: item.key || generateSimpleKey(),
      }));

      const formValues = {
        ...entity.master,
        grnDate: entity.master.grnDate ? dayjs(entity.master.grnDate) : null,
        grnNumber: entity.master.grnNumber ?? defaultData?.autoDocumentNo ?? "",
        currencyId:
          entity.master.currencyId ?? defaultData?.defaultCurrencyCode ?? "",
        grnWarehouseID:
          entity.master.grnWarehouseID ??
          defaultData?.defaultwarehouseCode ??
          "",
        grnBinID:
          entity.master.grnBinID ?? defaultData?.defaultBinLocationCode ?? "",
        grnSettingID:
          entity.master.grnSettingID ?? settingOptions?.[0]?.value ?? 0,
        grnDetail: sanitizedDetails,
      };

      isApplyingServerResponseRef.current = true;
      form.setFieldsValue(formValues);
      setGrnData(entity);
      setGrnDetails(sanitizedDetails);
      setHasLoadedEditData(true);

      Promise.resolve().then(() => {
        isApplyingServerResponseRef.current = false;
      });
    } else if (isInitialLoad) {
      // CREATE MODE

      const defaultFormValues = {
        grnNumber: defaultData?.autoDocumentNo ?? "",
        currencyId: defaultData?.defaultCurrencyCode ?? "",
        grnWarehouseID: defaultData?.defaultwarehouseCode ?? "",
        grnBinID: defaultData?.defaultBinLocationCode ?? "",
        grnSettingID: settingOptions?.[0]?.value ?? 0,
      };

      isApplyingServerResponseRef.current = true;
      form.setFieldsValue(defaultFormValues);

      setGrnData({
        master: {
          ...getEmptyMasterData(),
          ...defaultFormValues,
        },
        grnDetail: [],
      });

      Promise.resolve().then(() => {
        isApplyingServerResponseRef.current = false;
      });

      setIsInitialLoad(false);
    }
  }, [
    data,
    defaultData,
    loadingDefaults,
    isPushPO,
    isInitialLoad,
    id,
    form,
    settingOptions,
    hasReceivedInitialFieldChange,
  ]);

  // Handle values change with proper memoization
  const handleValuesChange = useCallback(
    (changedValues: any, allValues: any, patchedEntity?: GRNDetails) => {
      if (isApplyingServerResponseRef.current) {
        return;
      }

      const fieldName = Object.keys(changedValues)[0];
      const newValue = changedValues[fieldName];

      // Optimistic UI update
      setGrnData((prev) =>
        prev
          ? {
              ...prev,
              master: {
                ...prev.master,
                ...changedValues,
              },
            }
          : prev
      );

      if (fieldChangedFields.includes(fieldName)) {
        const payload = patchedEntity
          ? {
              fieldName,
              newValue: newValue?.toString?.() ?? String(newValue),
              entity: {
                ...grnData,
                master: {
                  ...grnData?.master,
                },
                grnDetail: patchedEntity,
              },
              customeData: "string",
            }
          : {
              fieldName,
              newValue: newValue?.toString?.() ?? String(newValue),
              entity: {
                ...grnData,
                master: {
                  ...grnData?.master,
                  ...changedValues,
                },
              },
              customeData: "string",
            };

        fieldChangeMutation.mutate(payload);
      }
    },
    [fieldChangedFields, grnData, fieldChangeMutation]
  );

  // Save mutation
  const mutation = useMutation({
    mutationFn: (payload: GRNData) => GrnService.save(payload, token),
    onSuccess: async (res) => {
      if (res && res.success) {
        showSuccessPopup(
          id ? Messages.updatedSuccess.title : Messages.savedSuccess.title,
          id ? Messages.updatedSuccess.message : Messages.savedSuccess.message
        );
        queryClient.invalidateQueries({ queryKey: ["grn-list"] });
        const routeModule = moduleName?.toLowerCase().replace(/\s+/g, "");
        const routeMenu = menuName?.toLowerCase().replace(/\s+/g, "");
        if (refScreenCode) {
          navigate({
            to: `/erp/${routeModule}/${routeMenu}/${refScreenCode}`,
          });
        } else {
          navigate({ to: `/erp/${routeModule}/${routeMenu}/${screenCode}` });
        }
      } else {
        showErrorPopup(
          Messages.savedError.title,
          res.message + (res.details ? " " + res.details : "")
        );
      }
    },
    onError: (error: any) => {
      showErrorPopup(
        Messages.savedError.title,
        error.message + (error.details ? " " + error.details : "")
      );
      console.error("Save error:", error);
    },
  });

  const handleFinish = (values: any) => {
    if (!values?.grnSupplierID || values.grnSupplierID === 0) {
      showErrorPopup("Validation", "Supplier is required.");
      return;
    }

    const errors: Record<string, string[]> = {};

    // Filter out completely empty rows (rows with no item data)
    const nonEmptyRows = grnDetails.filter(
      (row) => row.grnItemCode || row.grnItemDesc || row.grnItemID > 0
    );

    const sanitizedDetails = nonEmptyRows.map((row) => {
      const rowCopy = { ...row };

      if (!rowCopy.grnUnitID || rowCopy.grnUnitID === 0) {
        rowCopy.grnUnitID = 0;
      }

      if (!rowCopy.grnTaxID || rowCopy.grnTaxID === 0) {
        rowCopy.grnTaxID = taxOptions[0]?.value ?? 0;
      }

      if (!rowCopy.grnWarehouseID || rowCopy.grnWarehouseID === 0) {
        rowCopy.grnWarehouseID =
          defaultData?.defaultwarehouseCode || warehouseOptions[0]?.value || 0;
      }

      const rowErr: string[] = [];
      if (!rowCopy.grnItemCode) rowErr.push("grnItemCode");
      if (!rowCopy.grnItemDesc) rowErr.push("grnItemDesc");
      if (!rowCopy.grnUnitID || rowCopy.grnUnitID === 0)
        rowErr.push("grnUnitID");
      if (!rowCopy.grnTaxID || rowCopy.grnTaxID === 0) rowErr.push("grnTaxID");
      if (!rowCopy.grnWarehouseID || rowCopy.grnWarehouseID === 0)
        rowErr.push("grnWarehouseID");

      if (rowErr.length > 0) errors[rowCopy.key] = rowErr;
      return rowCopy;
    });

    if (Object.keys(errors).length > 0) {
      setRowErrors(errors);
      return;
    }

    const payload = {
      master: { ...values },
      grnDetail: sanitizedDetails.map((doc) => ({
        ...doc,
        isActive: doc.isActive ?? true,
      })),
    };

    mutation.mutate(payload);
  };

  const filterBinLocation = (grnWarehouseID: number) => {
    const filtered = (initData?.binLocation ?? [])
      .filter((binLocation: any) => binLocation.dependID === grnWarehouseID)
      .map((binLocation: any) => ({
        label: binLocation.name,
        value: binLocation.id,
        grnWarehouseID: binLocation.dependID,
      }));

    setFilteredBinLocation(filtered);
    return filtered;
  };

  const getEmptyMasterData = (): GRNMaster => ({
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
    currencyId: 0,
    grnid: 0,
    grnNumber: "",
    grnDate: new Date().toISOString(),
    grnSettingID: 0,
    grnRemarks: "",
    grnSupplierID: 0,
    grnCurrencyRate: 0,
    grnStatus: 0,
    isConverted: true,
    grnSubTotal: 0,
    grnDiscount: 0,
    grnTaxAmount: 0,
    grnNetTotal: 0,
    grnpoNumber: "",
  });

  // Table row management
  const handleRemoveRow = (key: string | number) => {
    setGrnDetails((prev) => {
      if (!prev) return prev;

      const updatedDetails = prev.map((row) =>
        row.key === key
          ? { ...row, isActive: false } // mark deleted
          : row
      );

      // Check if all rows are inactive
      const activeRows = updatedDetails.filter((row) => row.isActive !== false);

      if (activeRows.length === 0) {
        const newRow = createNewRow();
        const finalDetails = [...updatedDetails, newRow];

        // Reset form totals immediately
        form.setFieldsValue({
          grnSubTotal: 0,
          grnDiscount: 0,
          grnTaxAmount: 0,
          grnNetTotal: 0,
          grnDetail: finalDetails,
        });

        // Update grnData state
        setGrnData((prev) =>
          prev
            ? {
                ...prev,
                master: {
                  ...prev.master,
                  grnSubTotal: 0,
                  grnDiscount: 0,
                  grnTaxAmount: 0,
                  grnNetTotal: 0,
                },
                grnDetail: finalDetails,
              }
            : prev
        );

        return finalDetails;
      }

      // If the changed field is one of the trigger fields, pass updated copy
      if (fieldChangedFields.includes("isActive")) {
        const patchedEntity: any = [...updatedDetails]; // shallow copy of array

        const allValues = form.getFieldsValue();

        // Use patchedEntity instead of relying on setState completion
        handleValuesChange(
          { ["isActive"]: false },
          { ...allValues, ["isActive"]: false },
          patchedEntity // <-- pass explicitly
        );
      }

      form.setFieldValue("grnDetail", updatedDetails);
      return updatedDetails;
    });
  };

  const tableData = useMemo(
    () => grnDetails.filter((row) => row.isActive !== false),
    [grnDetails]
  );

  const updateRowField = (
    key: string | number,
    field: keyof GRNDetails,
    value: any
  ) => {
    setGrnDetails((prev) => {
      const updatedDetails = prev.map((row) =>
        row.key === key ? { ...row, [field]: value } : row
      );

      if (fieldChangedFields.includes(field as string)) {
        const allValues = form.getFieldsValue();
        handleValuesChange(
          { [field]: value },
          { ...allValues, [field]: value },
          updatedDetails as any
        );
      }

      return updatedDetails;
    });
  };

  // Sync form grnDetail field with grnDetails state
  useEffect(() => {
    if (!isApplyingServerResponseRef.current) {
      form.setFieldValue("grnDetail", grnDetails);
    }
  }, [grnDetails, form]);

  // Debug logging for settingID issue
  useEffect(() => {
    const settingsFor94 = initData?.setting?.filter((s) => s.dependID === 94);
    const setting28 = initData?.setting?.find((s) => s.id === 28);

    // If setting 28 exists but not in current screen options, add it
    if (setting28 && !settingsFor94?.find((s) => s.id === 28)) {
    }
  }, [
    settingOptions,
    form,
    grnData?.master?.grnSettingID,
    hasLoadedEditData,
    screenCode,
    grnScreenId,
    screenId,
  ]);

  const createNewRow = (): GRNDetails => {
    const defaultWarehouseID =
      warehouseOptions[defaultData?.defaultwarehouseCode]?.value || 0;
    const filteredBins = filterBinLocation(defaultWarehouseID);
    return {
      key: generateSimpleKey(),
      grnDetailID: 0,
      grnid: 0,
      grnItemID: 0,
      grnItemCode: "",
      grnItemDesc: "",
      grnUnitID: 0,
      grnWarehouseID: defaultWarehouseID,
      grnTaxID: taxOptions[0]?.value ?? 0,
      grnQty: 0,
      grnUnitPriceLC: 0,
      grnUnitPrice: 0,
      grnTaxRate: 0,
      grnTaxAmount: 0,
      grnLineSubTotal: 0,
      grnDiscounPercentage: 0,
      grnDiscountAmount: 0,
      grnLineTotal: 0,
      poDetailID: 0,
      grnpoQty: 0,
      grnPendingPOQty: 0,
      poNumber: "",
      poid: 0,
      grnBinID: defaultData?.defaultBinLocationCode,
      isActive: true,
    };
  };

  const handleAddRow = () => {
    setGrnDetails((prev) => [...prev, createNewRow()]);
  };

  // Table columns definition
  const documentColumnsTanstack: ColumnDef<GRNDetails>[] = [
    {
      header: "#",
      accessorKey: "siNo",
      size: 8,
      cell: ({ row }) => row.index + 1,
      meta: { style: { width: "8px" } } as MyColumnMeta,
    },
    {
      header: "Item Code",
      accessorKey: "grnItemID",
      size: 100,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <ItemAutoComplete
            disabled
            value={row.original.grnItemCode}
            options={ItemOptionOptions}
            error={rowErrors[rowKey]?.includes("grnItemCode")}
            onChange={(text) => {
              updateRowField(rowKey, "grnItemCode", text);
              if (!text) {
                updateRowField(rowKey, "grnItemID", 0);
                updateRowField(rowKey, "grnItemDesc", "");
              }
            }}
            onSelect={(selected) => {
              updateRowField(rowKey, "grnItemID", selected.id);
              updateRowField(rowKey, "grnItemCode", selected.code);
              updateRowField(rowKey, "grnItemDesc", selected.name);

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
                const preferredUnit =
                  filtered.find((u) => u.unitType === "B") || filtered[0];
                updateRowField(rowKey, "grnUnitID", preferredUnit.value);
              } else {
                // Clear unit if no match
                updateRowField(rowKey, "grnUnitID", undefined);
              }
            }}
          />
        );
      },
      meta: { style: { width: "40px" } },
    },
    {
      header: "Description",
      accessorKey: "grnItemDesc",
      size: 200,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <Input
            value={row.original.grnItemDesc || ""}
            readOnly
            style={{ width: "100%" }}
            onChange={(e) =>
              updateRowField(rowKey, "grnItemDesc", e.target.value)
            }
          />
        );
      },
      meta: { style: { width: "40px" } },
    },
    {
      header: "Warehouse",
      accessorKey: "grnWarehouseID",
      size: 30,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <Select
            style={{ width: "100%" }}
            value={row.original.grnWarehouseID}
            onChange={(val) => {
              updateRowField(rowKey, "grnWarehouseID", val);
              const filtered = filterBinLocation(val);
              if (filtered.length > 0) {
                const binToSelect = filtered.find(
                  (bin) => bin.value === defaultData?.defaultBinLocationCode
                )
                  ? defaultData?.defaultBinLocationCode
                  : filtered[0]?.value;
                updateRowField(rowKey, "grnBinID", binToSelect);
              } else {
                updateRowField(rowKey, "grnBinID", undefined);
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
      accessorKey: "grnBinID",
      size: 30,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        const warehouseID = row.original.grnWarehouseID;

        let filteredBinOptions = warehouseID
          ? binlocationOptions.filter(
              (bin) => bin.grnWarehouseID === warehouseID
            )
          : [];

        const currentBinID = row.original.grnBinID;
        if (
          currentBinID &&
          !filteredBinOptions.find((bin) => bin.value === currentBinID)
        ) {
          const currentBin = binlocationOptions.find(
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
            value={row.original.grnBinID}
            onChange={(val) => updateRowField(rowKey, "grnBinID", val)}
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
      header: "PO Number",
      accessorKey: "poNumber",
      size: 200,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <Input
            value={row.original.poNumber || ""}
            readOnly
            style={{ width: "100%" }}
            onChange={(e) => updateRowField(rowKey, "poNumber", e.target.value)}
          />
        );
      },
      meta: { style: { width: "25px" } },
    },
    {
      header: "Unit",
      accessorKey: "grnUnitID",
      size: 60,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        const itemID = row.original.grnItemID;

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
            (u) => u.value === row.original.grnUnitID && u.itemID === itemID
          ) || unitOptions.find((u) => u.value === row.original.grnUnitID); // fallback

        return (
          <Select
            key={itemID}
            style={{ width: "100%" }}
            placeholder="Select"
            labelInValue
            value={
              row.original.grnUnitID
                ? { value: row.original.grnUnitID, label: selectedUnit?.label }
                : undefined
            }
            onChange={(option) => {
              updateRowField(rowKey, "grnUnitID", option?.value);
            }}
            options={unitOptionsForItem}
          />
        );
      },
      meta: { style: { width: "20px" } },
    },

    {
      header: "PO Quantity",
      accessorKey: "grnpoQty",
      size: 80,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <InputNumber
            value={row.original.grnpoQty}
            readOnly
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
            className={`form-inputs ${rowErrors[rowKey]?.includes("grnpoQty") ? "error-input" : ""}`}
            onChange={(val) => updateRowField(rowKey, "grnpoQty", val ?? 0)}
          />
        );
      },
      meta: { style: { width: "25px" } },
    },
    {
      header: "Qty to Receive",
      accessorKey: "grnQty",
      size: 80,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <InputNumber
            value={row.original.grnQty}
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
            className={`form-inputs`}
            onBlur={(e) => {
              const val = Number(e.target.value) || 0;
              updateRowField(rowKey, "grnQty", val);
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
            <Button
              type="dashed"
              icon={<MinusOutlined />}
              danger
              onClick={() => handleRemoveRow(rowKey)}
            />
            {isLastRow && mode !== "EDIT" && (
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

  const table = useReactTable({
    data: tableData,
    columns: documentColumnsTanstack,
    getCoreRowModel: getCoreRowModel(),
  });

  const navigateBack = () => {
    const routeModule = moduleName?.toLowerCase().replace(/\s+/g, "");
    const routeMenu = menuName?.toLowerCase().replace(/\s+/g, "");
    navigate({ to: `/erp/${routeModule}/${routeMenu}/${screenCode}` });
  };

  const handleExpandAll = () => setActiveKeys(ALL_KEYS);
  const handleCollapseAll = () => setActiveKeys([]);

  // Debug logging for navigation issues
  useEffect(() => {
    console.log("Navigation state changed:", {
      isPushPO,
      id,
      mode,
      screenCode,
      refScreenCode,
      screenId: localStorage.getItem("selectedScreenId"),
      isInitialLoad,
      hasLoadedEditData,
      hasReceivedInitialFieldChange,
      settingsOptions: settingOptions,
      grnNumber: form.getFieldValue("grnNumber"),
      grnSettingID: form.getFieldValue("grnSettingID"),
    });
  }, [
    isPushPO,
    id,
    mode,
    screenCode,
    refScreenCode,
    isInitialLoad,
    hasLoadedEditData,
    hasReceivedInitialFieldChange,
    settingOptions,
    form,
  ]);

  // Cleanup effect
  useEffect(() => {
    return () => {
      isApplyingServerResponseRef.current = false;
    };
  }, []);

  if (isLoading) return <Spin spinning />;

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
        onClear={() => {
          form.resetFields();
          setGrnDetails([]);
          setGrnData(null);
          setIsInitialLoad(true);
          setHasReceivedInitialFieldChange(false);
          queryClient.invalidateQueries({
            queryKey: ["grn-init-with-data", id, token],
          });
          const routeModule = moduleName?.toLowerCase().replace(/\s+/g, "");
          const routeMenu = menuName?.toLowerCase().replace(/\s+/g, "");

          if (isPushPO) {
            navigate({
              to: `/erp/${routeModule}/${routeMenu}/${screenCode}/grn`,
              search: () => ({ id, mode }), // wipe the id param
              replace: true,
            });
          } else {
            const id = 0;
            navigate({
              to: `/erp/${routeModule}/${routeMenu}/${screenCode}/add`,
              search: () => ({ id, mode }), // wipe the id param
              replace: true,
            });
          }
        }}
        //modified by shifa 27092025
        onDelete={() => {
          Modal.confirm({
            title: "Delete GRN",
            content: "Are you sure you want to delete this GRN?",
            okText: "Yes, Delete",
            cancelText: "Cancel",
            async onOk() {
              try {
                const employeeCode = form.getFieldValue("grnid");
                const res: any = await GrnService.remove(employeeCode, token);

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
        }}
        onExpandAll={handleExpandAll}
        onCollapseAll={handleCollapseAll}
        onClose={navigateBack}
      />
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        onValuesChange={handleValuesChange}
        onFinishFailed={(errorInfo) => {}}
        autoComplete="off"
      >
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
          <Panel header="Goods Received Note" key="1">
            <Row gutter={[16, 16]}>
              {/* Hidden form fields */}
              <Form.Item name="rowVersion" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="grnid" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="status" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="grnUnitPriceLC" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="grnUnitPrice" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="grnTaxID" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="grnTaxRate" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="grnDiscounPercentage" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="poDetailID" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="poNumber" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="poid" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="grnStatus" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="isConverted" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="costCenterID" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="grnPendingPOQty" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="grnCurrencyRate" hidden>
                <Input />
              </Form.Item>

              <Col span={8}>
                <div className="formGroup">
                  <span className="formLabel">GRN Code</span>
                  <Form.Item name="grnNumber" noStyle>
                    <Input readOnly className="formInput" />
                  </Form.Item>
                </div>
              </Col>
              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Supplier</label>
                  <Form.Item
                    name="grnSupplierID"
                    rules={[{ required: true }]}
                    noStyle
                  >
                    <Select
                      showSearch={false}
                      open={false}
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
                  <label className="formLabel">Settings</label>
                  {settingOptions.length > 0 && (
                    <Form.Item
                      name="grnSettingID"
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
                      disabled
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
              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Date</label>
                  <Form.Item name="grnDate" noStyle>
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
                  <Form.Item name="grnRemarks" noStyle>
                    <Input className="formInput" />
                  </Form.Item>
                </div>
              </Col>
            </Row>
          </Panel>
        </Collapse>
        <Tabs className="employee-tabs" defaultActiveKey="1">
          <TabPane tab="Item Details" key="1">
            <style>{getGridStyles(theme)}</style>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                height: "400px",
              }}
            >
              <div style={{ flex: 1, overflowY: "auto" }}>
                <AntTable
                  key={`table-${tableData.length}-${tableData.map((r) => r.key).join("-")}`}
                  columns={table.getAllColumns().map((column) => ({
                    title: column.columnDef.header as string,
                    dataIndex: column.id,
                    key: column.id,
                    width:
                      (column.columnDef.meta as MyColumnMeta)?.style?.width ||
                      column.columnDef.size,
                    render: (_: any, row: GRNDetails, index: number) =>
                      typeof column.columnDef.cell === "function"
                        ? column.columnDef.cell({
                            row: { ...row, index, original: row },
                          } as any)
                        : null,
                  }))}
                  dataSource={tableData}
                  pagination={false}
                  rowKey="key"
                  className={`erp-ant-table-compact ${
                    theme === "dark" ? "erp-ant-table-dark" : ""
                  }`}
                  scroll={{ y: 0 }}
                  sticky
                />
              </div>
              <div
                style={{
                  marginTop: 8,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: 8,
                  marginBottom: 16,
                }}
              >
                {[
                  {
                    label: "Sub Total Amount",
                    name: "grnSubTotal",
                    readOnly: true,
                  },
                  { label: "Discount Amount", name: "grnDiscount" },
                  { label: "Tax Amount", name: "grnTaxAmount" },
                  {
                    label: "Total Net Amount",
                    name: "grnNetTotal",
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
      </Form>
    </div>
  );
};

export default GrnForm;
