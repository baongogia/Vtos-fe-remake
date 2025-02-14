/* eslint-disable @typescript-eslint/no-explicit-any */
export const findMaxCntrSeqDo: (
  data: any[],
  cBayFilter?: string[]
) => { maxCntrSeq: number | null; filteredData: any[] } | null = (
  data: any[],
  cBayFilter: string[] = []
): { maxCntrSeq: number | null; filteredData: any[] } | null => {
  // Chuyển cBayFilter từ chuỗi thành số và loại bỏ giá trị không hợp lệ
  const numericFilter = cBayFilter
    .map((item) => parseInt(item, 10))
    .filter((num) => !isNaN(num));

  // console.log("numericFilter:", numericFilter);

  // Nếu không có giá trị hợp lệ trong cBayFilter, lấy tất cả dữ liệu
  if (numericFilter.length === 0) return null;

  // Xác định khoảng lọc: min - max của cBayFilter
  const minCbay = Math.min(...numericFilter);
  const maxCbay = Math.max(...numericFilter);

  // console.log(`Lọc cBay từ ${minCbay} đến ${maxCbay}`);

  // Lọc dữ liệu có cBay nằm trong khoảng từ minCbay đến maxCbay
  const filteredData = data.filter((item) => {
    const numericCbay = parseInt(item.cVBay, 10);
    return (
      !isNaN(numericCbay) && numericCbay >= minCbay && numericCbay <= maxCbay
    );
  });
  // console.log("filteredData", filteredData);

  // Tìm cntrSeq lớn nhất trong filteredData, bỏ qua các giá trị null hoặc undefined
  const validCntrSeqs = filteredData
    .map((item) => item.cntrSeq)
    .filter((seq) => seq !== null && seq !== undefined);

  // Nếu không có giá trị hợp lệ, trả về null
  if (validCntrSeqs.length === 0) return null;

  // Tìm giá trị lớn nhất trong mảng validCntrSeqs
  const maxCntrSeq = Math.max(...validCntrSeqs);
  return { maxCntrSeq, filteredData };
};

export const findArrayContainingValue = (
  data: string[][],
  value: string | number
): string[] | null => {
  // Duyệt qua từng mảng con trong data
  for (const subArray of data) {
    // Kiểm tra nếu mảng con chứa giá trị
    if (subArray.includes(value.toString())) {
      return subArray;
    }
  }

  // Nếu không tìm thấy, trả về null
  return null;
};
