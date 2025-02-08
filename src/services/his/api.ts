import api from "@/config/axios";
import { filterQueryString } from "./../../utils/client/filterQueryString ";
import { SearchFilter } from "./../search";

export const getApiLog = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/api-logs?${queryString}`);
};
