/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/config/axios";
import { filterQueryString } from "./../../utils/client/filterQueryString ";
import { SearchFilter } from "./../search";
import { WeightGroupData } from "@/model/yard/dinh-dang/weightGroupData";
import { dtoPreplaning } from "@/model/yard/ke-hoach/dtoPreplaning";

export interface ColorSetting {
  code: string;
  type: string;
  id: string;
  bgColor: string;
  foreColor: string;
  description: string | null;
  staffCd: string | null;
}
export enum ModeType {
  imf = "import_full",
  ime = "import_empty",
  emf = "export_full",
  eme = "export_empty",
}

export const getColorByType = (type: string) => {
  return api.get(`/v1/yard-planning/color-setting-based-on-type`, {
    params: { type },
  });
};

export const getColor = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/yard-planning/color-setting?${queryString}`);
};

export const createColorSetting = (data: ColorSetting) => {
  return api.post("/v1/yard-planning/color-setting", data);
};

export const updateColorSetting = (id: string, data: ColorSetting) => {
  return api.put(`/v1/yard-planning/color-setting/${id}`, data);
};

export const addColorSetting = (data: ColorSetting) => {
  return api.post(`/v1/yard-planning/color-setting`, data);
};

export const deleteColorSetting = (id: string) => {
  return api.delete(`/v1/yard-planning/color-setting/${id}`);
};

export const getSelectVessel = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/yard-planning/select-vessel${queryString}`);
};

// Dinh nghia thiet bi
export const getEquipment = (equType1: string) => {
  let url = `/v1/yard-planning/equipment-define`;
  if (equType1) {
    url += `?equType1=${equType1}`;
  }
  return api.get(url);
};

export const createEquipment = (data: any) => {
  return api.post(`/v1/yard-planning/equipment-define`, data);
};

export const updateEquipment = (id: number, data: any) => {
  return api.put(`/v1/yard-planning/equipment-define/${id}`, data);
};
// Dinh nghia vung phu
export const getAreaYard = (area: string) => {
  return api.get(`/v1/yard-planning/area-group?area=${area}`);
};

export const createAreaYard = (data: any) => {
  return api.post(`/v1/yard-planning/area-group`, data);
};

export const updateAreaYard = (id: number, data: any) => {
  return api.put(`/v1/yard-planning/area-group/${id}`, data);
};

export const deleteAreaYard = (id: string) => {
  return api.delete(`/v1/yard-planning/area-group/${id}`);
};

// Nhom trong luong
export const getWeightGrouping = () => {
  return api.get(`/v1/yard-planning/weight-group`);
};
// Ke hoach containe theo vung
export const getContainerListByArea = (cArea: string) => {
  return api.get(`/v1/yard-planning/area-cont-list?cArea=${cArea}`);
};

//Nhóm trọng lượng
export const getWeightGroup = (
  laneCD: string,
  is20: boolean,
  shipCD?: string
) => {
  let url = `/v1/yard-planning/weight-group?laneCD=${laneCD}&is20=${is20}`;
  if (shipCD !== "*") {
    url += `&shipCD=${shipCD}`;
  }
  return api.get(url);
};

// update Nhóm trọng lượng
export const updateWeightGroup = (
  laneCD: string,
  shipCD: string,
  data: Partial<WeightGroupData>
) => {
  return api.put(
    `/v1/yard-planning/weight-group?laneCD=${laneCD}&shipCD=${shipCD}`,
    data
  );
};

// Dinh nghia bai
export const getYardDefine = (block: string) => {
  return api.get(`/v1/yard-planning/yard-define?block=${block}`);
};

//Lấy bay theo block
export const getBayByBlockYard = (block: string) => {
  return api.get(`/v1/yard-planning/yard-define/block-design?block=${block}`);
};

export const createYardDefine = (data: any) => {
  return api.post(`/v1/yard-planning/yard-define`, data);
};

export const updateYardDefine = (id: number, data: any) => {
  return api.put(`/v1/yard-planning/yard-define/${id}`, data);
};

export const deleteYardDefine = (id: string) => {
  return api.delete(`/v1/yard-planning/yard-define/${id}`);
};

// Xoa plan
export const getDeletePlan = (
  beforeDeparture: boolean,
  isExport?: boolean,
  block?: string
) => {
  let url = `/v1/yard-planning/delete-plan?`;
  if (beforeDeparture) {
    url += `beforeDeparture=${beforeDeparture}`;
  }
  if (isExport) {
    url += `&isExport=${isExport}`;
  }
  if (block) {
    url += `&block=${block}`;
  }
  return api.get(url);
};

export const getListVessel = (beforeDeparture: boolean) => {
  return api.get(
    `/v1/yard-planning/list-vessel?beforeDeparture=${beforeDeparture}`
  );
};

export const deletePlan = (id: string) => {
  return api.delete(`/v1/yard-planning/delete-plan/${id}`);
};

// Trinh tu nang ha

export const getBlockOtp = () => {
  return api.get(`/v1/yard-planning/distinct-block`);
};

export const getBlockData = (block: string) => {
  return api.get(
    `/v1/yard-planning/sequence-setup/seqmodel-by-block?block=${block}`
  );
};
export const getBRT = (block: string) => {
  return api.get(
    `/v1/yard-planning/sequence-setup/bay-row-view?block=${block}`
  );
};
export const getBayRef = (block: string, typeCd: string) => {
  return api.get(
    `/v1/yard-planning/sequence-setup/bayref?block=${block}&typeCd=${typeCd}`
  );
};

export const createSeqmodel = (data: any) => {
  return api.post(`/v1/yard-planning/sequence-setup`, data);
};

export const updateBayRef = (data: any) => {
  return api.put(`v1/yard-planning/sequence-setup`, data);
};

export const deleteBayRef = (id: string) => {
  return api.delete(`/v1/yard-planning/sequence-setup/${id}`);
};

export const getUserSequenceSetup = (block: string) => {
  return api.get(`/v1/yard-planning/sequence-setup/user-lock?block=${block}`);
};

export const lockBlock = (block: string) => {
  return api.post(`/v1/yard-planning/sequence-setup/lock-act/${block}`);
};

export const unlockBlock = (block: string) => {
  return api.post(`/v1/yard-planning/sequence-setup/unlock-act/${block}`);
};

// Kế hoạch vùng

export const getSettingList = (
  searchFilter: SearchFilter[] = [],
  shipCD?: string,
  shipYear?: string,
  shipVoy?: string,
  cntrClass?: string,
  oprCD?: string,
  status?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/yard-planning/list-setting?${queryString}`;
  if (shipCD !== undefined) {
    url += `&shipCD=${shipCD}`;
  }
  if (shipYear !== undefined) {
    url += `&shipYear=${shipYear}`;
  }
  if (shipVoy !== undefined) {
    url += `&shipVoy=${shipVoy}`;
  }
  if (cntrClass !== undefined) {
    url += `&cntrClass=${cntrClass}`;
  }
  if (oprCD !== undefined) {
    url += `&oprCD=${oprCD}`;
  }
  if (status !== undefined) {
    url += `&status=${status}`;
  }
  return api.get(url);
};

// export const getAreaList = (areas: string[]) => {
//   const url = "/v1/yard-planning/list-area?";
//   return api.get(url);
// };

export const getAreaList = (areas: string[] = []) => {
  const url = "/v1/yard-planning/list-area";
  const queryParams =
    areas.length > 0
      ? `?${areas.map((area) => `area=${encodeURIComponent(area)}`).join("&")}`
      : "?area=*";
  return api.get(`${url}${queryParams}`);
};

export const getAreaListDtl = (code: string) => {
  return api.get(`/v1/yard-planning/list-area-dtl?code=${code}`);
};

export const createSetting = (data: any) => {
  return api.post(`v1/yard-planning/create-list-area`, data);
};

// export const updatePriority = (
//   shipCD: string,
//   shipYear: string,
//   shipVoy: string,
//   oprCD: string,
//   typeCD: string,
//   cargoType: string,
//   dmgCond: string,
//   sz: string,
//   hcChk: string,
//   pod: string,
//   fpol: string,
//   fe: string,
//   cntrClass: string,
//   data: any
// ) => {
//   let url = `/v1/yard-planning/update-priority?`;
//   if (shipCD !== undefined) {
//     url += `&shipCD=${shipCD}`;
//   }
//   if (shipYear !== undefined) {
//     url += `&shipYear=${shipYear}`;
//   }
//   if (shipVoy !== undefined) {
//     url += `&shipVoy=${shipVoy}`;
//   }
//   if (oprCD !== undefined) {
//     url += `&oprCD=${oprCD}`;
//   }
//   if (typeCD !== undefined) {
//     url += `&typeCD=${typeCD}`;
//   }
//   if (cargoType !== undefined) {
//     url += `&cargoType=${cargoType}`;
//   }
//   if (dmgCond !== undefined) {
//     url += `&dmgCond=${dmgCond}`;
//   }
//   if (sz !== undefined) {
//     url += `&sz=${sz}`;
//   }
//   if (hcChk !== undefined) {
//     url += `&hcChk=${hcChk}`;
//   }
//   if (pod !== undefined) {
//     url += `&pod=${pod}`;
//   }
//   if (fpol !== undefined) {
//     url += `&fpol=${fpol}`;
//   }
//   if (fe !== undefined) {
//     url += `&fe=${fe}`;
//   }
//   if (cntrClass !== undefined) {
//     url += `&cntrClass=${cntrClass}`;
//   }
//   return api.put(url, data);
// };

export const updatePriority = (data: any) => {
  return api.post("/v1/yard-planning/update-priority", data);
};

export const deleteSetting = (id: string) => {
  return api.delete(`/v1/yard-planning/list-setting/${id}`);
};

// Tieu chi gom nhom
export const getGroupingCriteria = (factor: string) => {
  let url = `/v1/yard-planning/group-factor?`;

  if (factor) {
    url += `&factor=${factor}`;
  }

  return api.get(url);
};

export const updateGroupFactor = (prtyItems: any[]) => {
  return api.put(`/v1/yard-planning/group-factor`, { prtyItems });
};

// Hien thi toan block
export const geBlockAllData = () => {
  return api.get("/v1/yard-planning/hien-thi-toan-block");
};

export const geBlockDetail = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(
    `/v1/yard-planning/hien-thi-toan-block/container-info${queryString}`
  );
};
export const geYardJob = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(
    `/v1/yard-planning/hien-thi-toan-block/cong-viec-bai${queryString}`
  );
};

export const blockCoordinate = (
  id: string,
  coordinates: {
    x?: string;
    y?: string;
    deg?: number;
  }
) => {
  return api.put(
    `/v1/yard-planning/hien-thi-toan-block/block-coordinate/${id}`,
    {
      x: coordinates.x,
      y: coordinates.y,
      deg: coordinates.deg,
    }
  );
};

export const areaCoordinate = (
  id: string,
  coordinates: {
    x: string;
    y: string;
  }
) => {
  return api.put(
    `/v1/yard-planning/hien-thi-toan-block/area-coordinate/${id}`,
    {
      x: coordinates.x,
      y: coordinates.y,
    }
  );
};

// Lập pre Planning

export const getLockField = () => {
  return api.get(`/v1/yard-planning/lock-field`);
};

export const getVesselCode = () => {
  return api.get(`/v1/yard-planning/distinct-vessel-code`);
};

export const getDistinctPod = (vesselCode?: string) => {
  let url = `/v1/yard-planning/distinct-pod?`;
  if (vesselCode) {
    url += `vesselCode=${vesselCode}`;
  }
  return api.get(url);
};

export const getDistinctFpod = (vesselCode?: string) => {
  let url = `/v1/yard-planning/distinct-fpod?`;
  if (vesselCode) {
    url += `vesselCode=${vesselCode}`;
  }
  return api.get(url);
};

export const getDistinctOpr = (vesselCode?: string) => {
  let url = `/v1/yard-planning/distinct-opr?`;
  if (vesselCode) {
    url += `vesselCode=${vesselCode}`;
  }
  return api.get(url);
};

export const getDistinctLaneCode = () => {
  return api.get(`/v1/yard-planning/distinct-lane-code`);
};

export const getSoundGrade = () => {
  return api.get(`/v1/yard-planning/sound-grade`);
};

export const getLayoutPrePlanning = (block: string) => {
  return api.get(
    `/v1/yard-planning/pre-planning/pre-planning-layout?block=${block}`
  );
};

export const getColorBlock = () => {
  return api.get(`/v1/yard-planning/pre-planning/pre-planning-color-by-block`);
};

export const getBlockName = () => {
  return api.get(`/v1/yard-planning/list-block`);
};

export const getBlockPreplan = (shipCd?: string, cntrClass?: string) => {
  let url = `/v1/yard-planning/pre-planning/pre-block-rank?`;
  if (shipCd) {
    url += `shipCd=${shipCd}`;
  }
  if (cntrClass) {
    url += `&cntrClass=${cntrClass}`;
  }
  return api.get(url);
};

export const getPreBlockVessel = () => {
  return api.get(`/v1/yard-planning/pre-planning/pre-block-rank/vessel`);
};

export const getPreBlockSetupSeq = (
  block: string,
  bayList: string,
  seq: number
) => {
  return api.get(
    `/v1/yard-planning/pre-planning/pre-block-rank/setup-seq?block=${block}&bayList=${bayList}&seq=${seq}`
  );
};

export const getStatistic = (shipCD: string, status: string, size: string) => {
  return api.get(
    `/v1/yard-planning/statistic-qty?shipCD=${shipCD}&status=${status}&size=${size}`
  );
};

export const getBarge = () => {
  return api.get(`/v1/yard-planning/pre-planning/pre-block-rank/select-barge`);
};

export const getBlNo = (
  bargeCD: string,
  bargeYear: string,
  bargeCallSeq: string
) => {
  return api.get(
    `/v1/yard-planning/distinct-bl-no?bargeCD=${bargeCD}&bargeYear=${bargeYear}&bargeCallSeq=${bargeCallSeq}`
  );
};

export const createPrePlanning = (data: any) => {
  return api.post(`v1/yard-planning/pre-planning/pre-planning-color`, data);
};

export const updatePrePlanning = (data: any) => {
  return api.put(`/v1/yard-planning/pre-planning/pre-planning-color`, data);
};

export const deletePrePlanning = (data: any) => {
  return api.delete(`/v1/yard-planning/pre-planning/pre-planning-color`, {
    data,
  });
};

//Tiêu chí gom nhóm
export const SaveGroupingCriteriaByType = (data: any) => {
  return api.put(`/v1/yard-planning/group-factor`, data);
};

//ĐỊNH NGHĨA BÃI
export const saveDefineYard = (data: any) => {
  return api.post(`/v1/yard-planning/yard-define/thiet-ke-block`, data);
};

//Hiển thị toàn bộ block
export const getPreviewSummary = (previewType: string) => {
  return api.get(
    `/v1/yard-planning/hien-thi-toan-block/preview-summary?previewType=${previewType}`
  );
};

//Hiện thị Bảng công viện hiện thị toàn block
export const getJobData = (
  shipCd: string,
  shipYear: string,
  shipVoy: string,
  modeType: ModeType
) => {
  return api.get(
    `/v1/yard-planning/hien-thi-toan-block/block-top-bay-plan?shipCd=${shipCd}&shipYear=${shipYear}&shipVoy=${shipVoy}&modeType=${modeType}`
  );
};

export const getContainerData = (queryParams: string) => {
  return api.get(
    `/v1/yard-planning/hien-thi-toan-block/assign-pos?${queryParams}`
  );
};

//Tìm kiếm container
export const handlesearchContainer = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(
    `/v1/yard-planning/hien-thi-toan-block/container-position?${queryString}`
  );
};

export const getOperatorYard = () => {
  return api.get(`/v1/category/cntr-sztp-map/dropdown-operator`);
};

//lập planing
export const createPlanning = (data: dtoPreplaning[]) => {
  return api.post(`/v1/yard-planning/hien-thi-toan-block/plan`, data);
};

export const deletePlanning = (data: dtoPreplaning[]) => {
  return api.delete(`/v1/yard-planning/hien-thi-toan-block/plan`, { data });
};
