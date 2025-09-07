/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/config/axios";
import { dtoCallsignByOPR } from "@/model/edi/category/callSignByOPR";
import { dtoCodeConversion } from "@/model/edi/category/codeConversion";
import {
  dtoPartnerSchedulesList,
  dtoPartnersList,
} from "@/model/edi/ediSetting/partnersList";
import { dtoFileNameList } from "@/model/edi/tool/fileFormat";

// Chuyển đổi mã
export const getCodeConversion = () => {
  return api.get(`/v1/edi/convert-code`);
};

export const addCodeConversion = (data: dtoCodeConversion) => {
  return api.post("/v1/edi/convert-code", data);
};

// Bulk add for code conversion (expects payload array)
export const addCodeConversionBulk = (
  payload: Array<{
    unitKey?: string;
    operatorCode: string;
    codeType: string;
    vtos: string;
    member?: string | null;
  }>
) => {
  return api.post("/v1/edi/convert-code", { payload });
};
export const updateCodeConversion = (id: string, data: dtoCodeConversion) => {
  return api.put(`/v1/edi/convert-code/${id}`, data);
};

// Bulk update for code conversion (expects payload array)
export const updateCodeConversionBulk = (
  id: string,
  payload: Array<{
    unitKey?: string;
    operatorCode: string;
    codeType: string;
    vtos: string;
    member?: string | null;
  }>
) => {
  return api.put(`/v1/edi/convert-code/${id}`, { payload });
};

export const deteleCodeConversion = (id: string) => {
  return api.delete(`/v1/edi/convert-code/${id}`);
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

// Danh sách đối tác
export const getPartnersList = () => {
  return api.get(`/v1/edi/partner-list/partner`);
};

export const addPartnersList = (data: dtoPartnersList) => {
  return api.post("/v1/edi/partner-list/partner", data);
};

export const updatePartnersList = (id: string, data: dtoPartnersList) => {
  return api.put(`/v1/edi/partner-list/partner/${id}`, data);
};

export const detelePartnersList = (id: string) => {
  return api.delete(`/v1/edi/partner-list/partner/${id}`);
};

export const getPartnerSchedulesList = (partnerCode: string) => {
  return api.get(
    `/v1/edi/partner-list/partner-schedule?partnerCode=${partnerCode}`
  );
};

export const addPartnerSchedulesList = (data: dtoPartnerSchedulesList) => {
  return api.post("/v1/edi/partner-list/partner-schedule", data);
};

export const updatePartnerSchedulesList = (
  id: string,
  data: dtoPartnerSchedulesList
) => {
  return api.put(`/v1/edi/partner-list/partner-schedule/${id}`, data);
};

export const detelePartnerSchedulesList = (id: string) => {
  return api.delete(`/v1/edi/partner-list/partner-schedule/${id}`);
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
  return api.get(`/v1/edi/config`);
};

export const addEdiConfig = (data: any) => {
  return api.post(`/v1/edi/config`, data);
};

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

export const updateEdiConfig = (id: string, data: any) => {
  return api.put(`/v1/edi/config/${id}`, data);
};

export const deteleEdiConfig = (id: string) => {
  return api.delete(`/v1/edi/config/${id}`);
};
