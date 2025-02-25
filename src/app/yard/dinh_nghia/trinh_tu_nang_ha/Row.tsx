import React, { useEffect, useState } from "react";
import "./style.scss";
import { getBayRef, getBRT } from "@/services/yard/api";
import { toast } from "react-toastify";

type RowViewProps = {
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

const RowView: React.FC<RowViewProps> = ({ BLOCK }) => {
  const [selectedCells, setSelectedCells] = useState<
    { row: string; bay: number; tier: number; number: number }[]
  >([]);
  const [isSelecting, setIsSelecting] = useState(false);
  const [startPoint, setStartPoint] = useState<{
    row: string;
    bay: number;
    tier: number;
  } | null>(null);

  // Data ve khung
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
      const allData = res.data;

      setDrawRow({
        mxBay: Number(allData.mxbay),
        mxRow: Number(allData.mxrow),
        mxTier: Number(allData.mxtier),
        bay: Array.isArray(allData.bay) ? allData.bay : [],
        row: Array.isArray(allData.row)
          ? [
              ...allData.row,
              {
                rno: "01",
              },
              {
                rno: "02",
              },
              {
                rno: "03",
              },
            ]
          : [],
      });
    } catch (e) {
      console.log(e);
    }
  };
  // Data ve chi tiet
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

  useEffect(() => {
    if (!BLOCK) {
      toast.error("Please select a block", { toastId: "blockError" });
      return;
    }
    getBayRowTier(BLOCK);
    getData(BLOCK);
  }, [BLOCK]);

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
              {[...Array(drawRow.mxTier)].map((_, tierIndex) => {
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
                          }`}
                          onMouseDown={() => handleMouseDown(row, bayIdx, tier)}
                          onMouseEnter={() =>
                            handleMouseEnter(row, bayIdx, tier)
                          }
                          onMouseUp={handleMouseUp}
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
