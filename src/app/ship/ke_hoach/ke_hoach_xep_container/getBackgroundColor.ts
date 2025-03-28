import { BayDesign } from "@/model/enums";
import { SavedData, SavedDataGC } from "./Bay";

interface BlockData {
  portCD: string;
  backColor: string;
  foreColor?: string;
}

export const getBackgroundColor = (
  bay: string,
  position: string,
  container20: SavedData[],
  container40IncrementedData: SavedDataGC[],
  container40DecrementedData: SavedDataGC[],
  blockData: BlockData[],
  selectedBlock?: BlockData | null,
  temporarySelection?: {
    bay: string;
    tier: number;
    row: number;
    type: BayDesign.DECK | BayDesign.HOLD;
  }[] // Thêm `type` để nhận biết
): string => {
  // Hằng số màu
  const TEMPORARY_SELECTION_COLOR = "rgba(0, 0, 255, 0.2)";
  const DEFAULT_COLOR = "rgba(255, 255, 255, 0.7)";
  const FALLBACK_COLOR = "#FFF";
  const INCREMENTED_COLOR = "#fff";
  const DECREMENTED_COLOR = "#dcdcdc";
  const SELECTED_BLOCK_COLOR = "pink";

  // Kiểm tra nếu ô nằm trong vùng kéo chọn tạm thời
  const isTemporarySelected = temporarySelection?.some(
    (cell) =>
      cell.bay === bay && `${cell.type}-${cell.tier}-${cell.row}` === position // Tạo `position` tương ứng
  );
  if (isTemporarySelected) {
    return TEMPORARY_SELECTION_COLOR; // Màu nền cho vùng kéo chọn
  }

  // Kiểm tra trong container20
  const container20Item = container20.find(
    (item) => item.cBay === bay && item.position === position
  );
  if (container20Item) {
    const blockColor = blockData.find(
      (block) => block.portCD === container20Item.poDischarge
    );
    // Kiểm tra nếu selectedBlock trùng với poDischarge
    if (selectedBlock?.portCD === container20Item.poDischarge) {
      return SELECTED_BLOCK_COLOR; // Màu hồng nếu trùng
    }
    return blockColor ? blockColor.backColor : FALLBACK_COLOR; // Mặc định "red" nếu không tìm thấy
  }

  // Kiểm tra trong container40IncrementedData
  const incrementedItem = container40IncrementedData.find(
    (item) => item.cBay === bay && item.position === position
  );
  if (incrementedItem) {
    const blockColor = blockData.find(
      (block) => block.portCD === incrementedItem.poDischarge
    );
    // Kiểm tra nếu selectedBlock trùng với poDischarge
    if (selectedBlock?.portCD === incrementedItem.poDischarge) {
      return SELECTED_BLOCK_COLOR; // Màu hồng nếu trùng
    }
    return blockColor ? blockColor.backColor : INCREMENTED_COLOR; // Mặc định "blue" nếu không tìm thấy
  }

  // Kiểm tra trong container40DecrementedData
  const decrementedItem = container40DecrementedData.find(
    (item) => item.cBay === bay && item.position === position
  );
  if (decrementedItem) {
    // const blockColor = blockData.find(
    //   (block) => block.id === decrementedItem.poDischarge
    // );
    return DECREMENTED_COLOR ? DECREMENTED_COLOR : DECREMENTED_COLOR; // Mặc định "gray" nếu không tìm thấy
  }

  // Trả về màu mặc định nếu không có trạng thái nào phù hợp
  return DEFAULT_COLOR;
};
