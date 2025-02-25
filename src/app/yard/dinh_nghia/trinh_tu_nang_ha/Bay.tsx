"use client";
import React, { useEffect, useRef, useState } from "react";
import { Typography } from "antd";
import { AiOutlineUnlock } from "react-icons/ai";
import { getBayRef, getBRT } from "@/services/yard/api";
import { toast } from "react-toastify";
import "./style.scss";

type BayViewProps = {
  BLOCK: string;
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
const { Text } = Typography;

const BayView: React.FC<BayViewProps> = ({ BLOCK }) => {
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
            ? [...allData.row, { rno: "01" }, { rno: "02" }, { rno: "03" }]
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
      const additionalData: Data[] = [
        {
          typeCd: "RS",
          bay: "1(2)",
          row: "01",
          tier: 5,
          refNo: 5,
          bayIdx: 1,
          rowIdx: 1,
        },
      ];
      setData([...res.data, ...additionalData]);
    } catch (e) {
      console.log(e);
    }
  };
  // Handle select cells
  const [selectedCells, setSelectedCells] = useState<
    { row: string; bay: number; tier: number; number: number }[]
  >([]);
  const [isSelecting, setIsSelecting] = useState(false);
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

  // Lấy REF_NO lớn nhất từ dữ liệu gốc nhưng chỉ xét các ô có TIER hợp lệ
  const getMaxRefNoForRow = (row: string) => {
    // Lấy REF_NO lớn nhất từ dữ liệu gốc nhưng chỉ xét các ô có TIER hợp lệ
    const existingNumbers = data
      .filter((cell) => cell.row === row && cell.tier <= drawRow.mxTier) // Chỉ lấy ô có tier hợp lệ
      .map((cell) => cell.refNo);
    // Lấy số lớn nhất từ danh sách đã chọn trên lưới
    const selectedNumbers = selectedCells
      .filter((cell) => cell.row === row)
      .map((cell) => cell.number);
    // Gộp cả hai danh sách và lấy số lớn nhất
    const maxExisting = Math.max(...existingNumbers, ...selectedNumbers, 0);

    return maxExisting;
  };
  // Bắt đầu quét
  const handleMouseDown = (row: string, bay: number, tier: number) => {
    setStartPoint({ row, bay, tier });
    setIsSelecting(true);
  };
  // Tiếp tục quét khi di chuột
  const handleMouseEnter = (row: string, bay: number, tier: number) => {
    if (isSelecting && startPoint) {
      const newEndPoint = { row, bay, tier };
      selectCellsInRange(startPoint, newEndPoint);
    }
  };
  // Kết thúc quét
  const handleMouseUp = () => {
    setIsSelecting(false);
    setStartPoint(null);
  };
  // Handle select cells
  const selectCellsInRange = (
    start: { row: string; bay: number; tier: number },
    end: { row: string; bay: number; tier: number }
  ) => {
    setSelectedCells((prev) => {
      const newCells = [...prev];

      const rowIndexes = uniqueRows.map((r) => r.toString());
      const rowStartIndex = rowIndexes.indexOf(start.row);
      const rowEndIndex = rowIndexes.indexOf(end.row);

      const rowStart = Math.min(rowStartIndex, rowEndIndex);
      const rowEnd = Math.max(rowStartIndex, rowEndIndex);
      const bayStart = Math.min(start.bay, end.bay);
      const bayEnd = Math.max(start.bay, end.bay);
      const tierStart = Math.min(start.tier, end.tier);
      const tierEnd = Math.max(start.tier, end.tier);

      // Lưu REF_NO lớn nhất hiện có của từng row, nhưng không reset khi quét lại
      const rowMaxRefNoMap: { [key: string]: number } = {};

      for (let r = rowStart; r <= rowEnd; r++) {
        const rowName = rowIndexes[r];

        // Nếu chưa có REF_NO cho row này, lấy từ dữ liệu gốc hoặc từ danh sách đã chọn
        if (!(rowName in rowMaxRefNoMap)) {
          rowMaxRefNoMap[rowName] =
            Math.max(
              getMaxRefNoForRow(rowName),
              ...newCells
                .filter((cell) => cell.row === rowName)
                .map((cell) => cell.number),
              0
            ) + 1;
        }

        for (let b = bayStart; b <= bayEnd; b++) {
          for (let t = tierStart; t <= tierEnd; t++) {
            // Kiểm tra nếu ô đã tồn tại trong danh sách thì không thêm lại
            if (
              !newCells.some(
                (cell) =>
                  cell.row === rowName && cell.bay === b && cell.tier === t
              )
            ) {
              newCells.push({
                row: rowName,
                bay: b,
                tier: t,
                number: rowMaxRefNoMap[rowName], // Gán REF_NO trước khi tăng
              });

              rowMaxRefNoMap[rowName] += 1; // Chỉ tăng sau khi đã thêm ô
            }
          }
        }
      }

      return newCells;
    });
  };
  // Kiểm tra ô có được chọn không và lấy số của nó
  const getCellNumber = (row: string, bay: number, tier: number) => {
    const cell = selectedCells.find(
      (cell) => cell.row === row && cell.bay === bay && cell.tier === tier
    );
    return cell ? cell.number : "";
  };

  const hasShownToast = useRef(false);

  useEffect(() => {
    if (!BLOCK) {
      if (!hasShownToast.current) {
        toast.error("Please select a block", { toastId: "blockError" });
        hasShownToast.current = true;
      }
      return;
    }

    hasShownToast.current = false;
    getBayRowTier(BLOCK);
    getData(BLOCK);
  }, [BLOCK]);

  // Render bay component
  const renderBay = ({ title }: { title: string }) => {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 24,
        }}
      >
        {/* Tiêu đề */}
        <div style={{ marginBottom: 20, textAlign: "center" }}>
          <Text strong style={{ fontSize: 20, color: "#8c1c1c" }}>
            {title}
          </Text>
          <br />
          <AiOutlineUnlock size={20} />
        </div>

        <div>
          {/* Col left */}
          <div style={{ display: "flex" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginRight: 12,
              }}
            >
              {/* Tier */}
              {Array.from({ length: drawRow.mxTier }, (_, i) => {
                const tier = drawRow.mxTier - i;
                return (
                  <div
                    key={i}
                    style={{
                      height: 57,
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

            {/* Grid */}
            <div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${drawRow.mxRow}, 1fr)`,
                  gap: "8px",
                }}
              >
                {Array.from({ length: drawRow.mxTier * drawRow.mxRow }).map(
                  (_, bayIndex) => {
                    const bayIdx = bayIndex + 1;
                    const row =
                      drawRow.row[Math.floor(bayIndex / drawRow.mxTier)]?.rno ||
                      `Row-${Math.floor(bayIndex / drawRow.mxTier) + 1}`;
                    const tier = drawRow.mxTier - (bayIndex % drawRow.mxTier);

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
                        }`}
                        onMouseDown={() => handleMouseDown(row, bayIdx, tier)}
                        onMouseEnter={() => handleMouseEnter(row, bayIdx, tier)}
                        onMouseUp={handleMouseUp}
                        style={{
                          width: 50,
                          height: 50,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          border: "1px solid #ccc",
                          fontSize: 20,
                          fontWeight: "bold",
                        }}
                      >
                        {getCellNumber(row, bayIdx, tier) ||
                          (cellData ? cellData.refNo : "")}
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          </div>

          {/* Col bottom*/}
          <div
            style={{
              marginTop: 8,
              display: "flex",
              justifyContent: "flex-end",
              gap: "0px",
            }}
          >
            {Array.from({ length: drawRow.mxRow }, (_, i) => {
              const row = drawRow.row[i]?.rno || `Row-${i + 1}`;
              return (
                <div
                  key={`col-number-${i}`}
                  style={{
                    width: 57,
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
        display: "grid",
        gridTemplateColumns: `repeat(${drawRow.mxRow}, 1fr)`,
        rowGap: "120px",
        columnGap: "12px",
        alignItems: "center",
        width: "auto",
        height: "auto",
        backgroundColor: "#fff",
        padding: "12px",
        marginTop: "12px",
        borderRadius: "10px",
      }}
    >
      {Array.from({ length: drawRow.mxBay }, (_, index) => (
        <div key={index}>
          {renderBay({
            title: `Bay ${drawRow.bay[index]?.bno2.length === 1 ? 0 : ""}${
              drawRow.bay[index]?.bno2
            }(${drawRow.bay[index]?.bno4.length === 1 ? 0 : ""}${
              drawRow.bay[index]?.bno4
            })`,
          })}
        </div>
      ))}
    </div>
  );
};

export default BayView;
