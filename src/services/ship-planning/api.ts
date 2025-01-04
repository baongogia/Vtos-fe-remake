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
