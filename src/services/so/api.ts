import api from "@/config/axios";
import { SearchFilter } from "../search";
import { filterQueryString } from "@/utils/client/filterQueryString ";

// Tally
export const getTauChuyen = () => {
  return api.get("/v1/so/ship");
};

export const getToDoiCongNhan = () => {
  return api.get("/v1/so/to-doi-cong-nhan");
};

export const getThietBi = () => {
  return api.get("/v1/so/thiet-bi");
};

export const getTallyBay = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/so/bay/${queryString}`);
};

export const getCongViec = () => {
  return api.get("/v1/so/cong-viec");
};
