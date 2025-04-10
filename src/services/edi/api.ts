/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/config/axios";
import { dtoCallsignByOPR } from "@/model/edi/category/callSignByOPR";
import { dtoCodeConversion } from "@/model/edi/category/codeConversion";
// import { SearchFilter } from "../search";
// import { filterQueryString } from "@/utils/client/filterQueryString ";

// Chuyển đổi mã
export const getCodeConversion = (
  codeType: string
) => {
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
export const getCallsignByOPR = (
  partner: string
) => {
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