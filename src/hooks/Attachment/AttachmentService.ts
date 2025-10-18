import baseConfig from "../../config/baseConfig";
import { PREVIEWABLE_TYPES } from "../../utils/previewableType";

// export interface Attachment {
//   attachmentID: number;
//   fileName: string;
//   fileContent: string;
//   title?: string;
// }
// export interface Attachment {
//   fileName: string;
//   transactionkey: number;
//   transactionName: string;
//  transactionID: number;
//  documentsTypeID:number;
//  attachmentID:number;
//  title:string;
//   fileContent: string;

// }
export interface GetAttachmentParams {
  key: number;
  transactionName: string;
  transactionId: number | string;
  documentsTypeID: number | string;
}

export interface DownloadAttachment {
  fileName: string;
  fileContent: string;
  transactionkey: number;
  transactionName: string;
  transactionID: number;
  documentsTypeID: number;
  attachmentID: number;
  title: string;
}

export const AttachmentService = {
  // async getAttachments(screencode:string,id:string | number,token: string): Promise<Attachment[]> {
  //   const res = await fetch(`${baseConfig.baseURL}/api/Attachment/get-attachments?transactionName=${screencode}&transactionId=${id}`, {
  //     headers: {
  //       Authorization: `Bearer ${token}`
  //     }
  //   });
  //   if (!res.ok) throw new Error('Failed to fetch attachments');
  //   return res.json();
  // },

  isPreviewable(fileName: string) {
    return PREVIEWABLE_TYPES.includes(
      fileName.split(".").pop()?.toLowerCase() ?? ""
    );
  },

  getMime(fn: string) {
    const ext = fn.split(".").pop()?.toLowerCase() ?? "";
    const map: Record<string, string> = {
      pdf: "application/pdf",
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      gif: "image/gif",
      bmp: "image/bmp",
    };
    return map[ext] ?? "application/octet-stream";
  },

  b64ToURL(b64: string, mime: string) {
    const bin = atob(b64.replace(/\s+/g, ""));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return URL.createObjectURL(new Blob([bytes], { type: mime }));
  },

  async saveAttachment(data: FormData, token: string): Promise<any> {
    data.forEach((value, key) => {
      
    });
    const res = await fetch(`${baseConfig.baseURL}/api/Attachment/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: data,
    });
    if (!res.ok) throw new Error("Failed to save attachment");
    return res.json();
  },

  async getAttachment(
    data: GetAttachmentParams,
    token: string
  ): Promise<DownloadAttachment | undefined> {
    const { key, transactionName, transactionId, documentsTypeID } = data;

    const params = new URLSearchParams({
      key: String(key),
      transactionName,
      transactionId: String(transactionId),
      DocumentsTypeID: String(documentsTypeID),
    });

    const url = `${baseConfig.baseURL}/api/Attachment/get-attachments?${params.toString()}`;

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const msg = await res.text();
      throw new Error(`Attachment fetch failed - ${msg}`);
    }

    const json = (await res.json()) as {
      downloadAttachments?: DownloadAttachment[];
    };
    return json.downloadAttachments?.[0];
  },
  async deleteAttachment(
    data: GetAttachmentParams,
    token: string
  ): Promise<any> {
    const { key, transactionName, transactionId, documentsTypeID } = data;

    const params = new URLSearchParams({
      key: String(key),
      transactionName,
      transactionId: String(transactionId),
      DocumentsTypeID: String(documentsTypeID),
    });

    const res: any = await fetch(
      `${baseConfig.baseURL}/api/Attachment/deleteattachments?${params.toString()}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!res.ok) {
      const msg = await res.text();
      throw new Error(`Attachment delete failed - ${msg}`);
    }
    const responsedata: any = await res.json();
    return responsedata;
  },
};
