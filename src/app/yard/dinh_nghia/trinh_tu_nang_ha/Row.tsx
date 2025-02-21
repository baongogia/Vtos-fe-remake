import React, { useState } from "react";
import "./style.scss";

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
  rowguid: string;
  update_time: string | null;
  TYPE_CD: string;
  BLOCK: string;
  BAY: string;
  ROWW: string;
  TIER: number;
  REF_NO: number;
  BAY_IDX: number;
  ROW_IDX: number;
  CreatedBy: string;
  ModifiedBy: string;
  insert_time: string;
  YARD_ID: string;
}

const RowView: React.FC<RowViewProps> = ({ BLOCK }) => {
  // Data ve khung
  const drawRow: DrawRow = {
    mxBay: 8,
    mxRow: 6,
    mxTier: 4,
    bay: [
      {
        bno2: "01",
        bno4: "02",
      },
      {
        bno2: "03",
        bno4: "04",
      },
      {
        bno2: "05",
        bno4: "06",
      },
      {
        bno2: "07",
        bno4: "08",
      },
      {
        bno2: "09",
        bno4: "10",
      },
      {
        bno2: "11",
        bno4: "12",
      },
      {
        bno2: "13",
        bno4: "14",
      },
      {
        bno2: "15",
        bno4: "16",
      },
    ],
    row: [
      {
        rno: "01",
      },
      {
        rno: "02",
      },
      {
        rno: "03",
      },
      {
        rno: "04",
      },
      {
        rno: "05",
      },
    ],
  };
  // Data ve chi tiet
  const data: Data[] = [
    {
      rowguid: "49253FBD-CD0A-4D8E-888E-C5D1AFD7F507",
      update_time: null,
      TYPE_CD: "RS",
      BLOCK: "A1",
      BAY: "01(02)",
      ROWW: "01",
      TIER: 5,
      REF_NO: 5,
      BAY_IDX: 1,
      ROW_IDX: 1,
      CreatedBy: "chiennv",
      ModifiedBy: "chiennv",
      insert_time: "2023-10-18 09:15:13.580",
      YARD_ID: "HAP",
    },
    {
      rowguid: "49253FBD-CD0A-4D8E-888E-C5D1AFD7F507",
      update_time: null,
      TYPE_CD: "RS",
      BLOCK: "A1",
      BAY: "01(02)",
      ROWW: "01",
      TIER: 1,
      REF_NO: 1,
      BAY_IDX: 1,
      ROW_IDX: 1,
      CreatedBy: "chiennv",
      ModifiedBy: "chiennv",
      insert_time: "2023-10-18 09:15:13.580",
      YARD_ID: "HAP",
    },
    {
      rowguid: "49253FBD-CD0A-4D8E-888E-C5D1AFD7F507",
      update_time: null,
      TYPE_CD: "RS",
      BLOCK: "A1",
      BAY: "01(02)",
      ROWW: "03",
      TIER: 2,
      REF_NO: 12,
      BAY_IDX: 3,
      ROW_IDX: 1,
      CreatedBy: "chiennv",
      ModifiedBy: "chiennv",
      insert_time: "2023-10-18 09:15:13.580",
      YARD_ID: "HAP",
    },
    {
      rowguid: "49253FBD-CD0A-4D8E-888E-C5D1AFD7F507",
      update_time: null,
      TYPE_CD: "RS",
      BLOCK: "A1",
      BAY: "01(02)",
      ROWW: "03",
      TIER: 1,
      REF_NO: 11,
      BAY_IDX: 3,
      ROW_IDX: 1,
      CreatedBy: "chiennv",
      ModifiedBy: "chiennv",
      insert_time: "2023-10-18 09:15:13.580",
      YARD_ID: "HAP",
    },
    {
      rowguid: "BBB6346F-1C0C-43CF-A891-B11A0B313B4A",
      update_time: null,
      TYPE_CD: "RS",
      BLOCK: "A1",
      BAY: "01(02)",
      ROWW: "01",
      TIER: 4,
      REF_NO: 4,
      BAY_IDX: 1,
      ROW_IDX: 1,
      CreatedBy: "chiennv",
      ModifiedBy: "chiennv",
      insert_time: "2023-10-18 09:15:13.923",
      YARD_ID: "HAP",
    },
    {
      rowguid: "9FF23663-E001-439A-84F4-31A9252E5980",
      update_time: null,
      TYPE_CD: "RS",
      BLOCK: "A1",
      BAY: "01(02)",
      ROWW: "01",
      TIER: 3,
      REF_NO: 3,
      BAY_IDX: 1,
      ROW_IDX: 1,
      CreatedBy: "chiennv",
      ModifiedBy: "chiennv",
      insert_time: "2023-10-18 09:15:13.937",
      YARD_ID: "HAP",
    },
    {
      rowguid: "F9F74E0B-75C3-474E-AA01-BA6D631864B0",
      update_time: null,
      TYPE_CD: "RS",
      BLOCK: "A1",
      BAY: "01(02)",
      ROWW: "01",
      TIER: 2,
      REF_NO: 2,
      BAY_IDX: 1,
      ROW_IDX: 1,
      CreatedBy: "chiennv",
      ModifiedBy: "chiennv",
      insert_time: "2023-10-18 09:15:13.947",
      YARD_ID: "HAP",
    },
    {
      rowguid: "2C4E038A-46FB-49A5-B7AE-B36E1F62C8F1",
      update_time: null,
      TYPE_CD: "RS",
      BLOCK: "A1",
      BAY: "01(02)",
      ROWW: "02",
      TIER: 4,
      REF_NO: 10,
      BAY_IDX: 2,
      ROW_IDX: 2,
      CreatedBy: "chiennv",
      ModifiedBy: "chiennv",
      insert_time: "2023-10-18 09:15:14.027",
      YARD_ID: "HAP",
    },
    {
      rowguid: "61A526C1-1599-4277-81A0-2A69541F7AB6",
      update_time: null,
      TYPE_CD: "RS",
      BLOCK: "A1",
      BAY: "01(02)",
      ROWW: "02",
      TIER: 4,
      REF_NO: 9,
      BAY_IDX: 2,
      ROW_IDX: 2,
      CreatedBy: "chiennv",
      ModifiedBy: "chiennv",
      insert_time: "2023-10-18 09:15:14.034",
      YARD_ID: "HAP",
    },
    {
      rowguid: "C216D90A-5A52-4AAF-9E5C-963B97CE9108",
      update_time: null,
      TYPE_CD: "RS",
      BLOCK: "A1",
      BAY: "01(02)",
      ROWW: "02",
      TIER: 3,
      REF_NO: 8,
      BAY_IDX: 2,
      ROW_IDX: 2,
      CreatedBy: "chiennv",
      ModifiedBy: "chiennv",
      insert_time: "2023-10-18 09:15:14.040",
      YARD_ID: "HAP",
    },
    {
      rowguid: "FB562360-6266-4AD7-8D70-DBDCE5B6A625",
      update_time: null,
      TYPE_CD: "RS",
      BLOCK: "A1",
      BAY: "01(02)",
      ROWW: "02",
      TIER: 2,
      REF_NO: 7,
      BAY_IDX: 2,
      ROW_IDX: 2,
      CreatedBy: "chiennv",
      ModifiedBy: "chiennv",
      insert_time: "2023-10-18 09:15:14.050",
      YARD_ID: "HAP",
    },
    {
      rowguid: "521D8C2B-63A9-4DCB-8B3A-B364C8F8A160",
      update_time: null,
      TYPE_CD: "RS",
      BLOCK: "A1",
      BAY: "01(02)",
      ROWW: "02",
      TIER: 1,
      REF_NO: 6,
      BAY_IDX: 2,
      ROW_IDX: 2,
      CreatedBy: "chiennv",
      ModifiedBy: "chiennv",
      insert_time: "2023-10-18 09:15:14.067",
      YARD_ID: "HAP",
    },
    {
      rowguid: "596ED132-BFBA-41DD-834B-2C3A816A1652",
      update_time: null,
      TYPE_CD: "RS",
      BLOCK: "A1",
      BAY: "03(04)",
      ROWW: "03",
      TIER: 5,
      REF_NO: 15,
      BAY_IDX: 3,
      ROW_IDX: 3,
      CreatedBy: "chiennv",
      ModifiedBy: "chiennv",
      insert_time: "2023-10-18 09:15:14.073",
      YARD_ID: "HAP",
    },
    {
      rowguid: "8D08F324-CE21-4F79-A251-28C37F38A6AC",
      update_time: null,
      TYPE_CD: "RS",
      BLOCK: "A1",
      BAY: "03(04)",
      ROWW: "03",
      TIER: 4,
      REF_NO: 14,
      BAY_IDX: 3,
      ROW_IDX: 3,
      CreatedBy: "chiennv",
      ModifiedBy: "chiennv",
      insert_time: "2023-10-18 09:15:14.237",
      YARD_ID: "HAP",
    },
    {
      rowguid: "8C5238E5-B673-4CFF-9E98-675349570C95",
      update_time: null,
      TYPE_CD: "RS",
      BLOCK: "A1",
      BAY: "03(04)",
      ROWW: "03",
      TIER: 3,
      REF_NO: 13,
      BAY_IDX: 3,
      ROW_IDX: 3,
      CreatedBy: "chiennv",
      ModifiedBy: "chiennv",
      insert_time: "2023-10-18 09:15:14.253",
      YARD_ID: "HAP",
    },
  ];

  const filteredData: Data[] = data.filter((d) => d.BLOCK === BLOCK);
  const getUniqueRows = (filteredData: typeof data) => {
    return Array.from(new Set(filteredData.map((d) => d.ROWW))).sort();
  };
  const uniqueRows =
    getUniqueRows(filteredData).length > 0
      ? getUniqueRows(filteredData)
      : drawRow.row.map((r) => r.rno);

  const [selectedCells, setSelectedCells] = useState<
    { row: string; bay: number; tier: number; number: number }[]
  >([]);
  const [isSelecting, setIsSelecting] = useState(false);
  const [startPoint, setStartPoint] = useState<{
    row: string;
    bay: number;
    tier: number;
  } | null>(null);
  const [endPoint, setEndPoint] = useState<{
    row: string;
    bay: number;
    tier: number;
  } | null>(null);
  console.log("endPoint", endPoint);
  // Lấy số lớn nhất của hàng
  const getMaxRefNoForRow = (row: string) => {
    const existingNumbers = data
      .filter((cell) => cell.ROWW === row)
      .map((cell) => cell.REF_NO);
    console.log("existingNumbers", existingNumbers);

    const maxExisting = existingNumbers.length
      ? Math.max(...existingNumbers)
      : 0;
    console.log("maxExisting", maxExisting);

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
      setEndPoint(newEndPoint);
      selectCellsInRange(startPoint, newEndPoint);
    }
  };

  // Kết thúc quét
  const handleMouseUp = () => {
    setIsSelecting(false);
    setStartPoint(null);
    setEndPoint(null);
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
      {uniqueRows.map((row, index) => {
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
                      const cellData = filteredData.find(
                        (d) =>
                          d.ROWW === row &&
                          d.BAY_IDX === bayIdx &&
                          d.TIER === tier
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
                            (cellData ? cellData.REF_NO : "")}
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
                    Bay {drawRow.bay[index]?.bno2}({drawRow.bay[index]?.bno4})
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
