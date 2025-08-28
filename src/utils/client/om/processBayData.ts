import { BayDesign } from "@/model/enums";

interface SavedData {
  PODischarge?: string;
  cBay: string;
  cLoai: string;
  cRow: string;
  cTier: string;
  position: string;
  cCntDg?: boolean;
  cCntHc?: boolean;
  cntRf?: boolean;
}

export const getProcessedBayData = (data: SavedData[]) => {
  const tempCBayRow: { [bay: string]: { [pos: number]: string } } = {};
  const tempCBayTier: { [bay: string]: { [pos: number]: string } } = {};
  const tempCBayHamRow: { [bay: string]: { [pos: number]: string } } = {};
  const tempCBayHamTier: { [bay: string]: { [pos: number]: string } } = {};
  const { DECK, HOLD } = BayDesign;
  data.forEach(({ cBay, cRow, cTier, position }) => {
    if (!cBay || !position) return;
    const type = position.split("-")[0];
    const posValue = parseInt(position.split("-").pop() || "0", 10);
    const posKey = parseInt(position.split("-")[1], 10);

    if (type === DECK) {
      if (cRow) {
        if (!tempCBayRow[cBay]) tempCBayRow[cBay] = {};
        tempCBayRow[cBay][posValue] = cRow;
      }
      if (cTier) {
        if (!tempCBayTier[cBay]) tempCBayTier[cBay] = {};
        // Remove duplicate check - we want to count all tier positions, not just unique values
        tempCBayTier[cBay][posKey] = cTier;
      }
    } else if (type === HOLD) {
      if (cRow) {
        if (!tempCBayHamRow[cBay]) tempCBayHamRow[cBay] = {};
        tempCBayHamRow[cBay][posValue] = cRow;
      }
      if (cTier) {
        if (!tempCBayHamTier[cBay]) tempCBayHamTier[cBay] = {};
        // Remove duplicate check - we want to count all tier positions, not just unique values
        tempCBayHamTier[cBay][posKey] = cTier;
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
  sortEntries(tempCBayTier);
  sortEntries(tempCBayHamRow);
  sortEntries(tempCBayHamTier);
  return {
    tempCBayRow,
    tempCBayTier,
    tempCBayHamRow,
    tempCBayHamTier,
  };
};
