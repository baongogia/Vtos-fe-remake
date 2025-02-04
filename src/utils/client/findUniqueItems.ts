/* eslint-disable @typescript-eslint/no-explicit-any */
// Hàm kiểm tra và lọc các phần tử không có trong
export const findUniqueItems = (mainList: any[], compareList: any[]) => {
  return mainList.filter(
    (item) =>
      !compareList.some(
        (compareItem) => JSON.stringify(item) === JSON.stringify(compareItem)
      )
  );
};
