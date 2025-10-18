import React, { useEffect, useState, useMemo, useRef } from "react";
import {
  Form,
  Input,
  Select,
  DatePicker,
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
  PurchaseOrderDetails,
  PurchaseOrderMaster,
  PurchaseOrderService,
} from "../../../hooks/Purchase/PurchaseOrderService";
import { useLoadDefaultData } from "../../../hooks/loadDefaultdata";
import {

  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  ColumnDef,
  VisibilityState
} from "@tanstack/react-table";

import {
  showSuccessPopup,
  showErrorPopup,
  showErrorsSequentially,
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
const { TextArea } = Input;
const { Panel } = Collapse;
const { TabPane } = Tabs;
interface Item {
  id: number;
  name: string;
  code: string; 
}
type FormProps = {
  refpurchaseScreenCode?: string;
};

interface MyColumnMeta {
  style?: React.CSSProperties;
}

interface PurchaseOrderData {
  master: PurchaseOrderMaster;
  purchaseOrderDetail: PurchaseOrderDetails[];
}

const PurchaseOrderForm: React.FC<FormProps> = ({ refpurchaseScreenCode }) => {


  const token = localStorage.getItem("token") ?? "";
  const [form] = Form.useForm();
  const [PurchaseOrderDetails, setPurchaseOrderDetails] = useState<any[]>([]);
  const [PurchaseOrderData, setPurchaseOrderData] = useState<PurchaseOrderData | null>(null);
  const [rowErrors, setRowErrors] = useState<Record<string, string[]>>({});
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const navigate = useNavigate();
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

  const { moduleName, menuName, screenCode } = params as {
    moduleName?: string;
    menuName?: string;
    screenCode: string;
  };
  const { id, mode, supplierId } = search as {
    id?: number;
    mode?: "EDIT" | "VIEW";
    supplierId?: number;
  };
  const { data: modules } = useModules();
  if (isPushPurchaseOrder) {
    const refScreenid = PurchaseOrderService.getScreenIdByCode(
      modules ?? [],
      refpurchaseScreenCode ?? screenCode
    );

    localStorage.setItem("selectedScreenId", String(refScreenid));
  }
  const screenId = localStorage.getItem("selectedScreenId");

  

  const { loadData: defaultData, loading: loadingDefaults } =
    useLoadDefaultData(screenId);

  

  const { getScreenPermission } = usePermissions();
  const permission = getScreenPermission(screenCode);
  const [activeKeys, setActiveKeys] = useState<string[]>(["1"]);
  const ALL_KEYS = ["1"];

  const generateSimpleKey = () =>
    Date.now().toString() + Math.random().toString(36).substring(2, 8);




  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ["material-init-with-data", id, token],
    queryFn: async () => {
      const init = await PurchaseOrderService.fetchPurchaseOrderInitialize(token);

      const response = id ? await PurchaseOrderService.getById(id, token) : null;
      return { init, response };
    },
    enabled: !!token,
  });

  useEffect(() => {
    if (!isInitialLoad) return;
    if (!data) return;

    

    const { init, response } = data;
    const entity = response?.data;



    if (isPushPurchaseOrder) {
      const defaultRFQNo = defaultData?.autoDocumentNo ?? "";

      // Set form value for Push Job Order
      form.setFieldsValue({
        poNumber: defaultRFQNo,
      });

      // If we already have entity data, store it
      if (entity?.master) {
        setPurchaseOrderData({
          ...entity,
          master: {
            ...entity.master,
            poNumber: defaultRFQNo,
          },
        });
      }

      return;
    }

    // Edit mode
    if (entity?.master) {
      

      setPurchaseOrderData(entity);

      const sanitizedDetails = (entity.purchaseOrderDetail || []).map(
        (item: { purchaseOrderDetail: any }, index: number) => ({
          ...item,
          key: generateSimpleKey(),
        })
      );

      

      setPurchaseOrderDetails(sanitizedDetails);

      form.setFieldsValue({
        ...entity.master,
        poDate: entity.master.poDate ? dayjs(entity.master.poDate) : null,
        purchaseOrderDetail: sanitizedDetails,
        poNumber: entity.master.poNumber ?? defaultData?.autoDocumentNo ?? "",
        currencyId: entity.master.currencyId ?? defaultData?.defaultCurrencyCode ?? "",
      });
    }
    // Create mode
    else if (init) {
      

      setPurchaseOrderData({
        master: {
          ...getEmptyMasterData(),
          poNumber: defaultData?.autoDocumentNo ?? "",
          currencyId: defaultData?.defaultCurrencyCode ?? "",

        },
        purchaseOrderDetail: [],
      });

      form.setFieldsValue({
        poNumber: defaultData?.autoDocumentNo ?? "",
        poDate: dayjs(),
        currencyId: defaultData?.defaultCurrencyCode ?? "",
      });
    }
  }, [data, isPushPurchaseOrder, defaultData, form, isInitialLoad]);


  useEffect(() => {
    if (isPushPurchaseOrder && isInitialLoad) {
      setPurchaseOrderData({
        master: {
          ...getEmptyMasterData(),
          poRequestId: id ?? 0,
        },
        purchaseOrderDetail: [],

      });

      // setIsInitialLoad(false);
      form.setFieldsValue({
        poRequestId: id ?? 0,

      });
    }
  }, [data, isPushPurchaseOrder, defaultData, id, isInitialLoad]);
  //assign new invoice number if ispushinvoice
  if (isPushPurchaseOrder) {
    const defaultInvoiceNo = defaultData?.autoDocumentNo ?? "";
    form.setFieldsValue({
      poNumber: defaultInvoiceNo,
    });
    if (PurchaseOrderData && PurchaseOrderData.master) {
      PurchaseOrderData.master.poNumber = defaultInvoiceNo;
    }
  }
  useEffect(() => {
    if (
      isPushPurchaseOrder &&
      isInitialLoad &&
      PurchaseOrderData?.master?.poRequestId
    ) {
      handleValuesChange(
        { poRequestId: PurchaseOrderData.master.poRequestId },
        form.getFieldsValue()
      );
      setIsInitialLoad(false); //  Only run once
    }
  }, [isPushPurchaseOrder, isInitialLoad, PurchaseOrderData?.master]);





  const fieldChangedFields = [
    //"poSupplierID",
    "poRequestId",
    "currencyId",
    "poQty",
    "poUnitPrice",
    "poDiscounPercentage",
    "isActive"
    // "unitPriceLC"
  ];



  const getEmptyMasterData = (): PurchaseOrderMaster => ({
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
    poid: 0,
    poNumber: "",
    poDate: new Date().toISOString(),
    poSettingID: 0,
    poRemarks: "",
    poSupplierID: 0,
    poCurrencyRate: 0,
    poStatus: 0,
    isConverted: false,
    poSubTotal: 0,
    poDiscount: 0,
    poTaxAmount: 0,
    poNetTotal: 0,
    pomrNo: "",
    poRequestId: 0,
    poShipmentStatus: 0,

  });

  //After Success Navigate

  const navigateBack = () => {
    const routeModule = moduleName?.toLowerCase().replace(/\s+/g, "");
    const routeMenu = menuName?.toLowerCase().replace(/\s+/g, "");
    navigate({ to: `/erp/${routeModule}/${routeMenu}/${screenCode}` });
  };

  //Toolbar expand/collapse handlers
  const handleExpandAll = () => setActiveKeys(ALL_KEYS);
  const handleCollapseAll = () => setActiveKeys([]);


  //Get Inital Data Fetch Select Option In Items,Currency Tax,supplier,Warehouse

  const initData = (data?.init ?? {}) as InitDataType;

  const itemsWithCode = (initData?.item ?? []) as {
    id: any;
    name: string;
    code: string;
  }[];

  const ItemOptionOptions = itemsWithCode.map((item) => ({
    label: `${item.code} - ${item.name.trim()}`, // visible text
    value: item.id.toString(),                   // unique id
    code: item.code,
    name: item.name.trim(),
    id: item.id,
  }));


  const unitOptions = useMemo(() =>
    (initData?.itemUnit ?? []).map((item) => ({ label: item.unitName, value: item.unitID, itemID: item.itemID, unitType: item.unitType })),
    [initData?.itemUnit]);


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

  const taxOptions = (initData?.tax ?? []).map(
    (item: { name: any; id: any }) => ({
      label: item.name,
      value: item.id,
    })
  );
  //Scrren ID Base Get Scrren Option Value

  const screenIdNumber = Number(screenId); // ensure it's a number
  const settingOptions = (initData?.setting ?? [])
    .filter((item: { dependID: number }) => item.dependID === screenIdNumber)
    .map((item: { name: string; id: number }) => ({
      label: item.name,
      value: item.id,
    }));


  //Select Option From default First Option Show
  useEffect(() => {
    if (!initData) return;

    const defaultValues = {
      unitId: 0,
      warehouseId: warehouseOptions[0]?.value ?? null,
      taxId: taxOptions[0]?.value ?? null,

    };

    form.setFieldsValue(defaultValues);


  }, [initData, form]);


  const currencyInitialized = useRef(false);

  useEffect(() => {
    if (currencyInitialized.current) return;
    if (!currencyOptions?.length || !PurchaseOrderData) return;

    const defaultCurrency = defaultData?.defaultCurrencyCode || currencyOptions[0].value;
    form.setFieldsValue({ currencyId: defaultCurrency });

    setPurchaseOrderData(prev => prev ? {
      ...prev,
      master: { ...prev.master, currencyId: defaultCurrency },
    } : prev);

    const allValues = form.getFieldsValue();
    handleValuesChange({ currencyId: defaultCurrency }, allValues);

    currencyInitialized.current = true;
  }, [currencyOptions, defaultData, PurchaseOrderData, form]);



  useEffect(() => {
    // Default PO Setting
    if (settingOptions.length > 0 && PurchaseOrderData?.master?.poSettingID === 0) {
      const poSettingID = settingOptions[0].value;
      setPurchaseOrderData((prev) =>
        prev
          ? { ...prev, master: { ...prev.master, poSettingID } }
          : prev
      );
      form.setFieldsValue({ poSettingID });
    }

    // Default Currency

  }, [
    settingOptions,

    PurchaseOrderData?.master?.poSettingID,

    form,
  ]);




  //Field Change Base Calculation in Transaction Table
  const handleValuesChange = (changedValues: any, allValues: any, patchedEntity?: PurchaseOrderDetails) => {
    const fieldName = Object.keys(changedValues)[0];
    const newValue = changedValues[fieldName];
    
    
    // Optimistic UI update
    setPurchaseOrderData((prev) =>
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

      const payload = patchedEntity ? {
        fieldName,
        newValue: newValue?.toString?.() ?? String(newValue),
        entity: {
          ...PurchaseOrderData,
          master: {
            ...PurchaseOrderData?.master,

          },
          purchaseOrderDetail: patchedEntity
        },
        customeData: "string",
      } : {
        fieldName,
        newValue: newValue?.toString?.() ?? String(newValue),
        entity: {
          ...PurchaseOrderData,
          master: {
            ...PurchaseOrderData?.master,
            ...changedValues,

          },

        },
        customeData: "string",
      };

      fieldChangeMutation.mutate(payload);
    }
  };

  const fieldChangeMutation = useMutation({
    mutationFn: (payload: any) =>
      PurchaseOrderService.fieldChanged(payload, token),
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
        purchaseOrderDetail: (
          res.entity.purchaseOrderDetail || []
        ).map((item: { key: any; poDetailID: any }, index: any) => ({
          ...item,
          key: generateSimpleKey(),
        })),
      };
      setPurchaseOrderData(sanitizedEntity);
      setPurchaseOrderDetails(sanitizedEntity.purchaseOrderDetail || []);

      // Update form with master fields + details
      form.setFieldsValue({
        ...updatedEntity.master,
        poDate: updatedEntity.master.poDate
          ? dayjs(updatedEntity.master.poDate)
          : null,
        purchaseOrderDetail: updatedEntity.purchaseOrderDetail || [],
        poid:
          updatedEntity.master.poid ??
          defaultData?.autoDocumentNo ??
          "",
      });

      // Keep cache in sync with fetch query key
      queryClient.setQueryData(["material-init-with-data", id], (old: any) => ({
        ...old,
        response: { ...old?.response, data: updatedEntity },
      }));
    },
    onError: (error) => {
      console.error("Field change failed:", error);
      showErrorPopup("Something went wrong while updating field.");
    },
  });


  //Tanstack Table Base Purchase Order Transation Table

  //Value Assign The Table
  const createNewRow = (): PurchaseOrderDetails => ({
    key: generateSimpleKey(),
    poid: form.getFieldValue("poid") || 0,
    poItemID: 0,
    poItemCode: "",
    poItemDesc: "",
    poUnitID: 0,
    poWarehouseID: defaultData?.defaultwarehouseCode,
    poTaxID: defaultData?.defaultTaxCode,             //  default first Tax
    poQty: 0,
    poUnitPriceLC: 0,
    poUnitPrice: 0,
    poTaxRate: 0,
    poTaxAmount: 0,
    poLineSubTotal: 0,
    poDiscounPercentage: 0,
    poDiscountAmount: 0,
    poLineTotal: 0,
    poRequestDetailId: 0,
    isActive: true,
  });

  // Add Dynamic Table Row
  const handleAddRow = () => {
    setPurchaseOrderDetails((prev) => [...prev, createNewRow()]);
  };

  //Remove Dynamic Table Row

  const handleRemoveRow = (key: string | number) => {
    setPurchaseOrderDetails((prev) =>
      prev.map((row) =>
        row.key === key
          ? { ...row, isActive: false } // mark deleted
          : row
      )

    );
    setPurchaseOrderDetails((prev) => {
      if (!prev) return prev;

      const updatedDetails = prev.map((row) =>
        row.key === key
          ? { ...row, isActive: false } // mark deleted
          : row
      )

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

      return updatedDetails;
    });

  };

  //Update The Dynamic Table Row
  const updateRowField = (key: string | number, field: string, value: any) => {
    setPurchaseOrderDetails((prev) => {
      if (!prev) return prev;

      const updatedDetails = prev.map((row) =>
        row.key === key ? { ...row, [field]: value } : row
      );

      // If the changed field is one of the trigger fields, pass updated copy
      if (fieldChangedFields.includes(field)) {
        const patchedEntity: any = [...updatedDetails]; // shallow copy of array

        

        const allValues = form.getFieldsValue();

        // Use patchedEntity instead of relying on setState completion
        handleValuesChange(
          { [field]: value },
          { ...allValues, [field]: value },
          patchedEntity // <-- pass explicitly
        );
      }

      return updatedDetails;
    });
  };


  useEffect(() => {
    if (PurchaseOrderDetails.length === 0) {
      setPurchaseOrderDetails([
        {
          key: generateSimpleKey(),
          poid: form.getFieldValue("poid") || 0,
          poItemID: 0,
          poItemCode: "",

          poItemDesc: "",
          poUnitID: 0,        //  default first Unit
          poWarehouseID: defaultData?.defaultwarehouseCode, //  default first Warehouse
          poTaxID: defaultData?.defaultTaxCode,
          poQty: 0,
          poUnitPriceLC: 0,
          poUnitPrice: 0,

          poTaxRate: 0,
          poTaxAmount: 0,
          poLineSubTotal: 0,
          poDiscounPercentage: 0,
          poDiscountAmount: 0,
          poLineTotal: 0,
          poRequestDetailId: 0,
          isActive: true,
        },
      ]);
    }
  }, [PurchaseOrderDetails]);

  const activePurchaseOrderDetails = PurchaseOrderDetails.filter(
    (row) => row.isActive !== false
  );


  const tableData =
    activePurchaseOrderDetails.length > 0
      ? activePurchaseOrderDetails
      : [
        {
          key: generateSimpleKey(),
          poid: form.getFieldValue("poid") || 0,
          poItemID: 0,
          poItemCode: "",

          poItemDesc: "",
          poUnitID: 0,        //  default first Unit
          poWarehouseID: defaultData?.defaultwarehouseCode, //  default first Warehouse
          poTaxID: defaultData?.defaultTaxCode,
          poQty: 0,
          poUnitPriceLC: 0,
          poUnitPrice: 0,

          poTaxRate: 0,
          poTaxAmount: 0,
          poLineSubTotal: 0,
          poDiscounPercentage: 0,
          poDiscountAmount: 0,
          poLineTotal: 0,
          poRequestDetailId: 0,
          isActive: true,
        } as PurchaseOrderDetails,
      ];


  const documentColumnsTanstack: ColumnDef<PurchaseOrderDetails>[] = [
    {
      header: "SI No",
      accessorKey: "siNo",
      size: 5,
      cell: ({ row }) => row.index + 1,
      meta: { style: { width: "5px" } } as MyColumnMeta,
    },

    {
      id: "poItemID", //  Add an explicit ID
      header: "Item Code",
      accessorKey: "poItemID",
      size: 100,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <Input
            value={row.original.poItemCode || ""}
            style={{ width: "100%" }}
            onChange={(e) =>
              updateRowField(rowKey, "poItemCode", e.target.value)
            }
          />
        );
      },
      meta: { style: { width: "60px" } },
    },





    {
      header: "Description",
      accessorKey: "poItemDesc",
      size: 200,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          // <Input
          //   value={row.original.poItemDesc || ""}
          //   style={{ width: "100%" }}
          //   onChange={(e) =>
          //     updateRowField(rowKey, "poItemDesc", e.target.value)
          //   }
          // />
          <ItemAutoComplete
            value={row.original.poItemDesc}
            options={ItemOptionOptions} // [{id, code, name}]
            error={rowErrors[rowKey]?.includes("poItemCode")}
            onChange={(text) => {
              updateRowField(rowKey, "poItemCode", text);

              if (!text) {
                updateRowField(rowKey, "poItemID", 0);
                updateRowField(rowKey, "poItemDesc", "");
              }
            }}
            onSelect={(selected) => {
              updateRowField(rowKey, "poItemID", selected.id);
              updateRowField(rowKey, "poItemCode", selected.code);
              updateRowField(rowKey, "poItemDesc", selected.name);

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
                updateRowField(rowKey, "poUnitID", preferredUnit.value);

              } else {
                // Clear unit if no match
                updateRowField(rowKey, "poUnitID", undefined);

              }
            }}
          />
        );
      },
      meta: { style: { width: "120px" } },
    },


    {
      header: "WareHouse",
      accessorKey: "poWarehouseID",
      size: 30,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <Select
            style={{ width: "100%" }}
            placeholder="Select"
            value={row.original.poWarehouseID}  //  already ID, no fallback needed
            onChange={(val) => updateRowField(rowKey, "poWarehouseID", val)}
            options={warehouseOptions}
          />
        );
      },
      meta: { style: { width: "40px" } },
    },
    {
      header: "Unit",
      accessorKey: "poUnitID",
      size: 60,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        const itemID = row.original.poItemID;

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
            (u) => u.value === row.original.poUnitID && u.itemID === itemID
          ) ||
          unitOptions.find((u) => u.value === row.original.poUnitID); // fallback

        return (
          <Select
            key={itemID}
            style={{ width: "100%" }}
            placeholder="Select"
            labelInValue
            value={
              row.original.poUnitID
                ? { value: row.original.poUnitID, label: selectedUnit?.label }
                : undefined
            }
            onChange={(option) => {
              updateRowField(rowKey, "poUnitID", option?.value);
            }}
            options={unitOptionsForItem}
          />
        );
      },
      meta: { style: { width: "50px" } },
    },


    {
      header: "P.Qty",
      accessorKey: "poQty",
      size: 80,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <InputNumber
            value={row.original.poQty}
            style={{ width: "100%" }}
            min={1}
            className={`form-inputs ${rowErrors[rowKey]?.includes("poQty") ? "error-input" : ""}`}
            //onChange={(val) => updateRowField(rowKey, "poQty", val ?? 0)}
            onBlur={(e) => {
              const val = Number(e.target.value) || 0;
              updateRowField(rowKey, "poQty", val);
            }}
          />
        );
      },
      meta: { style: { width: "90px" } },
    },
    {
      header: "U.Price",
      accessorKey: "poUnitPrice",
      size: 80,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <InputNumber
            value={row.original.poUnitPrice}
            style={{ width: "100%" }}
            min={1}
            className={`form-inputs ${rowErrors[rowKey]?.includes("poUnitPrice") ? "error-input" : ""}`}
            // onChange={(val) => updateRowField(rowKey, "poUnitPrice", val ?? 0)}

            onBlur={(e) => {
              const val = Number(e.target.value) || 0;
              updateRowField(rowKey, "poUnitPrice", val);
            }}

          />
        );
      },
      meta: { style: { width: "40px" } },
    },
    {
      header: "L.C.Price",
      accessorKey: "poUnitPriceLC",
      size: 50,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <InputNumber
            value={row.original.poUnitPriceLC}
            style={{ width: "100%" }}
            readOnly
            min={1}
            className={`form-inputs ${rowErrors[rowKey]?.includes("poUnitPriceLC") ? "error-input" : ""}`}
            onChange={(val) => updateRowField(rowKey, "poUnitPriceLC", val ?? 0)}
          />
        );
      },
      meta: { style: { width: "40px" } },
    },


    {
      header: "Tax",
      accessorKey: "poTaxID",
      size: 60,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <Select
            style={{ width: "100%" }}
            placeholder="Select"
            value={row.original.poTaxID}  //  real ID, no 0
            onChange={(val) => updateRowField(rowKey, "poTaxID", val)}
            options={taxOptions}
          />
        );
      },
      meta: { style: { width: "50px" } },
    },

    // {
    //   header: "T.Rate",
    //   accessorKey: "poTaxRate",
    //   size: 80,
    //   cell: ({ row }) => {
    //     const rowKey = row.original.key!;
    //     return (
    //       <InputNumber
    //         value={row.original.poTaxRate}
    //         style={{ width: "100%" }}
    //         min={1}
    // className={`form-inputs ${rowErrors[rowKey]?.includes("poTaxRate") ? "error-input" : ""}`}
    //   onChange={(val) => updateRowField(rowKey, "poTaxRate", val ?? 0)}
    //       />
    //     );
    //   },
    //   meta: { style: { width: "40px" } },
    // },
    {
      header: "Tax.Amt",
      accessorKey: "poTaxAmount",
      size: 80,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <InputNumber
            value={row.original.poTaxAmount}
            style={{ width: "100%" }}
            min={1}
            readOnly
            className={`form-inputs ${rowErrors[rowKey]?.includes("poTaxAmount") ? "error-input" : ""}`}
            onChange={(val) => updateRowField(rowKey, "poTaxAmount", val ?? 0)}
          />
        );
      },
      meta: { style: { width: "40px" } },
    },
    {
      header: "SubTotal",
      accessorKey: "poLineSubTotal",
      size: 80,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <InputNumber
            value={row.original.poLineSubTotal}
            style={{ width: "100%" }}
            min={1}
            readOnly
            className={`form-inputs ${rowErrors[rowKey]?.includes("poLineSubTotal") ? "error-input" : ""}`}
            onChange={(val) => updateRowField(rowKey, "poLineSubTotal", val ?? 0)}
          />
        );
      },
      meta: { style: { width: "40px" } },
    },
    {
      header: "Dis.Perc",
      accessorKey: "poDiscounPercentage",
      size: 80,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <InputNumber
            value={row.original.poDiscounPercentage}
            style={{ width: "100%" }}
            min={1}
            className={`form-inputs ${rowErrors[rowKey]?.includes("poDiscounPercentage") ? "error-input" : ""}`}
            // onChange={(val) => updateRowField(rowKey, "poDiscounPercentage", val ?? 0)}
            onBlur={(e) => {
              const val = Number(e.target.value) || 0;
              updateRowField(rowKey, "poDiscounPercentage", val);
            }}

          />
        );
      },
      meta: { style: { width: "40px" } },
    },
    {
      header: "Disc Amt",
      accessorKey: "poDiscountAmount",
      size: 80,

      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <InputNumber
            value={row.original.poDiscountAmount}
            style={{ width: "100%" }}
            readOnly
            className={`form-inputs`}
            onChange={(val) => updateRowField(rowKey, "poDiscountAmount", val ?? 0)}
          />
        );
      },
      meta: { style: { width: "40px" } },
    },
    {
      header: "Total Amount",
      accessorKey: "poLineTotal",
      size: 80,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        return (
          <InputNumber
            value={row.original.poLineTotal}
            style={{ width: "100%" }}
            readOnly
            className={`form-inputs`}
            onChange={(val) => updateRowField(rowKey, "poLineTotal", val ?? 0)}
          />
        );
      },
      meta: { style: { width: "40px" } },
    },


    {
      header: "Action",
      id: "action",
      size: 100,
      cell: ({ row }) => {
        const rowKey = row.original.key!;
        const isFirstRow = row.index === 0;
        const isLastRow = row.index === tableData.length - 1;

        return (
          <div style={{ display: "flex", gap: 4 }}>
            {/* Show Delete for all rows except when there's only 1 row */}
            {tableData.length > 1 && (
              <Button
                type="dashed"
                icon={<MinusOutlined />}
                danger
                onClick={() => handleRemoveRow(rowKey)}
              />
            )}

            {/* Show Add only for the last row */}
            {isLastRow && (
              <Button type="dashed" icon={<PlusOutlined />} onClick={handleAddRow} />
            )}
          </div>
        );
      },
      meta: { style: { width: "50px" } },
    }






  ];

  //Project Details

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    poItemID: false, poItemCode: false, // hidden
  });

  const table = useReactTable({
    data: tableData,
    columns: documentColumnsTanstack,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
  });

  //Handle Finish
  const mutation = useMutation({

    mutationFn: (payload: PurchaseOrderData) =>
      PurchaseOrderService.save(payload, token),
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
          navigate({
            to: `/erp/${routeModule}/${routeMenu}/${refpurchaseScreenCode}`,
          });
        } else {
          navigate({ to: `/erp/${routeModule}/${routeMenu}/${screenCode}` });
        }
      }
      else {
        showErrorPopup(Messages.savedError.title, res.message + " " + res.details);
      }

    },
    onError: (error: any) => {
      showErrorPopup(Messages.savedError.title, error.message + " " + error.details);
      console.error("Save error:", error);
    },
  });
  const handleFinish = (values: any) => {

    if (!values?.poSupplierID || values.poSupplierID === 0) {
      showErrorPopup("Validation", "Supplier is required.");
      return;
    }
    const errors: Record<string, string[]> = {};


    if (Object.keys(errors).length > 0) {
      //  stop saving if errors exist
      setRowErrors(errors);
      return;
    }



    const payload = {
      master: { ...values },
      purchaseOrderDetail: PurchaseOrderDetails.map((doc) => ({
        ...doc,
        isActive: doc.isActive ?? true,
      })),
    };
    
    mutation.mutate(payload);
  };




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
          //   setPropertyUnitData(null);
          setPurchaseOrderDetails([]);

          const routeModule = moduleName?.toLowerCase().replace(/\s+/g, "");
          const routeMenu = menuName?.toLowerCase().replace(/\s+/g, "");
          if (isPushPurchaseOrder) {
            navigate({
              to: `/erp/${routeModule}/${routeMenu}/${screenCode}/purchaseorder`,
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
        }}
        onDelete={async () => {
          Modal.confirm({
            title: "Delete Puchase Order",
            content: "Are you sure you want to delete this Puchase Order?",
            okText: "Yes, Delete",
            cancelText: "Cancel",
            async onOk() {
              try {
                const employeeCode = form.getFieldValue("poid");
                const res: any = await PurchaseOrderService.remove(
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

        }}
        onExpandAll={handleExpandAll}
        onCollapseAll={handleCollapseAll}
        onClose={navigateBack}
      // …wire up the rest of the callbacks here
      />
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        onValuesChange={handleValuesChange}
        onFinishFailed={(errorInfo) => {
          
          // message.error("Please fix the validation errors.");
        }}
        autoComplete="off"
      >
        {/* ---------------- COLLAPSE : PROPERTY DETAILS ------------------- */}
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
          <Panel header="Purchase Order" key="1">
            <Row gutter={[16, 16]}>
              {/* hidden keys */}
              <Form.Item name="rowVersion" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="poid" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="status" hidden>
                <Input />
              </Form.Item>

              {/* code + name ------------------------------------------- */}
              <Col span={8}>
                <div className="formGroup">
                  <span className="formLabel">Purchase Order Number</span>
                  <Form.Item name="poNumber" noStyle>
                    <Input readOnly className="formInput" />
                  </Form.Item>
                </div>
              </Col>




              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel"> Date</label>
                  <Form.Item name="poDate" noStyle>
                    <CustomDatePicker
                      className="formInput"
                      style={{ width: "100%" }}
                      // Optional: controls display format
                      placeholder="Select Date"
                    />
                  </Form.Item>
                </div>
              </Col>

              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Voucher</label>
                  {settingOptions.length > 0 && (
                    <Form.Item
                      name="poSettingID"
                      rules={[{ required: true }]}
                      noStyle
                    >
                      <Select
                        showSearch
                        placeholder="Select Property"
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
                  <label className="formLabel">Supllier</label>
                  <Form.Item
                    name="poSupplierID"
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




              <Form.Item name="poCurrencyRate" hidden noStyle>
                <Input className="formInput" />
              </Form.Item>




              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Remarks</label>
                  <Form.Item name="poRemarks" noStyle>
                    <Input className="formInput" />
                  </Form.Item>
                </div>
              </Col>

              {/* select lists ----------------------------------------- */}

              {/* numeric & date fields ------------------------------- */}
            </Row>
          </Panel>
        </Collapse>

        <Tabs className="employee-tabs" defaultActiveKey="1">
          <TabPane tab="Purchase Order Details" key="1">
            <style>{getGridStyles(theme)}</style>

            {/* Outer container takes full available height */}
            <div
              style={{
                height: "450px", // fixed height for the TabPane content
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Table container takes remaining height and scrolls */}
              <div style={{ flex: 1, overflowY: "auto" }}>
                <AntTable
                  columns={table.getAllColumns().filter(column => column.getIsVisible()).map((column) => ({
                    title: column.columnDef.header as string,
                    dataIndex: column.id,
                    key: column.id,
                    width:
                      (column.columnDef.meta as MyColumnMeta)?.style?.width ||
                      column.columnDef.size,
                    render: (_: any, row: PurchaseOrderDetails, index: number) =>
                      typeof column.columnDef.cell === "function"
                        ? column.columnDef.cell({ row: { ...row, index, original: row } } as any)
                        : null,
                  }))}
                  dataSource={tableData}
                  pagination={false}
                  rowKey="key"
                  className={`erp-ant-table-compact ${theme === "dark" ? "erp-ant-table-dark" : ""}`}
                  rowClassName={(record) => {
                    const hasError =
                      !record.poItemCode ||
                      !record.poItemDesc ||
                      !record.poQty ||
                      record.poQty <= 0;
                    return hasError ? "row-has-error" : "";
                  }}
                />
              </div>

              {/* Bottom summary section */}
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
                  { label: "Sub Total Amount", name: "poSubTotal", readOnly: true },
                  { label: "Discount Amount", name: "poDiscount" },
                  { label: "Tax Amount", name: "poTaxAmount" },
                  { label: "Total Net Amount", name: "poNetTotal", readOnly: true },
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
                        <InputNumber className="formInput" placeholder={label} readOnly={readOnly} />
                      </Form.Item>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabPane>
        </Tabs>
        {/* ---------------- TABS ------------------------------------------- */}
        {/* ---------------- TABS ------------------------------------------- */}
        <Tabs className="employee-tabs" defaultActiveKey="1"></Tabs>

        {/* ---------------- submit ---------------------------------------- */}
      </Form>
    </div>
  )
}

export default PurchaseOrderForm