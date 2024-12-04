import api from "@/config/axios";
import { SearchFilter } from "../search";
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { dtoGateOperation } from "@/model/cd/thay_doi/gateOperation";
import { dtoYardOperation } from "@/model/cd/thay_doi/yardOperation";
import { dtoVesselOperation } from "@/model/cd/thay_doi/vesselOperation";

//Loại công việc
export const getAllJobType = () => {
  return api.get("/v1/category/all-job-type");
};

//Thay đổi công việc cổng
export const getGateOperation = (
  searchFilter: SearchFilter[] = [],
  fromDate?: string,
  toDate?: string,
  cntrNo?: string,
  gateJob?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/changeData/gate-operation?${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  if (cntrNo !== undefined) {
    url += `&cntrNo=${cntrNo}`;
  }
  if (gateJob !== undefined) {
    url += `&gateJob=${gateJob}`;
  }
  return api.get(url);
};

export const updateGateOperation = (id: string, data: dtoGateOperation) => {
  return api.put(`/v1/changeData/gate-operation/${id}`, data);
};

//Thay đổi công việc bãi
export const getYardOperation = (
  searchFilter: SearchFilter[] = [],
  fromDate?: string,
  toDate?: string,
  yardJob?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/changeData/yard-operation?${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  if (yardJob !== undefined) {
    url += `&yardJob=${yardJob}`;
  }
  return api.get(url);
};

export const updateYardOperation = (id: string, data: dtoYardOperation) => {
  return api.put(`/v1/changeData/yard-operation/${id}`, data);
};

// Thay đổi công việc tàu
export const getVesselOperation = (
  searchFilter: SearchFilter[] = [],
  fromDate?: string,
  toDate?: string,
  yardJob?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/changeData/vessel-operation?${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  if (yardJob !== undefined) {
    url += `&yardJob=${yardJob}`;
  }
  return api.get(url);
};

export const updateVesselOperation = (id: string, data: dtoVesselOperation) => {
  return api.put(`/v1/changeData/vessel-operation/${id}`, data);
};
