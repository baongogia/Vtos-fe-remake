import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";
import api from "@/config/axios";
import { yardConfig } from "@/model/mc/cau-hinh-bai/yardConfig";

export const getYardJob = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/mc/cong-viec-bai?${queryString}`);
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
