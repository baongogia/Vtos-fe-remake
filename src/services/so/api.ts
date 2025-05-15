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

export const getTallyBay = (shipCD?: string) => {
  let url = `v1/shipPlanning/find-bay?`;
  if (shipCD) {
    url += `shipCD=${shipCD}`;
  }
  return api.get(url);
};

export const getBay = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/so/bay?${queryString}`);
};

export const getCongViec = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/so/cong-viec?${queryString}`);
};

export const getContByBay = (shipKey: string, cVBay: string) => {
  let url = `/v1/so/cont-by-bay?`;
  if (shipKey) {
    url += `shipKey=${shipKey}`;
  }
  if (cVBay) {
    url += `&cVBay=${cVBay}`;
  }
  return api.get(url);
};

export const getTractor = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/so/tractor?${queryString}`);
};

// CHE
export const getThietBiChe = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/so/thiet-bi-che?${queryString}`);
};

export const getBlockChe = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/so/block?${queryString}`);
};

export const getBayChe = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/so/bay-che?${queryString}`);
};
