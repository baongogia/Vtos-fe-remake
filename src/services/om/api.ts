import { OrderFilter } from "./../search";
/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/config/axios";
import { dtoArea } from "@/model/om/area/area";
import { dtoBlock } from "@/model/om/block/block";
import {
  dtoVermassInfoCommand,
  dtoVGMInforUpdate,
} from "@/model/om/container/vermassInfoCommand";
import { dtoRFConfig } from "@/model/om/container_lanh/RFConfig";
import {
  CreateRefeerOnOff,
  dtoRfOnOffCommand,
  UpdateRefeerOnOff,
} from "@/model/om/container_lanh/rfOnOffCommand";
import {
  dtoAddSoDoHamHang,
  dtoCntrDetails,
} from "@/model/om/hang_nhap/cntrDetail";
import { dtoCntrThru } from "@/model/om/hang_nhap/cntrThru";
import { dtoEmptyToExport } from "@/model/om/hang_xuat/emptyToExport";
import {
  ContainerExportPayload,
  dtoMnfLd,
  UpdateListContExportTab1Payload,
  UpdateListReservePayload,
} from "@/model/om/hang_xuat/mnfLd";
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";
import { UpdateReeferList } from "@/model/om/container_lanh/reeferList";
const limit = "limit=5000";
console.log(limit);

//5.6 Lịch sử giám sát container lạnh
export const getReeferMonitorDetail = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/reefer-monitor-detail${queryString}`);
};
//cắm rút container lạnh
export const getRefeerOnOff = (
  shipKey: string,
  store: boolean,
  tinhTrang?: string,
  fromDate?: string,
  toDate?: string,
  cntrNo?: string,
  cntrClass?: string
) => {
  let url = `/v1/om/plugin-out-cont?shipKey=${shipKey}&store=${store}&offset=0&limit=500000`;
  if (tinhTrang !== undefined) {
    url += `&tinhTrang=${tinhTrang}`;
  }
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  if (cntrNo) {
    url += `&cntrNo=${cntrNo}`;
  }
  if (cntrClass) {
    url += `&cntrClass=${cntrClass}`;
  }
  return api.get(url);
};

export const getRefeerOnOffDetail = (shipKey: string, cntrNo: string) => {
  return api.get(
    `/v1/om/plugin-out-cont/detail?shipKey=${shipKey}&cntrNo=${cntrNo}`
  );
};

export const addRFOO = (data: CreateRefeerOnOff) => {
  return api.post("/v1/om/plugin-out-cont", data);
};

export const updateRFOO = (data: UpdateRefeerOnOff) => {
  return api.put("/v1/om/plugin-out-cont", data);
};

export const addRefeerOnOff = (data: dtoRfOnOffCommand) => {
  return api.post("/v1/om/rf-on-off", data);
};

export const updateRefeerOnOff = (id: string, data: dtoRfOnOffCommand) => {
  return api.put(`/v1/category/vermass-info/${id}`, data);
};

export const deteleRefeerOnOff = (id: string) => {
  return api.delete(`/v1/om/rf-on-off/${id}`);
};
//PRI
export const getPRI = (searchFilter: SearchFilter[] = [], contSize: string) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/pti-list-cntr${queryString}&contSize=${contSize}`);
};
//PRIRF
export const getPRIRF = (
  searchFilter: SearchFilter[] = [],
  plugCondition: string,
  contSize: string
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(
    `/v1/om/pti-list-rf-cntr${queryString}&plugCondition=${plugCondition}&contSize=${contSize}`
  );
};
//5.7 Xác nhận số giờ sử dụng điện của container lạnh
export const getReportReeferConfirm = (
  searchFilter: SearchFilter[] = [],
  month?: number,
  year?: number
) => {
  const queryString = filterQueryString(searchFilter);

  let url = `/v1/om/report-reefer-confirm${queryString}`;
  if (month !== undefined) {
    url += `&month=${month}`;
  }
  if (year !== undefined) {
    url += `&year=${year}`;
  }

  return api.get(url);
};

//Operation Management - Giám sát cont lạnh - Thiết lập thời gian
export const getRFConfig = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/thiet-lap-gio-kiem-tra-lanh${queryString}`);
};

export const updateRFConfig = (id: string, data: dtoRFConfig) => {
  return api.put(`/v1/om/rf-config/${id}`, data);
};

//Giám giát container lạnh
export const getReeferContMonitor = (
  dateTime: string,
  isDelivery: boolean,
  oprCD?: string,
  cntrNo?: string,
  block?: Array<string>,
  area?: Array<string>
) => {
  let url = `/v1/om/reefer-cont-monitor?`;
  if (dateTime) {
    url += `&dateTime=${dateTime}`;
  }
  if (typeof isDelivery !== "undefined") {
    url += `&isDelivery=${isDelivery}`;
  }
  if (oprCD) {
    url += `&oprCD=${oprCD}`;
  }
  if (cntrNo) {
    url += `&cntrNo=${cntrNo}`;
  }
  if (block) {
    url += `&block=${block}`;
  }
  if (area) {
    url += `&area=${area}`;
  }
  return api.get(url);
};
export const updateReeferContMonitor = (
  data: [
    {
      cntrRfDtlId: number;
      temperature: string;
      engineStatus: string;
      cableStatus: string;
      measureVent: string;
      ventUnit: string;
      note: string;
    }
  ]
) => {
  return api.put(`/v1/om/reefer-cont-monitor`, data);
};

//5.9 Sản lượng cắm rút container lạnh
export const getReportReeferInYard = (
  fromDate: string,
  toDate: string,
  typePlug: string,
  size: string[],
  status?: string,
  cntrClass?: string,
  httt?: string,
  oprCD?: string,
  isPaid?: boolean,
  paymentObject?: string
) => {
  let url = `/v1/om/report-rf-in-yard-new?&fromDate=${fromDate}&toDate=${toDate}&typePlug=${typePlug}`;
  if (size !== undefined && size.length > 0) {
    // url += size.map((id) => `&size=${id}`).join("&");
    url += "&" + size.map((id) => `size=${id}`).join("&");
  }
  if (status !== undefined) {
    url += `&status=${status}`;
  }
  if (cntrClass !== undefined) {
    url += `&cntrClass=${cntrClass}`;
  }
  if (httt !== undefined) {
    url += `&httt=${httt}`;
  }
  if (oprCD !== undefined) {
    url += `&oprCD=${oprCD}`;
  }
  if (isPaid !== undefined) {
    url += `&isPaid=${isPaid}`;
  }
  if (paymentObject !== undefined) {
    url += `&paymentObject=${paymentObject}`;
  }
  return api.get(url);
};

export const getPayerType = (payerType: string) => {
  return api.get(`/v1/om/payer-by-type?payerType=${payerType}`);
};

export const addCntrRfDtl = (data: dtoRfOnOffCommand) => {
  return api.post("/v1/om/cntr-rf-dtl", data);
};
export const updateCntrRfDtl = (id: string, data: dtoRfOnOffCommand) => {
  return api.put(`/v1/om/cntr-rf-dtl/${id}`, data);
};

export const deteleCntrRfDtl = (id: string) => {
  return api.delete(`/v1/om/cntr-rf-dtl/${id}`);
};

//Kết toán sản lượng điện lạnh
export const getReportStorageReefer = (
  searchFilter: SearchFilter[] = [],
  fromDate?: string,
  toDate?: string,
  cntrSize?: number
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/om/report-storage-reefer${queryString}&fromDate=${fromDate}&toDate=${toDate}`;
  if (cntrSize !== undefined) {
    url += `&cntrSize=${cntrSize}`;
  }
  return api.get(url);
};

//Cập nhật thông tin VGM
export const getVermassInfo = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/vermass-info${queryString}`);
};

export const updateVermassInfo = (id: string, data: dtoVermassInfoCommand) => {
  return api.put(`/v1/category/vermass-info/${id}`, data);
};

export const getVGMInforUpdate = (
  searchFilter: SearchFilter[] = [],
  cntrNo?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/om/cap-nhat-thong-tin-vgm${queryString}`;
  if (cntrNo !== undefined) {
    url += `&cntrNo=${cntrNo}`;
  }
  return api.get(url);
};

export const updateVGMInforUpdate = (id: string, data: dtoVGMInforUpdate) => {
  return api.put(`/v1/om/cap-nhat-thong-tin-vgm/${id}`, data);
};

export const getVGMQuery = (
  searchFilter: SearchFilter[] = [],
  fromDate: string,
  toDate: string,
  updateTime?: boolean,
  cntrNo?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/om/tra-cuu${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  if (updateTime !== undefined) {
    url += `&updateTime=${updateTime}`;
  }
  if (cntrNo !== undefined) {
    url += `&cntrNo=${cntrNo}`;
  }
  return api.get(url);
};

export const updateListContainerExport2 = (id: string, data: dtoMnfLd) => {
  return api.put(`/v1/om/mnf-ld/${id}`, data);
};
//container quá cảnh
export const getCntrThru = (
  searchFilter: SearchFilter[] = [],
  orderFilter: OrderFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter, orderFilter);
  return api.get(`/v1/om/container-qua-canh${queryString}`);
};

export const addCntrThru = (data: dtoCntrThru[]) => {
  const addData = {
    containers: data,
  };
  return api.post("/v1/om/container-qua-canh", addData);
};

export const updateCntrThru = (data: dtoCntrThru[]) => {
  const updateData = {
    containers: data,
  };
  return api.put("/v1/om/container-qua-canh", updateData);
};

export const deleteCntrThru = (id: string) => {
  return api.delete(`/v1/om/container-qua-canh/${id}`);
};

//ds container xuất tàu - Tab 1 - 2
export const getListContainerExport = (
  searchFilter: SearchFilter[] = [],
  matchOption: string,
  option: string,
  shipKey: string,
  oprCD?: string,
  status?: string
) => {
  const queryString = filterQueryString(searchFilter);
  const matchOptionParam = matchOption ? `&matchOption=${matchOption}` : "";
  const optionParam = option ? `&option=${option}` : "";
  const shipKeyParam = shipKey ? `&shipKey=${shipKey}` : "";
  const oprCDParam = oprCD ? `&oprCD=${oprCD}` : "";
  const statusParam = status ? `&status=${status}` : "";
  return api.get(
    `/v1/om/manifest-sbp${queryString}${optionParam}${matchOptionParam}${shipKeyParam}${oprCDParam}${statusParam}`
  );
};
export const addListContainerExport = (data: dtoMnfLd) => {
  return api.post("/v1/om/mnf-ld", data);
};

// Add + Update Tab1 Ds cont xuất tàu
export const addListContExportTab1 = (data: ContainerExportPayload) => {
  return api.post("/v1/om/tentative-loading-list", data);
};

export const updateListContExportTab1 = (
  data: UpdateListContExportTab1Payload
) => {
  return api.put("/v1/om/tentative-loading-list", data);
};

export const checkValidOpr = (data: any) => {
  return api.post(
    "/v1/om/danh-sach-container-xuat-tau/invalid-operators",
    data
  );
};

// Add Tab2
export const updateListReserveTab2 = (data: UpdateListReservePayload[]) => {
  return api.put("/v1/om/reserved", data);
};

export const updateListContainerExportLkhh = (data: dtoMnfLd[]) => {
  return api.put(`/v1/om/lkhh`, data);
};
export const updateListContainerExport = (id: string, data: dtoMnfLd) => {
  return api.put(`/v1/om/lkhh/${id}`, data);
};
export const createListContainerExport = (data: Partial<dtoMnfLd>[]) => {
  return api.post(`/v1/om/lkhh`, data);
};

export const deleteListContainerExport = (id: string) => {
  return api.delete(`/v1/om/mnf-ld/${id}`);
};
export const deleteLkhh = (id: string) => {
  return api.delete(`/v1/om/lkhh/${id}`);
};

//Chọn tàu
export const getVesselSchedule = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/vessel-schedule${queryString}`);
};

export const getProductManifest = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/tentative-loading-list${queryString}`);
};

// Sơ đồ hầm hàng + ds container xuất tàu - Tab3
export const getCntrDetails = (
  searchFilter: SearchFilter[] = [],
  contSize?: string,
  cjMode?: string,
  contType?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/om/sbp${queryString}`;
  if (contSize !== undefined) {
    url += `&contSize=${contSize}`;
  }
  if (cjMode !== undefined) {
    url += `&cjMode=${cjMode}`;
  }
  if (contType !== undefined) {
    url += `&contType=${contType}`;
  }
  return api.get(url);
};

export const updateCntrDetailsExport = (data: any) => {
  return api.put(`/v1/om/sbp`, data);
};

export const updateListContTab3 = (data: any) => {
  const dataMain = {
    data: data,
  };
  return api.put("/v1/om/final-loading-list", dataMain);
};

export const addListCntrDetailsExport = (data: {
  containers: dtoAddSoDoHamHang[];
}) => {
  return api.post("/v1/om/sbp", data);
};

export const addListCntrDetailsExport2 = (data: dtoCntrDetails) => {
  return api.post("/v1/om/mnf-ld", data);
};

export const deleteListCntrDetailsExport = (id: string) => {
  return api.delete(`/v1/om/cntr-detail/${id}`);
};

export const getModalVessel = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/all-vessel-schedule${queryString}`);
};
export const getModalVessel2 = (
  searchFilter: SearchFilter[] = [],
  isBeforeArrive: boolean,
  isBarge?: boolean,
  shipYear?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/om/list-vessel-selected${queryString}&isVessel=${
    !isBarge ? true : false
  }`;
  if (isBeforeArrive !== undefined) {
    url += `&isBeforeArrive=${isBeforeArrive}`;
  }
  if (shipYear !== undefined) {
    url += `&shipYear=${JSON.stringify(shipYear)}`;
  }
  return api.get(url);
};
export const getOneCntrDetails = (id: string) => {
  return api.get(`/v1/om/all-cntr-detail/${id}`);
};

//Block
export const getBlock = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/block${queryString}`);
};

export const addBlock = (data: dtoBlock) => {
  return api.post("/v1/category/block", data);
};
export const updateBlock = (id: string, data: dtoBlock) => {
  return api.put(`/v1/category/block/${id}`, data);
};

export const deteleBlock = (id: string) => {
  return api.delete(`/v1/category/block/${id}`);
};

export const getDistinctBlock = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/distinct-block${queryString}`);
};

//Area
export const getArea = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/area${queryString}`);
};

export const addArea = (data: dtoArea) => {
  return api.post("/v1/om/area", data);
};
export const updateArea = (id: string, data: dtoArea) => {
  return api.put(`/v1/om/area/${id}`, data);
};

export const deteleArea = (id: string) => {
  return api.delete(`/v1/om/area/${id}`);
};
// Cập nhật tờ khai hq
export const getTKHQ = (
  searchFilter: SearchFilter[] = [],
  cntrSize?: string[],
  cntrProperty?: string[]
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/om/find-to-khai-hq${queryString}`;
  if (cntrSize !== undefined) {
    url += `&cntrSize=${JSON.stringify(cntrSize)}`;
  }
  if (cntrProperty !== undefined) {
    url += `&cntrProperty=${JSON.stringify(cntrProperty)}`;
  }
  return api.get(url);
};

// Chọn cảng
export const getPort = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/lane-wg${queryString}`);
};

export const getFpodPort = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/lane-fpod${queryString}`);
};

export const getDtlPort = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/lane-dtl${queryString}`);
};
// Chọn hãng khai thác
export const getOperator = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/lane-opr${queryString}`);
};

// Chọn loại hàng
export const getCargoTypes = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/cargo-type${queryString}`);
};
//Chuyển tàu nhanh
export const getGateMonitor = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/all-quick-vessel${queryString}`);
};

export const getGateMonitor2 = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/quick-vessel${queryString}`);
};

export const updateGateMonitor = (id: string, data: any) => {
  return api.put(`/v1/om/quick-vessel/${id}`, data);
};

//Check vị trí container
export const checkVpos = (
  shipCd: string,
  data: [{ unitKey: string; vpos: string }]
) => {
  return api.post(`/v1/om/sbp/check-container-vessel-pos/${shipCd}`, data);
};

//xuất giao thẳng
export const getContShipside = (
  searchFilter: SearchFilter[] = [],
  contSize?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/om/all-confirm-cont-shipside${queryString}`;
  if (contSize !== undefined) {
    url += `&contSize=${contSize}`;
  }
  return api.get(url);
};

//ds container xuất tàu tab1
export const getListContainerExport2 = (
  searchFilter: SearchFilter[] = [],
  statusSelected?: number,
  contSize?: string
) => {
  const queryString = filterQueryString(searchFilter);
  const statusParam = statusSelected ? `&statusSelected=${statusSelected}` : "";
  const contSizeParam = contSize ? `&contSize=${contSize}` : "";
  return api.get(
    `/v1/om/tentative-loading-list${queryString}${statusParam}${contSizeParam}`
  );
};
//ds container xuất tàu tab1,2 param
export const getListContainerExportParams = (
  searchFilter: SearchFilter[] = [],
  shipKey: string,
  contType?: string,
  contSize?: string,
  statusSelected?: string,
  cjMode?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/om/tentative-loading-list${queryString}&shipKey=${shipKey}`;
  if (contType !== undefined) {
    url += `&contType=${contType}`;
  }
  if (contSize !== undefined) {
    url += `&contSize=${contSize}`;
  }
  if (statusSelected !== undefined) {
    url += `&statusSelected=${statusSelected}`;
  }
  if (cjMode !== undefined) {
    url += `&cjMode=${cjMode}`;
  }
  return api.get(url);
};
//ds container xuất tàu tab 2 prebooked
export const getListContainerExportParams2 = (
  searchFilter: SearchFilter[] = [],
  contType?: string,
  contSize?: string,
  shipKey?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/om/reserved${queryString}`;
  if (contType !== undefined) {
    url += `&contType=${contType}`;
  }
  if (contSize !== undefined) {
    url += `&contSize=${contSize}`;
  }
  if (shipKey !== undefined) {
    url += `&shipKey=${shipKey}`;
  }
  return api.get(url);
};

export const getEmptyToExport = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/empty-to-export${queryString}`);
};

// Ds cont xuất tàu - Tab3
export const getFinalLoadingList = (
  searchFilter: SearchFilter[] = [],
  shipKey: string,
  contSize?: string,
  contType?: string,
  statusSelected?: string,
  cntrNoFilter?: string[]
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/om/final-loading-list${queryString}&shipKey=${shipKey}`;
  if (contSize !== undefined) {
    url += `&contSize=${contSize}`;
  }
  if (contType !== undefined) {
    url += `&contType=${contType}`;
  }
  if (statusSelected !== undefined) {
    url += `&statusSelected=${statusSelected}`;
  }
  if (cntrNoFilter && cntrNoFilter.length > 0) {
    url += `&cntrNoFilter=${cntrNoFilter.join(",")}`;
  }
  return api.get(url);
};

// Lược khai hàng hoá '
export const getLkhh = (searchFilter: SearchFilter[] = [], params?: string) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/om/lkhh${queryString}`;
  if (params !== undefined) {
    url += `&${params}`;
  }
  return api.get(url);
};
// truy van danh sach container - filter
export const getContainerListQueryParams = (
  searchFilter: SearchFilter[] = [],
  localSztp?: string[],
  isoSztp?: string[]
) => {
  const queryString = filterQueryString(searchFilter);

  let url = `/v1/om/all-cont-list${queryString}`;
  if (localSztp !== undefined) {
    url += `&contSize=${localSztp}`;
  }
  if (isoSztp !== undefined) {
    url += `&contProperty=${isoSztp}`;
  }
  return api.get(url);
};
//ds container xuất tàu tab1,2 param
export const getReeferList = (
  isStore?: boolean,
  shipKey?: string,
  cntrClass?: string,
  oprCD?: string,
  huongCam?: string,
  cmStatus?: string
) => {
  let url = `/v1/om/rf-cont-list?`;
  if (isStore !== undefined) {
    url += `isStore=${isStore}`;
  }
  if (shipKey !== undefined) {
    url += `&shipKey=${shipKey}`;
  }
  if (cntrClass !== undefined) {
    url += `&cntrClass=${cntrClass}`;
  }
  if (oprCD !== undefined) {
    url += `&oprCD=${oprCD}`;
  }
  if (huongCam !== undefined) {
    url += `&huongCam=${huongCam}`;
  }
  if (cmStatus !== undefined) {
    url += `&cmStatus=${cmStatus}`;
  }
  return api.get(url);
};

export const updateReeferList = (data: UpdateReeferList) => {
  return api.put("/v1/om/rf-cont-list", data);
};

export const updateEmptyToExport = (data: dtoEmptyToExport) => {
  return api.put("/v1/om/empty-to-export", data);
};

// Chuyển tàu - Hủy xuất tàu
export const updateExpCancel = (data: dtoCntrDetails) => {
  return api.put("/v1/om/exp-cancel", data);
};
// Chuyển tàu - Temporary import
export const updateImpToExp = (data: dtoCntrDetails) => {
  return api.put("/v1/om/imp-to-exp", data);
};

export const updateEmpty = (data: dtoCntrDetails) => {
  return api.put("/v1/om/empty-discharging", data);
};

export const reconcileExport = (
  searchFilter: SearchFilter[] = [],
  shipKey: string,
  params?: string,
  matchOptions?: string,
  option?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/om/reconcile-export${queryString}`;
  if (shipKey !== undefined) {
    url += `&shipKey=${shipKey}`;
  }
  if (params !== undefined) {
    url += `&${params}`;
  }
  if (matchOptions !== undefined) {
    url += `&matchOptions=${matchOptions}`;
  }
  if (option !== undefined) {
    url += `&option=${option}`;
  }
  return api.get(url);
};
// Chuyến mới
export const getSeq = (shipCD: string, shipYear: string) => {
  let url = `/v1/om/get-seq?`;
  if (shipCD !== undefined) {
    url += `&shipCD=${shipCD}`;
  }
  if (shipYear !== undefined) {
    url += `&shipYear=${shipYear}`;
  }
  return api.get(url);
};
// Mã tàu mới
export const getArr = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/get-arrange-vessel-name${queryString}`);
};

export const updateExpcancel = (id: string, data: any) => {
  return api.put(`/v1/om/exp-cancel/${id}`, data);
};
export const updateTKHQ = (id: string, data: any) => {
  return api.put(`/v1/om/find-to-khai-hq/${id}`, data);
};

export const getMNF = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/mnf-ld${queryString}`);
};

export const getCntrDetailsMain = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/cntr-detail${queryString}`);
};

export const getQueryCntrByList = (listCntr: string[]) => {
  return api.get(`/v1/om/cntr-detail?listCntr=${listCntr.join(",")}`);
};

// Truy vấn thông tin container
export const getCntrQueryInfo = (cntrNo: string) => {
  return api.get(`/v1/om/truy-van-thong-tin-container?cntrNo=${cntrNo}`);
};

export const updateReconcileExport = (id: string, data: any) => {
  return api.put(`/v1/om/reconcile-export/${id}`, data);
};

// Vessel
export const getVessel = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/vessel${queryString}`);
};

//Đối chiếu hàng nhập
export const updateImportReconcile = (data: any) => {
  return api.put(`/v1/om/manifest-sbp`, data);
};

//  PTI
export const getPti = (searchFilter: [], cntrNo?: string, size?: string) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/om/pti-list-cont?${queryString}`;
  if (cntrNo) {
    url += `&cntrNo=${cntrNo}`;
  }
  if (size) {
    url += `&size=${size}`;
  }
  return api.get(url);
};

export const getPtiRF = (
  searchFilter: [],
  cntrNo?: string,
  size?: string,
  checkCondition?: boolean
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/om/pti-list-rf-cont?${queryString}`;
  if (cntrNo) {
    url += `&cntrNo=${cntrNo}`;
  }
  if (size) {
    url += `&size=${size}`;
  }
  if (checkCondition) {
    url += `&checkCondition=${checkCondition}`;
  }
  return api.get(url);
};

// Xuất sà lan
export const getContainerYard = (
  searchFilter: [],
  shipKey: string,
  contSize?: string[],
  cargoType?: string[],
  blockList?: string[],
  areaList?: string[],
  cntrNoFilter?: string[],
  cjModeCD?: string,
  oprCD?: string,
  bargeCD?: string,
  isLocal?: string,
  cTLHQ?: string,
  cmStatus?: string,
  soCongVan?: string,
  isTruckBarge?: string,
params?: Record<string, string | number | boolean>
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/om/container-in-yard${queryString}&shipKey=${shipKey}`;

  if (contSize) {
    url += `&contSize=${contSize}`;
  }
  if (cargoType) {
    url += `&cargoType=${cargoType}`;
  }
  if (blockList) {
    url += `&blockList=${blockList}`;
  }
  if (areaList) {
    url += `&areaList=${areaList}`;
  }
  if (cntrNoFilter) {
    url += `&cntrNoFilter=${cntrNoFilter}`;
  }
  if (cjModeCD) {
    url += `&cjModeCD=${cjModeCD}`;
  }
  if (oprCD) {
    url += `&oprCD=${oprCD}`;
  }
  if (bargeCD) {
    url += `&bargeCD=${bargeCD}`;
  }
  if (isLocal) {
    url += `&isLocal=${isLocal}`;
  }
  if (cTLHQ) {
    url += `&cTLHQ=${cTLHQ}`;
  }
  if (cmStatus) {
    url += `&cmStatus=${cmStatus}`;
  }
  if (soCongVan) {
    url += `&soCongVan=${soCongVan}`;
  }
  if (isTruckBarge) {
    url += `&isTruckBarge=${isTruckBarge}`;
  }
  if (params !== undefined) {
    url += `&${params}`;
  }
  return api.get(url);
};

export const updateContainerYard = (body: any) => {
  const payload = { payload: body };
  return api.put(`/v1/om/container-in-yard`, payload);
};
