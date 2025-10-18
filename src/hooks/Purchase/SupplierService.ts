import baseConfig from "../../config/baseConfig";
import { createCrudService } from "../CrudService";

const crud = createCrudService<SupplierResponse>("/api/Supplier");

export interface SupplierData {
  tenantID: number,
  createdUser: number,
  modifiedUser: number,
  createdDate: string,
  modifiedDate: string,
  rowVersion: string,
  supplierId: number,
  supplierCode: string,
  supplierName: string,
  mobileNo: string,
  email: string,
  ledgerID: number,
  ledgerGroup: number
}

export interface SupplierResponse {
  master: SupplierData;
  success: boolean;
  message: string;
  data: any;
}

export interface InitDataType {
  ledgerGroup: Array<{
    id: number;
    name: string;
  }>;
}

export interface Filters {
  [key: string]: any;
}

export const SupplierService = {
  ...crud,

  async fetchSupplierInitialize(token: string): Promise<any[]> {
    const res = await fetch(`${baseConfig.baseURL}/api/Supplier/initialize`, {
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
};
