/* eslint-disable @typescript-eslint/no-explicit-any */
import { dtoTerminalInformation } from "./../../model/ca/danh_muc_chung/terminalInformation";
import api from "@/config/axios";
import { dtoCntrSztpMap } from "@/model/ca/container/cntrSztpMap";
import { dtoDeliveryMethod } from "@/model/ca/container/deliveryMethod";
import { dtoDmgCode } from "@/model/ca/container/dmgCode";
import { dtoMethodDelivery } from "@/model/ca/container/method";
import { dtoWeightCategory } from "@/model/ca/container/weightCategory";
import { dtoChassis } from "@/model/ca/danh_muc_chung/chassis";
import { dtoCustomer } from "@/model/ca/danh_muc_chung/customer";
import { dtoTerminals } from "@/model/ca/danh_muc_chung/terminals";
import { dtoCargoType } from "@/model/ca/hang_hoa/cargoType";
import { dtoCommodity } from "@/model/ca/hang_hoa/commodity";
import { dtoWGroup } from "@/model/ca/hang_hoa/wGroup";
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";
import { dtoNoticeVesselServiceDtl } from "@/model/ca/noticeVesselServiceDtl/noticeVesselServiceDtl";
import { dtoHandlInst } from "@/model/ca/container/handlInst";
import { dtoClassMode } from "@/model/ca/container/classMode";
//Khách hàng
export const getCustomer = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/customer${queryString}`);
};

export const addCustomer = (data: dtoCustomer) => {
  return api.post("/v1/category/customer", data);
};
export const updateCustomer = (id: string, data: dtoCustomer) => {
  return api.put(`/v1/category/customer/${id}`, data);
};

export const deteleCustomer = (id: string) => {
  return api.delete(`/v1/category/customer/${id}`);
};

//Chassis
export const getChassis = (searchFilter = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/chs-wgt?${queryString}`);
};

export const addChassis = (data: dtoChassis) => {
  return api.post("/v1/category/chs-wgt", data);
};
export const updateChassis = (id: string, data: dtoChassis) => {
  return api.put(`/v1/category/chs-wgt/${id}`, data);
};

export const deteleChassis = (id: string) => {
  return api.delete(`/v1/category/chs-wgt/${id}`);
};

//Phương án
export const getMethodDelivery = (searchFilter = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/delivery-mode${queryString}`);
};

export const addMethodDelivery = (data: dtoMethodDelivery) => {
  return api.post("/v1/category/delivery-mode", data);
};
export const updateMethodDelivery = (id: string, data: dtoMethodDelivery) => {
  return api.put(`/v1/category/delivery-mode/${id}`, data);
};

export const deteleMethodDelivery = (id: string) => {
  return api.delete(`/v1/category/delivery-mode/${id}`);
};

//Cảng
export const getTerminal = (searchFilter = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/terminal${queryString}`);
};

export const addTerminal = (data: dtoTerminals) => {
  return api.post("/v1/category/terminal", data);
};
export const updateTerminal = (id: string, data: dtoTerminals) => {
  return api.put(`/v1/category/terminal/${id}`, data);
};

export const deteleTerminal = (id: string) => {
  return api.delete(`/v1/category/terminal/${id}`);
};

//Phương tiện

export const getWeightCategory = (searchFilter = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/weight-category?${queryString}`);
};

export const addWeightCategory = (data: dtoWeightCategory) => {
  return api.post("/v1/category/weight-category", data);
};
export const updateWeightCategory = (id: string, data: dtoWeightCategory) => {
  return api.put(`/v1/category/weight-category/${id}`, data);
};

export const deteleWeightCategory = (id: string) => {
  return api.delete(`/v1/category/weight-category/${id}`);
};
//Phương thức
export const getDeliveryMethod = (searchFilter = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/delivery-method?${queryString}`);
};

export const addDeliveryMethod = (data: dtoDeliveryMethod) => {
  return api.post("/v1/category/delivery-method", data);
};
export const updateDeliveryMethod = (id: string, data: dtoDeliveryMethod) => {
  return api.put(`/v1/category/delivery-method/${id}`, data);
};

export const deteleDeliveryMethod = (id: string) => {
  return api.delete(`/v1/category/delivery-method/${id}`);
};

//Mapsize
export const getCntrSztpMap = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/cntr-sztp-map${queryString}`);
};

export const addCntrSztpMap = (data: dtoCntrSztpMap) => {
  return api.post("/v1/category/cntr-sztp-map", data);
};
export const updateCntrSztpMap = (id: string, data: dtoCntrSztpMap) => {
  return api.put(`/v1/category/cntr-sztp-map/${id}`, data);
};

export const deteleCntrSztpMap = (id: string) => {
  return api.delete(`/v1/category/cntr-sztp-map/${id}`);
};

//Danh mục dùng chung
export const getDmgCode = (searchFilter = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/dmg-code?${queryString}`);
};

export const addDmgCode = (data: dtoDmgCode) => {
  return api.post("/v1/category/dmg-code", data);
};
export const updateDmgCode = (id: string, data: dtoDmgCode) => {
  return api.put(`/v1/category/dmg-code/${id}`, data);
};

export const deleteDmgCode = (id: string) => {
  return api.delete(`/v1/category/dmg-code/${id}`);
};
//Loại hàng
export const getCargoType = (searchFilter = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/cargo-type?${queryString}`);
};

export const addCargoType = (data: dtoCargoType) => {
  return api.post("/v1/category/cargo-type", data);
};
export const updateCargoType = (id: string, data: dtoCargoType) => {
  return api.put(`/v1/category/cargo-type/${id}`, data);
};

export const deleteCargoType = (id: string) => {
  return api.delete(`/v1/category/cargo-type/${id}`);
};

//Hàng hóa
export const getCommodity = (searchFilter = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/commodity?${queryString}`);
};

export const addCommodity = (data: dtoCommodity) => {
  return api.post("/v1/category/commodity", data);
};
export const updateCommodity = (id: string, data: dtoCommodity) => {
  return api.put(`/v1/category/commodity/${id}`, data);
};

export const deleteCommodity = (id: string) => {
  return api.delete(`/v1/category/commodity/${id}`);
};

//Tổ đội công nhân
export const getWGroup = (searchFilter = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/w-group?${queryString}`);
};

export const addWGroup = (data: dtoWGroup) => {
  return api.post("/v1/category/w-group", data);
};

export const updateWGroup = (id: string, data: dtoWGroup) => {
  return api.put(`/v1/category/w-group/${id}`, data);
};

export const deleteWGroup = (id: string) => {
  return api.delete(`/v1/category/w-group/${id}`);
};

//Cảng chuyển tải
export const getTransit = (searchFilter = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/transit-mode?${queryString}`);
};

// Trạng thái Container
export const getStateMode = () => {
  return api.get(`/v1/category/state-mode`);
};

// Cảng xếp
export const getCangXep = () => {
  return api.get(`/v1/category/cang-xep`);
};

// Hướng (cntr class)
export const getCntrClass = () => {
  return api.get(`/v1/category/class-mode`);
};

export const addCntrClass = (data: dtoClassMode) => {
  return api.post("/v1/category/class-mode", data);
};

export const updateCntrClass = (id: string, data: dtoClassMode) => {
  return api.put(`/v1/category/class-mode/${id}`, data);
};

export const deleteCntrClass = (id: string) => {
  return api.delete(`/v1/category/class-mode/${id}`);
};

// Thông tin cảng
export const getTerminalInformation = () => {
  return api.get(`/v1/category/terminal-inf-current-port`);
};

// export const updateTerminalInformation = (
//   id: string,
//   data: dtoTerminalInformation
// ) => {
//   return api.put(`/v1/category/terminal-inf/${id}`, data);
// };

export const updateTerminalInformation = (
  id: string,
  data: dtoTerminalInformation
) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      if (value instanceof File || value instanceof Blob) {
        formData.append(key, value);
      } else {
        formData.append(key, String(value));
      }
    }
  });

  return api.put(`/v1/category/terminal-inf/${id}`, formData);
};

export const getFile = (filePath: string) => {
  return api.get(`v1/category/file-minio/get-file?filePath=${filePath}`, {
    responseType: "blob",
  });
};

// Chi tiết dịch vụ tàu
export const getNoticeVesselServiceDtl = () => {
  return api.get(`/v1/berth/notice-vessel-service-dtl`);
};
export const addNoticeVesselServiceDtl = (data: dtoNoticeVesselServiceDtl) => {
  return api.post("/v1/berth/notice-vessel-service-dtl", data);
};

export const updateNoticeVesselServiceDtl = (
  id: string,
  data: dtoNoticeVesselServiceDtl
) => {
  return api.put(`/v1/berth/notice-vessel-service-dtl/${id}`, data);
};

export const deleteNoticeVesselServiceDtl = (id: string) => {
  return api.delete(`/v1/berth/notice-vessel-service-dtl/${id}`);
};

// Chỉ dẫn xếp dỡ
export const getLoadingGuidelines = () => {
  return api.get(`/v1/om/handl-inst`);
};

export const addLoadingGuidelines = (data: dtoHandlInst) => {
  return api.post("/v1/om/handl-inst", data);
};

export const updateLoadingGuidelines = (id: string, data: dtoHandlInst) => {
  return api.put(`/v1/om/handl-inst/${id}`, data);
};

export const deleteLoadingGuidelines = (id: string) => {
  return api.delete(`/v1/om/handl-inst/${id}`);
};

export const getEquipment = () => {
  return api.get(`v1/category/equipment`);
};

// Danh mục bảng
export const getCategoryTable = () => {
  return api.get(`/v1/category/table`);
};

// All job types
export const getAllJob = (searchFiler: SearchFilter[], param?: string) => {
  const queryString = filterQueryString(searchFiler);
  const url = `/v1/category/all-job-type${queryString}`;
  if (!param) {
    return api.get(url);
  }
  return api.get(`/v1/category/all-job-type${queryString}&${param}`);
};
export const addAllJob = (data: any) => {
  return api.post("/v1/category/all-job-type", data);
};
export const updateAllJob = (id: string, data: any) => {
  return api.put(`/v1/category/all-job-type/${id}`, data);
};
export const deleteAllJob = (id: string) => {
  return api.delete(`/v1/category/all-job-type/${id}`);
};
export const getAllJobById = (id: string) => {
  return api.get(`/v1/category/all-job-type/${id}`);
};

// export const getFindAttachServices = (orderType: string) => {
//   return api.get(`/v1/category/find-attach-services/${orderType}`);
// };

export const getFindAttachServices = (orderType: string) => {
  return api.get(
    `/v1/billing/danh-muc/find-attach-services?orderType=${orderType}`
  );
};
