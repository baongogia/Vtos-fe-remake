/* eslint-disable @typescript-eslint/no-explicit-any */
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
  isoSizeType?: string[]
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
  if (isoSizeType !== undefined && isoSizeType.length > 0) {
    url += (url ? "&" : "") + isoSizeType.map((id) => `isoSizeType=${id}`).join("&");
  }
  return api.get(url);
};

// Thống kê tồn bãi
export const getYardInventoryStatisticsTotal = (
  searchFilter: SearchFilter[] = [],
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
    url += block.map((id) => `&block=${id}`).join("&");
  }
  if (area !== undefined && area.length > 0) {
    url += area.map((id) => `&area=${id}`).join("&");
  }
  if (transist !== undefined) {
    url += `&transist=${transist}`;
  }
  if (terminalCode !== undefined) {
    url += `&terminalCode=${terminalCode}`;
  }
  if (isoSizeType !== undefined && isoSizeType.length > 0) {
    url += isoSizeType.map((id) => `&isoSizeType=${id}`).join("&");
  }
  if (cargoType !== undefined && cargoType.length > 0) {
    url += cargoType.map((id) => `&cargoType=${id}`).join("&");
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
    url += contCondition.map((id) => `&contCondition=${id}`).join("&");
  }
  if (portCode !== undefined) {
    url += `&portCode=${portCode}`;
  }
  if (fpod !== undefined) {
    url += `&fpod=${fpod}`;
  }
  return api.get(url);
};

export const getYardInventoryStatisticsDetail = (
  searchFilter: SearchFilter[] = [],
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
  fpod?: string,
  receiveDeliveryPort?: string,
) => {
  const queryString = filterQueryString(searchFilter);
  // const params: string[] = [];
  // const push = (key: string, value: any) => {
  //   if (value === undefined || value === null || value === "") return;
  //   params.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  // };
  let url = `/v1/report/thong-ke-ton-bai/detail${queryString}`;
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
    url += (url ? "&" : "") + block.map((id) => `block=${id}`).join("&");
  }
  if (area !== undefined && area.length > 0) {
    url += (url ? "&" : "") + area.map((id) => `area=${id}`).join("&");
  }
  if (transist !== undefined) {
    url += `&transist=${transist}`;
  }
  if (terminalCode !== undefined) {
    url += `&terminalCode=${terminalCode}`;
  }
  if (isoSizeType !== undefined && isoSizeType.length > 0) {
    url +=
      (url ? "&" : "") + isoSizeType.map((id) => `isoSizeType=${id}`).join("&");
  }
  if (cargoType !== undefined && cargoType.length > 0) {
    url +=
      (url ? "&" : "") + cargoType.map((id) => `cargoType=${id}`).join("&");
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
    url +=
      (url ? "&" : "") + contCondition.map((id) => `contCondition=${id}`).join("&");
  }
  if (portCode !== undefined) {
    url += `&portCode=${portCode}`;
  }
  if (fpod !== undefined) {
    url += `&fpod=${fpod}`;
  }
  if (receiveDeliveryPort !== undefined) {
    url += `&receiveDeliveryPort=${receiveDeliveryPort}`;
  }
  return api.get(url);
};

// Dao chuyen noi bo
export const getDaoChuyenNoiBo = (
  fromDate: string,
  toDate: string,
  operationCode?: string,
  isoSizeType?: string,
  fullEmpty?: string,
  equPre?: string
) => {
  let url = `/v1/report/dao-chuyen-noi-bo-tren-bai/detail?`;
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (isoSizeType) {
    url += `&isoSizeType=${isoSizeType}`;
  }
  if (fullEmpty) {
    url += `&fullEmpty=${fullEmpty}`;
  }
  if (equPre) {
    url += `&equPre=${equPre}`;
  }
  return api.get(url);
};
export const getDaoChuyenNoiBoTotal = (
  fromDate: string,
  toDate: string,
  operationCode?: string,
  isoSizeType?: string,
  fullEmpty?: string,
  yardJob?: string
) => {
  let url = `/v1/report/dao-chuyen-noi-bo-tren-bai?`;
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (isoSizeType) {
    url += `&isoSizeType=${isoSizeType}`;
  }
  if (fullEmpty) {
    url += `&fullEmpty=${fullEmpty}`;
  }
  if (yardJob) {
    url += `&yardJob=${yardJob}`;
  }
  return api.get(url);
};
// San luong de
export const getSanLuongDe = (
  fromDate: string,
  toDate: string,
  isoSizeType?: string[],
  cargoType?: string[],
  jobType?: string,
  fe?: string,
  containerClass?: string,
  operationCode?: string,
  dMethodCode?: string,
  shipKey?: string
) => {
  let url = `/v1/report/san-luong-de?`;
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (isoSizeType !== undefined && isoSizeType.length > 0) {
    url +=
      (url ? "&" : "") + isoSizeType.map((id) => `isoSizeType=${id}`).join("&");
  }
  if (cargoType !== undefined && cargoType.length > 0) {
    url +=
      (url ? "&" : "") + cargoType.map((id) => `cargoType=${id}`).join("&");
  }
  if (jobType) {
    url += `&jobType=${jobType}`;
  }
  if (fe) {
    url += `&fe=${fe}`;
  }
  if (containerClass) {
    url += `&containerClass=${containerClass}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (dMethodCode) {
    url += `&dMethodCode=${dMethodCode}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  return api.get(url);
};

// Lenh giao nhan
export const containerOrderDetails = (
  hoanTat: string,
  fromDate: string,
  toDate: string,
  shipKey?: string,
  cargoType?: string,
  operationCode?: string,
  transist?: string,
  bookingNo?: string,
  blNo?: string,
  isoSize?: string,
  paymentType?: string,
  terminal?: string,
  createdBy?: string,
  eirNo?: string,
  cjModeCode?:  string[]
) => {
  let url = `/v1/report/lenh-giao-nhan-container/detail?`;
  if (hoanTat) {
    url += `&hoanTat=${hoanTat}`;
  }
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (cargoType) {
    url += `&cargoType=${cargoType}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (transist) {
    url += `&transist=${transist}`;
  }
  if (bookingNo) {
    url += `&bookingNo=${bookingNo}`;
  }
  if (blNo) {
    url += `&blNo=${blNo}`;
  }
  if (isoSize) {
    url += `&isoSize=${isoSize}`;
  }
  if (paymentType) {
    url += `&paymentType=${paymentType}`;
  }
  if (terminal) {
    url += `&terminal=${terminal}`;
  }
  if (createdBy) {
    url += `&createdBy=${createdBy}`;
  }
  if (eirNo) {
    url += `&eirNo=${eirNo}`;
  }
  if (cjModeCode !== undefined && cjModeCode.length > 0) {
    url += (url ? "&" : "") + cjModeCode.map((id) => `cjModeCode=${id}`).join("&");
  }
  return api.get(url);
};

export const containerOrder = (
  hoanTat: string,
  fromDate: string,
  toDate: string,
  shipKey?: string,
  cargoType?: string,
  operationCode?: string,
  transist?: string,
  bookingNo?: string,
  blNo?: string,
  isoSize?: string,
  paymentType?: string,
  createdBy?: string,
  eirNo?: string,
  cjModeCode?: Array<string>
) => {
  let url = `/v1/report/lenh-giao-nhan-container?`;
  if (hoanTat) {
    url += `&hoanTat=${hoanTat}`;
  }
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (cargoType) {
    url += `&cargoType=${cargoType}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (transist) {
    url += `&transist=${transist}`;
  }
  if (bookingNo) {
    url += `&bookingNo=${bookingNo}`;
  }
  if (blNo) {
    url += `&blNo=${blNo}`;
  }
  if (isoSize) {
    url += `&isoSize=${isoSize}`;
  }
  if (paymentType) {
    url += `&paymentType=${paymentType}`;
  }
  if (createdBy) {
    url += `&createdBy=${createdBy}`;
  }
  if (eirNo) {
    url += `&eirNo=${eirNo}`;
  }
  if (cjModeCode) {
    url += `&cjModeCode=${cjModeCode}`;
  }
  return api.get(url);
};

// Lenh dich vu
export const containerServiceDetails = (
  hoanTat: string,
  fromDate: string,
  toDate: string,
  shipKey?: string,
  cargoType?: string,
  operationCode?: string,
  transist?: string,
  bookingNo?: string,
  blNo?: string,
  isoSize?: string,
  paymentType?: string,
  terminal?: string,
  createdBy?: string,
  eirNo?: string,
  cjModeCode?: Array<string>
) => {
  let url = `/v1/report/lenh-dich-vu-container/detail?`;
  if (hoanTat) {
    url += `&hoanTat=${hoanTat}`;
  }
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (cargoType) {
    url += `&cargoType=${cargoType}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (transist) {
    url += `&transist=${transist}`;
  }
  if (bookingNo) {
    url += `&bookingNo=${bookingNo}`;
  }
  if (blNo) {
    url += `&blNo=${blNo}`;
  }
  if (isoSize) {
    url += `&isoSize=${isoSize}`;
  }
  if (paymentType) {
    url += `&paymentType=${paymentType}`;
  }
  if (terminal) {
    url += `&terminal=${terminal}`;
  }
  if (createdBy) {
    url += `&createdBy=${createdBy}`;
  }
  if (eirNo) {
    url += `&eirNo=${eirNo}`;
  }
  if (cjModeCode) {
    url += `&cjModeCode=${cjModeCode}`;
  }
  return api.get(url);
};

export const containerService = (
  hoanTat: string,
  fromDate: string,
  toDate: string,
  shipKey?: string,
  cargoType?: string,
  operationCode?: string,
  transist?: string,
  bookingNo?: string,
  blNo?: string,
  isoSize?: string,
  paymentType?: string,
  createdBy?: string,
  eirNo?: string,
  cjModeCode?: Array<string>
) => {
  let url = `/v1/report/lenh-dich-vu-container?`;
  if (hoanTat) {
    url += `&hoanTat=${hoanTat}`;
  }
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (cargoType) {
    url += `&cargoType=${cargoType}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (transist) {
    url += `&transist=${transist}`;
  }
  if (bookingNo) {
    url += `&bookingNo=${bookingNo}`;
  }
  if (blNo) {
    url += `&blNo=${blNo}`;
  }
  if (isoSize) {
    url += `&isoSize=${isoSize}`;
  }
  if (paymentType) {
    url += `&paymentType=${paymentType}`;
  }
  if (createdBy) {
    url += `&createdBy=${createdBy}`;
  }
  if (eirNo) {
    url += `&eirNo=${eirNo}`;
  }
  if (cjModeCode) {
    url += `&cjModeCode=${cjModeCode}`;
  }
  return api.get(url);
};
// Bao cao bien ban ket toan giao nhan hang
export const getBaoCaoBienBanKetToanGiaoNhanHang = (
  shipKey: string,
  shipCD?: string,
  imEx?: string,
  atw?: string,
  atcd?: string,
  atwl?: string,
  atc?: string
) => {
  let url = `/v1/report/bien-ban-ket-toan-giao-nhan-hang?`;
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (shipCD) {
    url += `&shipCD=${shipCD}`;
  }
  if (imEx) {
    url += `&imEx=${imEx}`;
  }
  if (atw) {
    url += `&atw=${atw}`;
  }
  if (atcd) {
    url += `&atcd=${atcd}`;
  }
  if (atwl) {
    url += `&atwl=${atwl}`;
  }
  if (atc) {
    url += `&atc=${atc}`;
  }
  return api.get(url);
};
// Bao cao san luong xep do cont theo sa lan
export const getBaoCaoSanLuongXepDoContTheoSaLan = (
  operationCode: string,
  cntrClassCd: string,
  cargoTypeName: string,
  sizeType: string,
  isLocal: string,
  fe: string,
  terminalCode: string,
  deliverType: string,
  shipKey: string,
  rdOin: string,
  fromDate: string,
  toDate: string,
  cbQuy: string
) => {
  let url = `/v1/report/san-luong-xep-do-cont-theo-salan/detail?`;
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (cntrClassCd) {
    url += `&cntrClassCd=${cntrClassCd}`;
  }
  if (cargoTypeName) {
    url += `&cargoTypeName=${cargoTypeName}`;
  }
  if (sizeType) {
    url += `&sizeType=${sizeType}`;
  }
  if (isLocal) {
    url += `&isLocal=${isLocal}`;
  }
  if (fe) {
    url += `&fe=${fe}`;
  }
  if (terminalCode) {
    url += `&terminalCode=${terminalCode}`;
  }
  if (deliverType) {
    url += `&deliverType=${deliverType}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (rdOin) {
    url += `&rdOin=${rdOin}`;
  }
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (cbQuy) {
    url += `&cbQuy=${cbQuy}`;
  }
  return api.get(url);
};
export const getBaoCaoSanLuongXepDoContTheoSaLanAll = (
  operationCode: string,
  cntrClassCd: string,
  cargoTypeName: string,
  sizeType: string,
  isLocal: string,
  fe: string,
  terminalCode: string,
  deliverType: string,
  shipKey: string,
  rdOin: string,
  fromDate: string,
  toDate: string,
  cbQuy: string
) => {
  let url = `/v1/report/san-luong-xep-do-cont-theo-salan?`;
  if (fromDate) {
    url += `fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (cntrClassCd !== '*' && cntrClassCd) {
    url += `&cntrClassCd=${cntrClassCd}`;
  }
  if (cargoTypeName) {
    url += `&cargoTypeName=${cargoTypeName}`;
  }
  if (sizeType) {
    url += `&sizeType=${sizeType}`;
  }
  if (isLocal) {
    url += `&isLocal=${isLocal}`;
  }
  if (fe) {
    url += `&fe=${fe}`;
  }
  if (terminalCode) {
    url += `&terminalCode=${terminalCode}`;
  }
  if (deliverType) {
    url += `&deliverType=${deliverType}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (rdOin) {
    url += `&rdOin=${rdOin}`;
  }
  if (cbQuy) {
    url += `&cbQuy=${cbQuy}`;
  }
  return api.get(url);
};

// Thống kê hạ bãi / lấy kho
export const getYardDropOffOrPickupStatistics = (
  fromDate: string,
  toDate: string,
  isInOut: string,
  operationCode?: string,
  isLocal?: string,
  containerClass?: string,
  status?: string
) => {
  let url = `/v1/report/thong-ke-ha-bai-lay-nguyen?`;
  url += `&fromDate=${fromDate}`;
  url += `&toDate=${toDate}`;
  url += `&isInOut=${isInOut}`;
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (isLocal) {
    url += `&isLocal=${isLocal}`;
  }
  if (containerClass) {
    url += `&containerClass=${containerClass}`;
  }
  if (status) {
    url += `&status=${status}`;
  }
  return api.get(url);
};

// Đão chuyển trên bãi
export const getYardTransferOperations = (
  searchFilter: SearchFilter[] = [],
  fromDate: string,
  toDate: string,
  operationCode?: string,
  isoSizeType?: string,
  fullEmpty?: string,
  yardJob?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/report/dao-chuyen-tren-bai/detail?${queryString}`;
  url += `&fromDate=${fromDate}`;
  url += `&toDate=${toDate}`;
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (isoSizeType) {
    url += `&isoSizeType=${isoSizeType}`;
  }
  if (fullEmpty) {
    url += `&fullEmpty=${fullEmpty}`;
  }
  if (yardJob) {
    url += `&yardJob=${yardJob}`;
  }
  return api.get(url);
};

// Bao cao container nhap xuat sa lan
export const gerReportContExImBarge = (
  nhapXuat?: string,
  shipKey?: string,
  operationCode?: string,
  dMethodOutCode?: string,
  jobStatus?: string,
  cargoType?: string,
  cjModeCode?: string,
  isLocal?: string,
  cmStatus?: string,
  fe?: string,
  isoSt?: string,
  equipment?: string
) => {
  let url = `/v1/report/bao-cao-container-nhap-xuat-sa-lan?`;
   if (nhapXuat) {
    url += `nhapXuat=${nhapXuat}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (dMethodOutCode) {
    url += `&dMethodOutCode=${dMethodOutCode}`;
  }
  if (jobStatus) {
    url += `&jobStatus=${jobStatus}`;
  }
  if (cargoType) {
    url += `&cargoType=${cargoType}`;
  }
  if (cjModeCode) {
    url += `&cjModeCode=${cjModeCode}`;
  }
  if (isLocal) {
    url += `&isLocal=${isLocal}`;
  }
  if (cmStatus) {
    url += `&cmStatus=${cmStatus}`;
  }
  if (fe) {
    url += `&fe=${fe}`;
  }
  if (isoSt) {
    url += `&isoSt=${isoSt}`;
  }
  if (equipment) {
    url += `&equipment=${equipment}`;
  }
  return api.get(url);
};
// Bao cao sai / mat chi
export const getBaoCaoSaiMatChi = (
  shipKey: string,
  isMiss?: string,
  isWrong?: string,
  operationCode?: string,
  fe?: string,
  isoSztp?: string,
  cntrNo?: string
) => {
  let url = `/v1/report/bao-cao-mat-sai-chi?`;
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (isMiss) {
    url += `&isMiss=${isMiss}`;
  }
  if (isWrong) {
    url += `&isWrong=${isWrong}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (fe) {
    url += `&fe=${fe}`;
  }
  if (isoSztp) {
    url += `&isoSztp=${isoSztp}`;
  }
  if (cntrNo) {
    url += `&cntrNo=${cntrNo}`;
  }
  return api.get(url);
};
// Bao cao san luong container theo chu tau
export const getContainerThroughputReportOwnerVessel = (
  shipKey?: string,
  fromDay?: string,
  toDay?: string,
  oprCD?: string
) => {
  let url = `/v1/report/san-luong-container-theo-chu-tau?`;
  if (shipKey) {
    url += `shipKey=${shipKey}`;
  }
  if (fromDay) {
    url += `&fromDay=${fromDay}`;
  }
  if (toDay) {
    url += `&toDay=${toDay}`;
  }
  if (oprCD) {
    url += `&oprCD=${oprCD}`;
  }
  return api.get(url);
};

// Sản lượng cơ giới
export const getMechanicalEquipment_Detail = (
  // searchFilter: SearchFilter[] = [],
  timeCriteria: string,
  fromDate: string,
  toDate: string,
  mechanicalType: string,
  mechanicalValue?: string,
  shift?: string,
  cntrNo?: string,
  workerCode?: string,
  jobType?: string | string[],
  containerClass?: string[],
  shipKey?: string
) => {
  // const queryString = filterQueryString(searchFilter);
  const params: string[] = [];
  const push = (key: string, value: any) => {
    if (value === undefined || value === null || value === "") return;
    params.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  };
  let url = `/v1/report/san-luong-co-gioi/detail?`;
  url += `timeCriteria=${timeCriteria}`;
  url += `&fromDate=${fromDate}`;
  url += `&toDate=${toDate}`;
  url += `&mechanicalType=${mechanicalType}`;
  if (mechanicalValue) {
    url += `&mechanicalValue=${mechanicalValue}`;
  }
  if (shift) {
    url += `&shift=${shift}`;
  }
  if (cntrNo) {
    url += `&cntrNo=${cntrNo}`;
  }
  if (workerCode) {
    url += `&workerCode=${workerCode}`;
  }
  if (jobType !== undefined && jobType !== null) {
    if (Array.isArray(jobType)) {
      jobType.forEach((j) => push("jobType", j));
    } else if (typeof jobType === "string") {
      // nếu là chuỗi phân tách bởi dấu phẩy thì tách ra, ngược lại coi là 1 giá trị
      jobType
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((j) => push("jobType", j));
    } else {
      push("jobType", jobType);
    }
  }
  if (containerClass !== undefined && containerClass.length > 0) {
    url +=
      (url ? "&" : "") +
      containerClass.map((id) => `containerClass=${id}`).join("&");
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  return api.get(url);
};

export const getMechanicalEquipment_Total = (
  // searchFilter: SearchFilter[] = [],
  timeCriteria: string,
  fromDate: string,
  toDate: string,
  mechanicalType: string,
  mechanicalValue?: string,
  shift?: string,
  cntrNo?: string,
  workerCode?: string,
  jobType?: string | string[],
  containerClass?: string[],
  shipKey?: string
) => {
  // const queryString = filterQueryString(searchFilter);
  const params: string[] = [];
  const push = (key: string, value: any) => {
    if (value === undefined || value === null || value === "") return;
    params.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  };
  let url = `/v1/report/san-luong-co-gioi?`;
  url += `timeCriteria=${timeCriteria}`;
  url += `&fromDate=${fromDate}`;
  url += `&toDate=${toDate}`;
  url += `&mechanicalType=${mechanicalType}`;
  if (mechanicalValue) {
    url += `&mechanicalValue=${mechanicalValue}`;
  }
  if (shift) {
    url += `&shift=${shift}`;
  }
  if (cntrNo) {
    url += `&cntrNo=${cntrNo}`;
  }
  if (workerCode) {
    url += `&workerCode=${workerCode}`;
  }
  if (jobType !== undefined && jobType !== null) {
    if (Array.isArray(jobType)) {
      jobType.forEach((j) => push("jobType", j));
    } else if (typeof jobType === "string") {
      // nếu là chuỗi phân tách bởi dấu phẩy thì tách ra, ngược lại coi là 1 giá trị
      jobType
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((j) => push("jobType", j));
    } else {
      push("jobType", jobType);
    }
  }
  if (containerClass !== undefined && containerClass.length > 0) {
    url +=
      (url ? "&" : "") +
      containerClass.map((id) => `containerClass=${id}`).join("&");
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  return api.get(url);
};

export const getMechanicalEquipment_TotalStaff = (
  timeCriteria: string,
  fromDate: string,
  toDate: string,
  mechanicalType: string,
  mechanicalValue?: string,
  shift?: string,
  cntrNo?: string,
  workerCode?: string,
  jobType?: string | string[],
  containerClass?: string[],
  shipKey?: string
) => {
  const params: string[] = [];
  const push = (key: string, value: any) => {
    if (value === undefined || value === null || value === "") return;
    params.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  };
  let url = `/v1/report/san-luong-co-gioi/summary-by-staff?`;
  url += `timeCriteria=${timeCriteria}`;
  url += `&fromDate=${fromDate}`;
  url += `&toDate=${toDate}`;
  url += `&mechanicalType=${mechanicalType}`;
  if (mechanicalValue) {
    url += `&mechanicalValue=${mechanicalValue}`;
  }
  if (shift) {
    url += `&shift=${shift}`;
  }
  if (cntrNo) {
    url += `&cntrNo=${cntrNo}`;
  }
  if (workerCode) {
    url += `&workerCode=${workerCode}`;
  }
  if (jobType !== undefined && jobType !== null) {
    if (Array.isArray(jobType)) {
      jobType.forEach((j) => push("jobType", j));
    } else if (typeof jobType === "string") {
      // nếu là chuỗi phân tách bởi dấu phẩy thì tách ra, ngược lại coi là 1 giá trị
      jobType
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((j) => push("jobType", j));
    } else {
      push("jobType", jobType);
    }
  }
  if (containerClass !== undefined && containerClass.length > 0) {
    url +=
      (url ? "&" : "") +
      containerClass.map((id) => `containerClass=${id}`).join("&");
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  return api.get(url);
};

export const getMechanicalEquipment_TotalWork = (
  timeCriteria: string,
  fromDate: string,
  toDate: string,
  mechanicalType: string,
  mechanicalValue?: string,
  shift?: string,
  cntrNo?: string,
  workerCode?: string,
  jobType?: string | string[],
  containerClass?: string[],
  shipKey?: string
) => {
  const params: string[] = [];
  const push = (key: string, value: any) => {
    if (value === undefined || value === null || value === "") return;
    params.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  };
  let url = `/v1/report/san-luong-co-gioi/summary-by-job-type?`;
  url += `timeCriteria=${timeCriteria}`;
  url += `&fromDate=${fromDate}`;
  url += `&toDate=${toDate}`;
  url += `&mechanicalType=${mechanicalType}`;
  if (mechanicalValue) {
    url += `&mechanicalValue=${mechanicalValue}`;
  }
  if (shift) {
    url += `&shift=${shift}`;
  }
  if (cntrNo) {
    url += `&cntrNo=${cntrNo}`;
  }
  if (workerCode) {
    url += `&workerCode=${workerCode}`;
  }
  if (jobType !== undefined && jobType !== null) {
    if (Array.isArray(jobType)) {
      jobType.forEach((j) => push("jobType", j));
    } else if (typeof jobType === "string") {
      // nếu là chuỗi phân tách bởi dấu phẩy thì tách ra, ngược lại coi là 1 giá trị
      jobType
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((j) => push("jobType", j));
    } else {
      push("jobType", jobType);
    }
  }
  if (containerClass !== undefined && containerClass.length > 0) {
    url +=
      (url ? "&" : "") +
      containerClass.map((id) => `containerClass=${id}`).join("&");
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  return api.get(url);
};

// Cổng vào ra
export const getGateInOut_Detail = (
  timeIn: string,
  timeOut: string,
  chkIn?: string,
  chkOut?: string,
  operationCode?: string,
  cargoType?: string,
  cjModeCD?: string,
  dMethodCD?: string,
  isLocal?: string,
  isTruckBarge?: string,
  paymentType?: string,
  chkQuaHanLenh?: string,
  cmStatus?: string,
  status?: string,
  transistCD?: string,
  terminalCD?: string,
  isoSztp?: string,
  chkStuffUnStuff?: string[],
  shipKey?: string
) => {
  let url = `/v1/report/container-ra-vao-cong/detail?`;
  url += `&timeIn=${timeIn}`;
  url += `&timeOut=${timeOut}`;
  if (chkIn) {
    url += `&chkIn=${chkIn}`;
  }
  if (chkOut) {
    url += `&chkOut=${chkOut}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (cargoType) {
    url += `&cargoType=${cargoType}`;
  }
  if (cjModeCD) {
    url += `&cjModeCD=${cjModeCD}`;
  }
  if (dMethodCD) {
    url += `&dMethodCD=${dMethodCD}`;
  }
  if (isLocal) {
    url += `&isLocal=${isLocal}`;
  }
  if (isTruckBarge) {
    url += `&isTruckBarge=${isTruckBarge}`;
  }
  if (paymentType) {
    url += `&paymentType=${paymentType}`;
  }
  if (chkQuaHanLenh) {
    url += `&chkQuaHanLenh=${chkQuaHanLenh}`;
  }
  if (cmStatus) {
    url += `&cmStatus=${cmStatus}`;
  }
  if (status) {
    url += `&status=${status}`;
  }
  if (transistCD) {
    url += `&transistCD=${transistCD}`;
  }
  if (terminalCD) {
    url += `&terminalCD=${terminalCD}`;
  }
  if (isoSztp) {
    url += `&isoSztp=${isoSztp}`;
  }
  if (chkStuffUnStuff !== undefined && chkStuffUnStuff.length > 0) {
    url +=
      (url ? "&" : "") +
      chkStuffUnStuff.map((id) => `chkStuffUnStuff=${id}`).join("&");
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  return api.get(url);
};

export const getGateInOut_Total = (
  timeIn: string,
  timeOut: string,
  chkIn?: string,
  chkOut?: string,
  operationCode?: string,
  cargoType?: string,
  cjModeCD?: string,
  dMethodCD?: string,
  isLocal?: string,
  isTruckBarge?: string,
  paymentType?: string,
  chkQuaHanLenh?: string,
  cmStatus?: string,
  status?: string,
  transistCD?: string,
  terminalCD?: string,
  isoSztp?: string,
  chkStuffUnStuff?: string[],
  shipKey?: string
) => {
  let url = `/v1/report/container-ra-vao-cong?`;
  url += `&timeIn=${timeIn}`;
  url += `&timeOut=${timeOut}`;
  if (chkIn) {
    url += `&chkIn=${chkIn}`;
  }
  if (chkOut) {
    url += `&chkOut=${chkOut}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (cargoType) {
    url += `&cargoType=${cargoType}`;
  }
  if (cjModeCD) {
    url += `&cjModeCD=${cjModeCD}`;
  }
  if (dMethodCD) {
    url += `&dMethodCD=${dMethodCD}`;
  }
  if (isLocal) {
    url += `&isLocal=${isLocal}`;
  }
  if (isTruckBarge) {
    url += `&isTruckBarge=${isTruckBarge}`;
  }
  if (paymentType) {
    url += `&paymentType=${paymentType}`;
  }
  if (chkQuaHanLenh) {
    url += `&chkQuaHanLenh=${chkQuaHanLenh}`;
  }
  if (cmStatus) {
    url += `&cmStatus=${cmStatus}`;
  }
  if (status) {
    url += `&status=${status}`;
  }
  if (transistCD) {
    url += `&transistCD=${transistCD}`;
  }
  if (terminalCD) {
    url += `&terminalCD=${terminalCD}`;
  }
  if (isoSztp) {
    url += `&isoSztp=${isoSztp}`;
  }
  if (chkStuffUnStuff !== undefined && chkStuffUnStuff.length > 0) {
    url +=
      (url ? "&" : "") +
      chkStuffUnStuff.map((id) => `chkStuffUnStuff=${id}`).join("&");
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  return api.get(url);
};

// Biên bản giao nhận container OOG
export const getOOGHandoverRecord = (
  shipKey: string,
  cntrClass?: string,
  oprCD?: string,
  status?: string
) => {
  let url = `/v1/report/bien-ban-giao-nhan-container-oog?`;
  url += `&shipKey=${shipKey}`;
  if (cntrClass) {
    url += `&cntrClass=${cntrClass}`;
  }
  if (oprCD) {
    url += `&oprCD=${oprCD}`;
  }
  if (status) {
    url += `&status=${status}`;
  }
  return api.get(url);
};

// Báo cáo lưu bãi
export const getYardStorage = (
  searchFilter: SearchFilter[] = [],
  fromDate: string,
  toDate: string,
  traLai: string,
  contTinhLuuBai: string,
  shipKey?: string,
  trangThai?: string,
  operationCode?: string,
  cargoType?: string,
  isoSize?: string,
  fe?: string,
  isLocal?: string,
  isTruckBarge?: string,
  transist?: string,
  terminal?: string,
  cjModeCode?: string[],
  // params?: string,
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/report/luu-bai-container?${queryString}`;
  url += `&fromDate=${fromDate}`;
  url += `&toDate=${toDate}`;
  url += `&traLai=${traLai}`;
  url += `&contTinhLuuBai=${contTinhLuuBai}`;
  if (shipKey !== undefined) {
    url += `&shipKey=${shipKey}`;
  }
  if (trangThai !== undefined) {
    url += `&trangThai=${trangThai}`;
  }
  if (operationCode !== undefined) {
    url += `&operationCode=${operationCode}`;
  }
  if (cargoType !== undefined) {
    url += `&cargoType=${cargoType}`;
  }
  if (isoSize !== undefined) {
    url += `&isoSize=${isoSize}`;
  }
  if (fe !== undefined) {
    url += `&fe=${fe}`;
  }
  if (isLocal !== undefined) {
    url += `&isLocal=${isLocal}`;
  }
  if (isTruckBarge !== undefined) {
    url += `&isTruckBarge=${isTruckBarge}`;
  }
  if (transist !== undefined) {
    url += `&transist=${transist}`;
  }
  if (terminal !== undefined) {
    url += `&terminal=${terminal}`;
  }
  if (cjModeCode !== undefined && cjModeCode.length > 0) {
    url +=
      (url ? "&" : "") + cjModeCode.map((id) => `cjModeCode=${id}`).join("&");
  }
  // if (params !== undefined) {
  //   url += `&${params}`;
  // }
  return api.get(url);
};
// Bao cao dong / rut
export const getBaoCaoDongRut = (
  fromDate: string,
  toDate: string,
  selectType?: string,
  operationCode?: string,
  cjModeCode?: string,
  dMethodCode?: string,
  isoSizeType?: Array<string>,
  isLocal?: string,
  paymentType?: string
) => {
  let url = `/v1/report/san-luong-dong-rut/detail?`;
  if (selectType) {
    url += `&selectType=${selectType}`;
  }
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (cjModeCode) {
    url += `&cjModeCode=${cjModeCode}`;
  }
  if (dMethodCode) {
    url += `&dMethodCode=${dMethodCode}`;
  }
  if (isoSizeType) {
    url += `&isoSizeType=${isoSizeType}`;
  }
  if (isLocal) {
    url += `&isLocal=${isLocal}`;
  }
  if (paymentType) {
    url += `&paymentType=${paymentType}`;
  }
  return api.get(url);
};
// Ket toan nang ha container
export const getKetToanNangHaContainer = (
  fromDate: string,
  toDate: string,
  payerType?: string,
  paymentObject?: string,
  operationCode?: string,
  cargoType?: string,
  isLocal?: string,
  containerClass?: string,
  fe?: string,
  isoSt?: string,
  cjModeCode?: string,
  gateJob?: string,
  dMethodCode?: string,
  isTruckBarge?: string
) => {
  let url = `/v1/report/ket-toan-nang-ha-container?`;
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (payerType) {
    url += `&payerType=${payerType}`;
  }
  if (paymentObject) {
    url += `&paymentObject=${paymentObject}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (cargoType) {
    url += `&cargoType=${cargoType}`;
  }
  if (isLocal) {
    url += `&isLocal=${isLocal}`;
  }
  if (containerClass) {
    url += `&containerClass=${containerClass}`;
  }
  if (fe) {
    url += `&fe=${fe}`;
  }
  if (isoSt) {
    url += `&isoSt=${isoSt}`;
  }
  if (cjModeCode) {
    url += `&cjModeCode=${cjModeCode}`;
  }
  if (gateJob) {
    url += `&gateJob=${gateJob}`;
  }
  if (dMethodCode) {
    url += `&dMethodCode=${dMethodCode}`;
  }
  if (isTruckBarge) {
    url += `&isTruckBarge=${isTruckBarge}`;
  }
  return api.get(url);
};
// Dich vu container
export const getContainerService = (
  fromDate: string,
  toDate: string,
  operationCode?: string,
  isoSizeType?: string[],
  isLocal?: string,
  cjModeCode?: string,
  containerClass?: string,
  paymentType?: string
) => {
  let url = `/v1/report/san-luong-container-dich-vu/detail?`;
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (isoSizeType !== undefined && isoSizeType.length > 0) {
    url += (url ? "&" : "") + isoSizeType.map((id) => `isoSizeType=${id}`).join("&");
  }
  if (cjModeCode) {
    url += `&cjModeCode=${cjModeCode}`;
  }
  if (isLocal) {
    url += `&isLocal=${isLocal}`;
  }
  if (containerClass) {
    url += `&containerClass=${containerClass}`;
  }
  if (paymentType) {
    url += `&paymentType=${paymentType}`;
  }
  return api.get(url);
};
// Báo cáo container retow
export const getRestowContainer = (
  shipKey: string,
  operationCode?: string,
  fe?: string,
  jobTypeRf?: string
) => {
  let url = `/v1/report/container-restow?`;
  url += `&shipKey=${shipKey}`;
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (fe) {
    url += `&fe=${fe}`;
  }
  if (jobTypeRf) {
    url += `&jobTypeRf=${jobTypeRf}`;
  }
  return api.get(url);
};
// Container lạnh xếp dỡ tàu
export const getColdContainerLoading = (
  shipKey: string,
  cntrClass?: string,
  oprCD?: string,
  status?: string
) => {
  let url = `/v1/report/bao-cao-container-lanh-xep-do-tau?`;
  url += `shipKey=${shipKey}`;
  if (cntrClass) {
    url += `&cntrClass=${cntrClass}`;
  }
  if (oprCD) {
    url += `&oprCD=${oprCD}`;
  }
  if (status) {
    url += `&status=${status}`;
  }
  return api.get(url);
};
// Báo cáo giao nhận container lạnh
export const getColdContainerHandover = (
  shipKey: string,
  oprCd?: string,
  cntrClass?: string
) => {
  let url = `/v1/report/bien-ban-giao-nhan-cont-lanh?`;
  url += `&shipKey=${shipKey}`;
  if (oprCd) {
    url += `&oprCd=${oprCd}`;
  }
  if (cntrClass) {
    url += `&cntrClass=${cntrClass}`;
  }
  return api.get(url);
};
// Biên bản giao nhận cont hư hỏng
export const getHandoverRecordDamagedContainer = (
  shipKey: string,
  fe?: string,
  cntrClass?: string
) => {
  let url = `/v1/report/bien-ban-giao-nhan-container-hu-hong?`;
  url += `shipKey=${shipKey}`;
  if (fe) {
    url += `&fe=${fe}`;
  }
  if (cntrClass) {
    url += `&cntrClass=${cntrClass}`;
  }
  return api.get(url);
};
// Bao cao san luong container thong qua tau
export const getContainerThroughputReport = (
  fromDate: string,
  toDate: string,
  cntrClass: string,
  shipKey: string,
  oprCd: string
) => {
  let url = `/v1/report/san-luong-container-thong-qua-tau?`;
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (cntrClass) {
    url += `&cntrClass=${cntrClass}`;
  }
  if (oprCd) {
    url += `&oprCd=${oprCd}`;
  }
  return api.get(url);
};
export const getContainerThroughputReportDetail = (
  fromDate: string,
  toDate: string,
  cntrClass: string,
  shipKey: string,
  oprCd: string
) => {
  let url = `/v1/report/gisan-luong-container-thong-qua-tau/detail?`;
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (cntrClass) {
    url += `&cntrClass=${cntrClass}`;
  }
  if (oprCd) {
    url += `&oprCd=${oprCd}`;
  }
  return api.get(url);
};
// Bao cao xep do tau theo chuyen
export const getXepDoTauTheoChuyen = (shipKey?: string, oprId?: string) => {
  let url = `/v1/report/xep-do-tau-theo-chuyen?`;
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (oprId) {
    url += `&oprId=${oprId}`;
  }
  return api.get(url);
};
// Danh sach nhap / xuat container
export const getContainerInOut = (
  direction: string,
  shipKey?: string,
  operationCode?: string,
  cargoType?: string,
  isLocal?: string,
  cjModeCode?: string,
  dMethodOutCode?: string,
  cmStatus?: string,
  fe?: string,
  isoSt?: string,
  pod?: string,
  equipment?: string
) => {
  let url = `/v1/report/danh-sach-cont-nhap-xuat-tau?`;
  if (direction) {
    url += `&direction=${direction}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (cargoType) {
    url += `&cargoType=${cargoType}`;
  }
  if (isLocal) {
    url += `&isLocal=${isLocal}`;
  }
  if (cjModeCode) {
    url += `&cjModeCode=${cjModeCode}`;
  }
  if (dMethodOutCode) {
    url += `&dMethodOutCode=${dMethodOutCode}`;
  }
  if (cmStatus) {
    url += `&cmStatus=${cmStatus}`;
  }
  if (fe) {
    url += `&fe=${fe}`;
  }
  if (isoSt) {
    url += `&isoSt=${isoSt}`;
  }
  if (pod) {
    url += `&pod=${pod}`;
  }
  if (equipment) {
    url += `&equipment=${equipment}`;
  }
  return api.get(url);
};
export const getContainerInOutDetail = (
  direction: string,
  shipKey?: string,
  operationCode?: string,
  cargoType?: string,
  isLocal?: string,
  cjModeCode?: string,
  dMethodOutCode?: string,
  cmStatus?: string,
  fe?: string,
  isoSt?: string,
  pod?: string,
  equipment?: string
) => {
  let url = `/v1/report/danh-sach-cont-nhap-xuat-tau/detail?`;
  if (direction) {
    url += `&direction=${direction}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (cargoType) {
    url += `&cargoType=${cargoType}`;
  }
  if (isLocal) {
    url += `&isLocal=${isLocal}`;
  }
  if (cjModeCode) {
    url += `&cjModeCode=${cjModeCode}`;
  }
  if (dMethodOutCode) {
    url += `&dMethodOutCode=${dMethodOutCode}`;
  }
  if (cmStatus) {
    url += `&cmStatus=${cmStatus}`;
  }
  if (fe) {
    url += `&fe=${fe}`;
  }
  if (isoSt) {
    url += `&isoSt=${isoSt}`;
  }
  if (pod) {
    url += `&pod=${pod}`;
  }
  if (equipment) {
    url += `&equipment=${equipment}`;
  }
  return api.get(url);
};
// Bien ban giao nhan container nguy hiem
export const getHandoverRecordDangerousContainer = (
  shipKey?: string,
  contClass?: string,
  operationCode?: string,
  status?: string
) => {
  let url = `/v1/report/bien-ban-giao-nhan-container-nguy-hiem?`;
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (contClass) {
    url += `&contClass=${contClass}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (status) {
    url += `&status=${status}`;
  }
  return api.get(url);
};
// San luong container thong qua cang
export const getContainerThroughputReportPort = (
  fromDate: string,
  toDate: string,
  oprCD?: string,
  berthNo?: string,
  cargoType?: string,
  isLocal?: string,
  status?: string,
  isoSztp?: string,
  cntrClass?: string,
  shipKey?: string
) => {
  let url = `/v1/report/san-luong-container-thong-qua-cang?`;
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (oprCD) {
    url += `&oprCD=${oprCD}`;
  }
  if (berthNo) {
    url += `&berthNo=${berthNo}`;
  }
  if (cargoType) {
    url += `&cargoType=${cargoType}`;
  }
  if (isLocal) {
    url += `&isLocal=${isLocal}`;
  }
  if (status) {
    url += `&status=${status}`;
  }
  if (isoSztp) {
    url += `&isoSztp=${isoSztp}`;
  }
  if (cntrClass) {
    url += `&cntrClass=${cntrClass}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  return api.get(url);
};
export const getContainerThroughputReportPortDetail = (
  fromDate: string,
  toDate: string,
  oprCD?: string,
  berthNo?: string,
  cargoType?: string,
  isLocal?: string,
  status?: string,
  isoSztp?: string,
  cntrClass?: string,
  shipKey?: string
) => {
  let url = `/v1/report/san-luong-container-thong-qua-cang/detail?`;
  if (fromDate) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate) {
    url += `&toDate=${toDate}`;
  }
  if (oprCD) {
    url += `&oprCD=${oprCD}`;
  }
  if (berthNo) {
    url += `&berthNo=${berthNo}`;
  }
  if (cargoType) {
    url += `&cargoType=${cargoType}`;
  }
  if (isLocal) {
    url += `&isLocal=${isLocal}`;
  }
  if (status) {
    url += `&status=${status}`;
  }
  if (isoSztp) {
    url += `&isoSztp=${isoSztp}`;
  }
  if (cntrClass) {
    url += `&cntrClass=${cntrClass}`;
  }
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  return api.get(url);
};
// Thiet ke mau bao cao
export const createReportDesign = (data: any) => {
  return api.post("/v1/category/report-template", data);
};


// Báo cáo đóng rút
export const getStuffingUnstuffingReport = (
  searchFilter: SearchFilter[] = [],
  fromDate: string,
  toDate: string,
  selectType?: string,
  operationCode?: string,
  cjModeCode?: string,
  dMethodCode?: string,
  isoSizeType?: string[],
  isLocal?: string,
  paymentType?: string,
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/report/san-luong-dong-rut/detail?${queryString}`;
  url += `&fromDate=${fromDate}`;
  url += `&toDate=${toDate}`;
  if (selectType) {
    url += `&selectType=${selectType}`;
  }
  if (operationCode) {
    url += `&operationCode=${operationCode}`;
  }
  if (cjModeCode) {
    url += `&cjModeCode=${cjModeCode}`;
  }
  if (dMethodCode) {
    url += `&dMethodCode=${dMethodCode}`;
  }
  if (isoSizeType !== undefined && isoSizeType.length > 0) {
    url +=
      (url ? "&" : "") + isoSizeType.map((id) => `isoSizeType=${id}`).join("&");
  }
  if (isLocal) {
    url += `&isLocal=${isLocal}`;
  }
  if (paymentType) {
    url += `&paymentType=${paymentType}`;
  }
  return api.get(url);
};

// Kết toán xếp dỡ cont
export const getKetToanXepDo = (
  shipKey?: string,
  listOperationCode?: string,
  classCntr?: string,
  listTerm1?: string,
  listTerm2?: string,
  cjModeCode1?: string,
  cjModeCode2?: string,
  jobTypeRF?: string,
  fe?: string
) => {
  let url = `/v1/report/ket-toan-xep-do-container?`;
  if (shipKey) {
    url += `&shipKey=${shipKey}`;
  }
  if (listOperationCode) {
    url += `&listOperationCode=${listOperationCode}`;
  }
  if (classCntr) {
    url += `&class=${classCntr}`;
  }
  if (listTerm1) {
    url += `&listTerm1=${listTerm1}`;
  }
  if (listTerm2) {
    url += `&listTerm2=${listTerm2}`;
  }
  if (cjModeCode1) {
    url += `&cjModeCode1=${cjModeCode1}`;
  }
  if (cjModeCode2) {
    url += `&cjModeCode2=${cjModeCode2}`;
  }
  if (jobTypeRF) {
    url += `&jobTypeRF=${jobTypeRF}`;
  }
  if (fe) {
    url += `&fe=${fe}`;
  }
  return api.get(url);
};