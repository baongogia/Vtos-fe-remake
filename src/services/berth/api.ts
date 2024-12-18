import api from "@/config/axios";
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";
import { dtoListBerth } from "@/model/berth/dinh_nghia/listBerth";

//Danh sách bến
export const getListBerth = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/berth/danh-muc-ben?${queryString}`);
};

export const addListBerth = (data: dtoListBerth) => {
  return api.post("/v1/category/berth", data);
};

export const updateListBerth = (id: string, data: dtoListBerth) => {
  return api.put(`/v1/berth/danh-muc-ben/${id}`, data);
};

export const deleteListBerth = (id: string) => {
  return api.delete(`/v1/berth/danh-muc-ben/${id}`);
};
