// Định nghĩa interface FullContainer
export interface dtoFullContainer {
  POD: string;
  ContType: string; // Cảng dỡ hàng
  Size: string; // Loại container
  CargoType: string; // Kích thước
  Total: number; // Loại hàng hóa
  PlanQty: number; // Tổng số
  remainQty: number; // Số lượng dự kiến
}

export interface dtoTotalContainer {
  vPOD: string;
  SZ: string;
  Qty: string;
  vCargoType: string;
  PlanQtyTotal: number;
  RemainQtyTotal: number;
  tp: string;
  shipKey: string;
}

export enum Status {
  Full = "F",
  Empty = "E",
}

export enum GoupFactor {
  Loading = "L",
  InYard = "I",
  Compared = "C",
}
