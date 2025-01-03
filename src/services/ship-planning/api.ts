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
export const getCMC = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/shipPlanning/cmc?${queryString}`);
};
