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
        bayIdx: string;
        rowIdx: string;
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
  // Data ve khung
  const [drawRow, setDrawRow] = useState<DrawRow>({
    mxBay: 0,
    mxRow: 0,
    mxTier: 0,
    bay: [],
    row: [],
  });
  const [data, setData] = useState<Data[]>([]);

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

    // Xóa dữ liệu cũ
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

    // Tải dữ liệu mới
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
      const formatted = cells.map((cell) => {
        const rowNumber = parseInt(cell.row, 10);
        return {
          block: BLOCK,
          bay: cell.bay.toString() + "(" + (cell.bay + 1).toString() + ")",
          row: rowNumber.toString(),
          tier: cell.tier.toString(),
          bayIdx: cell.bayIdx.toString(),
          rowIdx: (cell.rowIdx + 1).toString(),
          refNo: cell.refNo,
        };
      });
      setBays(formatted);
    },
    [BLOCK, setBays]
  );

  useEffect(() => {
    updateBaysList(selectedCells);
  }, [selectedCells, updateBaysList]);

  // Lọc dữ liệu theo loại
  const getUniqueRows = (filteredData: Data[]) => {
    return Array.from(new Set(filteredData.map((d) => d.row))).sort();
  };
  const uniqueRows =
    getUniqueRows(data).length > 0
      ? Array.from(
          new Set([...getUniqueRows(data), ...drawRow.row.map((r) => r.rno)])
        )
      : drawRow.row.map((r) => r.rno);

  // Bắt đầu quét
  const handleMouseDown = (row: string, bay: number, tier: number) => {
    setStartPoint({ row, bay, tier });
    setIsSelecting(true);
  };
  // Tiếp tục quét khi di chuột
  const handleMouseEnter = (row: string, bay: number, tier: number) => {
    if (isSelecting && startPoint) {
      const newEndPoint = { row, bay, tier };

      // Lấy danh sách các ô trong phạm vi quét tạm thời
      const tempCells: { row: string; bay: number; tier: number }[] = [];

      const rowIndexes = uniqueRows.map((r) => r.toString());
      const rowStartIndex = rowIndexes.indexOf(startPoint.row);
      const rowEndIndex = rowIndexes.indexOf(newEndPoint.row);

      const rowStart = Math.min(rowStartIndex, rowEndIndex);
      const rowEnd = Math.max(rowStartIndex, rowEndIndex);
      const bayStart = Math.min(startPoint.bay, newEndPoint.bay);
      const bayEnd = Math.max(startPoint.bay, newEndPoint.bay);
      const tierStart = Math.min(startPoint.tier, newEndPoint.tier);
      const tierEnd = Math.max(startPoint.tier, newEndPoint.tier);

      for (let b = bayStart; b <= bayEnd; b++) {
        for (let t = tierStart; t <= tierEnd; t++) {
          for (let r = rowStart; r <= rowEnd; r++) {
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

  const handleCellClick = (row: string, bayIdx: number, tier: number) => {
    // Tìm max refNo trong bay đó (cả dữ liệu gốc lẫn đã chọn)
    const existingInBay = data
      .filter((d) => d.bayIdx === bayIdx)
      .map((d) => d.refNo);
    const newInBay = selectedCells
      .filter((c) => c.bayIdx === bayIdx)
      .map((c) => c.refNo);

    const maxRef = Math.max(0, ...existingInBay, ...newInBay);
    const nextRef = maxRef + 1;

    // Lấy rowIdx từ drawRow.row
    const rowIdx = drawRow.row.findIndex((r) => r.rno === row);

    setSelectedCells((prev) => [
      ...prev,
      { row, bay: bayIdx, tier, refNo: nextRef, rowIdx, bayIdx },
    ]);
  };

  // Kết thúc quét
  const handleMouseUp = () => {
    setIsSelecting(false);
    setStartPoint(null);
    if (tempSelectedCells.length === 0) return;

    setSelectedCells((prev) => {
      const updatedCells = [...prev];

      // Nhóm các ô tạm thời theo từng row
      const rowsMap = new Map<
        string,
        { row: string; bay: number; tier: number }[]
      >();

      tempSelectedCells.forEach((cell) => {
        if (!rowsMap.has(cell.row)) {
          rowsMap.set(cell.row, []);
        }
        rowsMap.get(cell.row)?.push(cell);
      });

      rowsMap.forEach((cells, rowKey) => {
        // Lấy số lớn nhất của row hiện tại
        const existingCellsInRow = new Set(
          data.filter((d) => d.rowIdx === Number(rowKey)).map((d) => d.refNo)
        );
        const maxNumberInBay = updatedCells
          .filter((cell) => cell.row === rowKey)
          .reduce((max, cell) => Math.max(max, cell.refNo), 0);

        const usedNumbers = new Set([
          ...Array.from(existingCellsInRow),
          ...updatedCells
            .filter((cell) => cell.row === rowKey)
            .map((cell) => cell.refNo),
        ]);

        let nextNumber = maxNumberInBay > 0 ? maxNumberInBay + 1 : 1;

        cells.forEach((cell) => {
          // Nếu ô đã có số thì bỏ qua, chỉ đánh số cho ô mới
          if (
            !updatedCells.some(
              (c) =>
                c.row === cell.row && c.bay === cell.bay && c.tier === cell.tier
            )
          ) {
            while (usedNumbers.has(nextNumber)) {
              nextNumber++;
            }
            updatedCells.push({
              ...cell,
              refNo: nextNumber,
              rowIdx: drawRow.row.findIndex((r) => r.rno === cell.row),
              bayIdx: cell.bay,
            });
            usedNumbers.add(nextNumber);
          }
        });
      });

      return updatedCells;
    });

    setTempSelectedCells([]);
  };

  // Kiểm tra ô có được chọn không và lấy số của nó
  const getCellNumber = (row: string, bay: number, tier: number) => {
    const cell = selectedCells.find(
      (cell) => cell.row === row && cell.bay === bay && cell.tier === tier
    );
    return cell ? cell.refNo : "";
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
                      const cellData = data.find(
                        (d) =>
                          Number(d.row) === Number(row) &&
                          d.bayIdx === bayIdx &&
                          d.tier === tier
                      );

                      return (
                        <div
                          key={`${row}-${tier}-${bayIdx}`}
                          className={`cell ${cellData ? "filled" : ""} ${
                            getCellNumber(row, bayIdx, tier) ? "selected" : ""
                          } ${
                            tempSelectedCells.some(
                              (cell) =>
                                cell.row === row &&
                                cell.bay === bayIdx &&
                                cell.tier === tier
                            )
                              ? "highlight"
                              : ""
                          }`}
                          onMouseDown={() => handleMouseDown(row, bayIdx, tier)}
                          onMouseEnter={() =>
                            handleMouseEnter(row, bayIdx, tier)
                          }
                          onMouseUp={handleMouseUp}
                          onClick={() => handleCellClick(row, bayIdx, tier)}
                        >
                          {getCellNumber(row, bayIdx, tier) ||
                            (cellData ? cellData.refNo : "")}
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
