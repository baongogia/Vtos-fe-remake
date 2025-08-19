/* eslint-disable @typescript-eslint/no-explicit-any */
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";
import api from "@/config/axios";
import { CreatePayersRequest } from "@/model/billing/payerData";
import {
  CreateAssignBooking,
} from "@/model/billing/booking";
import {
  CalculatePaymentRequest,
  ContainerData,
} from "@/model/billing/containerData";
import { dtoBieuCuoc, dtoTariffCode } from "@/model/billing/BieuCuoc";

export const getContainerData = (
  searchFilter: SearchFilter[] = [],
  params?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/billing/thu-tuc/lenh-giao-cont-hang/thong-tin-van-don${queryString}&giaoContHangXuat=false`;
  if (params !== undefined) {
    url += `&${params}`;
  }
  return api.get(url);
};

export const getDTTT = (searchFilter: SearchFilter[] = [], params?: string) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/category/find-payers${queryString}`;
  if (params !== undefined) {
    url += `&${params}`;
  }
  return api.get(url);
};

export const createPayers = (data: CreatePayersRequest) => {
  return api.post("/v1/category/create-payers", data);
};
export const getBarges = (
  searchFilter: SearchFilter[] = [],
  params?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/vessel-schedule/find-barges${queryString}`;
  if (params !== undefined) {
    url += `&${params}`;
  }
  return api.get(url);
};

// Dang ky booking
export const getBooking = (
  searchFilter: SearchFilter[] = [],
  fromDate: string,
  toDate: string,
  bookingNo?: string,
  oprCd?: string,
  shipKey?: string,
  pol?: string,
  pod?: string,
  fpod?: string,
  bookingType?: string,
  bookingStatus?: string[]
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/billing/thu-tuc/booking${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  if (bookingNo !== undefined) {
    url += `&bookingNo=${bookingNo}`;
  }
  if (oprCd !== undefined) {
    url += `&oprCd=${oprCd}`;
  }
  if (shipKey !== undefined) {
    url += `&shipKey=${shipKey}`;
  }
  if (pol !== undefined) {
    url += `&pol=${pol}`;
  }
  if (pod !== undefined) {
    url += `&pod=${pod}`;
  }
  if (fpod !== undefined) {
    url += `&fpod=${fpod}`;
  }
  if (bookingType !== undefined) {
    url += `&bookingType=${bookingType}`;
  }
  if (bookingStatus !== undefined) {
    url += `&bookingStatus=${bookingStatus}`;
  }
  return api.get(url);
};

export const createAssignBooking = (data: CreateAssignBooking) => {
  return api.post("/v1/billing/thu-tuc/booking", data);
};

// Lenh ha cont rong
export const AddCreditLenhHaContRong = (data: ContainerData[]) => {
  return api.post("/v1/billing/thu-tuc/lenh-ha-cont-rong/save-credit", data);
};

//Biểu cước chuẩn
export const getBieuCuocChuan = (
  searchFilter: SearchFilter[] = [],
  fromDate: string,
  toDate: string,
  params?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/billing/bieu-cuoc-chuan${queryString}&fromDate=${fromDate}&toDate=${toDate}`;
  if (params !== undefined) {
    url += `&${params}`;
  }
  return api.get(url);
};

export const calculatePayment = (data: CalculatePaymentRequest) => {
  return api.post("/v1/billing/tinh-cuoc", data);
};
// Biểu cước chuẩn
export const createTariffStandard = (data: dtoBieuCuoc) => {
  return api.post("/v1/billing/bieu-cuoc/tariff-standard", data);
};

export const updateTariffStandard = (id: string, data: dtoBieuCuoc) => {
  return api.put(`/v1/billing/bieu-cuoc/tariff-standard/${id}`, data);
};

export const deleteMauBieuCuoc = (id: string) => {
  return api.delete(`/v1//billing/bieu-cuoc/tariff-standard/${id}`);
};

// Mã biểu cước
export const getTariffCodes = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/billing/bieu-cuoc/tariff-code${queryString}`);
};

export const getDropdownTariffCodes = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/dropdown/tariff-code${queryString}`);
};

export const createTariffCode = (data: dtoTariffCode) => {
  return api.post("/v1/billing/bieu-cuoc/tariff-code", data);
};

export const updateTariffCode = (id: string, data: dtoTariffCode) => {
  return api.put(`/v1//billing/bieu-cuoc/tariff-code/${id}`, data);
};

export const deleteTariffCode = (id: string) => {
  return api.delete(`/v1//billing/bieu-cuoc/tariff-code/${id}`);
};
//createLenh
export const createLenhHaContHang = (data: any) => {
  return api.post("/v1/billing/thu-tuc/lenh-ha-cont-hang", data);
};
