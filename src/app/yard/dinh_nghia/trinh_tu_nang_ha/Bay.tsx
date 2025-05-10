/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useState } from "react";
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
        seq: string;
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
    { row: string; bay: number; tier: number; refNo: number; rowIdx: number; bayIdx: number }[]
  >([]);

  // Get data
  const [drawRow, setDrawRow] = useState<DrawRow>({
    mxBay: 0,
    mxRow: 0,
    mxTier: 0,
    bay: [],
    row: [],
  });
  const getBayRowTier = async (block: string) => {
    try {
      const res = await getBRT(block);
      const allData = res?.data;

      setDrawRow((prev) => {
        if (
          prev.mxBay === Number(allData.mxbay) &&
          prev.mxRow === Number(allData.mxrow) &&
          prev.mxTier === Number(allData.mxtier)
        ) {
          return prev;
        }

        return {
          mxBay: Number(allData.mxbay),
          mxRow: Number(allData.mxrow),
          mxTier: Number(allData.mxtier),
          bay: Array.isArray(allData.bay) ? allData.bay : [],
          row: Array.isArray(allData.row)
            ? [...allData.row]
            : [],
        };
      });
    } catch (e) {
      console.log(e);
    }
  };
  const [data, setData] = useState<Data[]>([]);
  const getData = async (block: string) => {
    try {
      const res = await getBayRef(block);

      const formatted: Data[] = res.data.map((item: any) => ({
        ...item,
        // ép kiểu số nếu cần
        tier: Number(item.tier),
        bayIdx: Number(item.bayIdx),
        rowIdx: Number(item.rowIdx),
        // chuẩn hoá row về 2 ký tự
        row: normalizeRow(item.row),
      }));
      setData(formatted);
      console.log("BayRef data:", formatted);
    } catch (e) {
      console.log(e);
    }
  };
  // Handle select cells
  const [isSelecting, setIsSelecting] = useState(false);
  // const [selectedCells, setSelectedCells] = useState<Data[]>([]);
  const [tempSelectedCells, setTempSelectedCells] = useState<
    { row: string; bay: number; tier: number }[]
  >([]);

  





  const [startPoint, setStartPoint] = useState<{
    row: string;
    bay: number;
    tier: number;
  } | null>(null);

  // Lấy danh sách các row không trùng nhau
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
  // const handleMouseDown = (row: string, bay: number, tier: number) => {
  //   setStartPoint({ row, bay, tier });
  //   setIsSelecting(true);
  // };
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
      updateBays();
      return updatedCells;
    });

    setTempSelectedCells([]);
  };
  // Kiểm tra ô có được chọn không và lấy số của nó
  // const getCellNumber = (row: string, bay: number, tier: number) => {
  //   const cell = selectedCells.find(
  //     (cell) => cell.row === row && cell.bay === bay && cell.tier === tier
  //   );
  //   return cell ? cell.refNo : "";
  // };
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
      await getBayRowTier(BLOCK);
      await getData(BLOCK);
    })();
  }, [BLOCK]);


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
        <div style={{ marginBottom: 20, textAlign: "center" }}>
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
                gap: "8px"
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
                        // className={`baycell ${cellData ? "filled" : ""} ${getCellNumber(row, bayIdx, tier) ? "selected" : ""
                        //   } ${tempSelectedCells.some(
                        //     (cell) =>
                        //       cell.row === row &&
                        //       cell.tier === tier &&
                        //       cell.bay === bayIdx
                        //   )
                        //     ? "highlight"
                        //     : ""
                        //   }`}
                        className={`baycell ${cellData ? "filled" : ""}`}
                        onClick={() => handleCellClick(row, bayIdx, tier)}
                        // onMouseDown={() => handleMouseDown(row, bayIdx, tier)}
                        onMouseEnter={() => handleMouseEnter(row, bayIdx, tier)}
                        onMouseUp={handleMouseUp}
                      >
                        {/* {getCellNumber(row, bayIdx, tier) ||
                          (cellData ? cellData.refNo : "")} */}
                        {(() => {
                          const matching = selectedCells.filter(
                            (c) => c.row === row && c.bay === bayIdx && c.tier === tier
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

  const updateBays = () => {
    const formattedBays = selectedCells.map((cell) => ({
      block: BLOCK || "",
      bay: cell.bay.toString(),
      row: cell.row,
      tier: cell.tier.toString(),
      bayIdx: cell.bayIdx.toString(),
      rowIdx: cell.rowIdx.toString(),
      seq: cell.refNo.toString(),
    }));
  
    setBays(formattedBays);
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
            title: `Bay ${drawRow.bay[index]?.bno2.length === 1 ? 0 : ""}${drawRow.bay[index]?.bno2
              }(${drawRow.bay[index]?.bno4.length === 1 ? 0 : ""}${drawRow.bay[index]?.bno4
              })`,
            bayIndex: index,
          })}
        </div>
      ))}
    </div>
  );
};

export default BayView;
