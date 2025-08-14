export interface dtoBieuCuoc {
  id?: string; // ID của biểu cước
  unitKey?: string; // Khóa duy nhất cho mỗi hàng
  maBieuCuoc?: string | null; // Mã biểu cước
  dienGiai?: string | null; // Tên biểu cước
  cntrClass?: string | null; // Hướng container
  cargoTypeCD?: string | null; // Mã loại hàng hóa
  loaiCV?: string | null; // Loại công việc
  phuongAn?: string | null; // Phương án
  dMethodCD?: string | null; // Phương thức giao nhận
  transistCD?: string | null; // Loại hình vận chuyển
  isLocal?: string | null; // Nội/Ngoại
  loaiTien?: string | null; // Loại tiền
  tien20Full?: number | null; // Giá tiền 20' Full
  tien40Full?: number | null; // Giá tiền 40' Full
  tien45Full?: number | null; // Giá tiền 45' Full
  tien20Empty?: number | null; // Giá tiền 20' Empty
  tien40Empty?: number | null; // Giá tiền 40' Empty
  tien45Empty?: number | null; // Giá tiền 45' Empty
  tienNonCont?: number | null; // Giá tiền Non-Container
  baoGomThue?: boolean | null; // Bao gồm thuế
  vat?: number | null; // VAT (%)
}
