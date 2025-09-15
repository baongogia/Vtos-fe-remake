/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/config/axios";
import { dtoCallsignByOPR } from "@/model/edi/category/callSignByOPR";
import {
  dtoPartnerSchedulesList,
  dtoPartnersList,
} from "@/model/edi/ediSetting/partnersList";
import { dtoFileNameList } from "@/model/edi/tool/fileFormat";

// Chuyển đổi mã
export const getCodeConversion = () => {
  return api.get(`/v1/edi/danh-muc/chuyen-doi-ma`);
};

export const getCodeConversionByType = (codeType: string) => {
  return api.get(`/v1/edi/danh-muc/chuyen-doi-ma/by-code-type/${codeType}`);
};

export const addCodeConversionBulk = (
  payload: Array<{
    unitKey?: string;
    operatorCode: string;
    codeType: string;
    vtos: string;
    member?: string | null;
  }>
) => {
  return api.post("/v1/edi/danh-muc/chuyen-doi-ma", { payload });
};

export const updateCodeConversionBulk = (
  payload: Array<{
    unitKey?: string;
    operatorCode: string;
    codeType: string;
    vtos: string;
    member?: string | null;
  }>
) => {
  return api.put(`/v1/edi/danh-muc/chuyen-doi-ma`, { payload });
};

export const deteleCodeConversion = (id: string) => {
  return api.delete(`/v1/edi/danh-muc/chuyen-doi-ma/${id}`);
};

// Callsign by OPR
export const getCallsignByOPR = (partner: string) => {
  return api.get(`/v1/edi/convert-call-sign?partner=${partner}`);
};

export const addCallsignByOPR = (data: dtoCallsignByOPR) => {
  return api.post("/v1/edi/convert-call-sign", data);
};
export const updateCallsignByOPR = (id: string, data: dtoCallsignByOPR) => {
  return api.put(`/v1/edi/convert-call-sign/${id}`, data);
};

export const deteleCallsignByOPR = (id: string) => {
  return api.delete(`/v1/edi/convert-call-sign/${id}`);
};

// Danh sách đối tác - partners list
export const getPartnersList = () => {
  return api.get(`/v1/edi/thiet-lap-gui-edi/danh-sach-hang-khai-thac`);
};

export const addPartnersList = (data: dtoPartnersList[]) => {
  return api.post("/v1/edi/thiet-lap-gui-edi/danh-sach-hang-khai-thac", {
    payload: data,
  });
};

export const updatePartnersList = (id: string, data: dtoPartnersList[]) => {
  return api.put(`/v1/edi/thiet-lap-gui-edi/danh-sach-hang-khai-thac/${id}`, {
    payload: data,
  });
};

export const detelePartnersList = (id: string) => {
  return api.delete(`/v1/edi/thiet-lap-gui-edi/danh-sach-hang-khai-thac/${id}`);
};

// Danh sách đối tác - partner schedules list
export const getPartnerSchedulesList = (
  operatorCode: string,
  operatorType: string
) => {
  return api.get(`/v1/edi/thiet-lap-gui-edi/lich-trinh-theo-hang-khai-thac`, {
    params: {
      operatorCode,
      operatorType,
    },
  });
};

export const addPartnerSchedulesList = (payload: dtoPartnerSchedulesList[]) => {
  return api.post("/v1/edi/thiet-lap-gui-edi/lich-trinh-theo-hang-khai-thac", {
    payload,
  });
};

export const updatePartnerSchedulesList = (
  payload: dtoPartnerSchedulesList[]
) => {
  return api.put("/v1/edi/thiet-lap-gui-edi/lich-trinh-theo-hang-khai-thac", {
    payload,
  });
};

export const detelePartnerSchedulesList = (id: string) => {
  return api.delete(
    `/v1/edi/thiet-lap-gui-edi/lich-trinh-theo-hang-khai-thac/${id}`
  );
};

// Định dạng file EDI
export const getEDIFileFormat = (partnerType: string) => {
  return api.get(`/v1/edi/file-format-list?partnerType=${partnerType}`);
};

export const getEDIFileName = (partnerCode: string) => {
  return api.get(`/v1/edi/file-name-list?partnerCode=${partnerCode}`);
};

export const addEDIFileName = (data: dtoFileNameList) => {
  return api.post("/v1/edi/file-name-list", data);
};

export const updateEDIFileName = (id: string, data: dtoFileNameList) => {
  return api.put(`/v1/edi/file-name-list/${id}`, data);
};

export const deteleEDIFileName = (id: string) => {
  return api.delete(`/v1/edi/file-name-list/${id}`);
};

// Thiet lap gui EDI
export const getEdiConfig = () => {
  return api.get(`/v1/edi/thiet-lap-gui-edi/cau-hinh`);
};

export const addEdiConfig = (data: any) => {
  return api.post(`/v1/edi/thiet-lap-gui-edi/cau-hinh`, data);
};

export const updateEdiConfig = (id: string, data: any) => {
  return api.put(`/v1/edi/thiet-lap-gui-edi/cau-hinh/${id}`, data);
};

export const deteleEdiConfig = (id: string) => {
  return api.delete(`/v1/edi/thiet-lap-gui-edi/cau-hinh/${id}`);
};

// payload
// {
//   "senderName": "",
//   "senderEmail": "",
//   "smtpServer": "",
//   "smtpPort": "",
//   "enableSsl": "",
//   "authUsername": "",
//   "authPassword": "",
//   "useSecureAuth": "",
//   "emailSubject": "",
//   "emailBody": "",
//   "intervalHours": "",
//   "intervalMinutes": "",
//   "scheduleStartHour": "",
//   "queryCriteriaType": "",
//   "gateinTimeoutEnabled": "",
//   "gateinTimeoutMinutes": ""
// }

// Cau hinh EDI
export const getEdiSystemConfig = (
  quicksearchCols?: Array<string>,
  quicksearch?: Array<string>
) => {
  return api.get(`/v1/edi/he-thong/cau-hinh-edi`, {
    params: { quicksearchCols, quicksearch },
  });
};

export const getEdiSystemConfigById = (id: string) => {
  return api.get(`/v1/edi/he-thong/cau-hinh-edi/${id}`);
};

export const addEdiSystemConfig = (data: any) => {
  return api.post(`/v1/edi/he-thong/cau-hinh-edi`, { payload: [data] });
};

export const updateEdiSystemConfig = (data: any) => {
  return api.put(`/v1/edi/he-thong/cau-hinh-edi`, { payload: [data] });
};

export const deteleEdiSystemConfig = (id: string) => {
  return api.delete(`/v1/edi/he-thong/cau-hinh-edi/${id}`);
};

// Xuat EDI theo container
export const getEDIContainer = (
  messageType: string,
  templateName: string,
  fromDate: string,
  toDate: string,
  operationCode: string,
  containers?: string[]
) => {
  return api.get(`/v1/edi/xuat-edi-container`, {
    params: {
      messageType,
      templateName,
      fromDate,
      toDate,
      operationCode,
      containers: containers?.join(","),
    },
  });
};

export const createEDI = (data: any) => {
  return api.post(`/v1/edi/xuat-edi-container`, data);
};
