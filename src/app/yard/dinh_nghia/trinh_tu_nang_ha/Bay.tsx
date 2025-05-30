/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Typography } from "antd";
import { getBayRef, getBRT } from "@/services/yard/api";
import { toast } from "react-toastify";
import "./style.scss";

type BayViewProps = {
  BLOCK: string;
  setBays: React.Dispatch<
    React.SetStateAction<
      {
        block: string;
        bay: string;
        row: string;
        tier: string;
        bayIdx: string;
        rowIdx: string;
        refNo: number | null;
      }[]
    >
  >;
  isDeleteMode?: boolean;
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
  isDeleteMode = false,
}) => {
  const { Text } = Typography;
  const hasShownToast = useRef(false);
  const normalizeRow = (r: string) => r.padStart(2, "0");
  const [selectedCells, setSelectedCells] = useState<
    {
      row: string;
      bay: number;
      tier: number;
      refNo: number;
      rowIdx: number;
      bayIdx: number;
    }[]
  >([]);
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
    bay: number;
    tier: number;
    bayIdx: number;
    rowIdx: number;
  } | null>(null);

  const [tempSelectedCells, setTempSelectedCells] = useState<
    { row: string; bay: number; tier: number }[]
  >([]);
  const uniqueRows = Array.from(
    new Set([...data.map((d) => d.row), ...drawRow.row.map((r) => r.rno)])
  ).sort();

  // Function to handle mouse down on a cell
  const handleMouseDown = (
    row: string,
    bayIdx: number,
    tier: number,
    rowIdx: number
  ) => {
    // Set drag start point
    setDragStartPoint({ row, bay: bayIdx, tier, bayIdx, rowIdx });
    setIsDragging(true);

    // Reset temp selected cells
    setTempSelectedCells([{ row, bay: bayIdx, tier }]);
  };

  // Function to handle mouse move while dragging
  const handleMouseMove = (row: string, bayIdx: number, tier: number) => {
    if (!isDragging || !dragStartPoint || dragStartPoint.bay !== bayIdx) return;

    // Calculate cells in the drag range
    const rowIndexes = uniqueRows.map((r) => r.toString());
    const rowStartIndex = rowIndexes.indexOf(dragStartPoint.row);
    const rowCurrentIndex = rowIndexes.indexOf(row);

    if (rowStartIndex === -1 || rowCurrentIndex === -1) return;

    const rowStart = Math.min(rowStartIndex, rowCurrentIndex);
    const rowEnd = Math.max(rowStartIndex, rowCurrentIndex);
    const tierStart = Math.min(dragStartPoint.tier, tier);
    const tierEnd = Math.max(dragStartPoint.tier, tier);
    const bayCurrent = dragStartPoint.bay;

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
      return { row: rowVal, bay: Number(bayVal), tier: Number(tierVal) };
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
      // Process the selection when mouse up (existing add logic)
      setSelectedCells((prev) => {
        const updatedCells = [...prev];
        const bayIdx = dragStartPoint.bayIdx;

        // Get existing ref numbers in this bay
        const existingInBay = data
          .filter((d) => d.bayIdx === bayIdx)
          .map((c) => c.refNo);
        const newInBay = updatedCells
          .filter((c) => c.bayIdx === bayIdx)
          .map((c) => c.refNo);

        // Find the max ref number and start from there
        let nextRefNo = Math.max(0, ...existingInBay, ...newInBay) + 1;

        // Process the newly selected cells
        const newCells = tempSelectedCells
          .filter(
            (cell) =>
              // Skip if this cell is already selected
              !updatedCells.some(
                (c) =>
                  c.row === cell.row &&
                  c.bay === cell.bay &&
                  c.tier === cell.tier
              ) &&
              // Skip if this cell already has data with a refNo
              !data.some(
                (d) =>
                  d.row === cell.row &&
                  d.bayIdx === cell.bay &&
                  d.tier === cell.tier &&
                  d.refNo !== undefined
              )
          )
          .map((cell) => {
            const rowIdx = drawRow.row.findIndex((r) => r.rno === cell.row);
            return {
              row: cell.row,
              bay: cell.bay,
              tier: cell.tier,
              refNo: nextRefNo++,
              rowIdx,
              bayIdx: cell.bay,
            };
          });

        const result = [...updatedCells, ...newCells];
        updateBaysList(result);
        return result;
      });
    }

    // Reset drag state
    setIsDragging(false);
    setDragStartPoint(null);
    setTempSelectedCells([]);
  };

  // New function to delete selected cells and update refNo
  const handleDeleteSelectedCells = () => {
    // Create a combined array of cells from both selectedCells and data
    const combinedCells = [...selectedCells];

    // Convert data cells to the selectedCells format and add them if they don't already exist
    data.forEach((dataCell) => {
      const exists = combinedCells.some(
        (sc) =>
          sc.row === dataCell.row &&
          sc.bayIdx === dataCell.bayIdx &&
          sc.tier === dataCell.tier
      );

      if (!exists) {
        combinedCells.push({
          row: dataCell.row, // Lấy giá trị row từ dataCell
          bay: dataCell.bayIdx, // Lấy bayIdx từ dataCell và gán vào bay
          tier: dataCell.tier, // Lấy giá trị tier từ dataCell
          refNo: dataCell.refNo, // Lấy giá trị refNo từ dataCell
          rowIdx: dataCell.rowIdx, // Lấy giá trị rowIdx từ dataCell
          bayIdx: dataCell.bayIdx, // Lấy giá trị bayIdx từ dataCell
        });
      }
    });

    // Xác định các ô cần xóa và nhóm chúng theo bay
    const cellsToRemove: typeof selectedCells = []; // Mảng lưu các ô sẽ bị xóa
    const bayGroups = new Map(); // Map để nhóm các ô theo bay

    // Duyệt qua từng ô đã được chọn tạm thời
    tempSelectedCells.forEach((tempCell) => {
      // Tìm ô trong mảng kết hợp tương ứng với ô đã chọn
      const cellToRemove = combinedCells.find(
        (c) =>
          c.row === tempCell.row && // Kiểm tra row giống nhau
          c.bayIdx === tempCell.bay && // Kiểm tra bay giống nhau
          c.tier === tempCell.tier // Kiểm tra tier giống nhau
      );

      // Nếu tìm thấy ô cần xóa
      if (cellToRemove) {
        // Thêm vào danh sách ô cần xóa
        cellsToRemove.push(cellToRemove);

        // Nhóm các ô theo bay để cập nhật refNo sau này
        const bayKey = cellToRemove.bayIdx; // Lấy bayIdx làm khóa
        // Nếu chưa có nhóm cho bay này thì tạo mới
        if (!bayGroups.has(bayKey)) {
          bayGroups.set(bayKey, []);
        }
        // Thêm ô cần xóa vào nhóm tương ứng
        bayGroups.get(bayKey).push(cellToRemove);
      }
    });

    // Create a map to track updated refNo values for each bay
    const bayRefNoMaps = new Map();

    // Process each bay separately for renumbering
    bayGroups.forEach((deletedCells, bayIdx) => {
      // Filter cells for this bay that are not being removed
      const remainingCellsInBay = combinedCells.filter(
        (cell) =>
          cell.bayIdx === bayIdx &&
          !cellsToRemove.some(
            (rc) =>
              rc.row === cell.row &&
              rc.bayIdx === cell.bayIdx &&
              rc.tier === cell.tier
          )
      );

      if (remainingCellsInBay.length === 0) return;

      // Create a mapping for new refNo values
      const refNoMap = new Map();
      let newRefNo = 1; // Start with 1

      // Assign new refNos sequentially
      [...remainingCellsInBay]
        .sort((a, b) => a.refNo - b.refNo)
        .forEach((cell) => {
          // Tạo key từ thông tin ô và gán giá trị refNo mới
          refNoMap.set(`${cell.row}-${cell.bayIdx}-${cell.tier}`, newRefNo++);
        });

      // Lưu trữ bảng ánh xạ refNo cho bay này
      bayRefNoMaps.set(bayIdx, refNoMap);
    });

    // Cập nhật state selectedCells
    setSelectedCells((prev) => {
      // Lọc ra các ô không bị xóa
      const updatedCells = prev.filter(
        (cell) =>
          !cellsToRemove.some(
            (rc) =>
              rc.row === cell.row && // So sánh row
              rc.bayIdx === cell.bayIdx && // So sánh bayIdx
              rc.tier === cell.tier // So sánh tier
          )
      );

      // Áp dụng các giá trị refNo mới
      updatedCells.forEach((cell) => {
        // Lấy bảng ánh xạ refNo cho bay của ô hiện tại
        const refNoMap = bayRefNoMaps.get(cell.bayIdx);
        if (refNoMap) {
          // Tạo key để tìm refNo mới
          const key = `${cell.row}-${cell.bayIdx}-${cell.tier}`;
          // Lấy giá trị refNo mới từ bảng ánh xạ
          const newRefNo = refNoMap.get(key);
          // Nếu tìm thấy refNo mới, cập nhật giá trị
          if (newRefNo !== undefined) {
            cell.refNo = newRefNo;
          }
        }
      });

      // Cập nhật danh sách bay
      updateBaysList(updatedCells);
      return updatedCells;
    });

    // Cập nhật state data
    setData((prev) => {
      // Lọc ra các ô không bị xóa trong data
      const updatedData = prev.filter(
        (cell) =>
          !cellsToRemove.some(
            (rc) =>
              rc.row === cell.row && // So sánh row
              rc.bayIdx === cell.bayIdx && // So sánh bayIdx
              rc.tier === cell.tier // So sánh tier
          )
      );

      // Áp dụng các giá trị refNo mới cho data
      updatedData.forEach((cell) => {
        // Lấy bảng ánh xạ refNo cho bay của ô hiện tại
        const refNoMap = bayRefNoMaps.get(cell.bayIdx);
        if (refNoMap) {
          // Tạo key để tìm refNo mới
          const key = `${cell.row}-${cell.bayIdx}-${cell.tier}`;
          // Lấy giá trị refNo mới từ bảng ánh xạ
          const newRefNo = refNoMap.get(key);
          // Nếu tìm thấy refNo mới, cập nhật giá trị
          if (newRefNo !== undefined) {
            cell.refNo = newRefNo;
          }
        }
      });

      return updatedData;
    });
  };

  const handleCellRightClick = (row: string, bayIdx: number, tier: number) => {
    if (tier !== drawRow.mxTier) return;

    // Find the cell to remove
    const removed = selectedCells.find(
      (c) => c.row === row && c.bayIdx === bayIdx && c.tier === tier
    );
    if (!removed) return;

    const remRef = removed.refNo;

    // Remove the cell and update refs
    setSelectedCells((prev) => {
      const updated = prev
        .filter(
          (c) => !(c.row === row && c.bayIdx === bayIdx && c.tier === tier)
        )
        .map((c) =>
          c.bayIdx === bayIdx && c.refNo > remRef
            ? { ...c, refNo: c.refNo - 1 }
            : c
        );
      updateBaysList(updated);
      return updated;
    });

    // Add to removed cells list
    // setRemovedCells((prev) => [...prev, { row, bayIdx, tier }]);

    // Fetch updated bay data after removal
    (async () => {
      try {
        const br = await getBayRef(BLOCK);
        console.log("BayRef data:", br.data);

        const formatted = br.data.map((it: any) => ({
          ...it,
          tier: +it.tier,
          bayIdx: +it.bayIdx,
          rowIdx: +it.rowIdx,
          row: normalizeRow(it.row),
        }));
        setData(formatted);
      } catch (e) {
        console.error(e);
      }
    })();
  };

  useEffect(() => {
    if (!BLOCK) {
      if (!hasShownToast.current) {
        toast.error("Please select a block", { toastId: "blockError" });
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
    setSelectedCells([]);
    setTempSelectedCells([]);

    // Load new data
    (async () => {
      try {
        const brt = await getBRT(BLOCK);
        const { mxbay, mxrow, mxtier, bay, row } = brt.data;
        setDrawRow({ mxBay: +mxbay, mxRow: +mxrow, mxTier: +mxtier, bay, row });
      } catch (e) {
        console.error(e);
      }
      try {
        const br = await getBayRef(BLOCK);
        const formatted = br.data.map((it: any) => ({
          ...it,
          tier: +it.tier,
          bayIdx: +it.bayIdx,
          rowIdx: +it.rowIdx,
          row: normalizeRow(it.row),
        }));
        setData(formatted);
      } catch (e) {
        console.error(e);
      }
    })();
  }, [BLOCK]);

  const updateBaysList = useCallback(
    (cells: typeof selectedCells) => {
      // Combine selectedCells with data
      const combinedCells = [...cells];

      // Convert data cells to the selectedCells format and add if they don't exist in cells
      data.forEach((dataCell) => {
        const exists = combinedCells.some(
          (sc) =>
            sc.row === dataCell.row &&
            sc.bayIdx === dataCell.bayIdx &&
            sc.tier === dataCell.tier
        );

        if (!exists) {
          combinedCells.push({
            row: dataCell.row,
            bay: dataCell.bayIdx,
            tier: dataCell.tier,
            refNo: dataCell.refNo,
            rowIdx: dataCell.rowIdx,
            bayIdx: dataCell.bayIdx,
          });
        }
      });

      // Format all combined cells for the parent component
      const formatted = combinedCells.map((cell) => {
        const rowNumber = parseInt(cell.row, 10);
        return {
          block: BLOCK,
          bay:
            (cell.bay + 1).toString() + "(" + (cell.bay + 2).toString() + ")",
          row: rowNumber.toString(),
          tier: cell.tier.toString(),
          bayIdx: cell.bayIdx.toString(),
          rowIdx: (cell.rowIdx + 1).toString(),
          refNo: cell.refNo,
        };
      });

      setBays(formatted);
    },
    [BLOCK, setBays, data, drawRow]
  );

  useEffect(() => {
    updateBaysList(selectedCells);
  }, [selectedCells, updateBaysList]);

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

  // Render bay component
  const renderBay = ({
    title,
    bayIndex,
  }: {
    title: string;
    bayIndex: number;
  }) => {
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
                    const cellData = data.find(
                      (d) =>
                        Number(d.row) === Number(row) &&
                        d.tier === tier &&
                        d.bayIdx === bayIndex + 1
                    );
                    const bayIdx = bayIndex + 1;

                    const isSelected = selectedCells.some(
                      (c) =>
                        c.row === row && c.bayIdx === bayIdx && c.tier === tier
                    );

                    const isDraggingOver = isCellBeingDragged(
                      row,
                      bayIdx,
                      tier
                    );

                    let cellClass = "baycell";
                    if (isDraggingOver) {
                      cellClass += isDeleteMode ? " deleting" : " dragging";
                    } else if (isSelected || cellData?.refNo) {
                      cellClass += " filled";
                    }

                    return (
                      <div
                        key={`${row}-${tier}`}
                        className={cellClass}
                        onMouseDown={() =>
                          handleMouseDown(row, bayIdx, tier, rowIndex)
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
                        {(() => {
                          const matching = selectedCells.filter(
                            (c) =>
                              c.row === row &&
                              c.bay === bayIdx &&
                              c.tier === tier
                          );
                          if (matching.length > 0) {
                            return matching[matching.length - 1].refNo; // Get the latest refNo
                          }
                          return cellData?.refNo || "";
                        })()}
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
