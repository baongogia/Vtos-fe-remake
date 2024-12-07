import api from "@/config/axios";
import { dtoGateOperation } from "@/model/cd/thay_doi/gateOperation";
import { dtoOperatorOperation } from "@/model/cd/thay_doi/operatorOperation";
import { dtoVesselOperation } from "@/model/cd/thay_doi/vesselOperation";
import { dtoYardOperation } from "@/model/cd/thay_doi/yardOperation";
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";
import { dtoManageEmpty } from "@/model/cd/thay_doi/manageEmpty";

//Loại công việc
export const getAllJobType = () => {
  return api.get("/v1/category/all-job-type");
};

//Thay đổi công việc cổng
export const getGateOperation = (
  searchFilter: SearchFilter[] = [],
  fromDate?: string,
  toDate?: string,
  cntrNo?: string,
  gateJob?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/changeData/gate-operation?${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  if (cntrNo !== undefined) {
    url += `&cntrNo=${cntrNo}`;
  }
  if (gateJob !== undefined) {
    url += `&gateJob=${gateJob}`;
  }
  return api.get(url);
};

export const updateGateOperation = (id: string, data: dtoGateOperation) => {
  return api.put(`/v1/changeData/gate-operation/${id}`, data);
};

//Thay đổi công việc bãi
export const getYardOperation = (
  searchFilter: SearchFilter[] = [],
  fromDate?: string,
  toDate?: string,
  yardJob?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/changeData/yard-operation?${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  if (yardJob !== undefined) {
    url += `&yardJob=${yardJob}`;
  }
  return api.get(url);
};

export const updateYardOperation = (id: string, data: dtoYardOperation) => {
  return api.put(`/v1/changeData/yard-operation/${id}`, data);
};

// Thay đổi công việc tàu
export const getVesselOperation = (
  searchFilter: SearchFilter[] = [],
  fromDate?: string,
  toDate?: string,
  yardJob?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/changeData/vessel-operation?${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  if (yardJob !== undefined) {
    url += `&yardJob=${yardJob}`;
  }
  return api.get(url);
};

export const updateVesselOperation = (id: string, data: dtoVesselOperation) => {
  return api.put(`/v1/changeData/vessel-operation/${id}`, data);
};

// Thay đổi hãng khai thác
export const getOperatorOperation = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/changeData/change-opr?${queryString}`);
};

export const updateOperatorOperation = (
  id: string,
  data: dtoOperatorOperation
) => {
  return api.put(`/v1/changeData/change-opr/${id}`, data);
};

// Quản lý tình trạng msc
export const getMscStatus = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/changeData/quan-ly-tinh-trang-msc?${queryString}`);
};

// Quản lý rỗng
export const getEmptyManagement = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/changeData/manage-empty?${queryString}`);
};

export const updateEmptyManagement = (id: string, data: dtoManageEmpty) => {
  return api.put(`/v1/changeData/manage-empty/${id}`, data);
};
// Ghi chú nội nộ
export const getGhiChuNoiBo = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/changeData/ghi-chu-noi-bo?${queryString}`);
};
export const updateGhiChuNoiBo = (id: string, data: dtoOperatorOperation) => {
  return api.put(`/v1/changeData/ghi-chu-noi-bo/${id}`, data);
};

// Giữ cont tại cảng
export const getTerminalHoldCont = (
  searchFilter: SearchFilter[] = [],
  terHoldCHK: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/changeData/terminal-hold-cont?${queryString}`;
  if (terHoldCHK !== undefined) {
    url += `&terHoldCHK=${terHoldCHK}`;
  }
  return api.get(url);
};
