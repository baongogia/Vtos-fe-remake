import {
  selectContainer20,
  selectContainer40DecrementedData,
  selectContainer40IncrementedData,
} from "@/lib/store/slices/bayDataGCSlice";
import { getProcessedBayData } from "@/utils/client/om/processBayData";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import "./bay.scss";
import { getBackgroundColor } from "./getBackgroundColor";
import { BayDesign } from "@/model/enums";
import { getOutBound } from "@/services/ship-planning/api";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
export interface SavedData {
  poDischarge?: string;
  cBay: string;
  cLoai: string;
  cRow: string;
  cTier: string;
  position: string;
  cCntDg?: boolean;
  cCntHc?: boolean;
  cntRf?: boolean;
}

export interface SavedDataGC extends SavedData {
  poDischarge: string;
  cntrNo?: string;
  cntrSeq: number;
  isoSztp?: string | null;
  cargoType?: string | null;
  status?: string | null;
  oprCode?: string | null;
  nTLCnt?: number | null;
}

const data = { row: 24, tier: 17 };
const dataNap = { rowNap: 118, tierNap: 2 };
interface BlockData {
  portCD: string;
  backColor: string;
  foreColor?: string;
}
interface BayDetailProps {
  selectedBay: string;
}
const BayDetail: React.FC<BayDetailProps> = ({ selectedBay }) => {
  const [dataBay] = useState([
    { bay: "01", hamTier: 5, soKhoang: 1 },
    { bay: "02", hamTier: 5, soKhoang: 1 },
    { bay: "03", hamTier: 5, soKhoang: 1 },
    { bay: "05", hamTier: 5, soKhoang: 2 },
    { bay: "06", hamTier: 5, soKhoang: 2 },
    { bay: "07", hamTier: 5, soKhoang: 2 },
    { bay: "09", hamTier: 5, soKhoang: 3 },
    { bay: "10", hamTier: 5, soKhoang: 3 },
    { bay: "11", hamTier: 5, soKhoang: 3 },
    { bay: "13", hamTier: 5, soKhoang: 4 },
    { bay: "14", hamTier: 5, soKhoang: 4 },
    { bay: "15", hamTier: 5, soKhoang: 4 },
    { bay: "17", hamTier: 5, soKhoang: 5 },
    { bay: "18", hamTier: 5, soKhoang: 5 },
    { bay: "19", hamTier: 5, soKhoang: 5 },
    { bay: "21", hamTier: 5, soKhoang: 6 },
    { bay: "22", hamTier: 5, soKhoang: 6 },
    { bay: "23", hamTier: 5, soKhoang: 6 },
    { bay: "25", hamTier: 5, soKhoang: 7 },
    { bay: "26", hamTier: 5, soKhoang: 7 },
    { bay: "27", hamTier: 5, soKhoang: 7 },
    { bay: "29", hamTier: 5, soKhoang: 8 },
    { bay: "30", hamTier: 5, soKhoang: 8 },
    { bay: "31", hamTier: 5, soKhoang: 8 },
  ]);
  const [blockData, setBlockData] = useState<BlockData[]>([]);
  const { shipData } = useSelector(selectShipData);
  const fetchDataBlock = async () => {
    try {
      if (!shipData?.shipKey || !shipData?.laneCD) return;
      const responseBlock = await getOutBound(shipData.laneCD);
      setBlockData(responseBlock.data.data);
    } catch (error) {
      console.error("Error fetching destination pod:", error);
    }
  };
  useEffect(() => {
    fetchDataBlock();
  }, [shipData?.shipKey]);
  const { DECK, COVER, HOLD } = BayDesign;
  // Tòa độ của tất cat bay
  const [cBayRow, setCBayRow] = useState<{
    [bay: string]: { [pos: number]: string };
  }>({});
  const [cBayTier, setCBayTier] = useState<{
    [bay: string]: { [pos: number]: string };
  }>({});
  const [cBayHamRow, setCBayHamRow] = useState<{
    [bay: string]: { [pos: number]: string };
  }>({});
  const [cBayHamTier, setCBayHamTier] = useState<{
    [bay: string]: { [pos: number]: string };
  }>({});
  const [selectedDivsMap, setSelectedDivsMap] = useState<{
    [bay: string]: Set<string>;
  }>({});
  const [blockedDivsMap, setBlockedDivsMap] = useState<{
    [bay: string]: Set<string>;
  }>({});
  const [dangeredDivsMap, setDangeredDivsMap] = useState<{
    [bay: string]: Set<string>;
  }>({});
  const [highedDivsMap, setHighedDivsMap] = useState<{
    [bay: string]: Set<string>;
  }>({});
  const [snowedDivsMap, setSnowedDivsMap] = useState<{
    [bay: string]: Set<string>;
  }>({});
  useEffect(() => {
    // Get all bay data from localStorage
    const allBayData: SavedData[] = JSON.parse(
      localStorage.getItem("ship-design-main") || "[]"
    );

    // Filter data for the selected bay
    const filteredBayData = allBayData.filter(
      (item) => item.cBay === selectedBay
    );

    // Create necessary data maps for the selected bay
    const tempSelectedDivsMap: { [bay: string]: Set<string> } = {};
    const tempBlockedDivsMap: { [bay: string]: Set<string> } = {};
    const tempDangeredDivsMap: { [bay: string]: Set<string> } = {};
    const tempHighedDivsMap: { [bay: string]: Set<string> } = {};
    const tempSnowedDivsMap: { [bay: string]: Set<string> } = {};

    filteredBayData.forEach((data) => {
      const { cBay, cLoai, position, cCntDg, cCntHc, cntRf } = data;

      if (!tempSelectedDivsMap[cBay]) tempSelectedDivsMap[cBay] = new Set();
      if (!tempBlockedDivsMap[cBay]) tempBlockedDivsMap[cBay] = new Set();
      if (!tempDangeredDivsMap[cBay]) tempDangeredDivsMap[cBay] = new Set();
      if (!tempHighedDivsMap[cBay]) tempHighedDivsMap[cBay] = new Set();
      if (!tempSnowedDivsMap[cBay]) tempSnowedDivsMap[cBay] = new Set();

      if (cLoai === DECK || cLoai === HOLD || cLoai === COVER) {
        tempSelectedDivsMap[cBay].add(position);
      }
      if (cLoai === "block") {
        tempBlockedDivsMap[cBay].add(position);
      }
      if (cCntDg) {
        tempDangeredDivsMap[cBay].add(position);
      }
      if (cCntHc) {
        tempHighedDivsMap[cBay].add(position);
      }
      if (cntRf) {
        tempSnowedDivsMap[cBay].add(position);
      }
    });

    // Set the populated maps to the component state
    setSelectedDivsMap(tempSelectedDivsMap);
    setBlockedDivsMap(tempBlockedDivsMap);
    setDangeredDivsMap(tempDangeredDivsMap);
    setHighedDivsMap(tempHighedDivsMap);
    setSnowedDivsMap(tempSnowedDivsMap);
  }, [selectedBay]);

  useEffect(() => {
    // Load saved data from localStorage, assuming cBay is an array of SavedData objects
    const cBay: SavedData[] = JSON.parse(
      localStorage.getItem("ship-design-main") || "[]"
    );
    //Hàm lấy ra các tòa độ của Bay
    const processedData = getProcessedBayData(cBay);
    // Set the state with sorted data
    setCBayRow(processedData.tempCBayRow);
    setCBayTier(processedData.tempCBayTier); // Store with position-based keys
    setCBayHamRow(processedData.tempCBayHamRow);
    setCBayHamTier(processedData.tempCBayHamTier); // Store with position-based keys
  }, []);
  //tìm tier boong cao nhất
  const findMaxLengths = () => {
    let maxCBayTierLength = 0;
    let maxCBayHamTierLength = 0;

    // Find the maximum length in cBayTier
    Object.keys(cBayTier).forEach((bay) => {
      const tierLength = Object.keys(cBayTier[bay]).length;
      if (tierLength > maxCBayTierLength) {
        maxCBayTierLength = tierLength;
      }
    });

    // Find the maximum length in cBayHamTier
    Object.keys(cBayHamTier).forEach((bay) => {
      const hamTierLength = Object.keys(cBayHamTier[bay]).length;
      if (hamTierLength > maxCBayHamTierLength) {
        maxCBayHamTierLength = hamTierLength;
      }
    });

    return { maxCBayTierLength, maxCBayHamTierLength };
  };
  const getRowHeightDifference = (currentBay: string) => {
    // Find the maximum row height
    const maxHeight = findMaxLengths().maxCBayTierLength;

    // Get the height of the current bay (row count)
    const currentBayHeight = cBayTier[currentBay]
      ? Object.keys(cBayTier[currentBay]).length
      : 0;

    // Calculate the difference
    return maxHeight - currentBayHeight;
  };
  // Sử dụng selector để truy cập dữ liệu từ Redux
  const getContainer20 = useSelector(selectContainer20);
  //   const getContainer40 = useSelector(selectContainer40);
  const getContainer40IncrementedData = useSelector(
    selectContainer40IncrementedData
  );
  const getContainer40DecrementedData = useSelector(
    selectContainer40DecrementedData
  );
  return (
    <div
      style={{
        overflowX: "auto",
        whiteSpace: "nowrap",
        width: "100%",
      }}
    >
      <div style={{ display: "inline-flex" }}>
        <div
          style={{
            display: "inline-block",
            padding: "8px",
            marginRight: "16px",
            boxSizing: "border-box",
            textAlign: "center",
          }}
        >
          <>
            <div className="section__bay">
              <div className="title-bay__main">Bay {selectedBay}</div>
              <div className="modal-content-container">
                {/* Filtered Rows in Grid Boong */}
                <div className="boogn-mainn">
                  <div className="boong-title">D</div>
                  <div className="row-boong-main">
                    <div
                      className="row-boong"
                      style={{
                        marginBottom: `${
                          28 * 1.5 * getRowHeightDifference(selectedBay)
                        }px`,
                      }}
                    >
                      {cBayRow[selectedBay] &&
                        Object.entries(cBayRow[selectedBay]).map(
                          ([rowIndex, value]) => (
                            <div key={rowIndex} className="row-item">
                              {value}
                            </div>
                          )
                        )}
                    </div>
                    <div className="tier-boong-main">
                      <div className="modal-grid-horizontal">
                        {Array.from({ length: data.row }).map((_, rowIndex) => {
                          // Kiểm tra nếu hàng (`tier`) hiện tại có ô nào được chọn hoặc bị khóa
                          const tierHasSelectedOrBlockedCells = Array.from({
                            length: data.tier,
                          }).some((_, tierIndex) => {
                            const key = `${DECK}-${tierIndex}-${rowIndex}`;
                            return (
                              selectedDivsMap[selectedBay]?.has(key) ||
                              blockedDivsMap[selectedBay]?.has(key) ||
                              dangeredDivsMap[selectedBay]?.has(key) ||
                              highedDivsMap[selectedBay]?.has(key) ||
                              snowedDivsMap[selectedBay]?.has(key)
                            );
                          });

                          if (!tierHasSelectedOrBlockedCells) return null;

                          return (
                            <div
                              className="modal-row"
                              key={`boong-tier-${rowIndex}`}
                            >
                              {Array.from({ length: data.tier }).map(
                                (_, tierIndex) => {
                                  const key = `${DECK}-${tierIndex}-${rowIndex}`;
                                  const isSelected =
                                    selectedDivsMap[selectedBay]?.has(key);
                                  const isBlocked =
                                    blockedDivsMap[selectedBay]?.has(key);
                                  const isDanger =
                                    dangeredDivsMap[selectedBay]?.has(key);
                                  const isHigh =
                                    highedDivsMap[selectedBay]?.has(key);
                                  const isSnow =
                                    snowedDivsMap[selectedBay]?.has(key);

                                  // Determine the display text based on the state
                                  let displayText = null;
                                  if (isBlocked) displayText = "";
                                  else if (isDanger) displayText = "";
                                  else if (isHigh) displayText = "";
                                  else if (isSnow) displayText = "";
                                  else if (isSelected) displayText = "";

                                  // Kiểm tra nếu cột (`row`) hiện tại có ô nào được chọn, bị khóa, hoặc ở trạng thái khác
                                  const rowHasSelectedOrBlockedOrOtherCells =
                                    Array.from({
                                      length: data.row,
                                    }).some((_, rowIndex) => {
                                      const key = `${DECK}-${tierIndex}-${rowIndex}`;
                                      return (
                                        selectedDivsMap[selectedBay]?.has(
                                          key
                                        ) ||
                                        blockedDivsMap[selectedBay]?.has(key) ||
                                        dangeredDivsMap[selectedBay]?.has(
                                          key
                                        ) ||
                                        highedDivsMap[selectedBay]?.has(key) ||
                                        snowedDivsMap[selectedBay]?.has(key)
                                      );
                                    });

                                  if (!rowHasSelectedOrBlockedOrOtherCells)
                                    return null; // Bỏ qua cột nếu không có ô nào ở trạng thái cần thiết

                                  return (
                                    <div
                                      key={key}
                                      style={{
                                        backgroundColor: getBackgroundColor(
                                          selectedBay,
                                          key,
                                          getContainer20,
                                          getContainer40IncrementedData,
                                          getContainer40DecrementedData,
                                          blockData
                                        ),
                                      }}
                                      className={`modal-cell ${
                                        isBlocked
                                          ? "blocked"
                                          : isDanger
                                          ? "danger"
                                          : isHigh
                                          ? "high"
                                          : isSnow
                                          ? "snow"
                                          : isSelected
                                          ? "selected"
                                          : "unselected"
                                      }`}
                                    >
                                      {displayText}
                                      <div
                                        style={{
                                          position: "relative",
                                          width: "100%",
                                          height: "100%",
                                        }}
                                      >
                                        {getContainer20.some(
                                          (item) =>
                                            item.cBay === selectedBay &&
                                            item.position === key
                                        ) ? (
                                          getContainer20.map(
                                            (item) =>
                                              item.cBay === selectedBay &&
                                              item.position === key && (
                                                <>
                                                  <div
                                                    style={{
                                                      color: "black",
                                                      position: "absolute",
                                                      top: "0",
                                                      left: "2px",
                                                      fontSize: "6px",
                                                      transformOrigin:
                                                        "left center",
                                                    }}
                                                  >
                                                    FX
                                                  </div>
                                                  <div
                                                    style={{
                                                      color: "black",
                                                      position: "absolute",
                                                      top: "0",
                                                      right: "2px",
                                                      fontSize: "10px",
                                                      fontWeight: "bold",
                                                      transformOrigin:
                                                        "left center",
                                                    }}
                                                  >
                                                    {item.cntrSeq !== 0
                                                      ? item.cntrSeq
                                                      : ""}
                                                  </div>
                                                  <div
                                                    style={{
                                                      color: "black",
                                                      position: "absolute",
                                                      top: "10px",
                                                      left: "2px",
                                                      fontSize: "8px",
                                                      transformOrigin:
                                                        "left center",
                                                    }}
                                                  >
                                                    {item.cntrNo}
                                                  </div>
                                                  <div
                                                    style={{
                                                      color: "black",
                                                      position: "absolute",
                                                      top: "20px",
                                                      left: "2px",
                                                      fontSize: "8px",
                                                      transformOrigin:
                                                        "left center",
                                                    }}
                                                  >
                                                    {item.poDischarge}
                                                  </div>
                                                  <div
                                                    style={{
                                                      color: "black",
                                                      position: "absolute",
                                                      top: "20px",
                                                      right: "2px",
                                                      fontSize: "6px",
                                                      transformOrigin:
                                                        "left center",
                                                    }}
                                                  >
                                                    {item.cargoType}
                                                  </div>
                                                  <div
                                                    style={{
                                                      color: "black",
                                                      position: "absolute",
                                                      top: "26px",
                                                      right: "2px",
                                                      fontSize: "6px",
                                                      transformOrigin:
                                                        "left center",
                                                    }}
                                                  >
                                                    {item.isoSztp}
                                                  </div>
                                                  <div
                                                    style={{
                                                      color: "black",
                                                      position: "absolute",
                                                      top: "32px",
                                                      right: "2px",
                                                      fontSize: "6px",
                                                      transformOrigin:
                                                        "left center",
                                                    }}
                                                  >
                                                    {item.nTLCnt}
                                                    {item.status}
                                                  </div>
                                                </>
                                              )
                                          )
                                        ) : getContainer40IncrementedData.some(
                                            (item) =>
                                              item.cBay === selectedBay &&
                                              item.position === key
                                          ) ? (
                                          getContainer40IncrementedData.map(
                                            (item) =>
                                              item.cBay === selectedBay &&
                                              item.position === key && (
                                                <>
                                                  <div
                                                    style={{
                                                      color: "black",
                                                      position: "absolute",
                                                      top: "0",
                                                      left: "2px",
                                                      fontSize: "6px",
                                                      transformOrigin:
                                                        "left center",
                                                    }}
                                                  >
                                                    FX
                                                  </div>
                                                  <div
                                                    style={{
                                                      color: "black",
                                                      position: "absolute",
                                                      top: "0",
                                                      right: "2px",
                                                      fontSize: "10px",
                                                      fontWeight: "bold",
                                                      transformOrigin:
                                                        "left center",
                                                    }}
                                                  >
                                                    {item.cntrSeq !== 0
                                                      ? item.cntrSeq
                                                      : ""}
                                                  </div>
                                                  <div
                                                    style={{
                                                      color: "black",
                                                      position: "absolute",
                                                      top: "10px",
                                                      left: "2px",
                                                      fontSize: "8px",
                                                      transformOrigin:
                                                        "left center",
                                                    }}
                                                  >
                                                    {item.cntrNo}
                                                  </div>
                                                  <div
                                                    style={{
                                                      color: "black",
                                                      position: "absolute",
                                                      top: "20px",
                                                      left: "2px",
                                                      fontSize: "8px",
                                                      transformOrigin:
                                                        "left center",
                                                    }}
                                                  >
                                                    {item.poDischarge}
                                                  </div>
                                                  <div
                                                    style={{
                                                      color: "black",
                                                      position: "absolute",
                                                      top: "20px",
                                                      right: "2px",
                                                      fontSize: "6px",
                                                      transformOrigin:
                                                        "left center",
                                                    }}
                                                  >
                                                    {item.cargoType}
                                                  </div>
                                                  <div
                                                    style={{
                                                      color: "black",
                                                      position: "absolute",
                                                      top: "26px",
                                                      right: "2px",
                                                      fontSize: "6px",
                                                      transformOrigin:
                                                        "left center",
                                                    }}
                                                  >
                                                    {item.isoSztp}
                                                  </div>
                                                  <div
                                                    style={{
                                                      color: "black",
                                                      position: "absolute",
                                                      top: "32px",
                                                      right: "2px",
                                                      fontSize: "6px",
                                                      transformOrigin:
                                                        "left center",
                                                    }}
                                                  >
                                                    {item.nTLCnt}
                                                    {item.status}
                                                  </div>
                                                </>
                                              )
                                          )
                                        ) : getContainer40DecrementedData.some(
                                            (item) =>
                                              item.cBay === selectedBay &&
                                              item.position === key
                                          ) ? (
                                          <div
                                            style={{
                                              position: "relative",
                                              width: "100%",
                                              height: "100%",
                                            }}
                                          >
                                            {/* Đường chéo 1 */}
                                            <div
                                              style={{
                                                position: "absolute",
                                                width: "80px",
                                                height: "2px",
                                                backgroundColor: "gray",
                                                transform: "rotate(29deg)",
                                                top: "0",
                                                left: "0",
                                                transformOrigin: "left center",
                                              }}
                                            ></div>
                                            {/* Đường chéo 2 */}
                                            <div
                                              style={{
                                                position: "absolute",
                                                width: "80px",
                                                height: "2px",
                                                backgroundColor: "gray",
                                                transform: "rotate(-29deg)",
                                                top: "38px",
                                                left: "0",
                                                transformOrigin: "left center",
                                              }}
                                            ></div>
                                          </div>
                                        ) : null}
                                      </div>
                                    </div>
                                  );
                                }
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <div className="tier-boong">
                        {cBayTier[selectedBay] &&
                          Object.entries(cBayTier[selectedBay]).map(
                            ([rowIndex, value]) => (
                              <div key={rowIndex} className="tier-item">
                                {value}
                              </div>
                            )
                          )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Filtered Rows in Grid Nắp Hầm, matching Boong */}
                <div className="modal-grid-horizontal nap__ham">
                  {Array.from({ length: dataNap.rowNap }).map((_, rowIndex) => {
                    const rowHasSelectedOrBlockedCells = Array.from({
                      length: dataNap.tierNap,
                    }).some((_, tierIndex) => {
                      const key = `${COVER}-${tierIndex}-${rowIndex}`;
                      return (
                        selectedDivsMap[selectedBay]?.has(key) ||
                        blockedDivsMap[selectedBay]?.has(key)
                      );
                    });

                    return rowHasSelectedOrBlockedCells ? (
                      <div
                        className="modal-column"
                        key={`nap_ham-row-${rowIndex}`}
                      >
                        {Array.from({ length: dataNap.tierNap }).map(
                          (_, tierIndex) => {
                            const key = `${COVER}-${tierIndex}-${rowIndex}`;
                            return (
                              <div
                                key={key}
                                className={`modal-cell_nap ${
                                  selectedDivsMap[selectedBay]?.has(key)
                                    ? "selected"
                                    : "unselected"
                                }`}
                              ></div>
                            );
                          }
                        )}
                      </div>
                    ) : null;
                  })}
                </div>

                {/* Filtered Rows in Grid Hầm, matching Boong */}

                {/* Filtered Rows in Grid Boong */}

                <div className="tier-ham-main">
                  <div className="ham_title">H</div>
                  <div className="row-ham-main">
                    <div className="modal-grid-horizontal">
                      {Array.from({ length: data.row }).map((_, rowIndex) => {
                        const rowHasSelectedOrBlockedCells = Array.from({
                          length: data.tier,
                        }).some((_, tierIndex) => {
                          const key = `${DECK}-${tierIndex}-${rowIndex}`;
                          return (
                            selectedDivsMap[selectedBay]?.has(key) ||
                            blockedDivsMap[selectedBay]?.has(key) ||
                            dangeredDivsMap[selectedBay]?.has(key) ||
                            highedDivsMap[selectedBay]?.has(key) ||
                            snowedDivsMap[selectedBay]?.has(key)
                          );
                        });

                        return rowHasSelectedOrBlockedCells ? (
                          <div
                            className="modal-column"
                            key={`ham-row-${rowIndex}`}
                          >
                            {Array.from({
                              length:
                                dataBay.find((b) => b.bay === selectedBay)
                                  ?.hamTier || 0,
                            }).map((_, tierIndex) => {
                              const key = `${HOLD}-${tierIndex}-${rowIndex}`;
                              const isSelected =
                                selectedDivsMap[selectedBay]?.has(key);
                              const isBlocked =
                                blockedDivsMap[selectedBay]?.has(key);
                              const isDanger =
                                dangeredDivsMap[selectedBay]?.has(key);
                              const isHigh =
                                highedDivsMap[selectedBay]?.has(key);
                              const isSnow =
                                snowedDivsMap[selectedBay]?.has(key);

                              // Determine the display text based on the state
                              let displayText = "";
                              if (isBlocked) displayText = "";
                              else if (isDanger) displayText = "";
                              else if (isHigh) displayText = "";
                              else if (isSnow) displayText = "";
                              else if (isSelected) displayText = "";

                              return (
                                <div
                                  key={key}
                                  style={{
                                    backgroundColor: getBackgroundColor(
                                      selectedBay,
                                      key,
                                      getContainer20,
                                      getContainer40IncrementedData,
                                      getContainer40DecrementedData,
                                      blockData
                                    ),
                                  }}
                                  className={`modal-cell ${
                                    isBlocked
                                      ? "blocked"
                                      : isDanger
                                      ? "danger"
                                      : isHigh
                                      ? "high"
                                      : isSnow
                                      ? "snow"
                                      : isSelected
                                      ? "selected"
                                      : "unselected"
                                  }`}
                                >
                                  {displayText}
                                  <div
                                    style={{
                                      position: "relative",
                                      width: "100%",
                                      height: "100%",
                                    }}
                                  >
                                    {getContainer20.some(
                                      (item) =>
                                        item.cBay === selectedBay &&
                                        item.position === key
                                    ) ? (
                                      getContainer20.map(
                                        (item) =>
                                          item.cBay === selectedBay &&
                                          item.position === key && (
                                            <>
                                              <div
                                                style={{
                                                  color: "black",
                                                  position: "absolute",
                                                  top: "0",
                                                  left: "2px",
                                                  fontSize: "6px",
                                                  transformOrigin:
                                                    "left center",
                                                }}
                                              >
                                                FX
                                              </div>
                                              <div
                                                style={{
                                                  color: "black",
                                                  position: "absolute",
                                                  top: "0",
                                                  right: "2px",
                                                  fontSize: "10px",
                                                  fontWeight: "bold",
                                                  transformOrigin:
                                                    "left center",
                                                }}
                                              >
                                                {item.cntrSeq !== 0
                                                  ? item.cntrSeq
                                                  : ""}
                                              </div>
                                              <div
                                                style={{
                                                  color: "black",
                                                  position: "absolute",
                                                  top: "10px",
                                                  left: "2px",
                                                  fontSize: "8px",
                                                  transformOrigin:
                                                    "left center",
                                                }}
                                              >
                                                {item.cntrNo}
                                              </div>
                                              <div
                                                style={{
                                                  color: "black",
                                                  position: "absolute",
                                                  top: "20px",
                                                  left: "2px",
                                                  fontSize: "8px",
                                                  transformOrigin:
                                                    "left center",
                                                }}
                                              >
                                                {item.poDischarge}
                                              </div>
                                              <div
                                                style={{
                                                  color: "black",
                                                  position: "absolute",
                                                  top: "20px",
                                                  right: "2px",
                                                  fontSize: "6px",
                                                  transformOrigin:
                                                    "left center",
                                                }}
                                              >
                                                {item.cargoType}
                                              </div>
                                              <div
                                                style={{
                                                  color: "black",
                                                  position: "absolute",
                                                  top: "26px",
                                                  right: "2px",
                                                  fontSize: "6px",
                                                  transformOrigin:
                                                    "left center",
                                                }}
                                              >
                                                {item.isoSztp}
                                              </div>
                                              <div
                                                style={{
                                                  color: "black",
                                                  position: "absolute",
                                                  top: "32px",
                                                  right: "2px",
                                                  fontSize: "6px",
                                                  transformOrigin:
                                                    "left center",
                                                }}
                                              >
                                                {item.nTLCnt}
                                                {item.status}
                                              </div>
                                            </>
                                          )
                                      )
                                    ) : getContainer40IncrementedData.some(
                                        (item) =>
                                          item.cBay === selectedBay &&
                                          item.position === key
                                      ) ? (
                                      getContainer40IncrementedData.map(
                                        (item) =>
                                          item.cBay === selectedBay &&
                                          item.position === key && (
                                            <>
                                              <div
                                                style={{
                                                  color: "black",
                                                  position: "absolute",
                                                  top: "0",
                                                  left: "2px",
                                                  fontSize: "6px",
                                                  transformOrigin:
                                                    "left center",
                                                }}
                                              >
                                                FX
                                              </div>
                                              <div
                                                style={{
                                                  color: "black",
                                                  position: "absolute",
                                                  top: "0",
                                                  right: "2px",
                                                  fontSize: "10px",
                                                  fontWeight: "bold",
                                                  transformOrigin:
                                                    "left center",
                                                }}
                                              >
                                                {item.cntrSeq !== 0
                                                  ? item.cntrSeq
                                                  : ""}
                                              </div>
                                              <div
                                                style={{
                                                  color: "black",
                                                  position: "absolute",
                                                  top: "10px",
                                                  left: "2px",
                                                  fontSize: "8px",
                                                  transformOrigin:
                                                    "left center",
                                                }}
                                              >
                                                {item.cntrNo}
                                              </div>
                                              <div
                                                style={{
                                                  color: "black",
                                                  position: "absolute",
                                                  top: "20px",
                                                  left: "2px",
                                                  fontSize: "8px",
                                                  transformOrigin:
                                                    "left center",
                                                }}
                                              >
                                                {item.poDischarge}
                                              </div>
                                              <div
                                                style={{
                                                  color: "black",
                                                  position: "absolute",
                                                  top: "20px",
                                                  right: "2px",
                                                  fontSize: "6px",
                                                  transformOrigin:
                                                    "left center",
                                                }}
                                              >
                                                {item.cargoType}
                                              </div>
                                              <div
                                                style={{
                                                  color: "black",
                                                  position: "absolute",
                                                  top: "26px",
                                                  right: "2px",
                                                  fontSize: "6px",
                                                  transformOrigin:
                                                    "left center",
                                                }}
                                              >
                                                {item.isoSztp}
                                              </div>
                                              <div
                                                style={{
                                                  color: "black",
                                                  position: "absolute",
                                                  top: "32px",
                                                  right: "2px",
                                                  fontSize: "6px",
                                                  transformOrigin:
                                                    "left center",
                                                }}
                                              >
                                                {item.nTLCnt}
                                                {item.status}
                                              </div>
                                            </>
                                          )
                                      )
                                    ) : getContainer40DecrementedData.some(
                                        (item) =>
                                          item.cBay === selectedBay &&
                                          item.position === key
                                      ) ? (
                                      <div
                                        style={{
                                          position: "relative",
                                          width: "100%",
                                          height: "100%",
                                        }}
                                      >
                                        {/* Đường chéo 1 */}
                                        <div
                                          style={{
                                            position: "absolute",
                                            width: "80px",
                                            height: "2px",
                                            backgroundColor: "gray",
                                            transform: "rotate(29deg)",
                                            top: "0",
                                            left: "0",
                                            transformOrigin: "left center",
                                          }}
                                        ></div>
                                        {/* Đường chéo 2 */}
                                        <div
                                          style={{
                                            position: "absolute",
                                            width: "80px",
                                            height: "2px",
                                            backgroundColor: "gray",
                                            transform: "rotate(-29deg)",
                                            top: "38px",
                                            left: "0",
                                            transformOrigin: "left center",
                                          }}
                                        ></div>
                                      </div>
                                    ) : null}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : null;
                      })}
                    </div>
                    <div className="row-ham">
                      {cBayHamRow[selectedBay] &&
                        Object.entries(cBayHamRow[selectedBay]).map(
                          ([rowIndex, value]) => (
                            <div key={rowIndex} className="row-item">
                              {value}
                            </div>
                          )
                        )}
                    </div>
                  </div>

                  <div className="tier-ham">
                    {cBayHamTier[selectedBay] &&
                      Object.entries(cBayHamTier[selectedBay]).map(
                        ([rowIndex, value]) => (
                          <div key={rowIndex} className="tier-item">
                            {value}
                          </div>
                        )
                      )}
                  </div>
                </div>
              </div>
            </div>
          </>
        </div>
      </div>
    </div>
  );
};

export default BayDetail;
