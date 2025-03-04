import api from "@/config/axios";
import { SearchFilter } from "../search";
import { filterQueryString } from "@/utils/client/filterQueryString ";

// Bien dong bai
export const getBienDongBai = (
  fromDate: string,
  toDate: string,
  shipKey?: string,
  operationCode?: string,
  loaiBienDong?: string,
  cargoType?: string,
  cmStatus?: string,
  containerClass?: string,
  status?: string,
  dongRut?: string,
  isLocal?: string,
  cjModeCode?: string,
  dMethodCode?: string,
  cjModeOutCode?: string,
  dMethodOutCode?: string,
  isoSizeType?: Array<string>
) => {
  let url = `/v1/report/bien-dong-bai?`;
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (loaiBienDong) {
    url += `&loaiBienDong=${loaiBienDong}`;
  }
  if (cargoType) {
    url += `&cargoType=${cargoType}`;
  }
  if (cmStatus) {
    url += `&cmStatus=${cmStatus}`;
  }
  if (containerClass) {
    url += `&containerClass=${containerClass}`;
  }
  if (status) {
    url += `&status=${status}`;
  }
  if (dongRut) {
    url += `&dongRut=${dongRut}`;
  }
  if (isLocal) {
    url += `&isLocal=${isLocal}`;
  }
  if (cjModeCode) {
    url += `&cjModeCode=${cjModeCode}`;
  }
  if (dMethodCode) {
    url += `&dMethodCode=${dMethodCode}`;
  }
  if (cjModeOutCode) {
    url += `&cjModeOutCode=${cjModeOutCode}`;
  }
  if (dMethodOutCode) {
    url += `&dMethodOutCode=${dMethodOutCode}`;
  }
  if (isoSizeType) {
    url += `&isoSizeType=${isoSizeType.join(",")}`;
  }
  return api.get(url);
};

// Thống kê tồn bãi
export const getYardInventoryStatistics = (
  searchFilter: SearchFilter[] = [],
  blockArea: string,
  operationCd: string,
  contClass: string,
  shipK: string,
  carType: string,
  contCond: string,
  pod: string,
  portCd: string,
  dateTime: Date,
  storageDay?: number,
  shipKey?: string,
  block?: string[],
  area?: string[],
  transist?: string,
  terminalCode?: string,
  isoSizeType?: string[],
  cargoType?: string[],
  containerClass?: string,
  operationCode?: string,
  fe?: string,
  cjModeCode?: string,
  isLocal?: string,
  contCondition?: string[],
  portCode?: string,
  fpod?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/report/thong-ke-ton-bai?${queryString}`;
  if (dateTime !== undefined) {
    url += `&dateTime=${dateTime}`;
  }
  if (storageDay !== undefined) {
    url += `&storageDay=${storageDay}`;
  }
  if (shipKey !== undefined) {
    url += `&shipKey=${shipKey}`;
  }
  if (block !== undefined && block.length > 0) {
    url += block.map((id) => `block=${id}`).join("&");
  }
  if (area !== undefined && area.length > 0) {
    url += area.map((id) => `area=${id}`).join("&");
  }
  if (transist !== undefined) {
    url += `&transist=${transist}`;
  }
  if (terminalCode !== undefined) {
    url += `&terminalCode=${terminalCode}`;
  }
  if (isoSizeType !== undefined && isoSizeType.length > 0) {
    url += isoSizeType.map((id) => `isoSizeType=${id}`).join("&");
  }
  if (cargoType !== undefined && cargoType.length > 0) {
    url += cargoType.map((id) => `cargoType=${id}`).join("&");
  }
  if (containerClass !== undefined) {
    url += `&containerClass=${containerClass}`;
  }
  if (operationCode !== undefined) {
    url += `&operationCode=${operationCode}`;
  }
  if (fe !== undefined) {
    url += `&fe=${fe}`;
  }
  if (cjModeCode !== undefined) {
    url += `&cjModeCode=${cjModeCode}`;
  }
  if (isLocal !== undefined) {
    url += `&isLocal=${isLocal}`;
  }
  if (contCondition !== undefined && contCondition.length > 0) {
    url += contCondition.map((id) => `contCondition=${id}`).join("&");
  }
  if (portCode !== undefined) {
    url += `&portCode=${portCode}`;
  }
  if (fpod !== undefined) {
    url += `&fpod=${fpod}`;
  }
  url += `&blockArea=${blockArea}`;
  url += `&operationCd=${operationCd}`;
  url += `&contClass=${contClass}`;
  url += `&shipK=${shipK}`;
  url += `&carType=${carType}`;
  url += `&contCond=${contCond}`;
  url += `&pod=${pod}`;
  url += `&portCd=${portCd}`;
  return api.get(url);
};
