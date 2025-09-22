/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/config/axios";
import { dtoCallsignByOPR } from "@/model/edi/category/callSignByOPR";
import { dtoPartnersList } from "@/model/edi/ediSetting/partnersList";
import { dtoEdiSendConfig } from "@/model/edi/sendConfig/sendConfig";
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

export const getPartnersListById = (id: string) => {
  return api.get(`/v1/edi/thiet-lap-gui-edi/danh-sach-hang-khai-thac/${id}`);
};

export const addPartnersList = (data: dtoPartnersList[]) => {
  return api.post("/v1/edi/thiet-lap-gui-edi/danh-sach-hang-khai-thac", {
    payload: data,
  });
};

export const updatePartnersList = (data: dtoPartnersList[]) => {
  return api.put(`/v1/edi/thiet-lap-gui-edi/danh-sach-hang-khai-thac`, {
    payload: data,
  });
};

export const updateEdiSendConfig = (data: dtoEdiSendConfig[]) => {
  return api.put(`/v1/edi/thiet-lap-gui-edi/thiet-lap-gui-edi`, {
    payload: data,
  });
};

export const detelePartnersList = (id: string) => {
  return api.delete(`/v1/edi/thiet-lap-gui-edi/danh-sach-hang-khai-thac/${id}`);
};

// {
//   "payload": [
//     {
//       "unitKey": "",
//       "ediOperatorId": 1,
//       "operatorCode": "MSC",
//       "locationId": "string",
//       "senderId": "string",
//       "isSender": true,
//       "description": "string",
//       "email": "string",
//       "ccEmail": "string",
//       "relatedString": "string",
//       "relatedDateFormat": "string",
//       "prepartionDate": "string",
//       "ftpServer": "string",
//       "ftpUsername": "string",
//       "ftpPassword": "string",
//       "isSftp": true,
//       "isPrivateKey": true,
//       "privateKeyDic": "string",
//       "passPhrase": "string",
//       "filePath": "string",
//       "isAutoStart": true,
//       "ediOperatorSchedule": [
//         {
//           "isDeleted": false,
//           "ediOperatorScheduleId": 1,
//           "messageType": "CODECO",
//           "strSubject": "Subject",
//           "strBody": "content",
//           "dateFormat": "ddMMyyyy",
//           "beginString": "CODECO_VN",
//           "fromDateFormat": "ddMMyyyyHHmmss",
//           "toDateFormat": "ddMMyyyyHHmmss",
//           "fileFormat": "B",
//           "transistType": "A",
//           "ediOperatorScheduleDtls": [
//             {
//               "isDeleted": false,
//               "ediOperatorScheduleDtlId": 1,
//               "operatorCode": "MSC",
//               "ediTemplateId": 1,
//               "ediTemplates": [
//                 {
//                   "isDeleted": false,
//                   "ediTemplateId": 1,
//                   "templateName": "CODECO_GIE",
//                   "messageType": "CODECO",
//                   "queryContent": "SELECT * FROM dbo.Users",
//                   "ediTemplateDtls": [
//                     {
//                       "isDeleted": false,
//                       "ediTemplateDtlId": 1,
//                       "rowType": "H",
//                       "rowName": "EDI Template Detail Name",
//                       "orderNo": 1,
//                       "valueExpress": "EDI Template Detail Value Express"
//                     }
//                   ]
//                 }
//               ]
//             }
//           ]
//         }
//       ]
//     }
//   ]
// }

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

export const addScheduleEdiConfig = (data: any) => {
  return api.post(
    `/v1/edi/thiet-lap-gui-edi/lich-trinh-theo-hang-khai-thac-chi-tiet`,
    { payload: data }
  );
};

export const activeEdiAuto = (isAutoStart: boolean) => {
  return api.post(`/v1/edi/thiet-lap-gui-edi/active-edi-auto`, {
    isStartEdi: isAutoStart,
  });
};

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
  return api.get(`/v1/edi/cong-cu/xuat-edi-container`, {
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
  return api.post(`/v1/edi/cong-cu/xuat-edi-container`, data);
};
