import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";
import api from "@/config/axios";

export const getYardJob = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/mc/cong-viec-bai?${queryString}`);
};

//get table gắn đầu kéo
export const getTableGanDauKeoTab1 = () => {
  return api.get(`/v1/mc/gan-dau-keo`);
};

//get list truck
export const getTableGanDauKeoTab2 = () => {
  return api.get(`/v1/mc/list-truck`);
};
