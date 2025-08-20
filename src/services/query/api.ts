import api from "@/config/axios";
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";

//load hãng khai thác
export const getOperatorReal = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/opr${queryString}`);
};

//load loại container
export const getContainerType = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/type-cont${queryString}`);
};

//load cảng đích
export const getFpod = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/fpod${queryString}`);
};

//load số booking
export const getBookingNo = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/emp-book${queryString}`);
};

//load cảng dỡ
export const getPod = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/pod${queryString}`);
};

//load TT cont
export const getContCondition = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/dropdown/dmg-code${queryString}`);
};
