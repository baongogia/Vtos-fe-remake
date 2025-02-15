/* eslint-disable @typescript-eslint/no-explicit-any */

export const updateCntrSeq = (item: any, data: any[]): any[] => {
  const targetCntrSeq = item.cntrSeq;

  // Nếu không có cntrSeq trong item thì không làm gì cả
  if (targetCntrSeq === null) {
    console.log("No cntrSeq provided for the item.");
    return data;
  }

  // Tạo bản sao của mảng dữ liệu và cập nhật giá trị cntrSeq theo yêu cầu
  const updatedData = data.map((dataItem) => {
    if (dataItem.cntrSeq === targetCntrSeq) {
      // Nếu cntrSeq trùng với item, cập nhật thành null
      return { ...dataItem, cntrSeq: null };
    } else if (dataItem.cntrSeq > targetCntrSeq) {
      // Nếu cntrSeq lớn hơn item, giảm giá trị cntrSeq đi 1
      return { ...dataItem, cntrSeq: dataItem.cntrSeq - 1 };
    }
    // Trả về phần tử không thay đổi
    return dataItem;
  });

  // Trả về dữ liệu đã cập nhật
  return updatedData;
};
