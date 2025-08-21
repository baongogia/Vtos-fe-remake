export interface dtoBieuCuoc {
  unitKey?: string;
  id?: string;
  createdAt?: string;
  updatedAt?: string;
  tariffCode?: string;
  tariffName?: string;
  dMethodCD?: string;
  dMethodName?: string;
  cntrClassCD?: string;
  cntrClassName?: string;
  cargoType?: string;
  cargoTypeName?: string;
  cntrJobType?: string;
  cntrJobName?: string;
  jobCode?: string;
  jobName?: string;
  currencyCode?: string;
  isLocal?: string;
  f20?: string;
  f40?: string;
  f45?: string;
  e20?: string;
  e40?: string;
  e45?: string;
  nonContainer?: string;
  vat?: string;
  fromDate?: string;
  toDate?: string;
  note?: string;
  includeVat?: boolean;
  transitCode?: string;
  transitName?: string;
  terminalCode?: string;
}

export interface dtoTariffCode {
  id: string;
  createdAt: string;
  updatedAt: string;
  tariffCode: string; // Mã biểu cước
  tariffName: string; // Diễn giải
  terminalCode: string; // Mã cảng
  unitCode: string; // ĐV hóa đơn
  revenueAcc: string; // TK doanh thu
  maDvAcc: string; // Mapping HTKT
  vatChk: boolean; // VAT
  isDiscount: boolean; // Giảm giá
  unitKey?: string;
  isError?: boolean;
  isSaved?: boolean;
  errorMessages?: string;
}
