interface SavedData {
  PODischarge?: string;
  cBay: string;
  cloai: string;
  cRow: string;
  cTier: string;
  posxios: string;
  DG?: boolean;
  HI?: boolean;
  RF?: boolean;
}

export const getProcessedBayData = (data: SavedData[]) => {
  const tempCBayRow: { [bay: string]: { [pos: number]: string } } = {};
  const tempCBayTier: { [bay: string]: { [pos: number]: string } } = {};
  const tempCBayHamRow: { [bay: string]: { [pos: number]: string } } = {};
  const tempCBayHamTier: { [bay: string]: { [pos: number]: string } } = {};

  data.forEach(({ cBay, cRow, cTier, posxios }) => {
    if (!cBay || !posxios) return;
    const type = posxios.split("-")[0];
    const posValue = parseInt(posxios.split("-").pop() || "0", 10);
    const posKey = parseInt(posxios.split("-")[1], 10);

    if (type === "boong") {
      if (cRow) {
        if (!tempCBayRow[cBay]) tempCBayRow[cBay] = {};
        tempCBayRow[cBay][posValue] = cRow;
      }
      if (cTier) {
        if (!tempCBayTier[cBay]) tempCBayTier[cBay] = {};
        if (!Object.values(tempCBayTier[cBay]).includes(cTier)) {
          tempCBayTier[cBay][posKey] = cTier;
        }
      }
    } else if (type === "ham") {
      if (cRow) {
        if (!tempCBayHamRow[cBay]) tempCBayHamRow[cBay] = {};
        tempCBayHamRow[cBay][posValue] = cRow;
      }
      if (cTier) {
        if (!tempCBayHamTier[cBay]) tempCBayHamTier[cBay] = {};
        if (!Object.values(tempCBayHamTier[cBay]).includes(cTier)) {
          tempCBayHamTier[cBay][posKey] = cTier;
        }
      }
    }
  });
  // Hàm sắp xếp các giá trị theo thứ tự
  const sortEntries = (obj: {
    [bay: string]: { [pos: number]: string };
  }): void => {
    Object.keys(obj).forEach((bay) => {
      obj[bay] = Object.keys(obj[bay])
        .sort((a, b) => parseInt(a) - parseInt(b)) // Sắp xếp theo số nguyên
        .reduce<{ [pos: number]: string }>((sortedObj, key) => {
          sortedObj[parseInt(key, 10)] = obj[bay][parseInt(key, 10)];
          return sortedObj;
        }, {});
    });
  };
  // Sắp xếp dữ liệu
  sortEntries(tempCBayRow);
  sortEntries(tempCBayHamRow);
  return {
    tempCBayRow,
    tempCBayTier,
    tempCBayHamRow,
    tempCBayHamTier,
  };
};
