/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
export const findUniqueItems = (mainList: any[], compareList: any[],importantKeys:any[]): any[] => {
  // Hàm chuẩn hóa object chỉ giữ lại các thuộc tính quan trọng
  const extractImportantData = (obj: any): any => {
    return importantKeys.reduce((acc, key) => {
      if (obj[key] !== undefined) {
        acc[key] = obj[key];
      }
      return acc;
    }, {} as any);
  };

  // Chuẩn hóa danh sách so sánh
  const compareSet = new Set(
    compareList.map((item) => JSON.stringify(extractImportantData(item)))
  );

  // Lọc danh sách chính, giữ lại phần tử không có trong compareList
  return mainList.filter(
    (item) => !compareSet.has(JSON.stringify(extractImportantData(item)))
  );
};
