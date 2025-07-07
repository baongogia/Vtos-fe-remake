/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/config/axios";
import { dtoListBerth } from "@/model/berth/dinh_nghia/listBerth";
import { dtoListBitt } from "@/model/berth/dinh_nghia/listBitt";
import { dtoBerthRegister } from "@/model/berth/ke_hoach/berthRegister";
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";
import { dtoUpdateVesselService } from "@/model/berth/ke_hoach/vesselService";
import {
  dtoRegisterVessel,
  dtoRegisterVoyage,
  dtoUpdateVoyage,
} from "@/model/berth/ke_hoach/registerVoyage";
import { LaneSchedule } from "@/model/berth/dinh_nghia/shipSchedule";
import { dtoShipPlan } from "@/model/berth/ke_hoach/thong-tin-tau-cap-ben/shipPlan";
import { dtoCraneAssignment } from "@/model/berth/ke_hoach/thong-tin-tau-cap-ben/craneAssignment";

//Danh sách bến
export const getListBerth = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/berth/danh-muc-ben?${queryString}`);
};

export const addListBerth = (data: dtoListBerth) => {
  return api.post("/v1/berth/danh-muc-ben", data);
};

export const updateListBerth = (id: string, data: dtoListBerth) => {
  return api.put(`/v1/berth/danh-muc-ben/${id}`, data);
};

export const deleteListBerth = (id: string) => {
  return api.delete(`/v1/berth/danh-muc-ben/${id}`);
};

//Danh mục bitt
// export const getListBitt = (berthCD?: string) => {
//   let url = "/v1/berth/danh-muc-bitt";
//   if (berthCD !== undefined) {
//     url += `?berthCD=${berthCD}`;
//   }
//   return api.get(url);
// };

export const getListBitt = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/berth/danh-muc-bitt?${queryString}`);
};

export const addListBitt = (data: dtoListBitt) => {
  return api.post("/v1/berth/danh-muc-bitt", data);
};

export const updateListBitt = (id: string, data: dtoListBitt) => {
  return api.put(`/v1/berth/danh-muc-bitt/${id}`, data);
};

export const deleteListBitt = (id: string) => {
  return api.delete(`/v1/berth/danh-muc-bitt/${id}`);
};

// Xác nhận thông tin tàu
export const getConfirmInfo = (
  searchFilter: SearchFilter[] = [],
  shipCD?: string,
  shipVoy?: string
) => {
  const queryString = filterQueryString(searchFilter);
  const params: string[] = [];
  if (queryString) {
    params.push(queryString);
  }
  if (shipCD) {
    params.push(`shipCD=${shipCD}`);
  }
  if (shipVoy) {
    params.push(`shipVoy=${shipVoy}`);
  }
  const fullQuery = params.length > 0 ? `?${params.join("&")}` : "";
  const url = `/v1/berth/xac-nhan-thong-tin-tau${fullQuery}`;
  return api.get(url);
};

export const getShipSchedule = (shipKey?: string) => {
  let url = "/v1/berth/xac-nhan-thong-tin-tau/lich-tau";
  if (shipKey !== undefined) {
    url += `?shipKey=${shipKey}`;
  }
  return api.get(url);
};

export const updateShipSchedule = (id: string, data: any) => {
  return api.put(`/v1/berth/xac-nhan-thong-tin-tau/${id}`, data);
};

export const backStatusShipSchedule = (id: string, data: any) => {
  return api.put(`/v1/berth/xac-nhan-thong-tin-tau/back-status${id}`, data);
};

export const checkArrivedStatus = (
  shipCD: string,
  shipYear: string,
  shipVoy: string
) => {
  return api.get(
    `/v1/berth/xac-nhan-thong-tin-tau/check-arrived-status?shipCD=${shipCD}&shipYear=${shipYear}&shipVoy=${shipVoy}`
  );
};

// Đăng ký cầu bến
export const addBerthRegister = (data: dtoBerthRegister) => {
  return api.post("/v1/berth/ke-hoach-tau-cap-ben", data);
};

// Xem kế hoạch bến
export const getBerthPlan = (
  searchFilter: SearchFilter[] = [],
  fromDate?: string,
  toDate?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/berth/xem-ke-hoach-ben${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  return api.get(url);
};

// Danh sách thông tin Tàu/Sà lan
export const getShipBargeList = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/berth/ds-thong-tin-tau-sl?${queryString}`);
};

// Nhật ký theo dõi tàu
export const getHisVessel = (
  searchFilter: SearchFilter[] = [],
  fromDate?: string,
  toDate?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/berth/nhat-ki-theo-doi-tau${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  return api.get(url);
};

// Thông tin tàu cập bến
export const getVesselPlan = (shipKey: string) => {
  return api.get(`/v1/berth/ke-hoach-tau?shipKey=${shipKey}`);
};

export const getCraneAssignment = (shipKey: string) => {
  return api.get(`/v1/berth/gan-cau?shipKey=${shipKey}`);
};

export const getShipInformation = (shipCD?: string) => {
  let url = "/v1/berth/thong-tin-tau";
  if (shipCD !== undefined) {
    url += `?shipCD=${shipCD}`;
  }
  return api.get(url);
};

export const getCraneAssignmentStatus = (
  fromDate: string,
  toDate: string,
  equNo: string
) => {
  return api.get(
    `/v1/berth/thong-tin-ke-hoach-thiet-bi?fromDate=${fromDate}&toDate=${toDate}&equNo=${equNo}`
  );
};

export const updateShipPlan = (id: string, data: dtoShipPlan) => {
  return api.put(`/v1/berth/thong-tin-tau-cap-ben/${id}`, data);
};

export const updateCraneAssignment = (id: string, data: dtoCraneAssignment) => {
  return api.put(`/v1/berth/gan-cau/${id}`, data);
};

// Lịch trình tàu
export const getOpr = (serviceCD?: string) => {
  let url = "/v1/berth/opr";
  if (serviceCD !== undefined) {
    url += `?serviceCD=${serviceCD}`;
  }
  return api.get(url);
};
export const getLane = () => {
  const url = "/v1/category/lane";
  return api.get(url);
};

//ADD new lịch trình tàu
export const addNewShipSchedule = (data: LaneSchedule) => {
  return api.post("/v1/berth/lich-trinh-tau", data);
};
//update lịch trình tàu
export const updateLaneSchedule = (id: string, data: LaneSchedule) => {
  return api.put(`/v1/berth/lich-trinh-tau/${id}`, data);
};

//add lịch trình tàu by lane
export const addLaneShipSchedule = (data: LaneSchedule) => {
  return api.post(`/v1/berth/up-lich-trinh-tau`, data);
};

//FPOD
export const getFpodByLane = (serviceCD?: string) => {
  let url = "/v1/berth/lane-fpod";
  if (serviceCD !== undefined) {
    url += `?serviceCD=${serviceCD}`;
  }
  return api.get(url);
};

// Dịch vụ tàu
export const getService = (shipKey?: string) => {
  let url = "/v1/berth/dich-vu-tau";
  if (shipKey !== undefined) {
    url += `?shipKey=${shipKey}`;
  }
  return api.get(url);
};

export const updateService = (id: string, data: dtoUpdateVesselService) => {
  return api.put(`/v1/berth/dich-vu-tau/${id}`, data);
};

export const deleteService = (id: string) => {
  return api.delete(`/v1/berth/dich-vu-tau/${id}`);
};

export const getSolution = (noticeVesselServiceCD?: string) => {
  let url = "/v1/berth/phuong-an";
  if (noticeVesselServiceCD !== undefined) {
    url += `?noticeVesselServiceCD=${noticeVesselServiceCD}`;
  }
  return api.get(url);
};

// Khai báo tàu cập cảng khác
export const getBerthVessel = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/berth/vessels?${queryString}`);
};

export const getVoys = (shipCD: string, shipYear: string) => {
  return api.get(`/v1/berth/voys?shipCD=${shipCD}&shipYear=${shipYear}`);
};

export const addRegisterVessel = (data: dtoRegisterVessel) => {
  return api.post("/v1/berth/register-vessel", data);
};

export const addRegisterVoyage = (data: dtoRegisterVoyage) => {
  return api.post("/v1/berth/register-voyage", data);
};

export const updateDeclareShipAnotherPort = (
  id: string,
  data: dtoUpdateVoyage
) => {
  return api.put(`/v1/berth/khai-bao-tau-cap-cang-khac/${id}`, data);
};

export const deleteVoyage = (id: string) => {
  return api.delete(`/v1/berth/khai-bao-tau-cap-cang-khac/${id}`);
};

// get LaneDtl
export const getLaneDtl = (laneCD?: string) => {
  let url = "/v1/om/lane-dtl-by-cd";
  if (laneCD !== undefined) {
    url += `?laneCD=${laneCD}`;
  }
  return api.get(url);
};

export const getTerminal = () => {
  const url = "/v1/category/terminal";
  return api.get(url);
};

//delete lane
export const deleteLane = (id: string) => {
  return api.delete(`/v1/berth/lich-trinh-tau/${id}`);
};
