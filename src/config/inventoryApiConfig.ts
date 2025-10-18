// import ItemMasterForm from "../pages/Inventory/Master/ItemMasterForm";

import ItemMasterForm from "../pages/Inventory/Master/ItemMasterForm";

import GrnForm from "../pages/Inventory/Master/GrnForm";


import GrnPurchaseList from "../pages/Inventory/Master/GRN/GrnPurchaseList";


import GRNList from "../pages/Inventory/Master/GRN/GRNList";
import PurchaseInvoiceForm from "../pages/Purchase/Purchaseinvoice/PurchaseInvoiceForm";


export const inventoryScreenModule = "Inventory";

export type inventoryScreenCode = "itemmaster" | "grn"



export interface Config {
  title: string;
  endpoint: string;
  getByIdEndpoint: string;
  deleteEndpoint: string;
  addpoint: string;
  idField: string;

  initpoint?: string;
  columns: { header: string; accessor: string | null; isVisible?: boolean, type?: string }[];
  columnsgrn?: { header: string; accessor: string | null; isVisible?: boolean }[];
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
  reflistComponent?: React.ComponentType<any> | null;
  //Push Id GRN field
  pushidField?: string;
  pushAllPaged?: string;
  refgrnScreenCode?: string;
  grntitle?: string;
  purchaseisPopupForm?: boolean;
  isTransaction?: boolean;
}

export const inventoryconfigMap: Record<inventoryScreenCode, Config> = {

  itemmaster: {
    title: "Item List",
    endpoint: "Item/getAll",
    getByIdEndpoint: "Item/getByID",
    deleteEndpoint: "Item/delete",
    idField: "itemID",
    addpoint: "Item/Save",
    allpaged: "Item/getAllPaged",
    columns: [
      { header: "#", accessor: null },
      { header: "Item Code", accessor: "itemCode" },
      { header: "Item", accessor: "itemName" },
    ],
    formComponent: ItemMasterForm,
    isPopupForm: false,
  },

  grn: {
    title: "Pending Purchase Order List",
    grntitle: "GRN List",
    endpoint: "GRN/getAll",
    getByIdEndpoint: "GRN/getByID",
    deleteEndpoint: "GRN/delete",
    idField: "poid",
    pushidField: "grnid",
    addpoint: "GRN/Save",
    allpaged: "GRN/getAllpagedPushingList",
    pushAllPaged: "GRN/getAllPaged",

    columns: [
      { header: "#", accessor: null },
      { header: "Purchase Order No.", accessor: "poNumber" },
      { header: "Supplier", accessor: "supplierName" },

      { header: "Date", accessor: "poDate" },
      { header: "Total", accessor: "poNetTotal" },
      { header: "Status", accessor: "poStatusDescription" },
    ],

    columnsgrn: [
      { header: "#", accessor: null },
      { header: "GRN Number.", accessor: "grnNumber" },
      { header: "Supplier", accessor: "supplierName" },

      { header: "Date", accessor: "grnDate" },
      { header: "Mobile Number", accessor: "mobileNo" },
      { header: "Status", accessor: "grnStatusDescription" },
    ],
    formComponent: GrnForm,
    isPopupForm: false,
    isCustomList: true,
    listComponent: GrnPurchaseList,
    refgrnScreenCode: "GRN",
    refScreenCode: "GRN",
    reflistComponent: GRNList,
    refFormComponent: GrnForm,
    purchaseisPopupForm: true,
    //GRN TO Purchase Invoice
    refpurchaseScreenCode: "PurchaseInvoice",
    refpurchaseFormComponent: PurchaseInvoiceForm,


  },
};