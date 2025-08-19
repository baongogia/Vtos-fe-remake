/* eslint-disable @typescript-eslint/no-explicit-any */
// ======================

import { Spin } from "antd";
import YBayDetail from "./YBayDetail";
import Draggable, { DraggableData, DraggableEvent } from "react-draggable";
import { BlockData, ContainerData } from "@/model/yard/ke-hoach/blockdata";
import { SearchContainer } from "./page";
import { useState } from "react";
import { MdRotateRight } from "react-icons/md";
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
  onRotateBlock?: (blockId: string) => void; // Add rotation handler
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
  onRotateBlock,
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

  // Handle rotation for this block
  const handleRotate = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent drag when clicking rotate button
    if (onRotateBlock) {
      onRotateBlock(String(block.id));
    } else {
      console.log("onRotateBlock is not provided");
    }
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
          // borderRight: "none",
          opacity: loadedBlocks[block.id] ? 1 : 0,
          transition:
            isDraggable || isDragging ? "none" : "opacity 0.3s ease-in-out",
          willChange: isDraggable ? "transform" : "auto",
          // Flex direction based on rotation
          flexDirection:
            block.deg === 90 || block.deg === 270 ? "column" : "row",
          // Reverse order for 180° and 270°
          flexWrap: "nowrap",
        }}
      >
        {/* Render block name and YBayDetail based on rotation */}
        {block.deg === 180 || block.deg === 270 ? (
          // For 180° and 270°: YBayDetail first, then block name
          <>
            {/* Hiển thị các bay trong block */}
            <div
              style={{
                display: "flex",
                width: "100%",
                borderLeft:
                  block.deg === 180 ? "none" : "1px solid var(--border-color)",
                borderRight: "1px solid var(--border-color)",
                // Bay container flex direction also changes based on rotation
                // flexDirection:
                //   block.deg === 90 || block.deg === 270 ? "column" : "row",
                // Reverse bay order for 180° and 270°
                flexDirection:
                  block.deg === 270
                    ? "column-reverse"
                    : block.deg === 180
                    ? "row-reverse"
                    : block.deg === 90
                    ? "column"
                    : "row",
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
                        deg={block.deg} // Pass rotation degree to YBayDetail
                      />
                    ) : (
                      <div
                        className="bay-loading"
                        style={{
                          width:
                            block.deg === 90 || block.deg === 270
                              ? 45
                              : block.mxrow * 10,
                          height:
                            block.deg === 90 || block.deg === 270
                              ? block.mxrow * 10
                              : 45,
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

            {/* Tên block, double click để chuyển sang chế độ xem bay */}
            <div
              style={{
                width: "100%",
                minWidth: "50px",
                textAlign: "center",
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
              }}
              className="main-container__blockName"
            >
              <div
                onDoubleClick={() => {
                  setSelectedBlock(block.block);
                  setViewMode("bays");
                }}
              >
                {block.block}
              </div>

              {/* Rotate button */}
              {onRotateBlock && (
                <button
                  onClick={handleRotate}
                  className="rotate-button"
                  title="Rotate Block (0° → 90° → 180° → 270° → 0°)"
                  style={{
                    // background: "none",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                    padding: "4px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "24px",
                    height: "24px",
                    fontSize: "12px",
                  }}
                >
                  <MdRotateRight size={14} />
                </button>
              )}
            </div>
          </>
        ) : (
          // For 0° and 90°: block name first, then YBayDetail
          <>
            {/* Tên block, double click để chuyển sang chế độ xem bay */}
            <div
              style={{
                width: "100%",
                minWidth: "50px",
                textAlign: "center",
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
              }}
              className="main-container__blockName"
            >
              <div
                onDoubleClick={() => {
                  setSelectedBlock(block.block);
                  setViewMode("bays");
                }}
              >
                {block.block}
              </div>

              {/* Rotate button */}
              {onRotateBlock && (
                <button
                  onClick={handleRotate}
                  className="rotate-button"
                  title="Rotate Block (0° → 90° → 180° → 270° → 0°)"
                >
                  <MdRotateRight size={14} />
                </button>
              )}
            </div>

            {/* Hiển thị các bay trong block */}
            <div
              style={{
                display: "flex",
                width: "100%",
                // borderLeft: "1px solid var(--border-color)",
                // Bay container flex direction also changes based on rotation
                flexDirection:
                  block.deg === 90 || block.deg === 270 ? "column" : "row",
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
                        deg={block.deg} // Pass rotation degree to YBayDetail
                      />
                    ) : (
                      <div
                        className="bay-loading"
                        style={{
                          width:
                            block.deg === 90 || block.deg === 270
                              ? 45
                              : block.mxrow * 10,
                          height:
                            block.deg === 90 || block.deg === 270
                              ? block.mxrow * 10
                              : 45,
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
          </>
        )}
      </div>
    </Draggable>
  );
};
export default BlockDraggable;
