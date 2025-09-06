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
export const getCodeConversion = (codeType: string) => {
  return api.get(`/v1/edi/convert-code?codeType=${codeType}`);
};

export const addCodeConversion = (data: dtoCodeConversion) => {
  return api.post("/v1/edi/convert-code", data);
};
export const updateCodeConversion = (id: string, data: dtoCodeConversion) => {
  return api.put(`/v1/edi/convert-code/${id}`, data);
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
