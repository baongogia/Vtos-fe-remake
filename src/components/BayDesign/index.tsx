/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import {
  saveContainer20,
  saveContainer40,
  saveContainer40DecrementedData,
  saveContainer40IncrementedData,
} from "@/lib/store/slices/bayDataGCSlice";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import { BayDesign } from "@/model/enums";
import { dtoGCWORK } from "@/model/ship/ke-hoach/GC_WORK";
import { BayData } from "@/model/ship/ship-definition/shipInfo";
import {
  getBayDesignByShipCD,
  getGCWORKDoprint,
  getShipDesign,
} from "@/services/ship-planning/api";
import { getProcessedBayData } from "@/utils/client/om/processBayData";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import "./bayPrint.scss";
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
  iCntDg?: boolean;
  iCntHc?: boolean;
  iCntRf?: boolean;
  iCnt45?: boolean;
  weight?: number;
}

export interface SavedDataGC extends SavedData {
  id: string | null;
  poDischarge: string;
  class?: string;
  weight?: number;
  unno?: string;
  cntrNo?: string;
  cntrSeq?: number | null;
  isoSztp?: string | null;
  cargoType?: string | null;
  status?: string | null;
  oprCD?: string | null;
  nTlCnt?: number | null;
}

const dataNap = { rowNap: 118, tierNap: 2 };

const BayContainerPrint = React.forwardRef<HTMLDivElement, any>(
  (
    {
      printVersion,
    }: {
      printVersion?: number;
    },
    ref
  ) => {
    const dispatch = useDispatch();
    const { DECK, COVER, HOLD } = BayDesign;
    const [dataBay, setDataBay] = useState<BayData[]>([]);
    const [GC_WORK, setGC_WORK] = useState<dtoGCWORK[]>([]);
    const [selectedBay, setSelectedBay] = useState<string[]>([]);
    // const [selectedBayEVEN, setSelectedBayEVEN] = useState<string[]>([]);
    const shipData = useSelector(selectShipData);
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
    const [bayDesign, setBayDesign] = useState<any>([]);
    const [allBayDataGC, setAllBayDataGC] = useState<
      Omit<SavedDataGC, "poDischarge">[]
    >(
      bayDesign.map((item: SavedDataGC) => ({
        ...item,
        poDischarge: item.poDischarge ?? "", // Default poDischarge to an empty string
      }))
    );
    const getBayDesign = async () => {
      if (!shipData.shipData?.shipCD) return;

      console.log(
        "🔄 [PRINT DEBUG] Fetching bay design data for ship:",
        shipData.shipData.shipCD
      );

      try {
        const res = await getBayDesignByShipCD(shipData.shipData.shipCD);
        console.log(
          "📊 [PRINT DEBUG] Bay design data received:",
          res.data.data.length,
          "items"
        );
        setBayDesign(res.data.data);

        const response = await getShipDesign(shipData.shipData?.shipCD || "");
        console.log(
          "🚢 [PRINT DEBUG] Ship design data received:",
          response.data.length,
          "items"
        );
        setDataBay(response.data);

        const searchFilter: any = [];
        if (shipData.shipData.shipCD)
          searchFilter.push({
            key: "shipCD",
            type: FilterOperationType.Contains,
            value: shipData.shipData.shipCD,
          });
        if (shipData.shipData.shipYear)
          searchFilter.push({
            key: "shipYear",
            type: FilterOperationType.Contains,
            value: shipData.shipData.shipYear,
          });
        if (shipData.shipData.shipVoy)
          searchFilter.push({
            key: "shipVoy",
            type: FilterOperationType.Contains,
            value: shipData.shipData.shipVoy,
          });

        console.log(
          "🔍 [PRINT DEBUG] Fetching GC_WORK data with filters:",
          searchFilter
        );
        const resGC = await getGCWORKDoprint(searchFilter);
        console.log(
          "📦 [PRINT DEBUG] GC_WORK data received:",
          resGC.data.data.length,
          "items"
        );

        setGC_WORK(resGC.data.data);
        setAllBayDataGC(
          res.data.data.map((item: SavedDataGC) => ({
            ...item,
            poDischarge: item.poDischarge ?? "", // Default poDischarge to an empty string
          }))
        );

        console.log("✅ [PRINT DEBUG] All data loaded successfully");
      } catch (error) {
        console.error("❌ [PRINT DEBUG] Error loading bay design data:", error);
      }
    };
    useEffect(() => {
      getBayDesign();
    }, [
      shipData.shipData?.shipCD,
      shipData.shipData?.shipVoy,
      shipData.shipData?.shipYear,
      printVersion,
    ]);

    // Luôn sử dụng dữ liệu từ database - đơn giản và chính xác
    const effectiveBayDesign = useMemo(() => {
      return bayDesign;
    }, [bayDesign, printVersion]);

    const effectiveDataBay = useMemo(() => {
      console.log("🎯 [PRINT DEBUG] Using database data bay:", {
        databaseLength: dataBay.length,
        printVersion,
      });
      return dataBay;
    }, [dataBay, printVersion]);

    // Force re-render when printVersion changes to pick up latest data
    useEffect(() => {
      if (printVersion) {
        console.log(
          "🔄 [PRINT DEBUG] Print component refreshed with version:",
          printVersion
        );
        // Force refetch data when print version changes to ensure latest data
        setTimeout(() => {
          console.log("🔄 [PRINT DEBUG] Forcing data refresh for print...");
          getBayDesign();
        }, 100); // Small delay to ensure component is ready
      }
    }, [printVersion]);
    useEffect(() => {
      // console.log({ bayDesign });
      // Load saved data from localStorage, assuming cBay is an array of SavedData objects
      const cBay: SavedData[] = effectiveBayDesign;
      //Hàm lấy ra các tòa độ của Bay
      const processedData = getProcessedBayData(cBay);
      // Set the state with sorted data
      setCBayRow(processedData.tempCBayRow);
      setCBayTier(processedData.tempCBayTier); // Store with position-based keys
      setCBayHamRow(processedData.tempCBayHamRow);
      setCBayHamTier(processedData.tempCBayHamTier); // Store with position-based keys
    }, [effectiveBayDesign, printVersion]);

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
      const allBayData: SavedData[] = effectiveBayDesign;
      // Only keep bays that exist in current dataBay list to avoid cross-ship contamination
      const availableBays = new Set(effectiveDataBay.map((b) => b.bayAmount));
      const uniqueBays = Array.from(
        new Set(
          allBayData
            .map((item) => item.cBay)
            .filter((b) => availableBays.has(b))
        )
      );
      // Create an order map based on dataBay
      const bayOrderMap = effectiveDataBay.reduce(
        (acc, { bayAmount }, index) => {
          acc[bayAmount] = index;
          return acc;
        },
        {} as { [key: string]: number }
      );

      // Order bays strictly by the order in dataBay
      const orderedBays = uniqueBays.sort(
        (a, b) => (bayOrderMap[a] ?? Infinity) - (bayOrderMap[b] ?? Infinity)
      );

      // setSelectedBayEVEN(orderedBays);
      setSelectedBay(orderedBays);

      const tempSelectedDivsMap: { [bay: string]: Set<string> } = {};
      const tempBlockedDivsMap: { [bay: string]: Set<string> } = {};
      const tempDangeredDivsMap: { [bay: string]: Set<string> } = {};
      const tempHighedDivsMap: { [bay: string]: Set<string> } = {};
      const tempSnowedDivsMap: { [bay: string]: Set<string> } = {};

      allBayData.forEach((data) => {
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
    }, [effectiveDataBay, COVER, DECK, HOLD, effectiveBayDesign, printVersion]);
    // Group bays into pairs
    const bayPairs = useMemo(() => {
      const pairs = [];
      for (let i = 0; i < selectedBay.length; i += 2) {
        pairs.push(selectedBay.slice(i, i + 2));
      }
      return pairs;
    }, [selectedBay]);

    // const baysEven = new Set(
    //   bayPairs.map((pair) => pair[1]).filter(Boolean) // Take the second item of each pair
    // );
    // console.log(baysEven);

    // const [maxCntrSeq, setMaxCntrSeq] = useState<number>(0);
    // useEffect(() => {
    //   setMaxCntrSeq(findMaxCntrSeqDo(GC_WORK) || 0);
    //   // Thực hiện các hành động cần thiết khi maxCntrSeq thay đổi
    // }, [GC_WORK]); // Theo dõi sự thay đổi của maxCntrSeq
    // let counter = maxCntrSeq ? maxCntrSeq + 1 : 1;
    // console.log("bayPairs", bayPairs);

    const [matchingItems, setMatchingItems] = useState<SavedDataGC[]>([]);
    const [container20, setContainer20] = useState<SavedDataGC[]>([]);
    const [container40, setContainer40] = useState<SavedDataGC[]>([]);

    useEffect(() => {
      // Tìm các mục phù hợp từ allBayDataGC và thêm thuộc tính từ GC_WORK
      const foundItems = GC_WORK.map(
        ({
          id,
          cVBay,
          cVRow,
          cVTier,
          cntrNo,
          cntrSeq,
          isoSztp,
          cargoType,
          status,
          oprCD,
          nTlCnt,
          class: className,
          unno,
        }) => {
          // Tìm mục tương ứng trong allBayDataGC
          const matchedData = allBayDataGC.find(
            (item) =>
              item.cBay === cVBay &&
              item.cRow === cVRow &&
              item.cTier === cVTier
          );
          // Nếu tìm thấy, kết hợp dữ liệu matchedData và GC_WORK
          return matchedData
            ? ({
                ...matchedData,
                id: id ?? null, // Đảm bảo id luôn là number hoặc null
                class: className ?? null, // Đảm bảo class luôn là string
                unno: unno ?? "", // Đảm bảo poDischarge luôn là string
                cntrNo: cntrNo ?? null, // Đảm bảo cntrNo là string hoặc null
                cntrSeq: cntrSeq ?? 0, // Đảm bảo cntrSeq là number
                isoSztp: isoSztp ?? null, // Đảm bảo isoSztp là string hoặc null
                cargoType: cargoType ?? null, // Đảm bảo cargoType là string hoặc null
                status: status ?? null, // Đảm bảo status là string hoặc null
                oprCD: oprCD ?? null, // Đảm bảo oprCD là string hoặc null
                nTlCnt: nTlCnt ?? null, // Đảm bảo nTlCnt là number hoặc null
              } as SavedDataGC) // Đảm bảo kiểu dữ liệu chính xác
            : null;
        }
      ).filter((item): item is SavedDataGC => item !== null); // Loại bỏ các giá trị null khỏi kết quả
      // console.log("foundItems", foundItems);

      // Cập nhật state matchingItems
      setMatchingItems(foundItems);
    }, [allBayDataGC]); // Chạy lại nếu GC_WORK hoặc allBayDataGC thay đổi

    // console.log({ matchingItems });

    useEffect(() => {
      // Chia mục thành container20 và container40 dựa trên selectedBay
      const container20Items = matchingItems.filter((item) =>
        selectedBay.includes(item.cBay)
      );
      const container40Items = matchingItems.filter(
        (item) => !selectedBay.includes(item.cBay)
      );

      // Set the states for container20 and container40
      setContainer20(container20Items);
      setContainer40(container40Items);
    }, [matchingItems, selectedBay]); // Run whenever matchingItems updates

    const [container40IncrementedData, setContainer40IncrementedData] =
      useState<SavedDataGC[]>([]);
    const [container40DecrementedData, setContainer40DecrementedData] =
      useState<SavedDataGC[]>([]);

    useEffect(() => {
      // Incremented data logic with poDischarge from container40
      const incrementedData: SavedDataGC[] = container40
        .map((item) => {
          const incrementedBay = (parseInt(item.cBay) + 1).toString();
          const matchedItem = allBayDataGC.find(
            (data) =>
              parseInt(data.cBay) === parseInt(incrementedBay) &&
              data.cRow === item.cRow &&
              data.cTier === item.cTier
          );

          // If a match is found, add poDischarge from container40's item
          return matchedItem
            ? {
                ...matchedItem,
                id: item.id,
                iCnt45: item.iCnt45,
                iCntDg: item.iCntDg,
                iCntHc: item.iCntHc,
                iCntRf: item.iCntRf,
                weight: item.weight,
                class: item.class,
                unno: item.unno,
                poDischarge: item.poDischarge,
                cntrNo: item.cntrNo,
                cntrSeq: item.cntrSeq,
                isoSztp: item.isoSztp,
                nTlCnt: item.nTlCnt,
                cargoType: item.cargoType,
                status: item.status,
              }
            : null;
        })
        .filter((item) => item !== null) as SavedDataGC[]; // Filter out null values

      if (
        JSON.stringify(incrementedData) !==
        JSON.stringify(container40IncrementedData)
      ) {
        setContainer40IncrementedData(incrementedData);
      }
    }, [container40, allBayDataGC, container40IncrementedData]);

    useEffect(() => {
      // Decremented data logic with poDischarge from container40
      const decrementedData: SavedDataGC[] = container40
        .map((item) => {
          const decrementedBay = (parseInt(item.cBay) - 1).toString();
          const matchedItem = allBayDataGC.find(
            (data) =>
              parseInt(data.cBay) === parseInt(decrementedBay) &&
              data.cRow === item.cRow &&
              data.cTier === item.cTier
          );

          // If a match is found, add poDischarge from container40's item
          return matchedItem
            ? {
                ...matchedItem,
                id: item.id,
                iCnt45: item.iCnt45,
                iCntDg: item.iCntDg,
                iCntHc: item.iCntHc,
                iCntRf: item.iCntRf,
                weight: item.weight,
                class: item.class,
                unno: item.unno,
                poDischarge: item.poDischarge,
                cntrNo: item.cntrNo,
                cntrSeq: item.cntrSeq,
                isoSztp: item.isoSztp,
                nTlCnt: item.nTlCnt,
                cargoType: item.cargoType,
                status: item.status,
              }
            : null;
        })
        .filter((item) => item !== null) as SavedDataGC[]; // Filter out null values

      if (
        JSON.stringify(decrementedData) !==
        JSON.stringify(container40DecrementedData)
      ) {
        setContainer40DecrementedData(decrementedData);
      }
    }, [container40, allBayDataGC, container40DecrementedData]);

    // const [container40Data, setContainer40Data] = useState<SavedData[]>([]);
    // const [container20Data, setContainer20Data] = useState<SavedData[]>([]); // New state for container20Data
    // Giữ giá trị nextCntrSeq trong useState
    // Dispatch dữ liệu vào Redux
    const updateReduxState = useCallback(() => {
      dispatch(saveContainer20(container20));
      dispatch(saveContainer40(container40));
      dispatch(saveContainer40IncrementedData(container40IncrementedData));
      dispatch(saveContainer40DecrementedData(container40DecrementedData));
    }, [
      container20,
      container40,
      container40IncrementedData,
      container40DecrementedData,
      dispatch,
    ]);

    useEffect(() => {
      updateReduxState();
    }, [updateReduxState]);

    // Kiểm tra dữ liệu trước khi render
    if (!bayPairs.length || !effectiveDataBay.length) {
      return (
        <div ref={ref} className="print-container empty-state">
          <p>No data available</p>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className="print-container"
        // style={{scale: 0.4}}
      >
        {/* Ship Information Header */}
        <div className="ship-info-header">
          <div className="ship-info-simple">
            {shipData.shipData?.shipName || "N/A"} -{" "}
            {shipData.shipData?.shipCD || "N/A"} -{" "}
            {shipData.shipData?.oprCD || "N/A"}
          </div>
        </div>

        <div className="print-container__couple-bay">
          {bayPairs.map((pair, colIndex) => (
            <div
              key={colIndex}
              className="couple-bay"
              style={{
                display: "inline-block",
                padding: "3px",
                margin: "2%",
                boxSizing: "border-box",
                textAlign: "center",
                width: "22%",
                verticalAlign: "top",
              }}
            >
              {pair.map((bayInPair) => {
                return (
                  <>
                    <div className="section__bay">
                      <div className="title-bay__main">
                        Bay {bayInPair}{" "}
                        {pair.length === 2 && bayInPair === pair[1] && (
                          <span>({pair[0]})</span>
                        )}
                      </div>
                      <div className="modal-content-container  no-copy">
                        {/* Filtered Rows in Grid Boong */}
                        <div className="boogn-mainn">
                          <div className="boong-title">D</div>
                          <div className="row-boong-main">
                            <div
                              className="row-boong"
                              style={{
                                marginBottom: `${
                                  28 * 1.5 * getRowHeightDifference(bayInPair)
                                }px`,
                              }}
                            >
                              {cBayRow[bayInPair] &&
                                Object.entries(cBayRow[bayInPair]).map(
                                  ([rowIndex, value]) => (
                                    <div key={rowIndex} className="row-item">
                                      {value}
                                    </div>
                                  )
                                )}
                            </div>
                            <div className="tier-boong-main">
                              <div className="modal-grid-horizontal">
                                {(() => {
                                  // Thu thập tất cả DECK cells để tính grid size
                                  const allDeckCells = new Set();
                                  [
                                    selectedDivsMap,
                                    blockedDivsMap,
                                    dangeredDivsMap,
                                    highedDivsMap,
                                    snowedDivsMap,
                                  ].forEach((map) => {
                                    if (map[bayInPair]) {
                                      Array.from(map[bayInPair])
                                        .filter((key) => key.startsWith(DECK))
                                        .forEach((key) =>
                                          allDeckCells.add(key)
                                        );
                                    }
                                  });

                                  console.log(
                                    "📦 [PRINT DEBUG] DECK cells found:",
                                    Array.from(allDeckCells)
                                  );

                                  // Tính dynamic grid size chỉ từ các ô thực tế có
                                  let maxRow = 0,
                                    maxTier = 0;
                                  Array.from(allDeckCells).forEach(
                                    (key: any) => {
                                      const parts = key.split("-");
                                      if (parts.length === 3) {
                                        const tier = parseInt(parts[1]);
                                        const row = parseInt(parts[2]);
                                        maxTier = Math.max(maxTier, tier + 1);
                                        maxRow = Math.max(maxRow, row + 1);
                                      }
                                    }
                                  );

                                  console.log(
                                    "📦 [PRINT DEBUG] Dynamic grid size - rows:",
                                    maxRow,
                                    "tiers:",
                                    maxTier
                                  );

                                  // Render grid với dynamic size
                                  return Array.from({ length: maxRow }).map(
                                    (_, rowIndex) => {
                                      // Kiểm tra nếu row này có ô nào
                                      const rowHasCells = Array.from({
                                        length: maxTier,
                                      }).some((_, tierIndex) => {
                                        const key = `${DECK}-${tierIndex}-${rowIndex}`;
                                        return allDeckCells.has(key);
                                      });

                                      if (!rowHasCells) return null;

                                      return (
                                        <div
                                          className="modal-row"
                                          key={`boong-tier-${rowIndex}`}
                                        >
                                          {Array.from({ length: maxTier }).map(
                                            (_, tierIndex) => {
                                              const key = `${DECK}-${tierIndex}-${rowIndex}`;

                                              // Chỉ render nếu cell này thực sự tồn tại
                                              if (!allDeckCells.has(key)) {
                                                return null;
                                              }

                                              const isSelected =
                                                selectedDivsMap[bayInPair]?.has(
                                                  key
                                                );
                                              const isBlocked =
                                                blockedDivsMap[bayInPair]?.has(
                                                  key
                                                );
                                              const isDanger =
                                                dangeredDivsMap[bayInPair]?.has(
                                                  key
                                                );
                                              const isHigh =
                                                highedDivsMap[bayInPair]?.has(
                                                  key
                                                );
                                              const isSnow =
                                                snowedDivsMap[bayInPair]?.has(
                                                  key
                                                );

                                              let displayText = null;
                                              if (isBlocked) displayText = "";
                                              else if (isDanger)
                                                displayText = "";
                                              else if (isHigh) displayText = "";
                                              else if (isSnow) displayText = "";
                                              else if (isSelected)
                                                displayText = "";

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
                                            }
                                          )}
                                        </div>
                                      );
                                    }
                                  );
                                })()}
                              </div>
                              <div className="tier-boong">
                                {cBayTier[bayInPair] &&
                                  Object.entries(cBayTier[bayInPair]).map(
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
                                const key = `${COVER}-${tierIndex}-${rowIndex}`;
                                return (
                                  selectedDivsMap[bayInPair]?.has(key) ||
                                  blockedDivsMap[bayInPair]?.has(key)
                                );
                              });

                              return rowHasSelectedOrBlockedCells ? (
                                <div
                                  className="modal-column"
                                  key={`${COVER}-row-${rowIndex}`}
                                >
                                  {Array.from({ length: dataNap.tierNap }).map(
                                    (_, tierIndex) => {
                                      const key = `${COVER}-${tierIndex}-${rowIndex}`;
                                      return (
                                        <div
                                          key={key}
                                          className={`modal-cell_nap ${
                                            selectedDivsMap[bayInPair]?.has(key)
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
                              {(() => {
                                // Thu thập tất cả HOLD cells để tính grid size
                                const allHoldCells = new Set();
                                [
                                  selectedDivsMap,
                                  blockedDivsMap,
                                  dangeredDivsMap,
                                  highedDivsMap,
                                  snowedDivsMap,
                                ].forEach((map) => {
                                  if (map[bayInPair]) {
                                    Array.from(map[bayInPair])
                                      .filter((key) => key.startsWith(HOLD))
                                      .forEach((key) => allHoldCells.add(key));
                                  }
                                });

                                console.log(
                                  "📦 [PRINT DEBUG] HOLD cells found:",
                                  Array.from(allHoldCells)
                                );

                                // Tính dynamic grid size chỉ từ các ô thực tế có
                                let maxRow = 0,
                                  maxTier = 0;
                                Array.from(allHoldCells).forEach((key: any) => {
                                  const parts = key.split("-");
                                  if (parts.length === 3) {
                                    const tier = parseInt(parts[1]);
                                    const row = parseInt(parts[2]);
                                    maxTier = Math.max(maxTier, tier + 1);
                                    maxRow = Math.max(maxRow, row + 1);
                                  }
                                });

                                console.log(
                                  "📦 [PRINT DEBUG] Dynamic HOLD grid size - rows:",
                                  maxRow,
                                  "tiers:",
                                  maxTier
                                );

                                // Render grid với dynamic size cho HOLD
                                return Array.from({ length: maxRow }).map(
                                  (_, rowIndex) => {
                                    // Kiểm tra nếu row này có ô nào
                                    const rowHasCells = Array.from({
                                      length: maxTier,
                                    }).some((_, tierIndex) => {
                                      const key = `${HOLD}-${tierIndex}-${rowIndex}`;
                                      return allHoldCells.has(key);
                                    });

                                    if (!rowHasCells) return null;

                                    return (
                                      <div
                                        className="modal-column"
                                        key={`ham-row-${rowIndex}`}
                                      >
                                        {Array.from({ length: maxTier }).map(
                                          (_, tierIndex) => {
                                            const key = `${HOLD}-${tierIndex}-${rowIndex}`;

                                            // Chỉ render nếu cell này thực sự tồn tại
                                            if (!allHoldCells.has(key)) {
                                              return null;
                                            }

                                            const isSelected =
                                              selectedDivsMap[bayInPair]?.has(
                                                key
                                              );
                                            const isBlocked =
                                              blockedDivsMap[bayInPair]?.has(
                                                key
                                              );
                                            const isDanger =
                                              dangeredDivsMap[bayInPair]?.has(
                                                key
                                              );
                                            const isHigh =
                                              highedDivsMap[bayInPair]?.has(
                                                key
                                              );
                                            const isSnow =
                                              snowedDivsMap[bayInPair]?.has(
                                                key
                                              );

                                            let displayText = "";
                                            if (isBlocked) displayText = "";
                                            else if (isDanger) displayText = "";
                                            else if (isHigh) displayText = "";
                                            else if (isSnow) displayText = "";
                                            else if (isSelected)
                                              displayText = "";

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
                                          }
                                        )}
                                      </div>
                                    );
                                  }
                                );
                              })()}
                            </div>
                            <div className="row-ham">
                              {cBayHamRow[bayInPair] &&
                                Object.entries(cBayHamRow[bayInPair]).map(
                                  ([rowIndex, value]) => (
                                    <div key={rowIndex} className="row-item">
                                      {value}
                                    </div>
                                  )
                                )}
                            </div>
                          </div>

                          <div className="tier-ham">
                            {cBayHamTier[bayInPair] &&
                              Object.entries(cBayHamTier[bayInPair]).map(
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
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  }
);
export default BayContainerPrint;

BayContainerPrint.displayName = "BayContainerPrint";
