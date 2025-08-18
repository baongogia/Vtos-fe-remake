/* eslint-disable @typescript-eslint/no-explicit-any */
// ======================

import { Spin } from "antd";
import YBayDetail from "./YBayDetail";
import Draggable, { DraggableData, DraggableEvent } from "react-draggable";
import { BlockData, ContainerData } from "@/model/yard/ke-hoach/blockdata";
import { SearchContainer } from "./page";
import { useState } from "react";
// Định nghĩa type cho props của BlockDraggable
interface BlockDraggableProps {
  block: BlockData;
  index: number;
  isDraggable: boolean;
  loadedBlocks: Record<string, boolean>;
  loadedBays: Record<string, Record<string, boolean>>;
  tempBlockPosition: React.MutableRefObject<
    Record<string, { x: number; y: number }>
  >;
  handleDragStart: (
    blockId: string
  ) => (e: DraggableEvent, data: DraggableData) => void;
  handleDragEnd: () => void;
  setSelectedBlock: React.Dispatch<React.SetStateAction<string | null>>;
  setSelectedBay: React.Dispatch<React.SetStateAction<number | null>>;
  setViewMode: React.Dispatch<
    React.SetStateAction<"blocks" | "bays" | "bayDetail">
  >;
  allCellColors: { [blockBayKey: string]: { [cellKey: string]: any } };
  combinedData: ContainerData[];
  sizeSmall: any;
  viewMode: "blocks" | "bays" | "bayDetail";
  searchContainer?: SearchContainer; // Thêm prop để nhận container tìm kiếm
  radioFilter: string;
  color?: string;
}

// Component con: BlockDraggable - Hiển thị và kéo thả từng block
const BlockDraggable: React.FC<BlockDraggableProps> = ({
  block,
  isDraggable,
  loadedBlocks,
  loadedBays,
  handleDragEnd,
  setSelectedBlock,
  setSelectedBay,
  setViewMode,
  allCellColors,
  combinedData,
  sizeSmall,
  viewMode,
  tempBlockPosition,
  handleDragStart,
  searchContainer,
  radioFilter,
  color,
}) => {
  // State để track khi đang drag
  const [isDragging, setIsDragging] = useState(false);

  // Khi kéo block, cập nhật vị trí tạm thời theo id
  const handleBlockDrag =
    (blockId: string) => (e: DraggableEvent, data: DraggableData) => {
      // Lưu trực tiếp vị trí hiện tại (loại bỏ requestAnimationFrame để giảm delay)
      tempBlockPosition.current[blockId] = {
        x: data.x,
        y: data.y,
      };
    };

  const handleStart =
    (blockId: string) => (e: DraggableEvent, data: DraggableData) => {
      setIsDragging(true);
      handleDragStart(blockId)(e, data);
    };

  const handleStop = () => {
    setIsDragging(false);
    handleDragEnd();
  };

  return (
    <Draggable
      key={block.id}
      disabled={!isDraggable}
      position={{ x: block.x, y: block.y }}
      onDrag={handleBlockDrag(String(block.id))}
      onStart={handleStart(String(block.id))}
      onStop={handleStop}
      grid={[1, 1]}
      scale={1}
      enableUserSelectHack={false}
    >
      <div
        className={`main-container ${
          loadedBlocks[block.id] ? "fade-in" : "hidden"
        } ${isDragging ? "dragging" : ""}`}
        style={{
          display: "flex",
          alignItems: "center",
          cursor: isDraggable ? (isDragging ? "grabbing" : "grab") : "default",
          // width: `${
          //   block.mxbay * (block.mxrow * 10) + 50 + (block.mxrow * 2 + 3)
          // }px`,
          borderRight: "none",
          opacity: loadedBlocks[block.id] ? 1 : 0,
          transition:
            isDraggable || isDragging ? "none" : "opacity 0.3s ease-in-out", // Tắt transition khi đang drag
          willChange: isDraggable ? "transform" : "auto", // Tối ưu GPU cho drag
        }}
      >
        {/* Tên block, double click để chuyển sang chế độ xem bay */}
        <div
          style={{ width: "100%", minWidth: "50px", textAlign: "center" }}
          className="main-container__blockName"
          onDoubleClick={() => {
            setSelectedBlock(block.block);
            setViewMode("bays");
          }}
        >
          {block.block}
        </div>
        {/* Hiển thị các bay trong block */}
        <div
          style={{
            display: "flex",
            width: "100%",
            borderLeft: "1px solid var(--border-color)",
          }}
        >
          {[...Array(Number(block?.mxbay) || 0)].map((_, idx) => {
            const bayIndex = idx + 1;
            const isLoaded = !!(
              loadedBays[block.block] &&
              loadedBays[block.block][bayIndex.toString()]
            );
            return (
              <div
                key={idx}
                style={{
                  border:
                    block.block === searchContainer?.block &&
                    bayIndex === Number(searchContainer?.bayIdx)
                      ? `2px solid ${color}`
                      : "1px solid var(--border-color)",
                  borderRight:
                    block.block === searchContainer?.block &&
                    bayIndex === Number(searchContainer?.bayIdx)
                      ? `2px solid ${color}`
                      : "1px solid var(--border-color)",
                  cursor: "pointer",
                  display: "flex",
                  justifyContent: "flex-end",
                }}
                onDoubleClick={() => {
                  setSelectedBlock(block.block);
                  // Set selectedBay để hiển thị đúng bay khi chuyển sang bayDetail
                  setSelectedBay(bayIndex);
                  setViewMode("bayDetail");
                }}
              >
                {isLoaded ? (
                  <YBayDetail
                    radioFilter={radioFilter}
                    key={bayIndex}
                    index={bayIndex}
                    MXROW={block.mxrow}
                    MXTIER={block.mxtier}
                    BLOCK={block.block}
                    SIZE={sizeSmall}
                    combinedData={combinedData}
                    selectedColor={""}
                    isColorBrushMode={false}
                    jobList={[]}
                    selectedJobIndex={null}
                    isDeleteMode={false}
                    cellColors={
                      allCellColors[`${block.block}_${bayIndex}`] || {}
                    }
                    selectedContainer={null}
                    onBrushCells={() => {}}
                    viewMode={viewMode}
                  />
                ) : (
                  <div
                    className="bay-loading"
                    style={{
                      width: block.mxrow * 10,
                      height: 45,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Spin size="small" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Draggable>
  );
};
export default BlockDraggable;
