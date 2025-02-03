import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";
import api from "@/config/axios";
import { yardConfig } from "@/model/mc/cau-hinh-bai/yardConfig";
import { dtoYardJob } from "@/model/mc/bai/yardJob";

// Công việc tại bãi
export const getYardJob = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/mc/cong-viec-bai?${queryString}`);
};

export const updateYardJob = (id: string, data: dtoYardJob) => {
  return api.put(`/v1/mc/dieu-chinh-bai/${id}`, data);
};

export const deteleYardJob = (id: string) => {
  return api.delete(`/v1/om/huy-cong-viec/${id}`);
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
