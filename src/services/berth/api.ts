import api from "@/config/axios";
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";
import { dtoListBerth } from "@/model/berth/dinh_nghia/listBerth";
import { dtoListBitt } from "@/model/berth/dinh_nghia/listBitt";
import { dtoBerthRegister } from "@/model/berth/ke_hoach/berthRegister";

//Danh sách bến
export const getListBerth = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/berth/danh-muc-ben?${queryString}`);
};

export const addListBerth = (data: dtoListBerth) => {
  return api.post("/v1/berth/danh-muc-ben", data);
};

export const updateListBerth = (id: string, data: dtoListBerth) => {
  return api.put(`/v1/berth/danh-muc-ben/${id}`, data);
};

export const deleteListBerth = (id: string) => {
  return api.delete(`/v1/berth/danh-muc-ben/${id}`);
};

//Danh mục bitt
export const getListBitt = (berthCD?: string) => {
  let url = "/v1/berth/danh-muc-bitt";
  if (berthCD !== undefined) {
    url += `?berthCD=${berthCD}`;
  }
  return api.get(url);
};

export const addListBitt = (data: dtoListBitt) => {
  return api.post("/v1/berth/danh-muc-bitt", data);
};

export const updateListBitt = (id: string, data: dtoListBitt) => {
  return api.put(`/v1/berth/danh-muc-bitt/${id}`, data);
};

export const deleteListBitt = (id: string) => {
  return api.delete(`/v1/berth/danh-muc-bitt/${id}`);
};

// Xác nhận thông tin tàu
// Xác nhận thông tin tàu
export const getConfirmInfo = (
  searchFilter: SearchFilter[] = [],
  shipCD?: string[],
  shipVoy?: string[]
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/berth/xac-nhan-thong-tin-tau?${queryString}`;
  if (shipCD !== undefined) {
    url += `&shipCD=${JSON.stringify(shipCD)}`;
  }
  if (shipVoy !== undefined) {
    url += `&shipVoy=${JSON.stringify(shipVoy)}`;
  }
  return api.get(url);
};
export const updateBerthRegister = (id: string, data: dtoBerthRegister) => {
  return api.put(`/v1/berth/ke-hoach-tau-cap-ben/${id}`, data);
};
export const getBerthPlan = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/berth/xem-ke-hoach-ben?${queryString}`);
};
