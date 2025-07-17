/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { showWarning } from "@/hooks/useNotification";
import { getBayRef, getBRT } from "@/services/yard/api";
import { Typography } from "antd";
import React, { useCallback, useEffect, useRef, useState } from "react";
import "./style.scss";
import { useTranslations } from "next-intl";

type BayViewProps = {
  BLOCK: string;
  blockData: any;
  selectedTypeCd: string;
  setBays: React.Dispatch<
    React.SetStateAction<
      {
        block: string;
        bay: string;
        row: string;
        tier: string;
        typeCd?: string;
        // bayIdx: string;
        // rowIdx: string;
        refNo: number | null;
      }[]
    >
  >;
  isDeleteMode?: boolean;
  lockBy: string;
  currentUser: string;
  currentAction: "VIEW" | "LOCK";
};

interface DrawRow {
  mxBay: number;
  mxRow: number;
  mxTier: number;
  bay: { bno2: string; bno4: string }[];
  row: { rno: string }[];
}
interface Data {
  typeCd: string;
  bay: string;
  row: string;
  tier: number;
  refNo: number;
  bayIdx: number;
  rowIdx: number;
}

const BayView: React.FC<BayViewProps> = ({
  BLOCK,
  setBays,
  selectedTypeCd,
  blockData,
  isDeleteMode = false,
  lockBy,
  currentUser,
  currentAction,
}) => {
  const { Text } = Typography;
  const hasShownToast = useRef(false);
  const normalizeRow = (r: string) => r.padStart(2, "0");
  // Remove selectedCells state
  const [drawRow, setDrawRow] = useState<DrawRow>({
    mxBay: 0,
    mxRow: 0,
    mxTier: 0,
    bay: [],
    row: [],
  });
  const [data, setData] = useState<Data[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartPoint, setDragStartPoint] = useState<{
    row: string;
    bay: string;
    tier: number;
    bayIdx: number;
    rowIdx: number;
  } | null>(null);

  const [tempSelectedCells, setTempSelectedCells] = useState<
    { row: string; bay: number; tier: number; bayName: string }[]
  >([]);
  const uniqueRows = Array.from(
    new Set([...data.map((d) => d.row), ...drawRow.row.map((r) => r.rno)])
  ).sort();

  // Store original data for comparison
  const originalDataRef = useRef<Data[]>([]);
  const t = useTranslations("BayView");
  const isLockByCurrentUser = currentUser === lockBy;

  // Function to handle mouse down on a cell
  const handleMouseDown = (
    row: string,
    bay: string,
    bayIdx: number,
    tier: number,
    rowIdx: number
  ) => {
    if (currentAction === "VIEW") {
      showWarning("Vui lòng khóa block lại trước khi thao tác");
      return;
    }
    if (!isLockByCurrentUser) {
      showWarning(`Block này đã bị khóa bởi ${lockBy}`);
      return;
    }
    // Set drag start point
    setDragStartPoint({ row, bay, tier, bayIdx, rowIdx });
    setIsDragging(true);

    // Reset temp selected cells
    setTempSelectedCells([{ row, bay: bayIdx, tier, bayName: bay }]);
  };

  // Function to handle mouse move while dragging
  const handleMouseMove = (row: string, bayIdx: number, tier: number) => {
    if (!isDragging || !dragStartPoint || dragStartPoint.bayIdx !== bayIdx)
      return;

    // Calculate cells in the drag range
    const rowIndexes = uniqueRows.map((r) => r.toString());
    const rowStartIndex = rowIndexes.indexOf(dragStartPoint.row);
    const rowCurrentIndex = rowIndexes.indexOf(row);

    if (rowStartIndex === -1 || rowCurrentIndex === -1) return;

    const rowStart = Math.min(rowStartIndex, rowCurrentIndex);
    const rowEnd = Math.max(rowStartIndex, rowCurrentIndex);
    const tierStart = Math.min(dragStartPoint.tier, tier);
    const tierEnd = Math.max(dragStartPoint.tier, tier);
    const bayCurrent = dragStartPoint.bayIdx;
    const bayName = dragStartPoint.bay;

    // Create a set of selected cells
    const tempCellsSet = new Set<string>();
    for (let r = rowStart; r <= rowEnd; r++) {
      for (let t = tierStart; t <= tierEnd; t++) {
        const cellKey = `${rowIndexes[r]}-${bayCurrent}-${t}`;
        tempCellsSet.add(cellKey);
      }
    }

    // Convert set to array of cell objects
    const tempCells = Array.from(tempCellsSet).map((key) => {
      const [rowVal, bayVal, tierVal] = key.split("-");
      return {
        row: rowVal,
        bay: Number(bayVal),
        tier: Number(tierVal),
        bayName: bayName,
      };
    });

    setTempSelectedCells(tempCells);
  };

  // Function to handle mouse up after dragging
  const handleMouseUp = () => {
    if (!isDragging || !dragStartPoint || tempSelectedCells.length === 0) {
      setIsDragging(false);
      setDragStartPoint(null);
      setTempSelectedCells([]);
      return;
    }

    if (isDeleteMode) {
      // Handle deletion mode logic
      handleDeleteSelectedCells();
    } else {
      // Process the selection - now updating data directly
      handleAddSelectedCells();
    }

    // Reset drag state
    setIsDragging(false);
    setDragStartPoint(null);
    setTempSelectedCells([]);
  };

  // New function to add cells directly to data
  const handleAddSelectedCells = () => {
    if (currentAction === "VIEW") {
      showWarning("Vui lòng khóa block lại trước khi thao tác");
      return;
    }
    if (!isLockByCurrentUser) {
      showWarning(`Block này đã bị khóa bởi ${lockBy}`);
      return;
    }
    if (!dragStartPoint) return;

    const bayIdx = dragStartPoint.bayIdx;
    const bayName = dragStartPoint.bay;

    // Get existing ref numbers in this bay
    const existingInBay = data
      .filter((d) => d.bayIdx === bayIdx)
      .map((c) => c.refNo);

    // Find the max ref number and start from there
    let nextRefNo =
      existingInBay.length > 0 ? Math.max(0, ...existingInBay) + 1 : 1;

    // Lấy giá trị typeCd từ dữ liệu hiện có cho bay này hoặc blockData
    const existingBayData = data.find((d) => d.bayIdx === bayIdx);
    const typeCd = blockData[0]?.typeCd || existingBayData?.typeCd || "";

    // Xử lý các ô mới được chọn
    const newCells = tempSelectedCells
      .filter(
        (cell) =>
          // Bỏ qua nếu ô này đã tồn tại trong data
          !data.some(
            (d) =>
              d.row === cell.row &&
              d.bayIdx === cell.bay &&
              d.tier === cell.tier
          )
      )
      .map((cell) => {
        const rowIdx = drawRow.row.findIndex((r) => r.rno === cell.row) + 1;
        return {
          typeCd,
          bay: bayName, // Use the actual bay name from dragStartPoint
          row: cell.row,
          tier: cell.tier,
          refNo: nextRefNo++,
          rowIdx,
          bayIdx: cell.bay,
        };
      });

    if (newCells.length > 0) {
      // Update data state with new cells
      setData((prev) => {
        const result = [...prev, ...newCells];
        updateBaysList(result);
        return result;
      });
    }
  };

  // Updated function to delete selected cells and update refNo
  const handleDeleteSelectedCells = () => {
    if (currentAction === "VIEW") {
      showWarning("Vui lòng khóa block lại trước khi thao tác");
      return;
    }
    if (!isLockByCurrentUser) {
      showWarning(`Block này đã bị khóa bởi ${lockBy}`);
      return;
    }
    // Identify cells to be removed
    const cellsToRemove: Data[] = [];
    const bayGroups = new Map();

    // Find cells to remove from data
    tempSelectedCells.forEach((tempCell) => {
      const cellToRemove = data.find(
        (d) =>
          d.row === tempCell.row &&
          d.bayIdx === tempCell.bay &&
          d.tier === tempCell.tier
      );

      if (cellToRemove) {
        cellsToRemove.push(cellToRemove);

        // Group by bay for refNo updates
        const bayKey = cellToRemove.bayIdx;
        if (!bayGroups.has(bayKey)) {
          bayGroups.set(bayKey, []);
        }
        bayGroups.get(bayKey).push(cellToRemove);
      }
    });

    if (cellsToRemove.length === 0) return;

    // Create mapping for new refNo values
    const bayRefNoMaps = new Map();

    setData((prev) => {
      // Filter out cells to be removed
      const remainingCells = prev.filter(
        (cell) =>
          !cellsToRemove.some(
            (rc) =>
              rc.row === cell.row &&
              rc.bayIdx === cell.bayIdx &&
              rc.tier === cell.tier
          )
      );

      // Process each bay separately for renumbering
      bayGroups.forEach((deletedCells, bayIdx) => {
        // Get remaining cells in this bay
        const cellsInBay = remainingCells.filter(
          (cell) => cell.bayIdx === bayIdx
        );

        if (cellsInBay.length === 0) return;

        // Create mapping for new refNo values
        const refNoMap = new Map();
        let newRefNo = 1;

        // Assign new refNos sequentially
        [...cellsInBay]
          .sort((a, b) => a.refNo - b.refNo)
          .forEach((cell) => {
            refNoMap.set(`${cell.row}-${cell.bayIdx}-${cell.tier}`, newRefNo++);
          });

        bayRefNoMaps.set(bayIdx, refNoMap);
      });

      // Apply the new refNo values
      remainingCells.forEach((cell) => {
        const refNoMap = bayRefNoMaps.get(cell.bayIdx);
        if (refNoMap) {
          const key = `${cell.row}-${cell.bayIdx}-${cell.tier}`;
          const newRefNo = refNoMap.get(key);
          if (newRefNo !== undefined) {
            cell.refNo = newRefNo;
          }
        }
      });

      updateBaysList(remainingCells);
      return remainingCells;
    });
  };

  // Update cell right-click handler
  const handleCellRightClick = (row: string, bayIdx: number, tier: number) => {
    if (!isLockByCurrentUser) return;
    if (tier !== drawRow.mxTier) return;

    // Find the cell to remove in data
    const cellToRemove = data.find(
      (d) => d.row === row && d.bayIdx === bayIdx && d.tier === tier
    );

    if (!cellToRemove) return;

    const remRef = cellToRemove.refNo;

    // Remove the cell and update refs
    setData((prev) => {
      const updated = prev
        .filter(
          (d) => !(d.row === row && d.bayIdx === bayIdx && d.tier === tier)
        )
        .map((d) =>
          d.bayIdx === bayIdx && d.refNo > remRef
            ? { ...d, refNo: d.refNo - 1 }
            : d
        );
      updateBaysList(updated);
      return updated;
    });

    // No need to fetch data again since we're managing it locally
  };

  // Load data on block change
  useEffect(() => {
    if (!BLOCK) {
      if (!hasShownToast.current) {
        showWarning(t("selectBlock"));
        hasShownToast.current = true;
      }
      return;
    }
    hasShownToast.current = false;

    // Reset data when block changes
    setDrawRow({
      mxBay: 0,
      mxRow: 0,
      mxTier: 0,
      bay: [],
      row: [],
    });
    setData([]);
    originalDataRef.current = []; // Reset original data
    setTempSelectedCells([]);

    // Load new data
    (async () => {
      if (!blockData || blockData.length === 0) {
        return;
      }
      try {
        const brt = await getBRT(BLOCK);
        const { mxbay, mxrow, mxtier, bay, row } = brt.data;
        if (bay.length === 0 && row.length === 0) {
          showWarning(`Vui lòng thiết kế cho Block ${BLOCK} ở định nghĩa bãi`);
          return false;
        }
        setDrawRow({ mxBay: +mxbay, mxRow: +mxrow, mxTier: +mxtier, bay, row });
      } catch (e) {
        console.error(e);
      }
      try {
        const typeCdToUse = selectedTypeCd || blockData[0]?.typeCd;
        if (!typeCdToUse) return;

        const br = await getBayRef(BLOCK, typeCdToUse);
        const formatted = br.data.map((it: any) => ({
          ...it,
          tier: +it.tier,
          bayIdx: +it.bayIdx,
          rowIdx: +it.rowIdx,
          row: normalizeRow(it.row),
        }));

        setData(formatted);
        originalDataRef.current = [...formatted]; // Save original data
      } catch (e) {
        console.error(e);
      }
    })();
  }, [BLOCK, selectedTypeCd, blockData]);

  // Simplified updateBaysList function that just uses data
  const updateBaysList = useCallback(
    (currentData: Data[]) => {
      // Find deleted cells by comparing current data with original data
      const deletedCells = originalDataRef.current.filter(
        (originalCell) =>
          !currentData.some(
            (currentCell) =>
              originalCell.row === currentCell.row &&
              originalCell.bayIdx === currentCell.bayIdx &&
              originalCell.tier === currentCell.tier
          )
      );

      // Log deleted cells
      if (deletedCells.length > 0) {
        // Cập nhật refNo thành null cho các ô đã xóa
        const deletedCellsWithNullRef = deletedCells.map((cell) => ({
          ...cell,
          refNo: null as any, // Convert refNo to null
        }));

        // Kết hợp dữ liệu hiện tại với các ô đã xóa
        const combinedData = [...currentData, ...deletedCellsWithNullRef];

        const formatted = combinedData.map((cell) => {
          const rowNumber = parseInt(cell.row, 10);
          return {
            block: BLOCK,
            bay: cell.bay,
            typeCd: selectedTypeCd,
            bayIdx: cell.bayIdx.toString(),
            rowIdx: cell.rowIdx.toString(),
            row: rowNumber.toString(),
            tier: cell.tier.toString(),
            refNo: cell.refNo,
          };
        });

        setBays(formatted);
      } else {
        // If no deleted cells, just format current data
        const formatted = currentData.map((cell) => {
          const rowNumber = parseInt(cell.row, 10);
          return {
            block: BLOCK,
            typeCd: selectedTypeCd,
            bay: cell.bay,
            bayIdx: cell.bayIdx.toString(),
            rowIdx: cell.rowIdx.toString(),
            row: rowNumber.toString(),
            tier: cell.tier.toString(),
            refNo: cell.refNo,
          };
        });

        setBays(formatted);
      }
    },
    [BLOCK, setBays, selectedTypeCd]
  );

  // Update bays whenever data changes
  useEffect(() => {
    updateBaysList(data);
  }, [data, updateBaysList]);

  // Determine if a cell is in the temp selection
  const isCellInTempSelection = (row: string, bayIdx: number, tier: number) => {
    return tempSelectedCells.some(
      (cell) => cell.row === row && cell.bay === bayIdx && cell.tier === tier
    );
  };

  // Determine if a cell should be highlighted as being dragged
  const isCellBeingDragged = (row: string, bayIdx: number, tier: number) => {
    return isDragging && isCellInTempSelection(row, bayIdx, tier);
  };

  // Check if a cell has data
  const isCellFilled = (row: string, bayIdx: number, tier: number) => {
    return data.some(
      (d) => d.row === row && d.bayIdx === bayIdx && d.tier === tier
    );
  };

  // Get refNo for a cell
  const getCellRefNo = (row: string, bayIdx: number, tier: number) => {
    const cell = data.find(
      (d) => d.row === row && d.bayIdx === bayIdx && d.tier === tier
    );
    return cell?.refNo || "";
  };

  // Render bay component
  const renderBay = ({
    title,
    bayIndex,
  }: {
    title: string;
    bayIndex: number;
  }) => {
    // Get the bay string representation
    const bayString = `${drawRow.bay[bayIndex]?.bno2.length === 1 ? 0 : ""}${
      drawRow.bay[bayIndex]?.bno2
    }(${drawRow.bay[bayIndex]?.bno4.length === 1 ? 0 : ""}${
      drawRow.bay[bayIndex]?.bno4
    })`;

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "24px",
        }}
      >
        {/* Title */}
        <div key={bayIndex} style={{ marginBottom: 20, textAlign: "center" }}>
          <Text
            strong
            style={{ fontSize: 20, color: "#8c1c1c", textWrap: "nowrap" }}
          >
            {title}
          </Text>
          <br />
        </div>

        <div>
          {/* Tier */}
          <div style={{ display: "flex" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginRight: 12,
                gap: "8px",
              }}
            >
              {/* Tier */}
              {Array.from({ length: drawRow.mxTier }, (_, tierIndex) => {
                const tier = drawRow.mxTier - tierIndex;
                return (
                  <div
                    key={tierIndex}
                    style={{
                      height: 40,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 16,
                      fontWeight: "bold",
                    }}
                  >
                    {tier}
                  </div>
                );
              })}
            </div>

            <div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${drawRow.mxRow}, 1fr)`,
                  gap: "8px",
                }}
              >
                {Array.from({ length: drawRow.mxTier }).map((_, tierIndex) => {
                  const tier = drawRow.mxTier - tierIndex;
                  return drawRow.row.map((rowItem, rowIndex) => {
                    const row = rowItem.rno || `Row-${rowIndex + 1}`;
                    const bayIdx = bayIndex + 1;

                    const isDraggingOver = isCellBeingDragged(
                      row,
                      bayIdx,
                      tier
                    );

                    const isFilled = isCellFilled(row, bayIdx, tier);

                    let cellClass = "baycell";
                    if (isDraggingOver) {
                      cellClass += isDeleteMode ? " deleting" : " dragging";
                    } else if (isFilled) {
                      cellClass += " filled";
                    }

                    return (
                      <div
                        key={`${row}-${tier}`}
                        className={cellClass}
                        onMouseDown={() =>
                          handleMouseDown(
                            row,
                            bayString,
                            bayIdx,
                            tier,
                            rowIndex + 1
                          )
                        }
                        onMouseMove={() => handleMouseMove(row, bayIdx, tier)}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={() => {
                          if (isDragging) {
                            handleMouseMove(row, bayIdx, tier);
                          }
                        }}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          handleCellRightClick(row, bayIdx, tier);
                        }}
                      >
                        {getCellRefNo(row, bayIdx, tier)}
                      </div>
                    );
                  });
                })}
              </div>
            </div>
          </div>

          {/* Row Labels */}
          <div
            style={{
              marginTop: 8,
              display: "flex",
              justifyContent: "flex-end",
              gap: "8px",
            }}
          >
            {Array.from({ length: drawRow.mxRow }, (_, rowIdx) => {
              const row = drawRow.row[rowIdx]?.rno || `0${rowIdx + 1}`;
              return (
                <div
                  key={`col-number-${rowIdx}`}
                  style={{
                    width: 40,
                    textAlign: "center",
                    fontSize: 16,
                    fontWeight: "bold",
                  }}
                >
                  {row}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // Add a mouse up handler to the entire container to handle cases where the drag
  // ends outside of a cell
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isDragging) {
        handleMouseUp();
      }
    };

    document.addEventListener("mouseup", handleGlobalMouseUp);
    return () => {
      document.removeEventListener("mouseup", handleGlobalMouseUp);
    };
  }, [isDragging]);

  return (
    <div>
      <div
        style={{
          gridTemplateColumns: `repeat(${drawRow.mxRow}, 1fr)`,
        }}
        className="bayview"
      >
        {Array.from({ length: drawRow.mxBay }, (_, index) => (
          <div key={index}>
            {renderBay({
              title: `Bay ${drawRow.bay[index]?.bno2.length === 1 ? 0 : ""}${
                drawRow.bay[index]?.bno2
              }(${drawRow.bay[index]?.bno4.length === 1 ? 0 : ""}${
                drawRow.bay[index]?.bno4
              })`,
              bayIndex: index,
            })}
          </div>
        ))}
      </div>
      {isDeleteMode && (
        <div style={{ marginTop: 16, color: "red", textAlign: "center" }}>
          Delete Mode Active: Drag to select cells for deletion
        </div>
      )}
    </div>
  );
};

export default BayView;
