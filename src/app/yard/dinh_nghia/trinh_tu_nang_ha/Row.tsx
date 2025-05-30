/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import "./style.scss";
import { getBayRef, getBRT } from "@/services/yard/api";
import { toast } from "react-toastify";

type RowViewProps = {
  BLOCK: string;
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

const RowView: React.FC<RowViewProps> = ({ BLOCK, setBays }) => {
  const hasShownToast = useRef(false);
  const normalizeRow = (r: string) => r.padStart(2, "0");
  const [isSelecting, setIsSelecting] = useState(false);
  const [startPoint, setStartPoint] = useState<{
    row: string;
    bay: number;
    tier: number;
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

  // Show data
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
    originalDataRef.current = [];
    setTempSelectedCells([]);
    setStartPoint(null);
    setIsSelecting(false);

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
        originalDataRef.current = [...formatted]; // Save original data
      } catch (e) {
        console.error(e);
      }
    })();
  }, [BLOCK]);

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
          refNo: cell.refNo,
        };
      });

      setBays(formatted);
    },
    [BLOCK, setBays]
  );

  // Update bays list whenever data changes
  useEffect(() => {
    updateBaysList(data);
  }, [data, updateBaysList]);

  // Bắt đầu quét
  const handleMouseDown = (row: string, bay: number, tier: number) => {
    setStartPoint({ row, bay, tier });
    setIsSelecting(true);
  };

  // Tiếp tục quét khi di chuột
  const handleMouseEnter = (row: string, bay: number, tier: number) => {
    if (isSelecting && startPoint) {
      const newEndPoint = { row, bay, tier };

      // Only allow selection within the same bay
      if (startPoint.bay !== bay) return;

      // Lấy danh sách các ô trong phạm vi quét tạm thời
      const tempCells: { row: string; bay: number; tier: number }[] = [];

      // Get unique rows for selection range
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
      const bayCurrent = bay; // Only operate on the current bay

      // Create cells in the selected range
      for (let r = rowStart; r <= rowEnd; r++) {
        for (let t = tierStart; t <= tierEnd; t++) {
          tempCells.push({
            row: rowIndexes[r],
            bay: bayCurrent,
            tier: t,
          });
        }
      }

      setTempSelectedCells(tempCells);
    }
  };

  // Handle adding cells on mouse up
  const handleMouseUp = () => {
    if (!isSelecting || !startPoint || tempSelectedCells.length === 0) {
      setIsSelecting(false);
      setStartPoint(null);
      setTempSelectedCells([]);
      return;
    }

    const bayIdx = startPoint.bay;

    // Process selected cells and add them to data
    const newCellsMap = new Map<string, Data>();

    // Group cells by row to handle refNo properly
    const cellsByRow = new Map<string, { bay: number; tier: number }[]>();

    tempSelectedCells.forEach((cell) => {
      if (!cellsByRow.has(cell.row)) {
        cellsByRow.set(cell.row, []);
      }
      cellsByRow.get(cell.row)?.push({ bay: cell.bay, tier: cell.tier });
    });

    // Process each row separately
    cellsByRow.forEach((cells, rowKey) => {
      // Get the max refNo for this row
      const existingCellsInRow = data
        .filter((d) => d.row === rowKey && d.bayIdx === bayIdx)
        .map((d) => d.refNo);

      let nextRefNo =
        existingCellsInRow.length > 0
          ? Math.max(0, ...existingCellsInRow) + 1
          : 1;

      // Create new cells with proper refNos
      cells.forEach(({ bay, tier }) => {
        // Skip if cell already exists in data
        if (
          data.some(
            (d) => d.row === rowKey && d.bayIdx === bay && d.tier === tier
          )
        ) {
          return;
        }

        const rowIdx = drawRow.row.findIndex((r) => r.rno === rowKey);
        const cellKey = `${rowKey}-${bay}-${tier}`;

        newCellsMap.set(cellKey, {
          typeCd: "",
          bay: bay.toString() + "(" + (bay + 1).toString() + ")",
          row: rowKey,
          tier: tier,
          refNo: nextRefNo++,
          bayIdx: bay,
          rowIdx: rowIdx,
        });
      });
    });

    // Add new cells to data
    if (newCellsMap.size > 0) {
      const newCells = Array.from(newCellsMap.values());
      setData((prev) => {
        const result = [...prev, ...newCells];
        return result;
      });
    }

    // Reset selection state
    setIsSelecting(false);
    setStartPoint(null);
    setTempSelectedCells([]);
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

  // Handle cell click (single cell selection)
  const handleCellClick = (row: string, bayIdx: number, tier: number) => {
    // Skip if cell already exists
    if (isCellFilled(row, bayIdx, tier)) return;

    // Find the max refNo for this row in this bay
    const existingInRow = data
      .filter((d) => d.row === row && d.bayIdx === bayIdx)
      .map((d) => d.refNo);

    const maxRef = existingInRow.length > 0 ? Math.max(0, ...existingInRow) : 0;
    const nextRef = maxRef + 1;

    // Get rowIdx
    const rowIdx = drawRow.row.findIndex((r) => r.rno === row);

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
    <div className="container" onMouseUp={handleMouseUp}>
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

                      // Check if this cell is in data (filled)
                      const isFilled = isCellFilled(row, bayIdx, tier);

                      // Check if cell is in temporary selection
                      const isInTempSelection = tempSelectedCells.some(
                        (cell) =>
                          cell.row === row &&
                          cell.bay === bayIdx &&
                          cell.tier === tier
                      );

                      return (
                        <div
                          key={`${row}-${tier}-${bayIdx}`}
                          className={`cell ${isFilled ? "filled" : ""} ${
                            isInTempSelection ? "highlight" : ""
                          }`}
                          onMouseDown={() => handleMouseDown(row, bayIdx, tier)}
                          onMouseEnter={() =>
                            handleMouseEnter(row, bayIdx, tier)
                          }
                          onMouseUp={handleMouseUp}
                          onClick={() => handleCellClick(row, bayIdx, tier)}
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
    </div>
  );
};

export default RowView;
