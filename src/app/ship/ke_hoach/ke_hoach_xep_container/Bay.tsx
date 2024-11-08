"use client";
import React, { useEffect, useState } from "react";
import "./bay.scss";
interface SavedData {
  cBay: string;
  cloai: string;
  cRow: string;
  cTier: string;
  posxios: string;
  DG?: boolean; // Optional property for danger
  HI?: boolean; // Optional property for high
  RF?: boolean; // Optional property for snow
}
const data = { row: 24, tier: 17 };
const dataNap = { rowNap: 118, tierNap: 2 };

const BayContainer: React.FC = () => {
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
  const [selectedBay, setSelectedBay] = useState<string[]>([]);
  const [selectedBayEVEN, setSelectedBayEVEN] = useState<string[]>([]);
  // Define state for each bay configuration object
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

  const [cntStatus, setCntStatus] = useState(
    dataBay.reduce((acc, item) => {
      acc[item.bay] = { isTwoCnt: true, isFourCnt: false };
      return acc;
    }, {} as { [key: string]: { isTwoCnt: boolean; isFourCnt: boolean } })
  );

  // Hàm xử lý sự kiện click cho "20"
  const handleClickTowCnt = (bay: string) => {
    // Tìm cặp bay
    const bayPair = bayPairs.find((pair) => pair.includes(bay));

    if (bayPair) {
      // Đặt isFourCnt thành true cho cả hai bay trong cặp
      setCntStatus((prevState) => {
        const updatedState = { ...prevState };
        bayPair.forEach((b) => {
          updatedState[b] = { isTwoCnt: true, isFourCnt: false };
        });
        return updatedState;
      });
    }
  };

  const handleClickFourCnt = (bay: string) => {
    // Tìm cặp bay
    const bayPair = bayPairs.find((pair) => pair.includes(bay));

    if (bayPair) {
      // Đặt isFourCnt thành true cho cả hai bay trong cặp
      setCntStatus((prevState) => {
        const updatedState = { ...prevState };
        bayPair.forEach((b) => {
          updatedState[b] = { isTwoCnt: false, isFourCnt: true };
        });
        return updatedState;
      });
    }
  };
  // Kiểm tra lại cntStatus khi có thay đổi
  useEffect(() => {
    console.log("Current cntStatus:", cntStatus);
  }, [cntStatus]);
  useEffect(() => {
    // Temporary storage for processing data before setting state
    const tempCBayRow: { [bay: string]: { [pos: number]: string } } = {};
    const tempCBayTier: { [bay: string]: { [pos: number]: string } } = {}; // New structure
    const tempCBayHamRow: { [bay: string]: { [pos: number]: string } } = {};
    const tempCBayHamTier: { [bay: string]: { [pos: number]: string } } = {}; // New structure

    // Load saved data from localStorage, assuming cBay is an array of SavedData objects
    const cBay: SavedData[] = JSON.parse(
      localStorage.getItem("ship-design-main") || "[]"
    );

    // Iterate through cBay to categorize data into respective bay configurations based on cloai
    cBay.forEach((data) => {
      const { cBay: bay, cRow, cTier, posxios } = data;

      if (!bay || !posxios) return; // Ensure bay and posxios exist
      const type = posxios.split("-")[0];
      // Extract the last part of posxios for sorting purposes
      const posValue = parseInt(posxios.split("-").pop() || "0", 10);
      const posKey = parseInt(posxios.split("-")[1], 10);
      if (type === "boong") {
        // Add to tempCBayRow if cloai is "boong" and cRow is not empty
        if (cRow) {
          if (!tempCBayRow[bay]) tempCBayRow[bay] = {};
          tempCBayRow[bay][posValue] = cRow;
        }
        // Add to tempCBayTier if cloai is "boong" and cTier is not empty
        if (cTier) {
          if (!tempCBayTier[bay]) tempCBayTier[bay] = {};
          // Only add the first occurrence of each cTier
          if (!Object.values(tempCBayTier[bay]).includes(cTier)) {
            tempCBayTier[bay][posKey] = cTier;
          }
        }
      } else if (type === "ham") {
        // Add to tempCBayHamRow if cloai is "ham" and cRow is not empty
        if (cRow) {
          if (!tempCBayHamRow[bay]) tempCBayHamRow[bay] = {};
          tempCBayHamRow[bay][posValue] = cRow;
        }
        // Add to tempCBayHamTier if cloai is "ham" and cTier is not empty
        if (cTier) {
          if (!tempCBayHamTier[bay]) tempCBayHamTier[bay] = {};
          // Only add the first occurrence of each cTier
          if (!Object.values(tempCBayHamTier[bay]).includes(cTier)) {
            tempCBayHamTier[bay][posKey] = cTier;
          }
        }
      }
    });

    // Sort only the entries in tempCBayRow and tempCBayHamRow based on the posValue
    const sortEntries = (obj: { [key: string]: { [key: number]: string } }) => {
      Object.keys(obj).forEach((bay) => {
        obj[bay] = Object.keys(obj[bay])
          .sort((a, b) => parseInt(a) - parseInt(b))
          .reduce<{ [key: number]: string }>((sortedObj, key) => {
            sortedObj[parseInt(key, 10)] = obj[bay][parseInt(key, 10)];
            return sortedObj;
          }, {});
      });
    };

    // Apply sorting to tempCBayRow and tempCBayHamRow
    sortEntries(tempCBayRow);
    sortEntries(tempCBayHamRow);

    // Set the state with sorted data
    setCBayRow(tempCBayRow);
    setCBayTier(tempCBayTier); // Store with position-based keys
    setCBayHamRow(tempCBayHamRow);
    setCBayHamTier(tempCBayHamTier); // Store with position-based keys
  }, []);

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
    const allBayData: SavedData[] = JSON.parse(
      localStorage.getItem("ship-design-main") || "[]"
    );
    const uniqueBays = Array.from(new Set(allBayData.map((item) => item.cBay)));
    // Create an order map based on dataBay
    const bayOrderMap = dataBay.reduce((acc, { bay }, index) => {
      acc[bay] = index;
      return acc;
    }, {} as { [key: string]: number });

    // Sort and filter to keep only odd-numbered bays
    const sortedOddBays = uniqueBays
      .filter((bay) => parseInt(bay) % 2 !== 0) // Filter odd-numbered bays
      .sort(
        (a, b) => (bayOrderMap[a] ?? Infinity) - (bayOrderMap[b] ?? Infinity)
      );
    const sortedEvenBays = uniqueBays
      .filter((bay) => parseInt(bay) % 2 === 0) // Filter even-numbered bays
      .sort(
        (a, b) => (bayOrderMap[a] ?? Infinity) - (bayOrderMap[b] ?? Infinity)
      );
    setSelectedBayEVEN(sortedEvenBays);
    setSelectedBay(sortedOddBays);

    const tempSelectedDivsMap: { [bay: string]: Set<string> } = {};
    const tempBlockedDivsMap: { [bay: string]: Set<string> } = {};
    const tempDangeredDivsMap: { [bay: string]: Set<string> } = {};
    const tempHighedDivsMap: { [bay: string]: Set<string> } = {};
    const tempSnowedDivsMap: { [bay: string]: Set<string> } = {};

    allBayData.forEach((data) => {
      const { cBay, cloai, posxios, DG, HI, RF } = data;

      if (!tempSelectedDivsMap[cBay]) tempSelectedDivsMap[cBay] = new Set();
      if (!tempBlockedDivsMap[cBay]) tempBlockedDivsMap[cBay] = new Set();
      if (!tempDangeredDivsMap[cBay]) tempDangeredDivsMap[cBay] = new Set();
      if (!tempHighedDivsMap[cBay]) tempHighedDivsMap[cBay] = new Set();
      if (!tempSnowedDivsMap[cBay]) tempSnowedDivsMap[cBay] = new Set();

      if (cloai === "boong" || cloai === "ham" || cloai === "nap_ham") {
        tempSelectedDivsMap[cBay].add(posxios);
      }
      if (cloai === "block") {
        tempBlockedDivsMap[cBay].add(posxios);
      }
      if (DG) {
        tempDangeredDivsMap[cBay].add(posxios);
      }
      if (HI) {
        tempHighedDivsMap[cBay].add(posxios);
      }
      if (RF) {
        tempSnowedDivsMap[cBay].add(posxios);
      }
    });

    // Set the populated maps to the component state
    setSelectedDivsMap(tempSelectedDivsMap);
    setBlockedDivsMap(tempBlockedDivsMap);
    setDangeredDivsMap(tempDangeredDivsMap);
    setHighedDivsMap(tempHighedDivsMap);
    setSnowedDivsMap(tempSnowedDivsMap);
  }, [dataBay]);
  // Group bays into pairs
  const bayPairs: string[][] = [];

  for (let i = 0; i < selectedBay.length; i += 2) {
    bayPairs.push(selectedBay.slice(i, i + 2));
  }

  const baysWithSpans = new Set(
    bayPairs.map((pair) => pair[0]) // Take the first item of each pair
  );
  const baysEven = new Set(
    bayPairs.map((pair) => pair[1]) // Take the second item of each pair
  );

  const allBayData: SavedData[] = JSON.parse(
    localStorage.getItem("ship-design-main") || "[]"
  );

  const [GC_WORK] = useState([
    { cVbay: "02", cVRow: "03", cVTier: "88", ProfStatus: "PROFILE40" },
    { cVbay: "03", cVRow: "06", cVTier: "88", ProfStatus: "PROFILE20" },
    { cVbay: "01", cVRow: "06", cVTier: "88", ProfStatus: "PROFILE20" },
  ]);

  const [matchingItems, setMatchingItems] = useState<SavedData[]>([]);
  const [container20, setContainer20] = useState<SavedData[]>([]);
  const [container40, setContainer40] = useState<SavedData[]>([]);

  useEffect(() => {
    // Find matching items based on GC_WORK
    const foundItems = GC_WORK.map(({ cVbay, cVRow, cVTier }) => {
      return allBayData.find(
        (item) =>
          item.cBay === cVbay && item.cRow === cVRow && item.cTier === cVTier
      );
    }).filter((item): item is SavedData => item !== undefined); // Filter out undefined values

    // Set the matchingItems state
    setMatchingItems(foundItems);
  }, []); // Empty dependency array to run only once on mount

  useEffect(() => {
    // Separate items into container20 and container40 based on selectedBay matching condition
    const container20Items = matchingItems.filter(
      (item) => selectedBay.includes(item.cBay) // Use .has() method with Set
    );
    const container40Items = matchingItems.filter(
      (item) => !selectedBay.includes(item.cBay) // Use .has() method with Set
    );

    // Set the states for container20 and container40
    setContainer20(container20Items);
    setContainer40(container40Items);
  }, [matchingItems]); // Run whenever matchingItems updates

  // Log containers once they are populated
  useEffect(() => {
    if (container20.length > 0) {
      console.log("Container 20 items:", container20);
    }
    if (container40.length > 0) {
      console.log("Container 40 items:", container40);
    }
  }, [container20, container40]);

  const [container40Data, setContainer40Data] = useState<SavedData[]>([]);
  const [container20Data, setContainer20Data] = useState<SavedData[]>([]); // New state for container20Data

  const handleCellClick = (
    bay: string,
    tier: number,
    row: number,
    cellType: string
  ) => {
    const posxios = `${cellType}-${tier}-${row}`;
    console.log(`Đang kiểm tra dữ liệu tại Bay ${bay}, Vị trí: ${posxios}`);

    const cellData = allBayData.find(
      (data) => data.cBay === bay && data.posxios === posxios
    );
    console.log("Dữ liệu ô đã chọn:", cellData);

    if (cellData) {
      const { cRow, cTier } = cellData;

      // Hàm kiểm tra trùng lặp trong container20Data và container40Data
      const isDuplicateInContainers = (
        posxios: string,
        cRow: string,
        cTier: string,
        isTwoCnt: boolean
      ) => {
        // Nếu là isTwoCnt, bỏ qua trùng lặp giữa các bay khác với cùng cRow và cTier
        if (isTwoCnt) {
          return container20Data.some(
            (item) =>
              item.cBay === bay && item.cRow === cRow && item.cTier === cTier
          );
        } else {
          // Kiểm tra trùng lặp chính xác trong cả container20Data và container40Data
          return (
            container20Data.some((item) => item.posxios === posxios) ||
            container40Data.some((item) => item.posxios === posxios)
          );
        }
      };

      // Nếu isFourCnt và vị trí trùng lặp, không lưu
      if (
        isDuplicateInContainers(posxios, cRow, cTier, cntStatus[bay]?.isTwoCnt)
      ) {
        console.log(`Vị trí ${posxios} đã tồn tại. Không lưu.`);
        return;
      }

      if (cntStatus[bay]?.isFourCnt) {
        const bayPair = bayPairs.find((pair) => pair.includes(bay));

        if (bayPair) {
          const secondBay = bayPair[1];
          const targetCellData = allBayData.find(
            (data) =>
              data.cBay === secondBay &&
              data.cRow === cRow &&
              data.cTier === cTier
          );

          if (targetCellData) {
            setContainer40Data((prevData) => [...prevData, targetCellData]);
            console.log(`Lưu dữ liệu vào container40Data cho Bay ${secondBay}`);
          } else {
            console.log(
              `Không tìm thấy dữ liệu cho Bay ${secondBay} với Row ${cRow} và Tier ${cTier}`
            );
          }
        } else {
          console.log(`Không tìm thấy cặp bay cho Bay ${bay}`);
        }
      } else if (cntStatus[bay]?.isTwoCnt) {
        setContainer20Data((prevData) => [...prevData, cellData]);
        console.log(`Lưu dữ liệu vào container20Data cho Bay ${bay}`);
      }
    } else {
      console.log(`Không có dữ liệu cho Bay ${bay} tại Vị trí ${posxios}`);
    }
  };

  console.log("20", container20Data);
  console.log("40", container40Data);

  return (
    <div style={{ overflowX: "auto", whiteSpace: "nowrap", width: "100%" }}>
      <div style={{ display: "inline-flex" }}>
        {bayPairs.map((selectedBay, colIndex) => (
          <div
            key={colIndex}
            style={{
              display: "inline-block",
              padding: "8px",
              marginRight: "16px",
              boxSizing: "border-box",
              textAlign: "center",
            }}
          >
            {selectedBay.map((selectedBay) => (
              <>
                <div className="section__bay">
                  <div className="title-bay__main">
                    Bay {selectedBay}{" "}
                    {baysEven.has(selectedBay) && (
                      <span>
                        (
                        {[...selectedBayEVEN]
                          .reverse()
                          .find(
                            (evenBay) =>
                              parseInt(evenBay) <= parseInt(selectedBay)
                          )}
                        )
                      </span>
                    )}
                  </div>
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
                            {Array.from({ length: data.row }).map(
                              (_, rowIndex) => {
                                // Kiểm tra nếu hàng (`tier`) hiện tại có ô nào được chọn hoặc bị khóa
                                const tierHasSelectedOrBlockedCells =
                                  Array.from({
                                    length: data.tier,
                                  }).some((_, tierIndex) => {
                                    const key = `boong-${tierIndex}-${rowIndex}`;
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
                                        const key = `boong-${tierIndex}-${rowIndex}`;
                                        const isSelected =
                                          selectedDivsMap[selectedBay]?.has(
                                            key
                                          );
                                        const isBlocked =
                                          blockedDivsMap[selectedBay]?.has(key);
                                        const isDanger =
                                          dangeredDivsMap[selectedBay]?.has(
                                            key
                                          );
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

                                        // Kiểm tra nếu cột (`row`) hiện tại có ô nào được chọn, bị khóa, hoặc ở trạng thái khác
                                        const rowHasSelectedOrBlockedOrOtherCells =
                                          Array.from({
                                            length: data.row,
                                          }).some((_, rowIndex) => {
                                            const key = `boong-${tierIndex}-${rowIndex}`;
                                            return (
                                              selectedDivsMap[selectedBay]?.has(
                                                key
                                              ) ||
                                              blockedDivsMap[selectedBay]?.has(
                                                key
                                              ) ||
                                              dangeredDivsMap[selectedBay]?.has(
                                                key
                                              ) ||
                                              highedDivsMap[selectedBay]?.has(
                                                key
                                              ) ||
                                              snowedDivsMap[selectedBay]?.has(
                                                key
                                              )
                                            );
                                          });

                                        if (
                                          !rowHasSelectedOrBlockedOrOtherCells
                                        )
                                          return null; // Bỏ qua cột nếu không có ô nào ở trạng thái cần thiết

                                        return (
                                          <div
                                            key={key}
                                            style={{
                                              backgroundColor: container20.some(
                                                (item) =>
                                                  item.cBay === selectedBay &&
                                                  item.posxios === key
                                              )
                                                ? "red"
                                                // : container40.some((item) => {
                                                //     console.log(item.cBay);
                                                //   })
                                                // ? "blue"
                                                : "initial", // Màu mặc định nếu không có khớp
                                            }}
                                            onClick={() =>
                                              handleCellClick(
                                                selectedBay,
                                                tierIndex,
                                                rowIndex,
                                                "boong"
                                              )
                                            }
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
                                          </div>
                                        );
                                      }
                                    )}
                                  </div>
                                );
                              }
                            )}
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
                      {Array.from({ length: dataNap.rowNap }).map(
                        (_, rowIndex) => {
                          const rowHasSelectedOrBlockedCells = Array.from({
                            length: dataNap.tierNap,
                          }).some((_, tierIndex) => {
                            const key = `nap_ham-${tierIndex}-${rowIndex}`;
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
                                  const key = `nap_ham-${tierIndex}-${rowIndex}`;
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
                        }
                      )}
                    </div>

                    {/* Filtered Rows in Grid Hầm, matching Boong */}

                    {/* Filtered Rows in Grid Boong */}

                    <div className="tier-ham-main">
                      <div className="ham_title">H</div>
                      <div className="row-ham-main">
                        <div className="modal-grid-horizontal">
                          {Array.from({ length: data.row }).map(
                            (_, rowIndex) => {
                              const rowHasSelectedOrBlockedCells = Array.from({
                                length: data.tier,
                              }).some((_, tierIndex) => {
                                const key = `boong-${tierIndex}-${rowIndex}`;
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
                                    const key = `ham-${tierIndex}-${rowIndex}`;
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
                                      </div>
                                    );
                                  })}
                                </div>
                              ) : null;
                            }
                          )}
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
                {baysWithSpans.has(selectedBay) && (
                  <>
                    <div style={{ textAlign: "left", paddingLeft: "12px" }}>
                      <span
                        onClick={() => handleClickTowCnt(selectedBay)}
                        className={
                          cntStatus[selectedBay]?.isTwoCnt
                            ? "span_cnrt active"
                            : "span_cnrt"
                        }
                      >
                        20
                      </span>
                      <span
                        onClick={() => handleClickFourCnt(selectedBay)}
                        className={
                          cntStatus[selectedBay]?.isFourCnt
                            ? "span_cnrt active"
                            : "span_cnrt"
                        }
                      >
                        40
                      </span>
                    </div>
                  </>
                )}
              </>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default BayContainer;
