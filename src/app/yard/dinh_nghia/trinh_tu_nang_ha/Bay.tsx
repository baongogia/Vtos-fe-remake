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
        seq: number | null;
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

const BayView: React.FC<BayViewProps> = ({ BLOCK, setBays }) => {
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
  const [isSelecting, setIsSelecting] = useState(false);
  // const [rightClick, setRightClick] = useState<boolean>(false);
  const [tempSelectedCells, setTempSelectedCells] = useState<
    { row: string; bay: number; tier: number }[]
  >([]);
  const [startPoint, setStartPoint] = useState<{
    row: string;
    bay: number;
    tier: number;
  } | null>(null);
  const uniqueRows = Array.from(
    new Set([...data.map((d) => d.row), ...drawRow.row.map((r) => r.rno)])
  ).sort();
  const [removedCells, setRemovedCells] = useState<
    { row: string; bayIdx: number; tier: number }[]
  >([]);

  // Tiếp tục quét khi di chuột
  const handleMouseEnter = (row: string, bay: number, tier: number) => {
    if (isSelecting && startPoint) {
      const newEndPoint = { row, bay, tier };
      // Danh sách các Row hợp lệ
      const rowIndexes = uniqueRows.map((r) => r.toString());

      const rowStartIndex = rowIndexes.indexOf(startPoint.row);
      const rowEndIndex = rowIndexes.indexOf(newEndPoint.row);

      if (rowStartIndex === -1 || rowEndIndex === -1) return;

      const rowStart = Math.min(rowStartIndex, rowEndIndex);
      const rowEnd = Math.max(rowStartIndex, rowEndIndex);
      const tierStart = Math.min(startPoint.tier, newEndPoint.tier);
      const tierEnd = Math.max(startPoint.tier, newEndPoint.tier);
      const bayCurrent = startPoint.bay;

      const tempCellsSet = new Set<string>();
      for (let r = rowStart; r <= rowEnd; r++) {
        for (let t = tierStart; t <= tierEnd; t++) {
          const cellKey = `${rowIndexes[r]}-${bayCurrent}-${t}`;
          tempCellsSet.add(cellKey);
        }
      }

      const tempCells = Array.from(tempCellsSet).map((key) => {
        const [row, bay, tier] = key.split("-");
        return { row, bay: Number(bay), tier: Number(tier) };
      });

      setTempSelectedCells((prev) => {
        const filteredPrev = prev.filter((cell) => cell.bay !== bayCurrent);
        return [...filteredPrev, ...tempCells];
      });
    }
  };

  const handleCellClick = (row: string, bayIdx: number, tier: number) => {
    // setRightClick(false);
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

  const handleCellRightClick = (row: string, bayIdx: number, tier: number) => {
    if (tier !== drawRow.mxTier) return;

    // tìm refNo của ô đang xóa
    const removed = selectedCells.find(
      (c) => c.row === row && c.bayIdx === bayIdx && c.tier === tier
    );
    if (!removed) return;

    const remRef = removed.refNo;

    // loại bỏ ô đó và shift tất cả refNo > remRef xuống 1, and updateBaysList inside updater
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

    // Thêm vào danh sách để gửi null xuống API (nếu cần)
    setRemovedCells((prev) => [...prev, { row, bayIdx, tier }]);

    // Fetch updated bay data after removal
    (async () => {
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
  };

  // Kết thúc quét
  const handleMouseUp = () => {
    setIsSelecting(false);
    setStartPoint(null);
    if (tempSelectedCells.length === 0) return;

    setSelectedCells((prev) => {
      const updatedCells = [...prev];

      // Nhóm các ô tạm thời theo từng Bay để xử lý riêng
      const baysMap = new Map<
        number,
        { row: string; bay: number; tier: number }[]
      >();

      tempSelectedCells.forEach((cell) => {
        if (!baysMap.has(cell.bay)) {
          baysMap.set(cell.bay, []);
        }
        baysMap.get(cell.bay)?.push(cell);
      });

      // Duyệt qua từng Bay và đánh số theo thứ tự từ dưới lên
      baysMap.forEach((cells, bayKey) => {
        // Sắp xếp theo Row trước, sau đó Tier (từ thấp lên cao)
        cells.sort((a, b) => a.row.localeCompare(b.row) || a.tier - b.tier);

        // Lấy tất cả số đã tồn tại trong Bay từ `data` (có thể có số trước khi quét)
        const existingNumbersInBay = new Set(
          data.filter((d) => d.bayIdx === bayKey).map((d) => d.refNo)
        );

        // Lấy số lớn nhất của toàn bộ Bay (bao gồm tất cả Row và Tier trong Bay)
        const maxNumberInBay = updatedCells
          .filter((cell) => cell.bay === bayKey)
          .reduce((max, cell) => Math.max(max, cell.refNo), 0);

        // Kiểm tra số đã tồn tại trong Bay
        const usedNumbers = new Set([
          ...Array.from(existingNumbersInBay),
          ...updatedCells
            .filter((cell) => cell.bay === bayKey)
            .map((cell) => cell.refNo),
        ]);

        let nextNumber = maxNumberInBay > 0 ? maxNumberInBay + 1 : 1;

        cells.forEach((cell) => {
          // Nếu ô chưa có số thì mới đánh số
          while (usedNumbers.has(nextNumber)) {
            nextNumber++;
          }

          if (
            !updatedCells.some(
              (c) =>
                c.row === cell.row && c.bay === cell.bay && c.tier === cell.tier
            )
          ) {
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
      updateBaysList(updatedCells);
      return updatedCells;
    });

    setTempSelectedCells([]);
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
      const allCells = [
        ...cells,
        ...removedCells.map((cell) => ({
          ...cell,
          refNo: null,
          rowIdx: drawRow.row.findIndex((r) => r.rno === cell.row),
          bay: cell.bayIdx,
        })),
      ];

      const formatted = allCells.map((cell) => {
        const rowNumber = parseInt(cell.row, 10);
        const isRemoved = removedCells.some(
          (r) =>
            r.row === cell.row && r.bayIdx === cell.bay && r.tier === cell.tier
        );

        return {
          block: BLOCK,
          bay:
            (cell.bay + 1).toString() + "(" + (cell.bay + 2).toString() + ")",
          row: rowNumber.toString(),
          tier: cell.tier.toString(),
          bayIdx: cell.bayIdx.toString(),
          rowIdx: (cell.rowIdx + 1).toString(),
          seq: isRemoved ? null : cell.refNo,
        };
      });

      setBays(formatted);
    },
    [BLOCK, setBays, removedCells, drawRow]
  );

  useEffect(() => {
    updateBaysList(selectedCells);
  }, [selectedCells, updateBaysList]);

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
          // gap: 24,
        }}
      >
        {/* Tiêu đề */}
        <div key={bayIndex} style={{ marginBottom: 20, textAlign: "center" }}>
          <Text
            strong
            style={{ fontSize: 20, color: "#8c1c1c", textWrap: "nowrap" }}
          >
            {title}
          </Text>
          <br />
          {/* <AiOutlineUnlock size={20} /> */}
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
                    return (
                      <div
                        key={`${row}-${tier}`}
                        className={`baycell ${
                          removedCells.some(
                            (r) =>
                              r.row === row &&
                              r.bayIdx === bayIdx &&
                              r.tier === tier
                          )
                            ? ""
                            : (() => {
                                const matched = selectedCells.find(
                                  (c) =>
                                    c.row === row &&
                                    c.bayIdx === bayIdx &&
                                    c.tier === tier
                                );
                                return matched?.refNo || cellData?.refNo
                                  ? "filled"
                                  : "";
                              })()
                        }`}
                        onClick={() => handleCellClick(row, bayIdx, tier)}
                        onMouseEnter={() => handleMouseEnter(row, bayIdx, tier)}
                        onMouseUp={handleMouseUp}
                        onMouseDown={(e) => {
                          if (e.button === 2) {
                            e.preventDefault();
                            handleCellRightClick(row, bayIdx, tier);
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
                            return matching[matching.length - 1].refNo; // lấy refNo mới nhất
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

  return (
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
  );
};

export default BayView;
