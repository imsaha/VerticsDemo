import baseConfig from "../../config/baseConfig";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { createCrudService } from "../CrudService";
import type { Module } from "../../types/app";

const crud = createCrudService<GRNResponse>("/api/GRN");

export interface GRNMaster {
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
  grnid: number;
  grnNumber: string;
  grnDate: string;
  grnSettingID: number;
  grnRemarks: string;
  grnSupplierID: number;
  grnCurrencyRate: number;
  grnStatus: number;
  isConverted: boolean;

  grnSubTotal: number;
  grnDiscount: number;
  grnTaxAmount: number;
  grnNetTotal: number;
  grnpoNumber: string;
grnpoid?: number | number[];

}

export interface GRNDetails {
  grnDetailID: number;
  grnid: number;
  grnItemID: number;
  grnItemCode: string;
  grnItemDesc: string;
  grnWarehouseID?: number;
  grnUnitID: number;
  grnQty: number;
  grnUnitPriceLC: number;
  grnUnitPrice: number;
  grnTaxID: number;
  grnTaxRate: number;
  grnTaxAmount: number;
  grnLineSubTotal: number;
  grnDiscounPercentage: number;
  grnDiscountAmount: number;
  grnLineTotal: number;
  poDetailID: number;
  grnpoQty: number;
  grnPendingPOQty: number;
  poNumber: string;
  poid: number;
  isActive: boolean;
  grnBinID?: number;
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

export interface GRNResponse {
  master: GRNMaster;
  grnDetail: GRNDetails[];

  success: boolean;
  message: string;
  data: any;
}

export interface Filters {
  [key: string]: any;
}

export const GrnService = {
  ...crud,

  async fetchGRNInitialize(token: string): Promise<any[]> {
    // const token = localStorage.getItem('token');
    if (!token) throw new Error("Token not found");

    const res = await fetch(`${baseConfig.baseURL}/api/GRN/initialize`, {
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
        `${baseConfig.baseURL}/api/GRN/field-changed`,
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