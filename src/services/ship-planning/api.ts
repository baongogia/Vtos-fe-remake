/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/config/axios";
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";
import { BayData } from "@/model/ship/ship-definition/shipInfo";
import { dtoExportContainer } from "@/model/ship/ke-hoach/ExportContainer";
import { dtoImExSeq } from "@/model/ship/ke-hoach/ListOrder";
import { GoupFactor, Status } from "@/model/ship/ke-hoach/TotalExpport";
import {
  dtoAllocationRequest,
  dtoUnallocationRequest,
} from "@/model/ship/ke-hoach/Allocation";
import { dtoSetting } from "@/model/ship/setting";

// Thiết lập quy luật
export const getShipRule = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/ship-planning/ship-rule?${queryString}`);
};

export const addShipRule = (data: dtoSetting) => {
  return api.post("/v1/ship-planning/ship-rule", data);
};

export const updateShipRule = (id: string, data: dtoSetting) => {
  return api.put(`/v1/ship-planning/ship-rule/${id}`, data);
};

export const deleteShipRule = (id: string) => {
  return api.delete(`/v1/ship-planning/ship-rule/${id}`);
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
  let url = `/v1/ship-planning/cmc?${queryString}&isImport=${isImport}`;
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

export const getPrintCMC = (ids: string[]) => {
  const url =
    "/v1/ship-planning/print-cmc?" + ids.map((id) => `id=${id}`).join("&");
  return api.get(url);
};

// Thong tin tau
export const getVesselInfor = (
  shipCD: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `v1/ship-planning/thong-tin-tau${queryString}`;
  if (shipCD !== undefined) {
    url += `&shipCD=${shipCD}`;
  }
  return api.get(url);
};

export const addShipInfor = (data: any) => {
  return api.post("/v1/ship-planning/thong-tin-tau", data);
};

export const updateShipInfor = (id: string, data: any) => {
  return api.put(`/v1/ship-planning/thong-tin-tau/${id}`, data);
};

// Dinh nghia tau
export const getShipDefinition = () => {
  const url = "/v1/om/dinh-nghia-tau";
  return api.get(url);
};
//Thiết kế tàu
export const getShipDesign = (
  shipCD: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  const url = `/v1/ship-planning/find-bay${queryString}&shipCD=${shipCD}`;
  return api.get(url);
};

//ADD Sơ đồ bay
export const addShipDesign = (shipCD: string, data: BayData) => {
  const url = `/v1/ship-planning/bay/${shipCD}`;
  return api.post(url, data);
};

// Lấy số lượng bay tối đa
export const getWeightMax = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/ship-planning/bay-slot${queryString}`);
};

export const addWeightMax = (data: any) => {
  return api.post(`/v1/ship-planning/bay-slot`, data);
};

export const updateWeightMax = (id: string, data: any) => {
  return api.put(`/v1/ship-planning/bay-slot/${id}`, data);
};

export const deleteWeightMax = (id: string) => {
  return api.delete(`/v1/ship-planning/bay-slot/${id}`);
};

// update sơ đồ bay
export const updateShipDesign = (shipCD: string, data: BayData) => {
  const url = `/v1/ship-planning/update-bay/${shipCD}`;
  return api.put(url, data);
};

// delete sơ đồ bay
export const deleteShipDesign = (data: any) => {
  return api.delete("/v1/ship-planning/delete-bay", { data });
};

//get bay slot
export const getBayDetail = (shipCD: string, bayAmount: string) => {
  return api.get(
    `/v1/ship-planning/find-bay-design?shipCD=${shipCD}&bayAmount=${bayAmount}`
  );
};

//add baydesign
export const addBayDesign = (shipCD: string, data: BayData) => {
  return api.post(`/v1/ship-planning/bay-design/${shipCD}`, data);
};

//update baydesign
export const updateBayDesign = (shipCD: string, data: BayData) => {
  return api.put(`/v1/ship-planning/bay-design/${shipCD}`, data);
};

//get baydesignByShipCD
export const getBayDesignByShipCD = (shipCD: string) => {
  return api.get(`/v1/ship-planning/all-bay-design?shipCD=${shipCD}`);
};

//get dữ liệu cảng đích
export const getDestinationPod = (shipKey: string) => {
  return api.get(`/v1/ship-planning/pod?shipKey=${shipKey}`);
};

// get dữ liệu vùng
export const getAreaFilter = () => {
  return api.get("/v1/om/area-order-by");
};

//get dữ liệu theo block
export const getBlockByPOD = (
  shipKey: string,
  shipCD: string,
  shipYear: string,
  shipVoy: string,
  pod: string
) => {
  return api.get(
    `/v1/ship-planning/c-block?shipKey=${shipKey}&shipCD=${shipCD}&shipYear=${shipYear}&shipVoy =${shipVoy}&pod=${pod}`
  );
};

//get dữ liệu theo bay
export const getBayByBlock = (
  shipKey: string,
  shipCD: string,
  shipYear: string,
  shipVoy: string,
  block: string,
  pod: string
) => {
  return api.get(
    `/v1/ship-planning/c-bay?shipKey=${shipKey}&shipCD=${shipCD}&shipYear=${shipYear}&shipVoy =${shipVoy}&block=${block}&pod=${pod}`
  );
};

//get danh sách cntr xuất tàu
export const getDestinationPodByShipCD = (
  isoSztp?: string,
  pod?: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/ship-planning/container-export-list${queryString}`;
  if (isoSztp !== undefined) {
    url += `&isoSztp=${isoSztp}`;
  }
  if (pod !== undefined) {
    url += `&pod=${pod}`;
  }
  return api.get(url);
};

//get Bay Row Tier
export const getBay = (shipCD: string) => {
  return api.get(`/v1/om/cvbay?shipCD=${shipCD}`);
};

export const getRow = (shipCD: string) => {
  return api.get(`/v1/om/cvrow?shipCD=${shipCD}`);
};

export const getTier = (shipCD: string) => {
  return api.get(`/v1/om/cvtier?shipCD=${shipCD}`);
};

//get cập nhật danh sách cntr xuất tàu
export const getListCntrExport = (
  cVBay: string,
  cVRow: string,
  cVTier: string,
  isoSztp: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/ship-planning/cap-nhat-ds-cont-xuat-tau?${queryString}&cVBay=${cVBay}&cVRow=${cVRow}&cVTier=${cVTier}`;
  if (isoSztp !== undefined) {
    url += `&isoSztp=${isoSztp}`;
  }
  return api.get(url);
};

export const updateListCntrExport = (id: string, data: dtoExportContainer) => {
  return api.put(`/v1/ship-planning/cap-nhat-ds-cont-xuat-tau/${id}`, data);
};

//get outBound
export const getOutBound = (laneCD: string) => {
  return api.get(`/v1/ship-planning/service-lane?laneCD=${laneCD}`);
};

//get GCWORK
export const getGCWORK = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/list-gc-order?${queryString}`);
};

//add GCWORK
export const createGCWork = (
  shipCD: string,
  shipYear: string,
  shipVoy: string,
  data: any
) => {
  return api.post(
    `/v1/ship-planning/profile/${shipCD}/${shipYear}/${shipVoy}`,
    data
  );
};

//update BayDesign
export const updateGCWork = (shipCD: string, data: any) => {
  return api.put(`/v1/ship-planning/update-weight/${shipCD}`, data);
};

//add Sequence
export const createSequence = (
  shipCD: string,
  shipYear: string,
  shipVoy: string,
  data: any
) => {
  return api.put(
    `/v1/ship-planning/sequence/${shipCD}/${shipYear}/${shipVoy}`,
    data
  );
};

//get DG  Imdg data
export const getDG = () => {
  return api.get("/v1/category/imdg-data");
};

//delete GC_work
export const deleteProfile = (data: any, shipCD: string) => {
  return api.delete(`/v1/ship-planning/delete-profile/${shipCD}`, { data });
};

//CMC
export const getCrane = (isImport: boolean) => {
  const url = `v1/ship-planning/crane?isImport=${isImport}`;
  return api.get(url);
};

//get GCWORK kế hoạch dỡ
export const getGCWORKDo = (
  shipKey: string,
  shipCD: string,
  shipYear: string,
  shipVoy: string
) => {
  return api.get(
    `/v1/ship-planning/ke-hoach-do-container?shipKey=${shipKey}&shipCD=${shipCD}&shipYear=${shipYear}&shipVoy=${shipVoy}`
  );
};
//get GCWORK kế hoạch dỡ
export const getGCWORKDoprint = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/list-gc-work?${queryString}`);
};

//findMaxCntrSeq
export const findMaxCntrSeqData = (
  shipCD: string,
  shipYear: string,
  shipVoy: string,
  hatchAmount: number
) => {
  return api.get(
    `/v1/ship-planning/max-seq-po-discharge?shipCD=${shipCD}&shipYear=${shipYear}&shipVoy=${shipVoy}&hatchAmount=${hatchAmount}`
  );
};
// Gán cẩu
export const getEquipment = (shipKey: string) => {
  const url = `v1/ship-planning/equipments?shipKey=${shipKey}`;
  return api.get(url);
};

export const getBayHatch = (shipCD: string) => {
  const url = `v1/ship-planning/bay-hatch-infos?shipCD=${shipCD}`;
  return api.get(url);
};

export const getListOrder = (shipKey: string, shipCD: string) => {
  const url = `v1/ship-planning/list-order?shipKey=${shipKey}&shipCD=${shipCD}`;
  return api.get(url);
};

export const getListQty = (shipKey: string, shipCD: string) => {
  const url = `v1/ship-planning/list-qty?shipKey=${shipKey}&shipCD=${shipCD}`;
  return api.get(url);
};

// get nguoi dang su dung cau
export const getUserUsingGCWork = (shipKey: string) => {
  return api.get(`/v1/ship-planning/gan-cau/user-lock?shipKey=${shipKey}`);
};

export const lockGanCau = (shipKey: string) => {
  return api.post(`/v1/ship-planning/gan-cau/lock-act/${shipKey}`);
};

export const unlockGanCau = (shipKey: string) => {
  return api.post(`/v1/ship-planning/gan-cau/unlock-act/${shipKey}`);
};

export const addListOrder = (data: dtoImExSeq) => {
  return api.post(`/v1/ship-planning/gan-cau`, data);
};

export const updateListOrder = (data: dtoImExSeq) => {
  return api.put(`/v1/ship-planning/gan-cau`, data);
};

export const deleteListOrder = (data: dtoImExSeq) => {
  return api.put(`/v1/ship-planning/delete-gan-cau`, { data });
};

export const getAllocation = (
  shipKey: string,
  inBound: boolean,
  outBound: boolean,
  lock?: boolean
) => {
  let url = `v1/ship-planning/phan-bo-select?shipKey=${shipKey}&inBound=${inBound}&outBound=${outBound}`;
  if (lock !== undefined) {
    url += `&lock=${lock}`;
  }
  return api.get(url);
};

export const createAllocation = (data: dtoAllocationRequest) => {
  return api.post(`/v1/ship-planning/phan-bo`, data);
};

export const updateUnallocation = (data: dtoUnallocationRequest) => {
  return api.put(`/v1/ship-planning/huy-phan-bo`, data);
};

export const getSchedule = (shipKey: string) => {
  const url = `v1/ship-planning/schedule?shipKey=${shipKey}`;
  return api.get(url);
};

// Lưu sequence kế hoạch dỡ
export const updateSeq = (data: any) => {
  const url = `/v1/ship-planning/inbound-sequence`;
  return api.put(url, data);
};

//get thống kê kết hoạch xếp dỡ
export const fetTotalPlaning = (
  shipKey: string,
  status: Status,
  groupFactor: GoupFactor
) => {
  return api.get(
    `/v1/ship-planning/thong-ke-ke-hoach-xep-do?shipKey=${shipKey}&status=${status}&groupFactor=${groupFactor}`
  );
};

// In kế hoạch Inbound
export const printInBound = (
  shipKey: string,
  options: string[],
  chkListContROB: boolean
) => {
  const params = new URLSearchParams();
  params.append("shipKey", shipKey);
  options.forEach((option) => params.append("options", option));
  params.append("chkListContROB", chkListContROB.toString());
  const url = `/v1/ship-planning/in-ke-hoach-inbound?${params.toString()}`;
  return api.get(url);
};

// In kế hoạch Outbound
export const printOutBound = (
  shipKey: string,
  options: string[],
  isPlan: boolean,
  chkListContROB: boolean
) => {
  const params = new URLSearchParams();
  params.append("shipKey", shipKey);
  options.forEach((option) => params.append("options", option));
  params.append("chkListContROB", chkListContROB.toString());
  params.append("isPlan", isPlan.toString());
  const url = `/v1/ship-planning/in-ke-hoach-outbound?${params.toString()}`;
  return api.get(url);
};

export const deleteShipDetail = (id: string) => {
  return api.delete(`/v1/ship-planning/thong-tin-tau/${id}`);
};

export const addDesignSodobay = (shipCD: string, data: any) => {
  return api.post(
    `/v1/ship-planning/thiet-ke-so-do-bay/ham-khoang/${shipCD}`,
    data
  );
};

// [
//   {
//     "unitKey": "",
//     "bayAmount": "01",
//     "maxHoldTier": 3,
//     "hatchAmount": 2
//   }
// ]

export const updateDesignSodobay = (data: any) => {
  return api.put(`/v1/ship-planning/thiet-ke-so-do-bay/ham-khoang`, data);
};

// [
//   {
//     "bayHatchId": "1",
//     "bayAmount": "01",
//     "maxHoldTier": 3,
//     "hatchAmount": 2
//   }
// ]

export const deleteDesignSodobay = (data: any) => {
  return api.delete("/v1/ship-planning/delete-bay", { data });
};

// {
//   "bayHatchIds": [
//     1,
//     2,
//     3
//   ]
// }
