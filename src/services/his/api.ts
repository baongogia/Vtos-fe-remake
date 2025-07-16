import api from "@/config/axios";
import { filterQueryString } from "./../../utils/client/filterQueryString ";
import { SearchFilter } from "./../search";

export const getApiLog = (
  searchFilter: SearchFilter[] = [],
  from?: number,
  size?: number,
  service?: string,
  level?: string,
  startDate?: string,
  endDate?: string,
  message?: string,
  sortField?: string,
  sortOrder?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/logs/logger?${queryString}`;
  if (from) {
    url += `&from=${from}`;
  }
  if (size) {
    url += `&size=${size}`;
  }
  if (service) {
    url += `&service=${service}`;
  }
  if (level) {
    url += `&level=${level}`;
  }
  if (startDate) {
    url += `&startDate=${startDate}`;
  }
  if (endDate) {
    url += `&endDate=${endDate}`;
  }
  if (message) {
    url += `&message=${message}`;
  }
  if (sortField) {
    url += `&sortField=${sortField}`;
  }
  if (sortOrder) {
    url += `&sortOrder=${sortOrder}`;
  }
  return api.get(url);
};

// Cong
export const getHisCont = (
  cntrNo?: string,
  shipKey?: string,
  fromDate?: string,
  toDate?: string
) => {
  let url = `/v1/his/his-container?`;
  if (cntrNo) {
    url += `cntrNo=${cntrNo}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  return api.get(url);
};

// Cong viec cau
export const getQuayJobHis = (
  cntrNo?: string,
  shipKey?: string,
  fromDate?: string,
  toDate?: string
) => {
  let url = `/v1/his/quay-job-his?`;
  if (cntrNo) {
    url += `cntrNo=${cntrNo}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  return api.get(url);
};

// Cong viec cong
export const getHisGateMonitor = (
  cntrNo?: string,
  shipKey?: string,
  fromDate?: string,
  toDate?: string
) => {
  let url = `/v1/his/his-gate-monitor?`;
  if (cntrNo) {
    url += `cntrNo=${cntrNo}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  return api.get(url);
};

// Canh bao cong
export const getHoldContainer = (cntrNo?: string, opr_id?: string) => {
  let url = `/v1/his/hold-container?`;
  if (cntrNo) {
    url += `cntrNo=${cntrNo}`;
  }
  if (opr_id) {
    url += `&opr_id=${opr_id}`;
  }
  return api.get(url);
};

// Lich su trong luong can tram
export const getContWeigh = (
  fromDate: string,
  toDate: string,
  optionWeight?: number,
  cntrNo?: string
) => {
  let url = `/v1/his/his-cntr-weight?`;
  if (fromDate) {
    url += `fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (optionWeight) {
    url += `&optionWeight=${optionWeight}`;
  }
  if (cntrNo) {
    url += `&cntrNo=${cntrNo}`;
  }
  return api.get(url);
};

// Lich su lenh dich vu
export const getHisServiceOrder = (
  fromDate: string,
  toDate: string,
  ssOrderNo?: string,
  cntrNo?: string,
  shipKey?: string
) => {
  let url = `/v1/his/his-service-order?`;
  if (fromDate) {
    url += `fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (ssOrderNo) {
    url += `&ssOrderNo=${ssOrderNo}`;
  }
  if (cntrNo) {
    url += `&cntrNo=${cntrNo}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  return api.get(url);
};

// Công việc tại bãi
export const getYardWork = (
  cntrNo?: string,
  shipKey?: string,
  fromDate?: string,
  toDate?: string
) => {
  let url = `/v1/his/his-yard-job?`;
  if (cntrNo) {
    url += `cntrNo=${cntrNo}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  return api.get(url);
};

// Lịch sử Manifest & Loading
export const getDisplaynDownloadHistory = (
  fromDate: string,
  toDate: string,
  shipKey?: string,
  blNo?: string,
  bookNo?: string,
  cntrNo?: string,
  cntrClass?: string
) => {
  let url = `/v1/his/his-mnf-ld?`;
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (blNo) {
    url += `&blNo=${blNo}`;
  }
  if (bookNo) {
    url += `&bookNo=${bookNo}`;
  }
  if (cntrNo) {
    url += `&cntrNo=${cntrNo}`;
  }
  if (cntrClass) {
    url += `&cntrClass=${cntrClass}`;
  }
  return api.get(url);
};

// Lịch sử thay đổi cont trong lệnh
export const getContainerChangeHistoryInOrder = (
  fromDate: string,
  toDate: string,
  cntrNo: string,
  IsChecked: string,
  eirNo: string
) => {
  let url = `/v1/his/his-manifest-loading?`;
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (cntrNo) {
    url += `&cntrNo=${cntrNo}`;
  }
  if (IsChecked) {
    url += `&IsChecked=${IsChecked}`;
  }
  if (eirNo) {
    url += `&eirNo=${eirNo}`;
  }
  return api.get(url);
};
