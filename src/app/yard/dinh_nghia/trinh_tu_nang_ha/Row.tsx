/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { getBayRef, getBRT } from "@/services/yard/api";
import React, { useCallback, useEffect, useRef, useState } from "react";
import "./style.scss";
import { showWarning } from "@/hooks/useNotification";
import { useTranslations } from "next-intl";

const globalRefNoTracker = new Map<string, number>();

type RowViewProps = {
  BLOCK: string;
  isDeleteMode: boolean;
  blockData?: any[]; // Optional prop to pass block data
  setBays: React.Dispatch<
    React.SetStateAction<
      {
        block: string;
        bay: string;
        row: string;
        tier: string;
        // bayIdx: string;
        // rowIdx: string;
        refNo: number | null;
      }[]
    >
  >;
  selectedTypeCd: string;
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

const RowView: React.FC<RowViewProps> = ({
  BLOCK,
  setBays,
  blockData,
  selectedTypeCd,
  isDeleteMode,
  lockBy,
  currentUser,
  currentAction,
}) => {
  const hasShownToast = useRef(false);
  const normalizeRow = (r: string) => r.padStart(2, "0");
  const [isDragging, setIsDragging] = useState(false);
  const [startPoint, setStartPoint] = useState<{
    row: string;
    bay: number;
    tier: number;
    bayIdx: number;
    rowIdx: number;
  } | null>(null);
  const [tempSelectedCells, setTempSelectedCells] = useState<
    { row: string; bay: number; tier: number }[]
  >([]);
  // Data state will store all the information including selected cells
  const [drawRow, setDrawRow] = useState<DrawRow>({
    mxBay: 0,
    mxRow: 0,
    mxTier: 0,
    bay: [],
    row: [],
  });
  const [data, setData] = useState<Data[]>([]);

  // Original data reference to track changes
  const originalDataRef = useRef<Data[]>([]);
  const t = useTranslations("RowView");
  const isLockByCurrentUser = currentUser === lockBy;
  // Show data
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
    globalRefNoTracker.clear();
    setData([]);
    originalDataRef.current = [];
    setTempSelectedCells([]);
    setStartPoint(null);
    setIsDragging(false);

    // Load new data
    (async () => {
      if (!blockData || blockData.length === 0) {
        return;
      }
      try {
        const brt = await getBRT(BLOCK);
        const { mxbay, mxrow, mxtier, bay, row } = brt.data;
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

  const updateBaysList = useCallback(
    (currentData: Data[]) => {
      // Format data for parent component
      const formatted = currentData.map((cell) => {
        const rowNumber = parseInt(cell.row, 10);
        return {
          block: BLOCK,
          bay:
            cell.bay ||
            cell.bayIdx.toString() + "(" + (cell.bayIdx + 1).toString() + ")",
          row: rowNumber.toString(),
          tier: cell.tier.toString(),
          bayIdx: cell.bayIdx.toString(),
          rowIdx: cell.rowIdx.toString(),
          typeCd: selectedTypeCd,
          refNo: cell.refNo,
        };
      });

      setBays(formatted);
    },
    [BLOCK, setBays, selectedTypeCd]
  );

  // Update bays list whenever data changes
  useEffect(() => {
    updateBaysList(data);
  }, [data, updateBaysList]);

  // Bắt đầu quét
  const handleMouseDown = (
    row: string,
    bay: number,
    tier: number,
    bayIdx: number,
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
    setStartPoint({ row, bay, tier, bayIdx, rowIdx });
    setIsDragging(true);
    setTempSelectedCells([{ row, bay, tier }]);
  };

  // Tiếp tục quét khi di chuột
  const handleMouseEnter = (row: string, bay: number, tier: number) => {
    if (isDragging && startPoint) {
      const newEndPoint = { row, bay, tier };

      // Allow selection across any bay, matching Bay View behavior
      const uniqueRows = Array.from(
        new Set([...data.map((d) => d.row), ...drawRow.row.map((r) => r.rno)])
      ).sort();

      const rowIndexes = uniqueRows.map((r) => r.toString());
      const rowStartIndex = rowIndexes.indexOf(startPoint.row);
      const rowEndIndex = rowIndexes.indexOf(newEndPoint.row);

      if (rowStartIndex === -1 || rowEndIndex === -1) return;

      const rowStart = Math.min(rowStartIndex, rowEndIndex);
      const rowEnd = Math.max(rowStartIndex, rowEndIndex);
      const tierStart = Math.min(startPoint.tier, newEndPoint.tier);
      const tierEnd = Math.max(startPoint.tier, newEndPoint.tier);

      // Get bay range instead of only using current bay
      const bayStart = Math.min(startPoint.bay, newEndPoint.bay);
      const bayEnd = Math.max(startPoint.bay, newEndPoint.bay);

      // Create cells in the selected range across all bays in range
      const tempCells: { row: string; bay: number; tier: number }[] = [];
      for (let r = rowStart; r <= rowEnd; r++) {
        for (let t = tierStart; t <= tierEnd; t++) {
          for (let b = bayStart; b <= bayEnd; b++) {
            tempCells.push({
              row: rowIndexes[r],
              bay: b,
              tier: t,
            });
          }
        }
      }

      setTempSelectedCells(tempCells);
    }
  };

  // Handle mouse up after dragging
  const handleMouseUp = () => {
    if (!isDragging || !startPoint || tempSelectedCells.length === 0) {
      setIsDragging(false);
      setStartPoint(null);
      setTempSelectedCells([]);
      return;
    }

    if (isDeleteMode) {
      // Delete selected cells
      handleDeleteSelectedCells();
    } else {
      // Add new cells
      handleAddSelectedCells();
    }

    // Reset selection state
    setIsDragging(false);
    setStartPoint(null);
    setTempSelectedCells([]);
  };

  // Handle adding selected cells - refNo tăng toàn cục và duy nhất cho từng cặp row + tier
  // Các bay trong cùng row và tier đều dùng chung 1 refNo
  // refNo tăng dần liên tục theo thứ tự từng dòng và từng tầng
  const handleAddSelectedCells = () => {
    if (currentAction === "VIEW") {
      showWarning("Vui lòng khóa block lại trước khi thao tác");
      return;
    }
    if (!isLockByCurrentUser) {
      showWarning(`Block này đã bị khóa bởi ${lockBy}`);
      return;
    }
    const newCellsMap = new Map<string, Data>();

    // Gom cell theo row
    const cellsByRow = new Map<string, { bay: number; tier: number }[]>();
    tempSelectedCells.forEach((cell) => {
      if (!cellsByRow.has(cell.row)) {
        cellsByRow.set(cell.row, []);
      }
      cellsByRow.get(cell.row)!.push({ bay: cell.bay, tier: cell.tier });
    });
    const refNoTracker = globalRefNoTracker;

    // refNo toàn cục
    let globalMaxRefNo = Math.max(
      0,
      ...data.map((d) => d.refNo),
      ...Array.from(refNoTracker.values())
    );

    cellsByRow.forEach((cells, rowKey) => {
      const rowIdx = drawRow.row.findIndex((r) => r.rno === rowKey) + 1;
      cells.forEach(({ bay, tier }) => {
        const existing = data.find(
          (d) => d.row === rowKey && d.bayIdx === bay && d.tier === tier
        );
        if (existing) return;

        const refNoKey = `${rowKey}-${tier}`;
        let refNo: number;
        if (refNoTracker.has(refNoKey)) {
          refNo = refNoTracker.get(refNoKey)!;
        } else {
          refNo = ++globalMaxRefNo;
          refNoTracker.set(refNoKey, refNo);
        }

        const cellKey = `${rowKey}-${bay}-${tier}`;
        newCellsMap.set(cellKey, {
          typeCd: "",
          bay: bay.toString() + "(" + (bay + 1).toString() + ")",
          row: rowKey,
          tier,
          refNo,
          bayIdx: bay,
          rowIdx,
        });
      });
    });

    if (newCellsMap.size > 0) {
      const newCells = Array.from(newCellsMap.values());
      setData((prev) => [...prev, ...newCells]);
    }
  };

  // Function to handle deleting a single cell
  const handleDeleteSingleCell = (
    row: string,
    bayIdx: number,
    tier: number
  ) => {
    if (currentAction === "VIEW") {
      showWarning("Vui lòng khóa block lại trước khi thao tác");
      return;
    }
    if (!isLockByCurrentUser) {
      showWarning(`Block này đã bị khóa bởi ${lockBy}`);
      return;
    }
    // Find the cell to delete
    const cellToDelete = data.find(
      (d) => d.row === row && d.bayIdx === bayIdx && d.tier === tier
    );

    if (!cellToDelete) return;

    // Delete the cell and resequence the row
    setData((prevData) => {
      // Remove the target cell
      const remainingCells = prevData.filter(
        (c) => !(c.row === row && c.bayIdx === bayIdx && c.tier === tier)
      );

      // Get remaining cells in this row
      const remainingInRow = remainingCells.filter((c) => c.row === row);

      // Create a mapping for new refNos
      const refNoMap = new Map();
      let newRefNo = 1;

      // Sort cells by their current refNo and assign new sequential refNos
      [...remainingInRow]
        .sort((a, b) => a.refNo - b.refNo)
        .forEach((cell) => {
          refNoMap.set(`${cell.row}-${cell.bayIdx}-${cell.tier}`, newRefNo++);
        });

      // Update refNos in the remaining cells
      return remainingCells.map((cell) => {
        if (cell.row === row) {
          const key = `${cell.row}-${cell.bayIdx}-${cell.tier}`;
          const newRef = refNoMap.get(key);
          if (newRef !== undefined) {
            return { ...cell, refNo: newRef };
          }
        }
        return cell;
      });
    });

    // Update tracking for deleted cell
    const deletedCellWithNullRef = { ...cellToDelete, refNo: null as any };

    originalDataRef.current = [
      ...originalDataRef.current.filter(
        (oc) => !(oc.row === row && oc.bayIdx === bayIdx && oc.tier === tier)
      ),
      deletedCellWithNullRef,
    ];
  };

  // Updated function to handle deleting selected cells
  const handleDeleteSelectedCells = () => {
    // Find cells from data that match selected cells
    const cellsToDelete = tempSelectedCells.filter((cell) =>
      data.some(
        (d) =>
          d.row === cell.row && d.bayIdx === cell.bay && d.tier === cell.tier
      )
    );

    if (cellsToDelete.length === 0) return;

    // Group cells by row for refNo updates
    const rowGroups = new Map();

    // Find all cells to be deleted
    const cellsToDeleteData: Data[] = [];

    cellsToDelete.forEach((tempCell) => {
      const cellData = data.find(
        (d) =>
          d.row === tempCell.row &&
          d.bayIdx === tempCell.bay &&
          d.tier === tempCell.tier
      );

      if (cellData) {
        cellsToDeleteData.push(cellData);

        // Group by row for refNo updates
        const rowKey = cellData.row;
        if (!rowGroups.has(rowKey)) {
          rowGroups.set(rowKey, []);
        }
        rowGroups.get(rowKey).push(cellData);
      }
    });

    // Update data by removing deleted cells and renumbering refNo
    setData((prevData) => {
      // Remove deleted cells
      const remainingCells = prevData.filter(
        (cell) =>
          !cellsToDeleteData.some(
            (dc) =>
              dc.row === cell.row &&
              dc.bayIdx === cell.bayIdx &&
              dc.tier === cell.tier
          )
      );

      // Create a map to store new refNo values
      const refNoMaps = new Map();

      // Process each row group separately
      rowGroups.forEach((deletedCells, row) => {
        // Get remaining cells in this row
        const cellsInRow = remainingCells.filter((c) => c.row === row);

        if (cellsInRow.length === 0) return;

        // Create mapping for new refNo values
        const refNoMap = new Map();
        let newRefNo = 1;

        // Assign new refNos sequentially within each row
        [...cellsInRow]
          .sort((a, b) => a.refNo - b.refNo)
          .forEach((cell) => {
            const cellKey = `${cell.row}-${cell.bayIdx}-${cell.tier}`;
            refNoMap.set(cellKey, newRefNo++);
          });

        refNoMaps.set(row, refNoMap);
      });

      // Apply the new refNo values
      remainingCells.forEach((cell) => {
        const rowKey = cell.row;
        const refNoMap = refNoMaps.get(rowKey);

        if (refNoMap) {
          const cellKey = `${cell.row}-${cell.bayIdx}-${cell.tier}`;
          const newRefNo = refNoMap.get(cellKey);

          if (newRefNo !== undefined) {
            cell.refNo = newRefNo;
          }
        }
      });

      return remainingCells;
    });

    // Track deleted cells in original data
    const deletedCells = cellsToDeleteData.map((cell) => ({
      ...cell,
      refNo: null as any,
    }));

    originalDataRef.current = [
      ...originalDataRef.current.filter(
        (oc) =>
          !deletedCells.some(
            (dc) =>
              dc.row === oc.row &&
              dc.bayIdx === oc.bayIdx &&
              dc.tier === oc.tier
          )
      ),
      ...deletedCells,
    ];
  };

  // Add a mouse up handler to the entire container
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

  // Utility function to check if a cell is being dragged
  const isCellBeingDragged = (row: string, bay: number, tier: number) => {
    return (
      isDragging &&
      tempSelectedCells.some(
        (cell) => cell.row === row && cell.bay === bay && cell.tier === tier
      )
    );
  };

  // Utility function to check if a cell has data
  const isCellFilled = (row: string, bay: number, tier: number) => {
    return data.some(
      (d) => d.row === row && d.bayIdx === bay && d.tier === tier
    );
  };

  // Get cell's refNo
  const getCellNumber = (row: string, bay: number, tier: number) => {
    const cell = data.find(
      (d) => d.row === row && d.bayIdx === bay && d.tier === tier
    );
    return cell ? cell.refNo : "";
  };

  // Handle cell click (single cell selection) - modified to use tier-based refNo
  const handleCellClick = (row: string, bayIdx: number, tier: number) => {
    if (currentAction === "VIEW") {
      showWarning("Vui lòng khóa block lại trước khi thao tác");
      return;
    }
    if (!isLockByCurrentUser) {
      showWarning(`Block này đã bị khóa bởi ${lockBy}`);
      return;
    }
    // Skip if cell already exists
    if (isCellFilled(row, bayIdx, tier)) return;

    // Find the max refNo for this tier across all rows/bays
    const existingInTier = data
      .filter((d) => d.tier === tier)
      .map((d) => d.refNo);

    const maxRef =
      existingInTier.length > 0 ? Math.max(0, ...existingInTier) : 0;
    const nextRef = maxRef + 1;

    // Get rowIdx
    const rowIdx = drawRow.row.findIndex((r) => r.rno === row) + 1;

    // Add new cell to data
    setData((prev) => [
      ...prev,
      {
        typeCd: "",
        bay: bayIdx.toString() + "(" + (bayIdx + 1).toString() + ")",
        row,
        tier,
        refNo: nextRef,
        rowIdx,
        bayIdx,
      },
    ]);
  };

  return (
    <div className="containerRow" onMouseUp={handleMouseUp}>
      {[...Array(drawRow.mxRow)].map((row, index) => {
        return (
          <div style={{ marginBottom: 48 }} key={row}>
            <h3 className="rowHeader">Row {drawRow.row[index]?.rno}</h3>
            <div
              className="grid"
              style={{
                gridTemplateColumns: `35px repeat(${drawRow.mxBay}, 80px)`,
                gridTemplateRows: `repeat(${drawRow.mxTier}, 40px) auto`,
              }}
            >
              {[...Array(drawRow.mxTier)].map((_, tierIndex: any) => {
                const tier = drawRow.mxTier - tierIndex;

                return (
                  <>
                    <div key={`tier-${tier}`} className="tierCell">
                      {tier}
                    </div>

                    {[...Array(drawRow.mxBay)].map((_, bayIndex) => {
                      const bayIdx = bayIndex + 1;
                      const row = drawRow.row[index]?.rno || `Row-${index + 1}`;

                      // Check if cell is filled (has data)
                      const isFilled = isCellFilled(row, bayIdx, tier);

                      // Check if cell is being dragged
                      const isDraggingOver = isCellBeingDragged(
                        row,
                        bayIdx,
                        tier
                      );

                      // Determine cell class based on state
                      let cellClass = "cell";
                      if (isDraggingOver) {
                        cellClass += isDeleteMode ? " deleting" : " dragging";
                      } else if (isFilled) {
                        cellClass += " filled";
                      }

                      return (
                        <div
                          key={`${row}-${tier}-${bayIdx}`}
                          className={cellClass}
                          onMouseDown={() =>
                            handleMouseDown(
                              row,
                              bayIdx,
                              tier,
                              bayIdx,
                              bayIndex + 1
                            )
                          }
                          onMouseEnter={() =>
                            handleMouseEnter(row, bayIdx, tier)
                          }
                          onMouseLeave={() => {
                            if (isDragging) {
                              handleMouseEnter(row, bayIdx, tier);
                            }
                          }}
                          onMouseUp={handleMouseUp}
                          onContextMenu={(e) => {
                            // Add right-click to delete single cells
                            e.preventDefault();
                            if (isCellFilled(row, bayIdx, tier)) {
                              // Delete this cell immediately
                              handleDeleteSingleCell(row, bayIdx, tier);
                            }
                          }}
                          onClick={() => {
                            if (
                              isDeleteMode &&
                              isCellFilled(row, bayIdx, tier)
                            ) {
                              // Delete single cell with a click in delete mode
                              handleDeleteSingleCell(row, bayIdx, tier);
                            } else if (
                              !isDeleteMode &&
                              !isCellFilled(row, bayIdx, tier)
                            ) {
                              // Add cell in normal mode
                              handleCellClick(row, bayIdx, tier);
                            }
                          }}
                        >
                          {getCellNumber(row, bayIdx, tier)}
                        </div>
                      );
                    })}
                  </>
                );
              })}
              {/* Bay number */}
              <div className="emptyCell"></div>
              {[...Array(drawRow.mxBay)].map((_, index) => {
                return (
                  <div key={index} className="bayHeader">
                    Bay {drawRow.bay[index]?.bno2.length === 1 ? 0 : ""}
                    {drawRow.bay[index]?.bno2}(
                    {drawRow.bay[index]?.bno4.length === 1 ? 0 : ""}
                    {drawRow.bay[index]?.bno4})
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      {isDeleteMode && (
        <div style={{ marginTop: 16, color: "red", textAlign: "center" }}>
          Delete Mode Active: Drag to select cells for deletion
        </div>
      )}
    </div>
  );
};

export default RowView;
