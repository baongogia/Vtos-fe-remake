export interface dtoBieuCuoc {
  unitKey?: string;
  id?:string;
  tariffCode?: string; // Mã biểu cước
  tariffName?: string; // Tên biểu cước
  dMethodCD?: string; // Phương thức giao nhận
  cntrClassCD?: string; // Mã loại container
  cargoType?: string; // Loại hàng hóa
  classCode?: string; // Mã phân loại
  jobKind?: string; // Loại công việc
  cntrJobType?: string; // Loại công việc container
  jobCode?: string; // Mã công việc
  currencyCode?: string; // Mã tiền tệ
  isLocal?: string; // Nội/Ngoại
  f20?: string; // Giá 20' Full
  f40?: string; // Giá 40' Full
  f45?: string; // Giá 45' Full
  e20?: string; // Giá 20' Empty
  e40?: string; // Giá 40' Empty
  e45?: string; // Giá 45' Empty
  nonContainer?: string; // Giá non-container
  vat?: string; // VAT
  fromDate?: string; // Ngày bắt đầu
  toDate?: string; // Ngày kết thúc
  note?: string; // Ghi chú
  includeVat?: string; // Bao gồm VAT
  transitCode?: string; // Mã quá cảnh
  terminalCode?: string; // Mã cảng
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
