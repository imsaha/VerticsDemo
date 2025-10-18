import baseConfig from "../../config/baseConfig";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { createCrudService } from "../CrudService";
import type { Module } from "../../types/app";

const crud = createCrudService<GRVResponse>("/api/GRV");

export interface GRVMaster {
  tenantID: number;
  createdUser: number;
  modifiedUser: number;
  createdDate: string; // ISO Date string
  modifiedDate: string; // ISO Date string
  rowVersion: string;
  branchID: number;
  finDepartmentID: number;
  finDivisionID: number;
  costCenterID: number;
  currencyId: number;
  grvid: number;
  grvSettingID: number | null;
  grvNumber: string;
  grvSupplierID: number | null;
  grvRemarks: string;
  grvDate: string; // ISO Date string
  grvCurrencyRate: number;
  grvStatus: number;
  grvSubTotal: number;
  grvDiscount: number;
  grvTaxAmount: number;
  grvNetTotal: number;
  isConverted: boolean;
  grnid?: number;

  // Optional field
  grvpoid?: number | number[];
}


export interface GRVDetails {
  grvDetailID: number;
  grvid: number;
  grvItemID: number;
  grvItemCode: string;
  grvItemDesc: string;
  grvWarehouseID: number;
  grvBinID: number;
  grvUnitID: number;
  grvpoQty: number;
  grvPendingPOQty: number;
  grvQty: number;
  grvgrnQty: number;
  grvUnitPrice: number;
  grvUnitPriceLC: number;
  grvTaxID: number;
  grvTaxRate: number;
  grvTaxAmount: number;
  grvLineSubTotal: number;
  grvDiscounPercentage: number;
  grvDiscountAmount: number;
  grvLineTotal: number;
  poDetailID: number;
  poNumber: string;
  poid: number;
  grnid: number;
  grnNumber: string;
  grnDetailID: number;
  isActive: boolean;

  // optional client-side key (for React tables, etc.)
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
  setting: Array<{
    id: number;
    dependID: number;
    name: string;
    status: boolean;
  }>;
  tax: Array<{
    id: number;
    name: string;
  }>;
  warehouse: Array<{
    id: number;
    name: string;
  }>;
  binLocation: Array<{
    id: number;
    dependID: number;
    name: string;
  }>;
}

export interface GRVResponse {
  master: GRVMaster;
  grvDetail: GRVDetails[];

  success: boolean;
  message: string;
  data: any;
}

export interface Filters {
  [key: string]: any;
}

export const purchaseinvoiceService = {
  ...crud,

  async fetchGRVInitialize(token: string): Promise<any[]> {
    // const token = localStorage.getItem('token');
    if (!token) throw new Error("Token not found");

    const res = await fetch(`${baseConfig.baseURL}/api/GRV/initialize`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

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
        `${baseConfig.baseURL}/api/GRV/field-changed`,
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


export const useAllPendingPurchaseOrderData = (
  allpaged: string,
  page: number = 1,
  pageSize: number = 10,
  searchText: string = "",
  filters: Filters = {},
  sortBy: string = "",
  sortDir: "asc" | "desc" = "asc",
  pageType: Number = 1,
  loadPageType: number = 0,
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
      loadPageType,
    ],
    queryFn: async () => {
      const res = await axios.post(
        `${baseConfig.baseURL}/api/GRN/getAllpagedPushingList`,
        {
          page,
          pageSize,
          searchText,
          filters,
          sortBy,
          sortDir,
          pageType,
          loadPageType
        }
      );
      return res.data;
    },
    staleTime: 5000,
  });
};