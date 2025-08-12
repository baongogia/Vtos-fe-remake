import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";
import api from "@/config/axios";
import { CreatePayersRequest } from "@/model/billing/payerData";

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
export const getBarges = (searchFilter: SearchFilter[] = [], params?: string) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/vessel-schedule/find-barges${queryString}`;
  if (params !== undefined) {
    url += `&${params}`;
  }
  return api.get(url);
};
