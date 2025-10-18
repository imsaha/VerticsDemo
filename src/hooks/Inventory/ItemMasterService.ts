import baseConfig from "../../config/baseConfig";
import { createCrudService } from "../CrudService";
import type { Module } from "../../types/app";

const crud = createCrudService<ItemMasterResponse>("/api/Item");

export interface ItemMasterData {
  tenantID: number;
  createdUser: number;
  modifiedUser: number;
  createdDate: string;
  modifiedDate: string;
  rowVersion: string;
  itemID: number;
  itemCode: string;
  itemName: string;
  brandID: number | null;
  unitID: number | null;
  itemType: string;
  taxID: number | null;
  itemGroupID: number | null;
  itemCategoryID: number | null;
  itemSubCategoryID: number | null;
  itemDepartmentID: number | null;
  supplierId: number | null;
  itemPrice: number | null;
  itemCost: number | null;
  barcode: string;
}

export interface ItemDetails {
  itemUnitConversionID: number;
  itemID: number;
  unitID: number | null;
  conversionFactor: number;
  conversionCost:number;
  conversionPrice:number;
  unitType: string;
  unitBarcode: string;
  isActive: boolean;
   key?: number | string;
}

export interface ItemMasterResponse {
  master: ItemMasterData;
  itemUnitConversionDetailsData: ItemDetails[];
  success: boolean;
  message: string;
  data: any;
}

export interface InitDataType {
  itemBrand: Array<{
    id: number;
    name: string;
  }>;

  unit: Array<{
    id: number;
    name: string;
  }>;
  itemType: Array<{
    code: number;
    name: string;
  }>;
  tax: Array<{
    id: number;
    name: string;
  }>;

  itemdepartment: Array<{
    id: number;
    name: string;
  }>;

  itemCategory: Array<{
    id: number;
    name: string;
  }>;

  itemsubCategory: Array<{
    id: number;
    name: string;
    dependID: number;
  }>;

  supplier: Array<{
    id: number;
    name: string;
    code: string;
  }>;

  itemgroup: Array<{
    id: number;
    name: string;
  }>;

}

export interface Filters {
  [key: string]: any;
}

export const ItemMasterService = {
  ...crud,

  async fetchItemMasterInitialize(token: string): Promise<any[]> {
    const res = await fetch(`${baseConfig.baseURL}/api/Item/initialize`, {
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
        `${baseConfig.baseURL}/api/Item/field-changed`,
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
