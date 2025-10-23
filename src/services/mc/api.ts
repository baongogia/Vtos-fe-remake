/* eslint-disable @typescript-eslint/no-explicit-any */
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";
import api from "@/config/axios";
import { yardConfig } from "@/model/mc/cau-hinh-bai/yardConfig";
import { dtoYardJob } from "@/model/mc/bai/yardJob";
import { AssignmentEquipmentPayload } from "@/model/mc/bai/equipmentLocation";

// Công việc tại bãi
export const getYardJob = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/mc/cong-viec-bai${queryString}`);
};

export const getSoDoBai = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/mc/cong-viec-bai/so-do-bai${queryString}`);
};

export const successYardJob = (data: any) => {
  return api.post("/v1/mc/hoan-tat-bai", data);
};

export const updateYardJob = (id: string, data: dtoYardJob) => {
  return api.put(`/v1/mc/dieu-chinh-bai/${id}`, data);
};

export const deteleYardJob = (data: string[]) => {
  return api.delete(`/v1/mc/huy-cong-viec/`, { data });
};

// Phân bổ thiết bị
export const getBayHeaderByBlock = (block: string) => {
  const url = `/v1/mc/bay-header-by-block?block=${block}`;
  return api.get(url);
};

export const getEquipment = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/mc/equipment?${queryString}`);
};

export const getAssignedEquipmentAreas = (block: string, equNo: string) => {
  const url = `/v1/mc/assigned-equipment-areas?block=${block}&equNo=${equNo}`;
  return api.get(url);
};

export const addAssignedEquipmentAreas = (data: AssignmentEquipmentPayload) => {
  return api.post("/v1/mc/equipment", data);
};

// Cấu hình bãi
export const getYardConfig = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/mc/cau-hinh-bai?${queryString}`);
};

export const updateYardConfig = (id: string, data: yardConfig) => {
  return api.put(`/v1/mc/cau-hinh-bai/${id}`, data);
};

//get table gắn đầu kéo
export const getTableGanDauKeoTab1 = () => {
  return api.get(`/v1/mc/gan-dau-keo`);
};

//get list truck
export const getTableGanDauKeoTab2 = () => {
  return api.get(`/v1/mc/list-truck`);
};

// Import sa lan
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const GetImportSaLan = (
  searchFilter = [],
  fromDate: string,
  toDate: string,
  shipkey: string,
  delivered: boolean
) => {
  const queryString = filterQueryString(searchFilter);
  const url = `/v1/mc/nhap-sa-lan${queryString}&fromDate=${fromDate}&toDate=${toDate}&shipkey=${shipkey}&delivered=${delivered}`;
  return api.get(url);
};

export const deteleAllocation = (id: string) => {
  return api.delete(`/v1/mc/nhap-sa-lan/${id}`);
};

export const updateAllocations = (body: any) => {
  const payload = { payload: body };
  return api.put(`/v1/mc/nhap-sa-lan`, payload);
};

export const GetJobRotation = (
  searchFilter = [],
  fromDate: string,
  toDate: string,
  shipKey: string
) => {
  const queryString = filterQueryString(searchFilter);
  const url = `/v1/mc/job-list${queryString}&fromDate=${fromDate}&toDate=${toDate}&shipKey=${shipKey}`;
  return api.get(url);
};

export const deteleJobRotation = (id: string) => {
  return api.delete(`/v1/mc/job-list/${id}`);
};

export const GetExportSaLan = (
  searchFilter = [],
  fromDate: string,
  toDate: string,
  delivered: boolean
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/mc/xuat-sa-lan${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  if (delivered !== undefined) {
    url += `&delivered=${delivered}`;
  }
  return api.get(url);
};

export const GetExportJob = (
  searchFilter = [],
  fromDate: string,
  toDate: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/mc/export-job-list${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  return api.get(url);
};

export const deteleExportJobRotation = (id: string) => {
  return api.delete(`/v1/mc/export-job-list/${id}`);
};

// Thong tin container
export const getContainerInfo = (
  searchFilter: SearchFilter[] = [],
  cntrNo: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/mc/thong-tin-container?${queryString}`;
  if (cntrNo !== undefined) {
    url += `&cntrNo=${cntrNo}`;
  }
  return api.get(url);
};

// Đảo chuyển tại bãi

export const getOrderNo = (
  searchFilter = [],
  fromDate: string,
  toDate: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/mc/order-no${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  return api.get(url);
};

export const getOrderNoDetail = (orderNo: string) => {
  return api.get(`/v1/mc/order-no-detail?orderNo=${orderNo}`);
};

export const getCntrNoList = (cntrNo: string) => {
  return api.get(`/v1/mc/order-no-cntrNo-list?cntrNo=${cntrNo}`); // link tạm vì chưa có API
};

export const getOrderNoCom = (
  searchFilter = [],
  fromDate: string,
  toDate: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/mc/order-no-completed${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  return api.get(url);
};

export const getOrderNoComDetail = (orderNo: string) => {
  return api.get(`/v1/mc/order-no-completed-detail?orderNo=${orderNo}`);
};

// cong viec cau tau
export const getCVCT = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/mc/cong-viec-cau-tau?${queryString}`);
};

// dong rut hang
export const getLoadingCargo = (
  searchFilter: SearchFilter[] = [],
  fromDate: string,
  toDate: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/mc/dong-hang${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  return api.get(url);
};

export const getLoadingCargoDetail = (
  searchFilter: SearchFilter[] = [],
  fromDate: string,
  toDate: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/mc/dong-hang-detail${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  return api.get(url);
};

export const getUnloadingCargo = (
  searchFilter: SearchFilter[] = [],
  fromDate: string,
  toDate: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/mc/rut-hang${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  return api.get(url);
};

export const getUnloadingCargoDetail = (
  searchFilter: SearchFilter[] = [],
  fromDate: string,
  toDate: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/mc/rut-hang-detail${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  return api.get(url);
};

// cong viec cong
export const getGateJob = (
  searchFilter = [],
  eirNo?: string,
  cntrNo?: string,
  cGateJob?: string
) => {
  const queryString = filterQueryString(searchFilter);
  const params = new URLSearchParams(queryString);
  if (eirNo) params.append("eirNo", eirNo);
  if (cntrNo) params.append("cntrNo", cntrNo);
  if (cGateJob) params.append("cGateJob", cGateJob);
  const url = `/v1/mc/cong-viec-cong?${params.toString()}`;
  return api.get(url);
};

// Quan ly thiet bi
export const getTruck = () => {
  return api.get(`/v1/mc/truck`);
};

export const getEquQuay = () => {
  return api.get(`/v1/mc/equ-quay`);
};

export const getEquYard = () => {
  return api.get(`/v1/mc/equ-yard`);
};

// Xac nhan lenh dich vu
export const getUnConfirmService = (fromDate: string, toDate: string) => {
  let url = `/v1/mc/uncomplete-ssr?`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  return api.get(url);
};

export const getConfirmService = (fromDate: string, toDate: string) => {
  let url = `/v1/mc/complete-ssr?`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  return api.get(url);
};

export const getDetailUnConfirmService = (ssOrderNo: string) => {
  const url = `/v1/mc/detail-uncomplete-ssr?ssOrderNo=${ssOrderNo}`;
  return api.get(url);
};

export const getDetailConfirmService = (ssOrderNo: string) => {
  const url = `/v1/mc/detail-complete-ssr?ssOrderNo=${ssOrderNo}`;
  return api.get(url);
};
