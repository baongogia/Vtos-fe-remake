/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/config/axios";
import { dtoGateOperation } from "@/model/cd/thay_doi/gateOperation";
import { dtoOperatorOperation } from "@/model/cd/thay_doi/operatorOperation";
import { dtoVesselOperation } from "@/model/cd/thay_doi/vesselOperation";
import { dtoYardOperation } from "@/model/cd/thay_doi/yardOperation";
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";
import { dtoManageEmpty } from "@/model/cd/thay_doi/manageEmpty";
import { dtoUpdateContainerListChange } from "@/model/cd/container/containerListChange";
import { dtoHoldCont } from "@/model/cd/container/holdCont";
import {
  dtoUpdateChangeContInEir,
  dtoUpdateLenhDongHang,
} from "@/model/cd/container/updateChangeContInEir";
import { ChangeListDataContainer } from "@/model/cd/container/changeDataCntr";
import { dtoMscStatus } from "@/model/cd/thay_doi/mscStatus";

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
  let url = `/v1/change-data/gate-operation?${queryString}`;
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
  return api.put(`/v1/change-data/gate-operation/${id}`, data);
};

//Thay đổi công việc bãi
export const getYardOperation = (
  searchFilter: SearchFilter[] = [],
  fromDate?: string,
  toDate?: string,
  yardJob?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/change-data/yard-operation?${queryString}`;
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
  return api.put(`/v1/change-data/yard-operation/${id}`, data);
};

// Thay đổi công việc tàu
export const getVesselOperation = (
  searchFilter: SearchFilter[] = [],
  fromDate?: string,
  toDate?: string,
  yardJob?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/change-data/vessel-operation?${queryString}`;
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
  return api.put(`/v1/change-data/vessel-operation/${id}`, data);
};

// Thay đổi hãng khai thác
export const getOperatorOperation = (
  searchFilter: SearchFilter[] = [],
  oprCD?: string,
  cntrClassCD?: string,
  isoSztp?: string,
  cntrNo?: string,
  status?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/change-data/change-opr?${queryString}`;
  if (oprCD !== undefined) {
    url += `&oprCD=${oprCD}`;
  }
  if (cntrClassCD !== undefined) {
    url += `&cntrClassCD=${cntrClassCD}`;
  }
  if (isoSztp !== undefined) {
    url += `&isoSztp=${isoSztp}`;
  }
  if (cntrNo !== undefined) {
    url += `&cntrNo=${cntrNo}`;
  }
  if (status !== undefined) {
    url += `&status=${status}`;
  }
  return api.get(url);
};

export const updateOperatorOperation = (
  id: string,
  data: dtoOperatorOperation
) => {
  return api.put(`/v1/change-data/change-opr/${id}`, data);
};

// Quản lý tình trạng msc
export const getMscStatus = (
  searchFilter: SearchFilter[] = [],
  fromDate: string,
  toDate: string,
  ngayHoanTat: boolean,
  tinhTrangCont?: string,
  isoSztp?: string[]
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/change-data/quan-ly-tinh-trang-msc?${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  if (ngayHoanTat !== undefined) {
    url += `&ngayHoanTat=${ngayHoanTat}`;
  }
  if (tinhTrangCont !== undefined) {
    url += `&tinhTrangCont=${tinhTrangCont}`;
  }
  if (isoSztp !== undefined) {
    url += `&isoSztp=${isoSztp}`;
  }
  return api.get(url);
};

export const updateMscStatus = (id: string, data: dtoMscStatus) => {
  return api.put(`/v1/change-data/quan-ly-tinh-trang-msc/${id}`, data);
};

// Quản lý rỗng
export const getEmptyManagement = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/change-data/manage-empty?${queryString}`);
};

export const updateEmptyManagement = (id: string, data: dtoManageEmpty) => {
  return api.put(`/v1/change-data/manage-empty/${id}`, data);
};
// Ghi chú nội nộ
export const getGhiChuNoiBo = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/change-data/ghi-chu-noi-bo?${queryString}`);
};

export const updateGhiChuNoiBo = (id: string, data: any) => {
  return api.put(`/v1/change-data/ghi-chu-noi-bo/${id}`, data);
};

// Giữ cont tại cảng
export const getTerminalHoldCont = (
  searchFilter: SearchFilter[] = [],
  terHoldCHK: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/change-data/terminal-hold-cont?${queryString}`;
  if (terHoldCHK !== undefined) {
    url += `&terHoldCHK=${terHoldCHK}`;
  }
  return api.get(url);
};

export const updateTerminalHoldCont = (id: string, data: dtoHoldCont) => {
  return api.put(`/v1/change-data/terminal-hold-cont/${id}`, data);
};

// thay đôi danh sách container
export const getContainerList = (
  searchFilter: SearchFilter[] = [],
  contSize?: string[],
  contProperty?: string[]
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/change-data/data-container-list-change?${queryString}`;
  if (contSize !== undefined || contSize !== null) {
    url += `&contSize=${JSON.stringify(contSize)}`;
  }
  if (contProperty !== undefined || contProperty !== null) {
    url += `&contProperty=${JSON.stringify(contProperty)}`;
  }
  return api.get(url);
};

export const updateContainerLisstChage = (
  id: string,
  data: dtoUpdateContainerListChange
) => {
  return api.put(`/v1/change-data/data-container-list-change/${id}`, data);
};

// Thay đổi cont trong lệnh
export const getChangeContInEir = (cntrNo: string, eirNo: string) => {
  const url = `/v1/change-data/change-cont-in-eir?cntrNo=${cntrNo}&eirNo=${eirNo}`;
  return api.get(url);
};

export const getLenhDongHang = (cntrNo: string, ssOrderNo: string) => {
  const url = `/v1/change-data/lenh-dong-hang?cntrNo=${cntrNo}&ssOrderNo=${ssOrderNo}`;
  return api.get(url);
};

// Kiểm tra cont hợp lệ
export const getCheckValidCont = (
  cntrNo: string,
  localSztp: string,
  oprCD: string
) => {
  return api.get(
    `/v1/change-data/valid-cont?cntrNo=${cntrNo}&localSztp=${localSztp}&oprCD=${oprCD}`
  );
};

// update thay đổi cont trong lệnh (lệnh cấp rỗng)
export const updateChangeContInEir = (
  id: string,
  data: dtoUpdateChangeContInEir
) => {
  return api.put(`/v1/change-data/change-cont-in-eir/${id}`, data);
};

// update thay đổi cont trong lệnh (lệnh đóng hàng)
export const updateLenhDongHang = (id: string, data: dtoUpdateLenhDongHang) => {
  return api.put(`/v1/change-data/lenh-dong-hang/${id}`, data);
};

// Cảnh báo container
export const getWarningContainer = (
  searchFilter: SearchFilter[] = [],
  fromDate: string,
  toDate: string
  // createdAt: boolean,
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/change-data/warning-container?${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  // if (createdAt !== undefined) {
  //   url += `&createdAt=${true}`;
  // }
  return api.get(url);
};

export const updateWarningContainer = (data: any) => {
  return api.put(`/v1/change-data/warning-container`, data);
};

export const deleteWarningContainer = (id: string) => {
  return api.delete(`/v1/om/hold-container/${id}`);
};

// Thay đổi dữ liệu danh sách container
export const getChangeDataCntr = (cntrNo: string) => {
  const url = `/v1/change-data/data-container-change?cntrNo=${cntrNo}`;
  return api.get(url);
};

//Thay đổi container cấp rỗng
export const getEmptyContainer = (soCont: string, soLenh?: string) => {
  let url = `/v1/change-data/empty-container?soCont=${soCont}`;
  if (soLenh !== undefined) {
    url += `&soLenh=${soLenh}`;
  }
  return api.get(url);
};

//Check cont mới cấp rỗng hợp lệ
export const getCheckValidContEmpty = (
  cntrNo: string,
  oprCD: string,
  localSztp: string
) => {
  return api.get(
    `/v1/change-data/new-cntr-no?cntrNo=${cntrNo}&oprCD=${oprCD}&localSztp=${localSztp}`
  );
};
export const updateChangeDataCntr = (
  id?: string,
  data?: ChangeListDataContainer
) => {
  return api.put(`/v1/change-data/data-container-change/${id}`, data);
};
