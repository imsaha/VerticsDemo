import baseConfig from "../../config/baseConfig";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { createCrudService } from "../CrudService";
import { Module } from "../../types/app";

const crud = createCrudService<PurchaseOrderResponse>("/api/PurchaseOrder");

export interface PurchaseOrderMaster {
  tenantID: number;
  createdUser: number;
  modifiedUser: number;
  createdDate: string;
  modifiedDate: string;
  rowVersion: string;
  branchID: number;
  finDepartmentID: number;
  finDivisionID: number;
  costCenterID: number;
  currencyId: number;
  poid: number;
  poNumber: string;
  poDate: string | undefined;
  poSettingID: number;
  poRemarks: string;
  poSupplierID: number | null;
  poCurrencyRate: number;
  poStatus: number;
  isConverted: boolean;
  poSubTotal: number;
  poDiscount: number;
  poTaxAmount: number;
  poNetTotal: number;
  pomrNo: string;
  poRequestId: number;
  poShipmentStatus: number;
}

export interface PurchaseOrderDetails {
  poDetailID?: number;
  poid?: number;
  poItemID?: number;
  poItemCode?: string;
  poItemDesc?: string;
  poWarehouseID?: number;
  poUnitID?: number;
  poQty?: number;
  poUnitPriceLC?: number;
  poUnitPrice?: number;
  poTaxID?: number;
  poTaxRate?: number;
  poTaxAmount?: number;
  poLineSubTotal?: number;
  poDiscounPercentage?: number;
  poDiscountAmount?: number;
  poLineTotal?: number;
  poRequestDetailId?: number;
  isActive?: boolean;
  key?: number | string;
}

export interface InitDataType {
  item: Array<{
    id: number;
    name: string;
    code: string;
  }>;
  itemUnit: Array<{
      itemID: number,
      unitID: number,
      unitName: string,
      unitBarcode: string,
      conversionFactor:number,
      unitType:string
    }>;
  supplier: Array<{
    id: number;
    name: string;
    code: string;
  }>;

  currency: Array<{
    id: number;
    name: string;
  }>;
  tax: Array<{
    id: number;
    name: string;
  }>;
  warehouse: Array<{
    id: number;
    name: string;
  }>;
  setting: Array<{
    id: number;
    dependID: number;
    name: string;
    code: string;
  }>;
}

export interface PurchaseOrderResponse {
  master: PurchaseOrderMaster;
  purchaseOrderDetail: PurchaseOrderDetails[];

  success: boolean;
  message: string;
  data: any;
}

export interface Filters {
  [key: string]: any;
}

export const PurchaseOrderService = {
  ...crud,

  async fetchPurchaseOrderInitialize(token: string): Promise<any[]> {
    // const token = localStorage.getItem('token');
    if (!token) throw new Error("Token not found");

    const res = await fetch(
      `${baseConfig.baseURL}/api/PurchaseOrder/initialize`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!res.ok) {
      const error = await res.text();
      throw new Error(`API error: ${res.status} - ${error}`);
    }

    const result = await res.json();
    
    return result;
  },
  async fieldChanged(data: any, token: string) {
    try {
      const response = await fetch(
        `${baseConfig.baseURL}/api/PurchaseOrder/field-changed`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("fieldChanged error response:", errorText);
        throw new Error(`fieldChanged request failed: ${response.status}`);
      }

      const rawText = await response.text();

      

      if (!rawText || rawText.trim() === "") {
        throw new Error("fieldChanged API returned empty response");
      }

      try {
        return JSON.parse(rawText);
      } catch (parseErr) {
        console.error("Failed to parse JSON from fieldChanged:", rawText);
        throw new Error("fieldChanged API returned invalid JSON");
      }
    } catch (err) {
      console.error("fieldChanged exception:", err);
      throw err;
    }
  },
   getScreenIdByCode(modules: Module[], screenCode: string): string | null {
      for (const module of modules) {
        for (const menu of module.menus) {
          for (const screen of menu.screens) {
            if (screen.screenCode === screenCode) {
              return String(screen.screenId);
            }
          }
        }
      }
      return null; // not found
    },
};

export const useAllJobOrderData = (
  allpaged: string,
  page: number = 1,
  pageSize: number = 10,
  searchText: string = "",
  filters: Filters = {},
  sortBy: string = "",
  sortDir: "asc" | "desc" = "asc",
  pageType: Number = 1
) => {
  return useQuery({
    queryKey: [
      allpaged,
      page,
      pageSize,
      searchText,
      filters,
      sortBy,
      sortDir,
      pageType,
    ],
    queryFn: async () => {
      const res = await axios.post(
        `${baseConfig.baseURL}/api/PurchaseOrder/getAllJobOrder`,
        {
          page,
          pageSize,
          searchText,
          filters,
          sortBy,
          sortDir,
          pageType,
        }
      );
      return res.data;
    },
    staleTime: 5000,
  });
};
