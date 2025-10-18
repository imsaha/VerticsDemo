import baseConfig from "../../config/baseConfig";

export const GeneralService = {
    async fetchAuditHistory(token: string,screenID:any,transactionID:any): Promise<any> {
    const res = await fetch(
      `${baseConfig.baseURL}/api/General/GetAuditLogs?screenId=${screenID}&transactionId=${transactionID}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    if (!res.ok) throw new Error("Failed to fetch Ledger");
    return res.json();
  },

}