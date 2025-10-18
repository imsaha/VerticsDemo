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
  Space,
  DatePicker,
  Card,
  Table as AntTable,
} from "antd";
import { MinusOutlined, PlusOutlined } from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { InitDataType, ItemMasterService, ItemMasterData,ItemDetails } from "../../../hooks/Inventory/ItemMasterService";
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
import Toolbar from "../../../layouts/Toolbar";
import usePermissions from "../../../hooks/usePermissions";
import { useModules } from "../../../hooks/useModules";
import { useAppSelector } from "../../../hooks/redux";
import { Messages } from "../../../components/Messages/Messages";
import { getGridStyles } from "../../../styles/erpGridStyles";
import { useRouterState } from "@tanstack/react-router";
import AuditHistoryModal from "../../../components/History/AuditHistoryModal";

const { Panel } = Collapse;
const { TabPane } = Tabs;

interface FormProps {
  refpurchaseScreenCode?: string;
}

interface MyColumnMeta {
  style?: React.CSSProperties;
}
interface TimesheetData {
  master: ItemMasterData;
  itemUnitConversionDetailsData: ItemDetails[];
}

const ItemMasterForm: React.FC<FormProps> = ({ refpurchaseScreenCode }) => {
  const token = localStorage.getItem("token") ?? "";
  const [form] = Form.useForm();
  const [timesheetDetails, setTimesheetDetails] = useState<ItemDetails[]>([]);
  const [timesheetData, setTimesheetData] = useState<TimesheetData | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [rowErrors, setRowErrors] = useState<Record<string, string[]>>({});
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [activeKeys, setActiveKeys] = useState<string[]>(["1"]);
  const [defaultsInitialized, setDefaultsInitialized] = useState({
    currency: false,
    unit: false,
    warehouse: false,
    tax: false,
    setting: false,
    formReady: false,
  });

  const initialized = useRef(false);
  const fieldChangedFields = [
    "itemID",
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

  const buildRoute = () => {
    const routeModule = moduleName?.toLowerCase().replace(/\s+/g, "");
    const routeMenu = menuName?.toLowerCase().replace(/\s+/g, "");
    return `/erp/${routeModule}/${routeMenu}/${screenCode}`;
  };

  const { id, mode } = search as {
    id?: number;
    mode?: "EDIT" | "VIEW";
  };

  // Screen ID handling
  const { data: modules } = useModules();
  const screenId = useMemo(() => {
    if (isPushPurchaseOrder) {
      const refScreenId = ItemMasterService.getScreenIdByCode(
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
      const init = await ItemMasterService.fetchItemMasterInitialize(token);
      const response =
        id && !isPushPurchaseOrder
          ? await ItemMasterService.getById(id, token)
          : null;
      return { init, response };
    },
    enabled: !!token,
  });

  // Helper functions
  const generateSimpleKey = () =>
    Date.now().toString() + Math.random().toString(36).substring(2, 8);

  const getEmptyMasterData = (): ItemMasterData => ({
    tenantID: 0,
    createdUser: 0,
    modifiedUser: 0,
    createdDate: new Date().toISOString(),
    modifiedDate: new Date().toISOString(),
    rowVersion: "",
    itemID: 0,
    itemCode: "",
    itemName: "",
    brandID: null,
    unitID: null,
    itemType: "",
    taxID: null,
    itemGroupID: null,
    itemCategoryID: null,
    itemSubCategoryID: null,
    itemDepartmentID: null,
    supplierId: null,
    itemPrice: null,
    itemCost: null,
    barcode: "",
  });

  const navigateBack = () => {
    const routeModule = moduleName?.toLowerCase().replace(/\s+/g, "");
    const routeMenu = menuName?.toLowerCase().replace(/\s+/g, "");
    navigate({ to: `/erp/${routeModule}/${routeMenu}/${screenCode}` });
  };

  // Watch master itemCost and itemPrice for calculations
  const masterItemCost = Form.useWatch("itemCost", form);
  const masterItemPrice = Form.useWatch("itemPrice", form);

  // Calculate conversion prices and costs when master values or conversion factor changes
  const calculateConversionValues = (conversionFactor: number) => {
    if (!conversionFactor || conversionFactor <= 0) return { price: 0, cost: 0 };

    const calculatedPrice = masterItemPrice ? masterItemPrice * conversionFactor : 0;
    const calculatedCost = masterItemCost ? masterItemCost * conversionFactor : 0;

    return {
      price: Number(calculatedPrice.toFixed(2)),
      cost: Number(calculatedCost.toFixed(2))
    };
  };

  // Update all rows when master cost/price changes
  useEffect(() => {
    if (isInitialLoad || (!masterItemCost && !masterItemPrice)) return;

    setTimesheetDetails(prev =>
      prev.map(row => {
        if (row.conversionFactor && row.conversionFactor > 0) {
          const calculated = calculateConversionValues(row.conversionFactor);
          return {
            ...row,
            conversionPrice: calculated.price,
            conversionCost: calculated.cost
          };
        }
        return row;
      })
    );
  }, [masterItemCost, masterItemPrice, isInitialLoad]);

  // Reset when route changes (new record)
  useEffect(() => {
    setIsInitialLoad(true);
    setTimesheetDetails([]); // clear grid
    form.resetFields();
    queryClient.invalidateQueries({
      queryKey: ["purchase-init-with-data", id, token],
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routerState.location]);

  // Combined initialization and field change handling
  useEffect(() => {
    if (!data || !defaultData || !isInitialLoad) return;

    const { init, response } = data;
    const entity = response?.data;

    if (isPushPurchaseOrder) {
      const newMaster = {
        ...getEmptyMasterData(),
        itemCode: defaultData?.autoDocumentNo,
        itemID: id ?? 0,
      };

      setTimesheetData({ master: newMaster, itemUnitConversionDetailsData: [] });
      form.setFieldsValue({
        ...newMaster,
      });

      setTimeout(() => {
        const values = form.getFieldsValue();
        handleValuesChange(
          { itemID: newMaster.itemID },
          { ...values, ...newMaster }
        );
        setIsInitialLoad(false);
      }, 0);
      return;
    }

    if (entity?.master) {
      const sanitizedDetails = (entity.itemUnitConversionDetailsData || []).map(
        (item: any) => ({
          ...item,
          key: generateSimpleKey(),
          unitID: item.unitID ?? 0,
        })
      );

      const masterWithNormalizedIncentive = {
        ...entity.master,
        totalIncentiveOTHour:
          entity.master.totalIncentiveOTHour ?? entity.master.totalincentiveOTHour ?? 0,
      };

      const updatedEntity: TimesheetData = {
        master: masterWithNormalizedIncentive,
        itemUnitConversionDetailsData: sanitizedDetails,
      };

      setTimesheetData(updatedEntity);
      setTimesheetDetails(sanitizedDetails);

      setTimeout(() => {
        form.setFieldsValue({
          ...updatedEntity.master,
        });
        setIsInitialLoad(false);
      }, 0);

      return;
    }

    if (init) {
      const newMaster = {
        ...getEmptyMasterData(),
        itemCode: defaultData?.autoDocumentNo,
      };

      setTimesheetData({ master: newMaster, itemUnitConversionDetailsData: [] });
      form.setFieldsValue({ ...newMaster });
      setIsInitialLoad(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, isPushPurchaseOrder, defaultData, form]);

  // Prepare options
  const initData = (data?.init ?? {}) as InitDataType;

  const brandOptions = useMemo(
    () =>
      (initData?.itemBrand ?? []).map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [initData?.itemBrand]
  );

  const unitOptions = useMemo(
    () =>
      (initData?.unit ?? []).map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [initData?.unit]
  );

  const itemTypeOptions = useMemo(
    () =>
      (initData?.itemType ?? []).map((item) => ({
        label: item.name,
        value: item.code,
      })),
    [initData?.itemType]
  );

  const taxOptions = useMemo(
    () =>
      (initData?.tax ?? []).map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [initData?.tax]
  );

  const departmentOptions = useMemo(
    () =>
      (initData?.itemdepartment ?? []).map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [initData?.itemdepartment]
  );

  const groupOptions = useMemo(
    () =>
      (initData?.itemgroup ?? []).map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [initData?.itemgroup]
  );

  const supplierOptions = useMemo(
    () =>
      (initData?.supplier ?? []).map((item) => ({
        code: item.code,
        label: item.name,
        value: item.id,
      })),
    [initData?.supplier]
  );

  const categoryOptions = useMemo(
    () =>
      (initData?.itemCategory ?? []).map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [initData?.itemCategory]
  );

  const filteredSubcategoryOptions = useMemo(() => {
    if (!selectedCategory) {
      return (initData?.itemsubCategory ?? []).map((item) => ({
        label: item.name,
        value: item.id,
      }));
    }

    return (initData?.itemsubCategory ?? [])
      .filter((item) => item.dependID === selectedCategory)
      .map((item) => ({
        label: item.name,
        value: item.id,
      }));
  }, [initData?.itemsubCategory, selectedCategory]);

  // Initialize defaults for new records (no server data)
  useEffect(() => {
    if (!timesheetData || !initData || (id && !isPushPurchaseOrder)) return;

    const defaults: any = {};
    let updatedDefaults = { ...defaultsInitialized };

    if (Object.keys(defaults).length > 0 && !id) {
      form.setFieldsValue(defaults);
      setTimesheetData((prev) =>
        prev ? { ...prev, master: { ...prev.master, ...defaults } } : prev
      );
      setDefaultsInitialized(updatedDefaults);
    }

    if (!initialized.current) initialized.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    initData,
    timesheetData,
    defaultData,
    form,
    defaultsInitialized,
    id,
    isPushPurchaseOrder,
  ]);

  // Field change handler
  const handleValuesChange = (
    changedValues: any,
    allValues: any,
    patchedEntity?: ItemDetails[]
  ) => {
    const fieldName = Object.keys(changedValues)[0];
    const newValue = changedValues[fieldName];

    // Update local master in state
    setTimesheetData((prev) =>
      prev ? { ...prev, master: { ...prev.master, ...changedValues } } : prev
    );

    if (!fieldChangedFields.includes(fieldName)) return;

    const currentFormValues = form.getFieldsValue();
    const completeMaster = {
      ...timesheetData?.master,
      ...currentFormValues,
      ...changedValues,
    };

    const baseEntity = {
      ...timesheetData,
      master: completeMaster,
      itemUnitConversionDetailsData:
        patchedEntity || timesheetData?.itemUnitConversionDetailsData || [],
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
    mutationFn: (payload: any) => ItemMasterService.fieldChanged(payload, token),
    onSuccess: (res) => {
      if (!res?.entity) {
        return showErrorPopup(
          "Failed to update field",
          res?.message || "No entity returned."
        );
      }

      const updatedEntity = {
        ...res.entity,
        itemUnitConversionDetailsData: (res.entity.itemUnitConversionDetailsData || []).map(
          (item: any) => ({
            ...item,
            key: generateSimpleKey(),
          })
        ),
      };

      updatedEntity.master = {
        ...updatedEntity.master,
        totalIncentiveOTHour:
          updatedEntity.master.totalIncentiveOTHour ??
          updatedEntity.master.totalincentiveOTHour ??
          0,
      };

      setTimesheetData(updatedEntity);
      setTimesheetDetails(updatedEntity.itemUnitConversionDetailsData || []);

      form.setFieldsValue({
        ...updatedEntity.master,
        itemUnitConversionDetailsData: updatedEntity.itemUnitConversionDetailsData || [],
      });

      queryClient.setQueryData(
        ["purchase-init-with-data", id, token],
        (old: any) => ({
          ...old,
          response: { ...old?.response, data: updatedEntity },
        })
      );
    },
    onError: (error) => {
      console.error("Field change failed:", error);
      showErrorPopup("Something went wrong while updating field.");
    },
  });

  // Table row management
  const createNewRow = (): ItemDetails => ({
    key: generateSimpleKey(),
    itemUnitConversionID: 0,
    itemID: 0,
    unitID: null,
    conversionFactor: 0,
    conversionCost: 0,
    conversionPrice: 0,
    unitType: "",
    unitBarcode: "",
    isActive: true,
  });

  useEffect(() => {
    if (timesheetDetails.length === 0 && !isInitialLoad) {
      setTimesheetDetails([createNewRow()]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timesheetDetails.length, isInitialLoad]);

  const activePurchaseOrderDetails = timesheetDetails.filter(
    (row, index, self) =>
      row.isActive === true &&
      index === self.findIndex((r) => r.key === row.key)
  );

  const tableData =
    activePurchaseOrderDetails.length > 0
      ? activePurchaseOrderDetails
      : [createNewRow()];

  const handleAddRow = () => {
    setTimesheetDetails((prev) => [...prev, createNewRow()]);
  };

  const handleRemoveRow = (key: string | number) => {
    setTimesheetDetails((prev) =>
      prev.map((row) => (row.key === key ? { ...row, isActive: false } : row))
    );

    if (fieldChangedFields.includes("isActive")) {
      const updatedDetails = timesheetDetails.map((row) =>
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

  const updateRowField = (
    key: string | number,
    updates: Partial<ItemDetails>
  ) => {
    setTimesheetDetails((prev) => {
      let updatedDetails = prev.map((row) =>
        row.key === key ? { ...row, ...updates } : row
      );

      // Auto-calculate conversionPrice and conversionCost when conversionFactor changes
      if (updates.conversionFactor !== undefined) {
        const calculated = calculateConversionValues(updates.conversionFactor);
        updatedDetails = updatedDetails.map(row =>
          row.key === key
            ? {
                ...row,
                ...updates,
                conversionPrice: calculated.price,
                conversionCost: calculated.cost
              }
            : row
        );
      }

      // Only trigger fieldChangeMutation for row-level fields
      const rowFieldsToTrack = [
        "isActive",
      ];
      const changedFields = Object.keys(updates).filter((f) =>
        rowFieldsToTrack.includes(f)
      );

      if (changedFields.length > 0) {
        const firstField = changedFields[0];
        const payload = {
          fieldName: firstField,
          newValue: String((updates as any)[firstField] ?? ""),
          entity: {
            master: timesheetData?.master,
            itemUnitConversionDetailsData: updatedDetails,
          },
          customeData: "row-level",
        };
        fieldChangeMutation.mutate(payload);
      }

      return updatedDetails;
    });
  };

  // Table columns definition
  const documentColumnsTanstack: ColumnDef<ItemDetails>[] = [
    {
      header: "#",
      accessorKey: "siNo",
      size: 8,
      cell: ({ row }) => row.index + 1,
      meta: { style: { width: "8px" } } as MyColumnMeta,
    },

    {
      header: "Unit",
      accessorKey: "unitID",
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        const filteredUnitOptions = unitOptions.filter(
          (opt) => opt.value !== masterUnitID
        );

        return (
          <Select
            style={{ width: "100%" }}
            value={row.original.unitID}
            onChange={(val) => updateRowField(rowKey, { unitID: val })}
            options={filteredUnitOptions}
            placeholder="Select Unit"
          />
        );
      },
    },

    {
      header: "Conversion Factor",
      accessorKey: "conversionFactor",
      size: 40,
      cell: ({ row }) => {
        const rowKey = row.original.key!;

        return (
          <InputNumber
            value={row.original.conversionFactor}
            style={{ width: "100%" }}
            min={0}
            precision={2}
            step={0.1}
            className={`form-inputs ${
              rowErrors[rowKey]?.includes("nhrs") ? "error-input" : ""
            }`}
            onChange={(val) => {
              const conversionFactor = val ?? 0;
              updateRowField(rowKey, { conversionFactor });
            }}
          />
        );
      },
      meta: { style: { width: "25px" } },
    },

    {
      header: "Conversion Price",
      accessorKey: "conversionPrice",
      size: 40,
      cell: ({ row }) => {
        const rowKey = row.original.key!;

        return (
          <InputNumber
            value={row.original.conversionPrice}
            style={{ width: "100%" }}
            min={0}
            precision={2}
            readOnly
            className="readonly-input"

          />
        );
      },
      meta: { style: { width: "25px" } },
    },

    {
      header: "Conversion Cost",
      accessorKey: "conversionCost",
      size: 40,
      cell: ({ row }) => {
        const rowKey = row.original.key!;

        return (
          <InputNumber
            value={row.original.conversionCost}
            style={{ width: "100%" }}
            min={0}
            precision={2}
            readOnly
            className="readonly-input"

          />
        );
      },
      meta: { style: { width: "25px" } },
    },

    {
      header: "Item Barcode",
      accessorKey: "unitBarcode",
      size: 120,
      cell: ({ row }) => {
        const rowKey = row.original.key!;

        return (
          <Input
            value={row.original.unitBarcode}
            style={{ width: "100%" }}
            className={`form-inputs ${
              rowErrors[rowKey]?.includes("unitBarcode") ? "error-input" : ""
            }`}
            onChange={(e) => {
              updateRowField(rowKey, { unitBarcode: e.target.value });
            }}
          />
        );
      },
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
    attendanceTypeCode: false
  });

  const table = useReactTable({
    data: tableData,
    columns: documentColumnsTanstack,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
  });

  // Save mutation
  const mutation = useMutation({
    mutationFn: (payload: TimesheetData) =>
      ItemMasterService.save(payload, token),
    onSuccess: (res: any) => {
      if (res && res.success) {
        showSuccessPopup(
          id ? Messages.updatedSuccess.title : Messages.savedSuccess.title,
          id ? Messages.updatedSuccess.message : Messages.savedSuccess.message
        );

        queryClient.invalidateQueries({ queryKey: ["employee-list"] });
        queryClient.invalidateQueries({
          queryKey: ["purchase-init-with-data", id, token],
        });

        const routeModule = moduleName?.toLowerCase().replace(/\s+/g, "");
        const routeMenu = menuName?.toLowerCase().replace(/\s+/g, "");

        if (refpurchaseScreenCode) {
          localStorage.setItem("currentModuleName", "Procurement");
          localStorage.setItem("currentMenuName", "Transaction");
          navigate({
            to: `/erp/procurement/transaction/${refpurchaseScreenCode.toLowerCase()}`,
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
    if (Object.keys(rowErrors).length > 0) {
      return;
    }

    const payload: TimesheetData = {
      master: {
        ...values,
      },
      itemUnitConversionDetailsData: timesheetDetails.map((doc) => ({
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
    const routeModule = moduleName?.toLowerCase().replace(/\s+/g, "");
    const routeMenu = menuName?.toLowerCase().replace(/\s+/g, "");

    navigate({
      to: `/erp/${routeModule}/${routeMenu}/${screenCode}/add`,
      search: () => ({}),
      replace: true,
    });
  };

  const handleDelete = async () => {
    const grvid =
      form.getFieldValue("timeSheetHeaderId") || form.getFieldValue("grvID");
    const res: any = await ItemMasterService.remove(grvid, token);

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
  };

  const masterUnitID = Form.useWatch("unitID", form);

  if (isLoading || isFetching) return <Spin spinning />;

  // Safe accessors for summary
  const fieldLabels: Record<string, string> = {
    brandID: "Brand Name",
    unitID: "Unit Name",
    taxID: "Tax Name",
    itemGroupID: "Item Group Name",
    itemCategoryID: "Item Category",
    itemSubCategoryID: "Item Sub Category",
    itemDepartmentID: "Department",
    supplierId: "Supplier"
  };

  return (
    <div className="employee-form-container">
      <Toolbar
        toolbarType={mode ?? "VIEW"}
        selectedRow={42}
        allowCreate={permission?.canAdd}
        allowUpdate={permission?.canEdit}
        allowDelete={permission?.canDelete}
        totalAttachments={3}
        allowPost
        allowPrint
        onSave={() => form.submit()}
        onHistory={() => setShowHistory(true)}
        onClear={() => {
          form.resetFields();
          navigate({
            to: `${buildRoute()}/add`,
            search: () => ({}),
            replace: true,
          });
        }}
        onDelete={async () => {
          const itemCode = form.getFieldValue("itemID");
          const res: any = await ItemMasterService.remove(itemCode, token);
          if (res && res.success) {
            showSuccessPopup(
              Messages.deletedSuccess.title,
              Messages.deletedSuccess.message
            );
            navigateBack();
          }
          else {
            showErrorPopup(Messages.deletedError.title, res.message + " " + (res.details ?? ""));
          }
        }}
        onExpandAll={handleExpandAll}
        onCollapseAll={handleCollapseAll}
        onClose={navigateBack}
      />

      <AuditHistoryModal
        open={showHistory}
        onClose={() => setShowHistory(false)}
        screenId={screenId ?? ""}
        transactionId={id}
        token={token}
      />

      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        onValuesChange={(changed, all) => handleValuesChange(changed, all)}
        onFinishFailed={({ errorFields }) => {
          const errors = errorFields.map((field) => {
            const fieldName = String(field.name[0]);
            const label = fieldLabels[fieldName] || fieldName;

            return field.errors
              .map((err) => {
                return err.replace(fieldName, label);
              })
              .join(", ");
          });

          if (errors.length > 0) {
            showErrorPopup("Validation Error", errors.join("\n"));
          } else {
            showErrorPopup(
              "Validation Error",
              "Please fix the highlighted fields."
            );
          }
        }}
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
          <Panel header="Item Basic Form" key="1">
            <Row gutter={[16, 16]}>
              <Form.Item name="rowVersion" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="itemID" hidden>
                <Input />
              </Form.Item>

              <Col span={8}>
                <div className="formGroup">
                  <span className="formLabel">Item Code</span>
                  <Form.Item name="itemCode" noStyle>
                    <Input
                      readOnly
                      className="formInput"
                      placeholder="Auto-generated item code"
                    />
                  </Form.Item>
                </div>
              </Col>

              <Col span={16}>
                <div className="formGroup">
                  <label className="formLabel">Item Name</label>
                  <Form.Item name="itemName" noStyle rules={[{ required: true }]}>
                    <Input className="formInput" placeholder="Enter Item Name" />
                  </Form.Item>
                </div>
              </Col>

              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Unit</label>
                  <Form.Item
                    name="unitID"
                    rules={[{ required: true }]}
                    noStyle
                  >
                    <Select
                      options={unitOptions}
                      placeholder="Select Unit"
                      className="formSelect"
                    />
                  </Form.Item>
                </div>
              </Col>

              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Item Type</label>
                  <Form.Item
                    name="itemType"
                    rules={[{ required: true }]}
                    noStyle
                  >
                    <Select
                      options={itemTypeOptions}
                      placeholder="Select Item Type"
                      className="formSelect"
                    />
                  </Form.Item>
                </div>
              </Col>

              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Brand</label>
                  <Form.Item
                    name="brandID"
                    rules={[{ required: true }]}
                    noStyle
                  >
                    <Select
                      options={brandOptions}
                      placeholder="Select Brand"
                      className="formSelect"
                    />
                  </Form.Item>
                </div>
              </Col>
            </Row>
          </Panel>

          <Panel header="Item Master Form" key="1">
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Department</label>
                  <Form.Item
                    name="itemDepartmentID"
                    rules={[{ required: true }]}
                    noStyle
                  >
                    <Select
                      options={departmentOptions}
                      placeholder="Select Department"
                      className="formSelect"
                    />
                  </Form.Item>
                </div>
              </Col>

              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Category</label>
                  <Form.Item
                    name="itemCategoryID"
                    rules={[{ required: true }]}
                    noStyle
                  >
                    <Select
                      options={categoryOptions}
                      placeholder="Select Category"
                      className="formSelect"
                      onChange={(value) => {
                        setSelectedCategory(value);
                        form.setFieldsValue({ itemSubCategoryID: undefined });
                      }}
                    />
                  </Form.Item>
                </div>
              </Col>

              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Sub Category</label>
                  <Form.Item
                    name="itemSubCategoryID"
                    rules={[{ required: true, message: "Please select a sub category" }]}
                    noStyle
                  >
                    <Select
                      options={filteredSubcategoryOptions}
                      placeholder="Select Sub Category"
                      className="formSelect"
                    />
                  </Form.Item>
                </div>
              </Col>

              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Item Group</label>
                  <Form.Item
                    name="itemGroupID"
                    rules={[{ required: true }]}
                    noStyle
                  >
                    <Select
                      options={groupOptions}
                      placeholder="Select Item Group"
                      className="formSelect"
                    />
                  </Form.Item>
                </div>
              </Col>

              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Supplier</label>
                  <Form.Item
                    name="supplierId"
                    rules={[{ required: true }]}
                    noStyle
                  >
                    <Select
                      options={supplierOptions}
                      placeholder="Select Supplier"
                      className="formSelect"
                    />
                  </Form.Item>
                </div>
              </Col>

              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Tax</label>
                  <Form.Item
                    name="taxID"
                    rules={[{ required: true }]}
                    noStyle
                  >
                    <Select
                      options={taxOptions}
                      placeholder="Select Tax"
                      className="formSelect"
                    />
                  </Form.Item>
                </div>
              </Col>

              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Selling Price</label>
                  <Form.Item
                    name="itemPrice"
                    rules={[{ required: true }]}
                    noStyle
                  >
                    <InputNumber
                      className="formInput"
                      placeholder="Enter Selling Price"
                      style={{ width: "100%" }}
                      min={0}
                      precision={2}

                    />
                  </Form.Item>
                </div>
              </Col>

              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Item Cost</label>
                  <Form.Item
                    name="itemCost"
                    rules={[{ required: true }]}
                    noStyle
                  >
                    <InputNumber
                      className="formInput"
                      placeholder="Enter Item Cost"
                      style={{ width: "100%" }}
                      min={0}
                      precision={2}

                    />
                  </Form.Item>
                </div>
              </Col>
            </Row>
          </Panel>
        </Collapse>

        <Tabs className="employee-tabs" defaultActiveKey="1">
          <TabPane tab="Item Additional Details" key="1">
            <Col span={24}>
              <style>{getGridStyles(theme)}</style>
              <div
                style={{
                  height: "450px",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div style={{ flex: 1, overflow: "auto" }}>
                  <AntTable
                    columns={table
                      .getAllColumns()
                      .filter((column) => column.getIsVisible())
                      .map((column) => ({
                        title: column.columnDef.header as string,
                        dataIndex: column.id,
                        key: column.id,
                        width:
                          (column.columnDef.meta as MyColumnMeta)?.style
                            ?.width || column.columnDef.size,
                        render: (_: any, row: ItemDetails, index: number) =>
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
                  />
                </div>
              </div>
            </Col>
          </TabPane>
        </Tabs>
      </Form>
    </div>
  );
};

export default ItemMasterForm;