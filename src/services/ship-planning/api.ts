/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/config/axios";
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";

// Thiết lập quy luật
export const getShipRule = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/shipPlanning/ship-rule?${queryString}`);
};

export const getShipInfor = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/vessel-name?${queryString}`);
};

// CMC
export const getCMC = (
  searchFilter: SearchFilter[] = [],
  isImport?: boolean,
  isFull?: boolean,
  is20?: boolean,
  oprCD?: string,
  cVBay?: string,
  fpod?: string,
  pod?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/shipPlanning/cmc?${queryString}&isImport=${isImport}`;
  if (isFull !== undefined) {
    url += `&isFull=${isFull}`;
  }
  if (is20 !== undefined) {
    url += `&is20=${is20}`;
  }
  if (oprCD !== undefined) {
    url += `&oprCD=${oprCD}`;
  }
  if (cVBay !== undefined) {
    url += `&cVBay=${cVBay}`;
  }
  if (fpod !== undefined) {
    url += `&fpod=${fpod}`;
  }
  if (pod !== undefined) {
    url += `&pod=${pod}`;
  }
  return api.get(url);
};
// Thong tin tau
export const getVesselInfor = (
  shipCD: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `v1/shipPlanning/thong-tin-tau${queryString}`;
  if (shipCD !== undefined) {
    url += `&shipCD=${shipCD}`;
  }
  return api.get(url);
};

export const addShipInfor = (data: any) => {
  return api.post("/v1/shipPlanning/thong-tin-tau", data);
};

export const updateShipInfor = (id: string, data: any) => {
  return api.put(`/v1/shipPlanning/thong-tin-tau/${id}`, data);
};

// Trong luong toi da
export const getMaxWeight = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/shipPlanning/bay-slot?${queryString}`);
};

export const updateMaxWeight = (id: string, data: any) => {
  return api.put(`/v1/shipPlanning/bay-slot${id}`, data);
};

export const addMaxWeight = (data: any) => {
  return api.post("/v1/shipPlanning/bay-slot", data);
};

export const deleteMaxWeight = (id: string) => {
  return api.delete(`/v1/shipPlanning/bay-slot/${id}`);
};

// Cap nhat danh sach container xuat tau

export const getExportContainer = (
  cVBay: string,
  cVRow: string,
  cVTier: string,
  isoSztp?: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/shipPlanning/cap-nhat-ds-cont-xuat-tau?${queryString}`;
  if (cVBay !== undefined) {
    url += `&cVBay=${cVBay}`;
  }
  if (cVRow !== undefined) {
    url += `&cVRow=${cVRow}`;
  }
  if (cVTier !== undefined) {
    url += `&cVTier=${cVTier}`;
  }
  if (isoSztp !== undefined) {
    url += `&isoSztp=${isoSztp}`;
  }
  return api.get(url);
};
