import api from "@/config/axios";
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "./search";

// shipCD
export const getVesselName = () => {
  return api.get(`/v1/om/vessel-name`);
};
// select by shipCD
export const getVesseDetail = (shipCD: string, shipYear: string) => {
  return api.get(`/v1/category/vessel-detail?shipCD=${shipCD}&shipYear=${shipYear}`);
};
//Hãng khai thác
export const getOPR = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/customer?${queryString}`);
};

//Hãng khai thác by ShipKey
export const getOPRByShipKey = (shipKey: string) => {
  return api.get(`/v1/om/opr?shipKey=${shipKey}`);
};

//Kích thước nội bộ
export const getLocalSZPT = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/cntr-sztp-map?${queryString}`);
};
// service
export const getService = () => {
  return api.get(`/v1/category/find-lane-cd`);
};

// Hãng khai thác
export const getOPRMain = (opption: string) => {
  return api.get(`/v1/category/find-opr?filterBy=${opption}`);
};

//Danh sách bến
export const getBerth = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/berth?${queryString}`);
};

// Mẫ Bến
export const getBerthCD = () => {
  return api.get(`/v1/category/find-berth-cd`);
};
// Mẫ Bến
export const getBitCD = (berthCD: string) => {
  return api.get(`/v1/category/find-bitt-cd?berthCD=${berthCD}`);
};
// Hướng (cntr class)
export const getCntrClass = () => {
  return api.get(`/v1/category/class-mode`);
};
//Trạng thái container
export const getContainerStatus = () => {
  return api.get(`/v1/category/state-mode`);
};

//Cáng xếp
export const getPORTCDTable = () => {
  return api.get(`/v1/category/cang-xep`);
};
//Cảng dỡ
export const getPODTable = () => {
  return api.get(`/v1/om/pod`);
};
//Cảng đích
export const getFPODTable = () => {
  return api.get(`/v1/om/fpod`);
};
//Loại hàng hóa
export const getCargoTypeTable = () => {
  return api.get(`/v1/category/cargo-type`);
};
//Phương án  (xài chung với phương án xuất)
export const getModeTable = (searchFilter: SearchFilter[] = []) => {
    const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/delivery-mode?${queryString}`);
};
//Phương án giao nhận (xài chung với phương án ra)
export const getMethodTable = () => {
  return api.get(`/v1/category/delivery-method`);
};
//Phương thức giao nhận
export const getDeliveryMethod = () => {
  return api.get(`/v1/category/delivery-method`);
};
//Hàng Hóa
export const getCMD = () => {
  return api.get(`/v1/category/commodity`);
};
//TLHQ
export const getTLHQTable = () => {
  return api.get(`/v1/om/tlhq-mode`);
};

//Cảng giao nhận
export const getDMGTable = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/dmg-code?${queryString}`);
};
//Cảng giao nhận pro
export const getTeminal = () => {
  return api.get(`/v1/category/find-terminal-cd`);
};
//Quá cảnh ===> Cảng chuyển
export const getTransitMode = () => {
  return api.get(`/v1/category/transit-mode`);
};

//Trạng thái Block
export const getBlockBayRowTier = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/block?${queryString}`);
};

//Trạng thái Vùng
export const getAreaTable = () => {
  return api.get(`/v1/om/area`);
};

//Bay theo Block
export const getBay = (block: string, localSztp: string) => {
  return api.get(
    `/v1/category/bay-by-block?block=${block}&localSztp=${localSztp}`
  );
};
//Row theo Block
export const getRow = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/yp-vno?${queryString}`);
};

//Tên tàu
export const getVesselNameBerth = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/vessel-name?${queryString}`);
};

//Năm tàu theo tàu
export const getVesselYear = (shipCD: string) => {
  return api.get(`/v1/om/distinct-ship-year?shipCD=${shipCD}`);
};

//Chuyến tàu theo tàu + năm
export const getVesselVoy = (shipCD: string, shipYear: string) => {
  return api.get(`/v1/om/calling-seq?shipCD=${shipCD}&shipYear=${shipYear}`);
};

export const getShipKey = (
  shipCD: string,
  shipYear: string,
  shipVoy: string
) => {
  return api.get(
    `/v1/om/ship-key?shipCD=${shipCD}&shipYear=${shipYear}&shipVoy=${shipVoy}`
  );
};

//Năm tàu theo tàu
export const getYearOnShipCD = (shipCD: string) => {
  return api.get(`/v1/om/year-based-on-ship-cd?shipCD=${shipCD}`);
};

// Equipment + máy kéo + xe nâng
export const getEquipment = () => {
  return api.get(`/v1/category/equipment`);
};

// Service (Lane)
export const getLane = () => {
  return api.get(`/v1/category/lane`);
};


//get Area 
export const getAreaInfor = () => {
  return api.get(`/v1/om/distinct-area`);
}