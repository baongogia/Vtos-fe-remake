interface SavedDataGC {
  cBay: string;
  cRow: string;
  cTier: string;
  posxios: string;
  PODischarge: string;
}

interface BlockData {
  id: string;
  bgColor: string;
  color?: string;
}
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

export const getBackgroundColor = (
  bay: string,
  posxios: string,
  container20: SavedData[],
  container40IncrementedData: SavedDataGC[],
  container40DecrementedData: SavedDataGC[],
  blockData: BlockData[],
  temporarySelection: { bay: string; tier: number; row: number }[] // Thêm danh sách vùng tạm
): string => {
  // Kiểm tra nếu ô nằm trong vùng tạm
  const isTemporarySelected = temporarySelection.some(
    (cell) => cell.bay === bay && `boong-${cell.tier}-${cell.row}` === posxios // Tạo `posxios` tương ứng
  );
  if (isTemporarySelected) {
    return "rgba(0, 0, 255, 0.2)"; // Màu nền cho vùng tạm
  }

  // Kiểm tra trong container20 và lấy màu theo `PODischarge`
  const container20Item = container20.find(
    (item) => item.cBay === bay && item.posxios === posxios
  );
  if (container20Item) {
    const blockColor = blockData.find(
      (block) => block.id === container20Item.PODischarge
    );
    return blockColor ? blockColor.bgColor : "red"; // Mặc định "red" nếu không tìm thấy
  }

  // Kiểm tra trong container40IncrementedData và lấy màu theo `PODischarge`
  const incrementedItem = container40IncrementedData.find(
    (item) => item.cBay === bay && item.posxios === posxios
  );
  if (incrementedItem) {
    const blockColor = blockData.find(
      (block) => block.id === incrementedItem.PODischarge
    );
    return blockColor ? blockColor.bgColor : "blue"; // Mặc định "blue" nếu không tìm thấy
  }

  // Kiểm tra trong container40DecrementedData và lấy màu theo `PODischarge`
  const decrementedItem = container40DecrementedData.find(
    (item) => item.cBay === bay && item.posxios === posxios
  );
  if (decrementedItem) {
    const blockColor = blockData.find(
      (block) => block.id === decrementedItem.PODischarge
    );
    return blockColor ? "gray" : "gray"; // Nếu không tìm thấy, mặc định là "gray"
  }

  // Mặc định nếu không có mục nào khớp
  return "initial";
};
