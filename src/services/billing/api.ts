/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/config/axios";
import { dtoBieuCuoc, dtoTariffCode } from "@/model/billing/BieuCuoc";
import { CreateAssignBooking } from "@/model/billing/booking";
import { dtoCamRut } from "@/model/billing/camRutDienLanh";
import {
  CalculatePaymentRequest,
  ContainerData,
} from "@/model/billing/containerData";
import { dtoEDOManagement } from "@/model/billing/EDOManagement";
import { CreatePayersRequest } from "@/model/billing/payerData";
import { dtoPayment } from "@/model/billing/paymentMethod";
import { dtoService } from "@/model/billing/service";
import {
  saveEInvoiceProps,
  saveOrderAndDftProps,
} from "@/model/billing/TariffResult";
import { dtoThoiGianLuuBai } from "@/model/billing/thoiGianLuuBai";
import { dtoExchangeRate } from "@/model/billing/tyGiaLoaiTien";
import { dtoUnitCode } from "@/model/billing/unitCode";
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";
import { TariffDiscountModel } from "@/model/billing/TariffDiscount";
import { dtoTemplateHopDong } from "@/model/billing/TemplateHopDong";

export const getContainerData = (
  searchFilter: SearchFilter[] = [],
  nhapXuat: boolean = false,
  params?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/billing/thu-tuc/lenh-giao-cont-hang/thong-tin-van-don${queryString}&giaoContHangXuat=${nhapXuat}`;
  if (params !== undefined) {
    url += `&${params}`;
  }
  return api.get(url);
};
export const getContainerWithSoCv = (
  searchFilter: SearchFilter[] = [],
  nhapXuat: boolean = false,
  params?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/billing/thu-tuc/lenh-giao-cont-hang/cntr-with-socv${queryString}&giaoContHangXuat=${nhapXuat}`;
  if (params !== undefined) {
    url += `&${params}`;
  }
  return api.get(url);
};
export const getContainerDataBooking = (
  searchFilter: SearchFilter[] = [],
  params?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/billing/thu-tuc/lenh-giao-cont-rong/booking-list${queryString}`;
  if (params !== undefined) {
    url += `&${params}`;
  }
  return api.get(url);
};

// Get container data for extension orders
export const getContainerDataExtension = (
  searchFilter: SearchFilter[] = [],
  params?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/billing/thu-tuc/gia-han-lenh/container-list${queryString}`;
  if (params !== undefined) {
    url += `&${params}`;
  }
  return api.get(url);
};

export const getDTTT = (searchFilter: SearchFilter[] = [], params?: string) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/category/find-payers${queryString}`;
  if (params !== undefined) {
    url += `&${params}`;
  }
  return api.get(url);
};

export const createPayers = (data: CreatePayersRequest) => {
  return api.post("/v1/category/create-payers", data);
};
export const getBarges = (
  searchFilter: SearchFilter[] = [],
  params?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/vessel-schedule/find-barges${queryString}`;
  if (params !== undefined) {
    url += `&${params}`;
  }
  return api.get(url);
};

// Dang ky booking
export const getBooking = (
  searchFilter: SearchFilter[] = [],
  fromDate: string,
  toDate: string,
  params?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/billing/thu-tuc/booking${queryString}&fromDate=${fromDate}&toDate=${toDate}`;
  if (params !== undefined) {
    url += `&${params}`;
  }
  return api.get(url);
};

export const createAssignBooking = (data: CreateAssignBooking) => {
  return api.post("/v1/billing/thu-tuc/booking", data);
};

export const updateBooking = (id: string, data: any) => {
  return api.put(`/v1/billing/thu-tuc/booking/${id}`, data);
};

export const deleteBooking = (id: string) => {
  return api.delete(`/v1/billing/thu-tuc/booking/${id}`);
};

export const getBookingContainerTable = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(
    `/v1/billing/thu-tuc/booking/assignable-container${queryString}`
  );
};

// Lenh ha cont rong
export const AddCreditLenhHaContRong = (data: ContainerData[]) => {
  return api.post("/v1/billing/thu-tuc/lenh-ha-cont-rong/save-credit", data);
};

//Biểu cước chuẩn

export const getBieuCuocChuan = (
  searchFilter: SearchFilter[] = [],
  data: Pick<
    { reference?: string; fromDate: string; toDate: string },
    "reference" | "fromDate" | "toDate"
  >,
  params?: string
) => {
  const queryString = filterQueryString(searchFilter);

  const extraParamsString = Object.entries(data ?? {})
    .map(([key, value]) => `${key}=${encodeURIComponent(value || "")}`)
    .join("&");

  const url = `/v1/billing/bieu-cuoc-chuan${queryString}&${extraParamsString}&${params}`;
  return api.get(url);
};
export const deleteBieuCuocChuan = (id: string) => {
  return api.delete(`/v1/billing/bieu-cuoc/tariff-standard/${id}`);
};

export const calculatePayment = (data: CalculatePaymentRequest) => {
  return api.post("/v1/billing/tinh-cuoc", data);
};
// Biểu cước chuẩn
export const createTariffStandard = (data: dtoBieuCuoc[]) => {
  return api.post("/v1/billing/bieu-cuoc/tariff-standard", {
    payload: data,
  });
};

export const updateTariffStandard = (id: string, data: dtoBieuCuoc) => {
  return api.put(`/v1/billing/bieu-cuoc/tariff-standard/${id}`, data);
};

export const deleteMauBieuCuoc = (id: string) => {
  return api.delete(`/v1/billing/bieu-cuoc/tariff-standard/${id}`);
};

// Hợp đồng
export const getTemplateHopDong = (): Promise<{
  data: dtoTemplateHopDong[];
}> => {
  return api.get("/v1/billing/tariff-discount-template");
};

export const getHopDong = (
  searchFilter: SearchFilter[] = [],
  data: Pick<
    TariffDiscountModel,
    | "nickName"
    | "operationCode"
    | "payer"
    | "applyDate"
    | "expireDate"
    | "paymentType"
    | "refRmk"
    | "lane"
  >,
  params?: string
) => {
  const queryString = filterQueryString(searchFilter);

  const extraParamsString = Object.entries(data ?? {})
    .map(([key, value]) => `${key}=${encodeURIComponent(value || "")}`)
    .join("&");

  const url = `/v1/billing/tariff-discount${queryString}&${extraParamsString}&${params}`;
  return api.get(url);
};

export const saveHopDong = (data: TariffDiscountModel[]) => {
  return api.post("/v1/billing/tariff-discount-save", {
    payload: data,
  });
};

export const deleteHopDong = (id: Pick<TariffDiscountModel, "id">) => {
  return api.delete(`/v1/billing/tariff-discount/${id}`);
};

// Mã biểu cước
export const getTariffCodes = (
  searchFilter: SearchFilter[] = [],
  params?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/billing/bieu-cuoc/tariff-code${queryString}`;
  if (params !== undefined) {
    url += `&${params}`;
  }
  return api.get(url);
};

export const getDropdownTariffCodes = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/dropdown/tariff-code${queryString}`);
};

export const createTariffCode = (data: dtoTariffCode) => {
  return api.post("/v1/billing/bieu-cuoc/tariff-code", data);
};

export const updateTariffCode = (id: string, data: dtoTariffCode) => {
  return api.put(`/v1/billing/bieu-cuoc/tariff-code/${id}`, data);
};

export const deleteTariffCode = (id: string) => {
  return api.delete(`/v1/billing/bieu-cuoc/tariff-code/${id}`);
};
//lệnh giao cont hàng
export const createLenhHaContHang = (data: any) => {
  return api.post("/v1/billing/thu-tuc/lenh-ha-cont-hang", data);
};
//lệnh ha cont hàng
export const createLenhHaContRong = (data: any) => {
  return api.post("/v1/billing/thu-tuc/lenh-ha-cont-rong", data);
};

//lệnh giao cont hàng
export const createLenhGiaoContHang = (data: any) => {
  return api.post("/v1/billing/thu-tuc/lenh-giao-cont-hang", data);
};

//lệnh giao cont rỗng
export const createLenhGiaoContRong = (data: any) => {
  return api.post("/v1/billing/thu-tuc/lenh-giao-cont-rong", data);
};

// TÍNH Cức
export const getTinhCuc = (data: any) => {
  return api.post("v1/billing/eir-payment/load-payment", data);
};

//Save e-invoice
export const saveOrderAndDft = (data: saveOrderAndDftProps) => {
  return api.post("/v1/billing/eir-payment/save-eir-inv", data);
};
//Hóa đơn điện tử
export const saveEInvoice = (data: saveEInvoiceProps) => {
  return api.post("/v1/billing/hoa-don/inv-draft/publish-inv-draft", data);
};

//in hóa đơn
export const printEInvoice = (data: { sfkey: string; number: number }) => {
  return api.post(`/v1/billing/hoa-don/inv-draft/print-inv-draft`, data);
};

// Unit Code
export const getUnitCodes = (
  searchFilter: SearchFilter[] = [],
  params?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/category/unit-code${queryString}`;
  if (params !== undefined) {
    url += `&${params}`;
  }
  return api.get(url);
};

export const createUnitCode = (data: dtoUnitCode) => {
  return api.post("/v1/category/unit-code", data);
};

export const updateUnitCode = (id: string, data: dtoUnitCode) => {
  return api.put(`/v1/category/unit-code/${id}`, data);
};

export const deleteUnitCode = (id: string) => {
  return api.delete(`/v1/category/unit-code/${id}`);
};

//Services
export const getService = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/delivery-mode${queryString}`);
};

export const createService = (data: dtoService) => {
  return api.post("/v1/category/delivery-mode", data);
};

export const updateService = (id: string, data: dtoService) => {
  return api.put(`/v1/category/delivery-mode/${id}`, data);
};

export const deleteService = (id: string) => {
  return api.delete(`/v1/category/delivery-mode/${id}`);
};

// Payment Method
export const getPayment = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/billing/danh-muc/account${queryString}`);
};

export const createPayment = (data: dtoPayment) => {
  return api.post("/v1/billing/danh-muc/account", data);
};

export const updatePayment = (id: string, data: dtoPayment) => {
  return api.put(`/v1/billing/danh-muc/account/${id}`, data);
};

export const deletePayment = (id: string) => {
  return api.delete(`/v1/billing/danh-muc/account/${id}`);
};

// Cam rut dien lanh
export const getCamRutDienLanh = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/rf-tplt${queryString}`);
};

export const createCamRutDienLanh = (data: dtoCamRut) => {
  return api.post("/v1/om/rf-tplt", data);
};

export const updateCamRutDienLanh = (id: string, data: dtoCamRut) => {
  return api.put(`/v1/om/rf-tplt/${id}`, data);
};

export const deleteCamRutDienLanh = (id: string) => {
  return api.delete(`/v1/om/rf-tplt/${id}`);
};

// Ty gia loai tien
export const getExchangeRate = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/billing/danh-muc/exchange-rate${queryString}`);
};

export const createExchangeRate = (data: dtoExchangeRate) => {
  return api.post("/v1/billing/danh-muc/exchange-rate", data);
};

export const updateExchangeRate = (id: string, data: dtoExchangeRate) => {
  return api.put(`/v1/billing/danh-muc/exchange-rate/${id}`, data);
};

export const deleteExchangeRate = (id: string) => {
  return api.delete(`/v1/billing/danh-muc/exchange-rate/${id}`);
};

// CẤU HÌNH LƯU BÃI
export const getFreeDay = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/billing/danh-muc/free-day${queryString}`);
};

export const createFreeDay = (data: dtoThoiGianLuuBai) => {
  return api.post("/v1/billing/danh-muc/free-day", data);
};

export const updateFreeDay = (id: string, data: dtoThoiGianLuuBai) => {
  return api.put(`/v1/billing/free-day/${id}`, data);
};

export const deleteFreeDay = (id: string) => {
  return api.delete(`/v1/billing/free-day/${id}`);
};

// Dropdown Free Day
export const getDropdownFreeDay = (
  searchFilter: SearchFilter[] = [],
  applyDate?: string,
  expireDate?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/dropdown/free-day${queryString}`;
  if (applyDate !== undefined) {
    url += `&applyDate=${applyDate}`;
  }
  if (expireDate !== undefined) {
    url += `&expireDate=${expireDate}`;
  }
  return api.get(url);
};

// Cấu hình dịch vụ đính kèm
export const getServiceAddon = (
  searchFilter: SearchFilter[] = [],
  orderType?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/billing/danh-muc/service-addon-config${queryString}`;
  if (orderType !== undefined) {
    url += `&orderType=${orderType}`;
  }
  return api.get(url);
};

export const getServiceAddonDependent = (
  searchFilter: SearchFilter[] = [],
  cjModeCD?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/billing/danh-muc/find-service-for-attach${queryString}`;
  if (cjModeCD !== undefined) {
    url += `&cjModeCD=${cjModeCD}`;
  }
  return api.get(url);
};

export const updateServiceAddon = (data: any) => {
  return api.post("/v1/billing/danh-muc/save-service-addon", data);
};

//Check vị trí container
export const checkContainer = (
  data: { unitKey: string; cntrNo: any; fe?: string }[]
) => {
  return api.post(`/v1/billing/thu-tuc/check-cntr-no`, data);
};
// In lệnh
export const getPrintOrder = (pinCode: string) => {
  const url = `/v1/billing/print-order?pinCode=${pinCode}`;
  return api.get(url);
};

// IN phiếu tạm thu
export const getPrintDraftData = (draftNos: string[]) => {
  const draftParams = draftNos
    .map(
      (draftNo, index) => `draftNos[${index}]=${encodeURIComponent(draftNo)}`
    )
    .join("&");
  const url = `/v1/billing/eir-payment/find-data-print-draft?${draftParams}`;
  return api.get(url);
};

// Quản lý EDO
export const getEDOManagement = (
  searchFilter: SearchFilter[] = [],
  fromDate: string,
  toDate: string,
  params?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/billing/thu-tuc/edi-edo${queryString}&fromDate=${fromDate}&toDate=${toDate}`;
  if (params !== undefined) {
    url += `&${params}`;
  }
  return api.get(url);
};

export const updateEDOManagement = (id: string, data: dtoEDOManagement) => {
  return api.put(`/v1/billing/thu-tuc/edi-edo/${id}`, data);
};

// Phát hành hóa đơn
export const getInvoiceIssuance = (
  searchFilter: SearchFilter[] = [],
  fromDate: string,
  toDate: string,
  invDate: string,
  params?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/billing/hoa-don/invoice-issuance${queryString}&fromDate=${fromDate}&toDate=${toDate}&invDate=${invDate}`;
  if (params !== undefined) {
    url += `&${params}`;
  }
  return api.get(url);
};

export const getInvoiceIssuanceDetail = (
  searchFilter: SearchFilter[] = [],
  freightBill: string[]
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/billing/hoa-don/invoice-issuance${queryString}`;
  if (freightBill !== undefined && freightBill.length > 0) {
    url += freightBill.map((id) => `&freightBill=${id}`).join("&");
  }
  return api.get(url);
};
