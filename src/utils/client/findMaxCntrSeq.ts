/* eslint-disable @typescript-eslint/no-explicit-any */
// import { dtoGCWork } from "@/model/om/GC_WORK/gcWork";

export const findMaxCntrSeq = (poDischarge: string, data: any[]): number | null => {
   // Lọc các phần tử có poDischarge khớp với tham số
  const filteredData = data.filter(item => item.poDischarge === poDischarge);

  // Nếu không tìm thấy dữ liệu, trả về null
  if (filteredData.length === 0) return null;

  // Tìm cntrSeq lớn nhất trong filteredData, bỏ qua các giá trị null hoặc undefined
  const validCntrSeqs = filteredData.map(item => item.cntrSeq).filter(seq => seq !== null && seq !== undefined);

  // Nếu không có giá trị hợp lệ, trả về null
  if (validCntrSeqs.length === 0) return null;

  // Tìm giá trị lớn nhất trong mảng validCntrSeqs
  const maxCntrSeq = Math.max(...validCntrSeqs);
  return maxCntrSeq;
  };
  