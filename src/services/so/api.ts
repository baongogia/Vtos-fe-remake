/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/config/axios";
import { SearchFilter } from "../search";
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { ContainerData } from "@/model/billing/containerData";

// #region Tally
export const getTauChuyen = () => {
  return api.get("/v1/so/tally/ship");
};

export const getToDoiCongNhan = () => {
  return api.get("/v1/so/tally/to-doi-cong-nhan");
};

export const getThietBi = () => {
  return api.get("/v1/so/tally/thiet-bi");
};

export const getTallyBay = (shipCD?: string) => {
  let url = `v1/ship-planning/find-bay?`;
  if (shipCD) {
    url += `shipCD=${shipCD}`;
  }
  return api.get(url);
};

export const getBay = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/so/tally/bay?${queryString}`);
};

export const getCongViec = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/so/tally/cong-viec?${queryString}`);
};

export const getContByBay = (shipKey: string, cVBay: string) => {
  let url = `/v1/so/tally/cont-by-bay?`;
  if (shipKey) {
    url += `shipKey=${shipKey}`;
  }
  if (cVBay) {
    url += `&cVBay=${cVBay}`;
  }
  return api.get(url);
};

export const getTractor = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/so/tally/tractor?${queryString}`);
};

export const getArea = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/dropdown/area?${queryString}`);
};

export const getEquipment = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/dropdown/equipment-gate?${queryString}`);
};

export const getEquipmentByBlock = (block: string) => {
  return api.get(`/v1/dropdown/tb-equ-cover?block=${block}`);
};

export const updateAPRON = (id: string, data: any) => {
  return api.put(`/v1/so/tally/apron/${id}`, data);
};

export const completeJob = (id: string, data: any) => {
  return api.put(`/v1/so/tally/complete-job/${id}`, data);
};

//#region CHE
export const getThietBiChe = (equType: string) => {
  return api.get(`/v1/so/che/thiet-bi?equType=${equType}`);
};

export const getBlockChe = (equPre: string) => {
  return api.get(`/v1/so/che/block?equPre=${equPre}`);
};

export const getBayChe = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/so/che/bay?${queryString}`);
};

export const getBayMap = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/so/che/bay-map?${queryString}`);
};

export const getContInBay = (block: string, bay: string) => {
  let url = `/v1/so/che/cont-on-bay?`;
  if (block) {
    url += `block=${block}`;
  }
  if (bay) {
    url += `&bay=${bay}`;
  }
  return api.get(url);
};

export const getContInArea = (area: string) => {
  return api.get(`/v1/so/che/cont-in-area?area=${area}`);
};

export const searchContainer = (
  searchFilter: SearchFilter[] = [],
  equNo: string,
  cntrNo: string
) => {
  return api.get(
    `/v1/so/che/cont-by-equ${searchFilter}?equNo=${equNo}&cntrNo=${cntrNo}`
  );
};

export const getAllJobList = (
  cBlock?: string,
  cBay?: string,
  area?: string,
  equPre?: string,
  cntrNo?: string
) => {
  let url = `/v1/so/che/all-job-list`;
  const params = new URLSearchParams();
  if (equPre) params.append("equPre", equPre);
  if (cBlock) params.append("cBlock", cBlock);
  if (cBay) params.append("cBay", cBay);
  if (area) params.append("area", area);
  if (cntrNo) params.append("cntrNo", cntrNo);
  const queryString = params.toString();
  if (queryString) {
    url += `?${queryString}`;
  }
  return api.get(url);
};

export const changeJobPosition = (data: any) => {
  return api.put(`/v1/so/che/change-job-pos`, data);
};

export const changeJobPositionDaoChuyen = (id: string, data: any) => {
  return api.put(`/v1/so/che/change-pos/${id}`, data);
};

export const daoChuyenArea = (id: string, data: any) => {
  return api.put(`/v1/so/che/change-pos-area/${id}`, data);
};

export const completeJobChe = (id: string, data: any) => {
  return api.put(`/v1/so/che/complete-yard-job/${id}`, data);
};

//#region Gate
export const getContInforGate = (cntrNo: string) => {
  return api.get(`/v1/so/gate/container-information?cntrNo=${cntrNo}`);
};

export const getALlGateList = () => {
  return api.get(`/v1/dropdown/thiet-bi-cong`);
};

export const getReprintData = (
  searchFilter: SearchFilter[] = [],
  fromDate?: string,
  toDate?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/so/gate/re-print${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  return api.get(url);
};

export const getListContainerByGate = (
  searchFilter: SearchFilter[] = [],
  cntrNo?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/so/gate/list-container${queryString}`;
  if (cntrNo) {
    url += `?cntrNo=${cntrNo}`;
  }
  return api.get(url);
};

export const rePrintGateout = (
  cntrNo?: string,
  pinCode?: string,
  eirNo?: string
) => {
  let url = `/v1/so/gate/re-print-gate-out?cntrNo=${cntrNo}`;

  if (pinCode !== undefined && pinCode !== "") {
    url += `&pinCode=${pinCode}`;
  }
  if (eirNo !== undefined && eirNo !== "") {
    url += `&eirNo=${eirNo}`;
  }
  return api.get(url);
};

export const getGateInOutInformation = (
  typeGate: string,
  cntrNo?: string,
  pinCode?: string,
  eirNo?: string
) => {
  let url = `/v1/so/gate/gate-in-out-information?typeGate=${typeGate}`;
  if (cntrNo !== undefined && cntrNo !== "") {
    url += `&cntrNo=${cntrNo}`;
  }
  if (pinCode !== undefined && pinCode !== "") {
    url += `&pinCode=${pinCode}`;
  }
  if (eirNo !== undefined && eirNo !== "") {
    url += `&eirNo=${eirNo}`;
  }
  return api.get(url);
};

export const getEquPosition = (
  shipCD: string,
  shipYear: string,
  shipVoy: string,
  ptnrCode?: string,
  ixCD?: string,
  fe?: string,
  sztp?: string,
  hcChk?: string,
  pol?: string,
  pod?: string,
  fdest?: string,
  weight?: string,
  delv?: string,
  gway?: string,
  cargoType?: string,
  blNo?: string,
  equNo?: string,
  equSeq?: string,
  transType?: string,
  fpod?: string,
  laneCd?: string,
  cntrCond?: string,
  cntrNo?: string
) => {
  let url = `/v1/so/gate/equ-position?shipCD=${shipCD}&shipYear=${shipYear}&shipVoy=${shipVoy}`;
  if (ptnrCode) {
    url += `&ptnrCode=${ptnrCode}`;
  }
  if (ixCD) {
    url += `&ixCD=${ixCD}`;
  }
  if (fe) {
    url += `&fe=${fe}`;
  }
  if (sztp) {
    url += `&sztp=${sztp}`;
  }
  if (hcChk) {
    url += `&hcChk=${hcChk}`;
  }
  if (pol) {
    url += `&pol=${pol}`;
  }
  if (pod) {
    url += `&pod=${pod}`;
  }
  if (fdest) {
    url += `&fdest=${fdest}`;
  }
  if (weight) {
    url += `&weight=${weight}`;
  }
  if (delv) {
    url += `&delv=${delv}`;
  }
  if (gway) {
    url += `&gway=${gway}`;
  }
  if (cargoType) {
    url += `&cargoType=${cargoType}`;
  }
  if (blNo) {
    url += `&blNo=${blNo}`;
  }
  if (equNo) {
    url += `&equNo=${equNo}`;
  }
  if (equSeq) {
    url += `&equSeq=${equSeq}`;
  }
  if (transType) {
    url += `&transType=${transType}`;
  }
  if (fpod) {
    url += `&fpod=${fpod}`;
  }
  if (laneCd) {
    url += `&laneCd=${laneCd}`;
  }
  if (cntrCond) {
    url += `&cntrCond=${cntrCond}`;
  }
  if (cntrNo) {
    url += `&cntrNo=${cntrNo}`;
  }
  return api.get(url);
};

export const saveGateIn = (data: any) => {
  return api.post("/v1/so/gate/save-gate-in", data);
};

export const saveGateInContSao = (data: any) => {
  return api.post("/v1/so/gate/save-gate-in-cont-sao", data);
};

export const saveGateOut = (id: string, data: any) => {
  return api.put(`/v1/so/gate/save-gate-out/${id}`, data);
};

export const getWeightTraffic = (truckNo?: string, romoocNo?: string) => {
  let url = `/v1/so/gate/weight-traffic`;
  if (truckNo) {
    url += `&truckNo=${truckNo}`;
  }
  if (romoocNo) {
    url += `&romoocNo=${romoocNo}`;
  }
  return api.get(url);
};

export const getGateWeightTraffic = (truckNo?: string, romoocNo?: string) => {
  let url = `/v1/category/gate-weight-traffic`;
  const params = new URLSearchParams();
  if (truckNo) {
    params.append("truckNo", truckNo);
  }
  if (romoocNo) {
    params.append("romoocNo", romoocNo);
  }
  const queryString = params.toString();
  if (queryString) {
    url += `?${queryString}`;
  }
  return api.get(url);
};

// Lenh ha cont hang
export const AddCreditLenhHaContHang = (data: ContainerData[]) => {
  return api.post("/v1/billing/thu-tuc/lenh-ha-cont-hang/save-credit", data);
};

// Dao chuyen vung
export const changePosArea = (cntrId: string, data: any) => {
  return api.put(`/v1/so/che/change-pos-area/${cntrId}`, data);
};
// {
//   "cntrNo": "AVIU2210398",
//   "cArea": "APRON"
// }
// Dao chuyen khong co job
export const changePos = (cntrId: string, data: any) => {
  return api.put(`/v1/so/che/change-pos/${cntrId}`, data);
};
// {
//   "cntrNo": "AVIU2210398",
//   "isoSztp": "22G0",
//   "cBlock": "A1",
//   "cBay": "01(02)",
//   "cRow": "01",
//   "cTier": "1",
//   "oldpos": "01-1",
//   "oldBlock": "A1",
//   "oldBay": "03(04)",
//   "equNo": "HAGS",
//   "cTractor": "HAGS"
// }

export const checkGatePos = (
  block: string,
  bay: string,
  row: string,
  tier: string
) => {
  return api.get(
    `/v1/so/gate/check-gate-pos?block=${block}&bay=${bay}&row=${row}&tier=${tier}`
  );
};

// Khóa thiết bị
export const lockEquipment = (equipment: string) => {
  return api.post(`/v1/so/che/lock-equipment/${equipment}`);
};

// Khóa thiết bị
export const unLockEquipment = (equipment: string) => {
  return api.post(`/v1/so/che/unlock-equipment/${equipment}`);
};

export const getChassisWeight = (localSztp?: string) => {
  const url = `/v1/dropdown/chs-wgt?localSztp=${localSztp}`;
  return api.get(url);
};

// Empty-request
export const getEmptyRequestList = (truckNo?: string, eirNo?: string) => {
  let url = `/v1/so/empty-request/gate-input?`;
  if (truckNo) {
    url += `truckNo=${truckNo}`;
  }
  if (eirNo) {
    url += `&eirNo=${eirNo}`;
  }
  return api.get(url);
};

//#region TRUCK
export const getDevice = (
  searchFilter: SearchFilter[] = [],
  equType: string = "YT"
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/so/truck/device${queryString}`;
  if (equType) {
    url += `&equType=${equType}`;
  }
  return api.get(url);
};

export const getJobListTruck = (
  searchFilter: SearchFilter[] = [],
  jobType: string
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/so/truck/job-list${queryString}&jobType=${jobType}`);
};

export const getCurrentJob = (
  searchFilter: SearchFilter[] = [],
  equNo: string
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/so/truck/current-job${queryString}&equNo=${equNo}`);
};
