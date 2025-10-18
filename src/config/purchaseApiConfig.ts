
import GrnForm from "../pages/Inventory/Master/GrnForm";

import PurchaseInvoiceForm from "../pages/Purchase/Purchaseinvoice/PurchaseInvoiceForm";
import PurchaseOrderForm from "../pages/Purchase/PurchaseOrder/PurchaseOrderForm";
import PurchaseOrderList from "../pages/Purchase/PurchaseOrder/PurchaseOrderList";
import SupplierForm from "../pages/Purchase/Supplier/SupplierForm";



export type purchaseScreenCode =

  | "purchaseorder"
 | "supplier"
  | "purchaseinvoice";

export const purchaseScreenModule = "Procurement";

export interface Config {
  title: string;
  endpoint: string;
  getByIdEndpoint: string;
  deleteEndpoint: string;
  addpoint: string;
  idField: string;
  initpoint?: string;
  columns: { header: string; accessor: string | null; isVisible?: boolean }[];
  formComponent: React.ComponentType<any> | null;
  isPopupForm: boolean;
  allpaged?: string;
  isCustomList?: boolean;
  listComponent?: React.ComponentType<any> | null;
  refScreenCode?: string;
  refFormComponent?: React.ComponentType<any> | null;
  openCustomFormAsPopup?: boolean;
  refpurchaseFormComponent?: React.ComponentType<any> | null;
  refpurchaseScreenCode?: string;
  pushIdField?: string;
  isTransaction?: boolean;
}

export const purchaseconfigMap: Record<purchaseScreenCode, Config> = {
  supplier: {
    title: "Supplier List",
    endpoint: "Supplier/getAll",
    getByIdEndpoint: "Supplier/getByID",
    deleteEndpoint: "Supplier/delete",
    addpoint: "Supplier/Save",
    allpaged: "Supplier/getAllPaged",
    idField: "supplierId",
    columns: [
      { header: "#", accessor: null },

      { header: "Supplier Code", accessor: "supplierCode" },
      { header: "Supplier Name", accessor: "supplierName" },
      { header: "Mobile No", accessor: "mobileNo" },
      { header: "Email", accessor: "email" },
    ],
    formComponent: SupplierForm,
    isPopupForm: false,
  },

  purchaseorder: {
    title: "Purchase Order List",
    endpoint: "PurchaseOrder/getAll",
    getByIdEndpoint: "PurchaseOrder/getByID",
    deleteEndpoint: "PurchaseOrder/delete",
    addpoint: "PurchaseOrder/Save",
    allpaged: "PurchaseOrder/getAllpaged",
    idField: "poid",
    columns: [
      { header: "#", accessor: null },
      { header: "Purchase Order Number", accessor: "poNumber" },
      { header: "Date", accessor: "poDate" },
      { header: "Supplier Name", accessor: "supplierName" },
      { header: "Mobile Number", accessor: "mobileNo" },
      { header: "Total", accessor: "poNetTotal" },
      { header: "Status", accessor: "poStatusDescription" },
      { header: "Remarks", accessor: "poRemarks" },
    ],
    formComponent: PurchaseOrderForm,
    isPopupForm: false,
    isCustomList: true,
    listComponent: PurchaseOrderList,
    refScreenCode: "GRN",
    refFormComponent: GrnForm,
  },

  purchaseinvoice: {
    title: "Purchase Invoice List",
    endpoint: "GRV/getAll",
    getByIdEndpoint: "GRV/getByID",
    deleteEndpoint: "GRV/delete",
    addpoint: "GRV/Save",
    allpaged: "GRV/getAllPaged",
    idField: "grvid",
    columns: [
      { header: "#", accessor: null },
      { header: "Purchase Inv.No", accessor: "grvNumber" },
      { header: "Date", accessor: "grvDate" },
      { header: "Supplier Name", accessor: "supplierName" },
      { header: "Total Amount", accessor: "grvNetTotal" },
      { header: "Status", accessor: "grvStatusDescription" },
    ],
    formComponent: PurchaseInvoiceForm,
    isPopupForm: false,

  },
};
