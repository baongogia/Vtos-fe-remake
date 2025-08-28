/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CPortSelect from "@/components/basicUI/CapiSelect/CangXepSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import Cbutton from "@/components/basicUI/Cbutton";
import {
  saveContainer20,
  saveContainer40,
  saveContainer40DecrementedData,
  saveContainer40IncrementedData,
} from "@/lib/store/slices/bayDataGCSlice";
import { selectCntrDetailsList } from "@/lib/store/slices/cntrDetailsSlice";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import { BayDesign } from "@/model/enums";
import { dtoGCWORK } from "@/model/ship/ke-hoach/GC_WORK";
import { BayData } from "@/model/ship/ship-definition/shipInfo";
import {
  getBayDesignByShipCD,
  getGCWORKDo,
  getShipDesign,
  updateSeq,
} from "@/services/ship-planning/api";
import {
  findArrayContainingValue,
  findMaxCntrSeqDo,
} from "@/utils/client/findMaxCntrSeqDo";
import { getProcessedBayData } from "@/utils/client/om/processBayData";
import { Col, Dropdown, Form, Menu, Row } from "antd";
import Image from "next/image";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { BsSnow2 } from "react-icons/bs";
import { PiDiamondThin } from "react-icons/pi";
import { useDispatch, useSelector } from "react-redux";
import "./bay.scss";
import { getBackgroundColor } from "./getBackgroundColor";
import { updateCntrSeq } from "./updateCntrSeq";
import { MdOutlineWorkHistory } from "react-icons/md";
import { showSuccess, showWarning } from "@/hooks/useNotification";
import { useTranslations } from "next-intl";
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
  isContOnJob?: boolean;
  cntrNo?: string;
  cntrSeq?: number | null;
  isoSztp?: string | null;
  cargoType?: string | null;
  status?: string | null;
  oprCD?: string | null;
  nTlCnt?: number | null;
}

const data = { row: 24, tier: 17 };
const dataNap = { rowNap: 118, tierNap: 2 };
interface BlockData {
  portCD: string;
  backColor: string;
  foreColor?: string;
}

interface BayContainerProps {
  selectedAction: string | null;
  blockData: BlockData[];
  selectedBlock: BlockData | null; // Allow null;
  handeSaveProfile: boolean;
  pod?: string;
  setOnSaveProfile: (value: boolean) => void; // Thêm kiểu cho setOnSaveProfile
}

const BayContainer: React.FC<BayContainerProps> = ({
  selectedAction,
  blockData,
  selectedBlock,
  handeSaveProfile,
  pod,
  setOnSaveProfile,
}) => {
  const dispatch = useDispatch();
  const { DECK, COVER, HOLD } = BayDesign;
  const [form] = Form.useForm();
  const [dataBay, setDataBay] = useState<BayData[]>([]);
  const [GC_WORK, setGC_WORK] = useState<dtoGCWORK[]>([]);
  const [tmpGC_WORK, setTmpGC_WORK] = useState<dtoGCWORK[]>([]);
  const [selectedBay, setSelectedBay] = useState<string[]>([]);
  const [selectedBayEVEN, setSelectedBayEVEN] = useState<string[]>([]);
  const shipData = useSelector(selectShipData);
  const t = useTranslations("BayContainer");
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

  //TÍnh năng kéo chon
  // State để quản lý vùng tạm
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{
    bay: string;
    tier: number;
    row: number;
    type: typeof DECK | typeof HOLD;
  } | null>(null);
  const [temporarySelection, setTemporarySelection] = useState<
    {
      bay: string;
      tier: number;
      row: number;
      counterSeq: number;
      type: typeof DECK | typeof HOLD;
    }[]
  >([]);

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

    dataBay.forEach((bay) => {
      const hamTierLength = bay.maxHoldTier || 0;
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

  const getHamHeightDifference = (currentBay: string) => {
    // Find the maximum ham height from actual render data
    const maxHamHeight = findMaxLengths().maxCBayHamTierLength;
    // Get the actual maxHoldTier for current bay from dataBay (same data used for rendering)
    const currentBayData = dataBay.find((b) => b.bayAmount === currentBay);
    const currentBayHamHeight = currentBayData?.maxHoldTier || 0;
    // Calculate the difference
    return maxHamHeight - currentBayHamHeight;
  };

  //trạng thái contaier 20 or 40
  const [cntStatus, setCntStatus] = useState<{
    [key: string]: { isTwoCnt: boolean; isFourCnt: boolean };
  }>({});

  useEffect(() => {
    const newCntStatus = dataBay.reduce((acc, item) => {
      acc[item.bayAmount] = { isTwoCnt: true, isFourCnt: false };
      return acc;
    }, {} as { [key: string]: { isTwoCnt: boolean; isFourCnt: boolean } });
    setCntStatus(newCntStatus);
  }, [dataBay]);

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
  const [bayDesign, setBayDesign] = useState<any>([]);
  const [allBayDataGC, setAllBayDataGC] = useState<
    Omit<SavedDataGC, "poDischarge">[]
  >(
    bayDesign.map((item: SavedDataGC) => ({
      ...item,
      poDischarge: item.poDischarge ?? "", // Default poDischarge to an empty string
    }))
  );
  const getBayDesign = useCallback(async () => {
    if (!shipData.shipData?.shipCD) return;
    const res = await getBayDesignByShipCD(shipData.shipData.shipCD);
    setBayDesign(res.data.data);
    const response = await getShipDesign(shipData.shipData?.shipCD || "");
    setDataBay(response.data);
    const { shipKey, shipCD, shipYear, shipVoy } = shipData.shipData;

    const resGC = await getGCWORKDo(
      shipKey || "",
      shipCD || "",
      shipYear || "",
      shipVoy || ""
    );
    // //chuyển cntrSeq sang number
    // resGC.data.forEach((item: dtoGCWORK) => {
    //   item.cntrSeq = item.cntrSeq ? Number(item.cntrSeq) : 0; // Ensure cntrSeq is a number
    // });

    setGC_WORK(resGC.data);
    setTmpGC_WORK(resGC.data);
    setAllBayDataGC(
      res.data.data.map((item: SavedDataGC) => ({
        ...item,
        poDischarge: item.poDischarge ?? "", // Default poDischarge to an empty string
      }))
    );
  }, [shipData.shipData]);
  useEffect(() => {
    getBayDesign();
  }, [
    getBayDesign,
    shipData.shipData?.shipCD,
    shipData.shipData?.shipVoy,
    shipData.shipData?.shipYear,
  ]);
  useEffect(() => {
    // console.log({ bayDesign });
    // Load saved data from localStorage, assuming cBay is an array of SavedData objects
    const cBay: SavedData[] = bayDesign;
    //Hàm lấy ra các tòa độ của Bay
    const processedData = getProcessedBayData(cBay);
    // Set the state with sorted data
    setCBayRow(processedData.tempCBayRow);
    setCBayTier(processedData.tempCBayTier); // Store with position-based keys
    setCBayHamRow(processedData.tempCBayHamRow);
    setCBayHamTier(processedData.tempCBayHamTier); // Store with position-based keys
  }, [bayDesign]);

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
    const allBayData: SavedData[] = bayDesign;
    const uniqueBays = Array.from(new Set(allBayData.map((item) => item.cBay)));
    // Create an order map based on dataBay
    const bayOrderMap = dataBay.reduce((acc, { bayAmount }, index) => {
      acc[bayAmount] = index;
      return acc;
    }, {} as { [key: string]: number });

    console.log("uniqueBays", uniqueBays);
    console.log("bayOrderMap", bayOrderMap);

    // Sort and filter to keep only odd-numbered bays
    const sortedOddBays = uniqueBays
      .filter((bay) => parseInt(bay) % 2 !== 0) // Filter odd-numbered bays
      .sort(
        (a, b) => (bayOrderMap[a] ?? Infinity) - (bayOrderMap[b] ?? Infinity)
      );
    const sortedEvenBays = uniqueBays
      .filter(
        (bay) => parseInt(bay) % 2 === 0 && bayOrderMap[bay] !== undefined // chỉ giữ bay chẵn có trong bayOrderMap
      )
      .sort((a, b) => bayOrderMap[a] - bayOrderMap[b]);
    console.log("sortedEvenBays", sortedEvenBays);

    setSelectedBayEVEN(sortedEvenBays);
    setSelectedBay(sortedOddBays);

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
  }, [dataBay, COVER, DECK, HOLD, bayDesign]);
  // Group bays into pairs
  const bayPairs = useMemo(() => {
    const pairs = [];
    for (let i = 0; i < selectedBay.length; i += 2) {
      pairs.push(selectedBay.slice(i, i + 2));
    }
    return pairs;
  }, [selectedBay]);

  const baysWithSpans = new Set(
    bayPairs.map((pair) => pair[0]) // Take the first item of each pair
  );
  const baysEven = new Set(
    bayPairs.map((pair) => pair[1]) // Take the second item of each pair
  );
  // const [maxCntrSeq, setMaxCntrSeq] = useState<number>(0);
  // useEffect(() => {
  //   setMaxCntrSeq(findMaxCntrSeqDo(GC_WORK) || 0);
  //   // Thực hiện các hành động cần thiết khi maxCntrSeq thay đổi
  // }, [GC_WORK]); // Theo dõi sự thay đổi của maxCntrSeq
  // let counter = maxCntrSeq ? maxCntrSeq + 1 : 1;
  console.log("baysWithSpans", baysWithSpans);
  console.log("baysEven", baysEven);

  // Bắt đầu kéo chuột
  const handleDragStart = useCallback(
    (
      bay: string,
      tier: number,
      row: number,
      type: typeof DECK | typeof HOLD
    ) => {
      // Logic kéo chuột
      if (selectedAction === "Sequence") {
        const coupleBay: any[] = findArrayContainingValue(bayPairs, bay) || [];
        const counterSeq: number =
          findMaxCntrSeqDo(GC_WORK, coupleBay)?.maxCntrSeq ?? 0;

        // Reset countSum khi bắt đầu sequence mode
        countSum.current = 0;

        setIsDragging(true);
        setDragStart({ bay, tier, row, type });
        setTemporarySelection([{ bay, tier, row, counterSeq, type }]); // Khởi tạo vùng tạm
      }
    },
    [selectedAction, GC_WORK, bayPairs]
  );

  // Kéo chuột qua các ô
  const handleDragMove = (
    bay: string,
    tier: number,
    row: number,
    type: typeof DECK | typeof HOLD
  ) => {
    if (isDragging && dragStart) {
      // Tính toán bay, tier, row bắt đầu và kết thúc
      const startBay = bay < dragStart.bay ? bay : dragStart.bay;
      const endBay = bay > dragStart.bay ? bay : dragStart.bay;

      const startTier = Math.min(dragStart.tier, tier); // Kéo từ trên xuống
      const endTier = Math.max(dragStart.tier, tier); // Kéo từ trên xuống

      const startRow = Math.min(dragStart.row, row); // Kéo từ trái qua phải
      const endRow = Math.max(dragStart.row, row); // Kéo từ trái qua phải

      // Cập nhật vùng tạm (với cả chiều ngang và chiều dọc)
      const newSelection = [];
      for (let b: any = startBay; b <= endBay; b++) {
        // Duyệt qua các bay từ trái qua
        for (let t = startTier; t <= endTier; t++) {
          // Duyệt từ trên xuống (tier)
          for (let r = startRow; r <= endRow; r++) {
            // Duyệt từ trái qua phải (row)
            const coupleBay: any[] =
              findArrayContainingValue(bayPairs, bay) || [];
            const counterSeq: number =
              findMaxCntrSeqDo(GC_WORK, coupleBay)?.maxCntrSeq ?? 0;
            console.log(counterSeq);

            newSelection.push({
              bay: b,
              tier: t,
              row: r,
              counterSeq,
              coupleBay,
              type,
            });
          }
        }
      }
      setTemporarySelection(newSelection);
    }
  };

  // Thả chuột và áp dụng logic
  const handleDragEnd = () => {
    if (isDragging && dragStart && selectedAction === "Sequence") {
      setIsDragging(false);
      const isScan = temporarySelection.length > 1 ? true : false;
      // Áp dụng logic của `handleCellClick` lên các ô đã chọn
      temporarySelection.forEach(({ bay, tier, row, counterSeq, type }) => {
        handleCellClick(bay, tier, row, counterSeq, isScan, type);
      });
      // Reset vùng tạm
      setTemporarySelection([]);
    }
  };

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
        poDischarge,
        poLoading,
        fpoDischarge,
        cntrNo,
        cntrSeq,
        isoSztp,
        cargoType,
        status,
        oprCD,
        nTlCnt,
        class: className,
        unno,
        isContOnJob,
      }) => {
        // Tìm mục tương ứng trong allBayDataGC
        const matchedData = allBayDataGC.find(
          (item) =>
            item.cBay === cVBay && item.cRow === cVRow && item.cTier === cVTier
        );
        // Nếu tìm thấy, kết hợp dữ liệu matchedData và GC_WORK
        return matchedData
          ? ({
              ...matchedData,
              id: id ?? null, // Đảm bảo id luôn là number hoặc null
              poDischarge:
                pod === "POD"
                  ? poDischarge ?? ""
                  : pod === "POL"
                  ? poLoading ?? ""
                  : pod === "FPOD"
                  ? fpoDischarge ?? ""
                  : "", // Đảm bảo poDischarge luôn là string
              isContOnJob: isContOnJob ?? false, // Đảm bảo isContOnJob là boolean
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
  }, [allBayDataGC, GC_WORK, pod]); // Chạy lại nếu GC_WORK hoặc allBayDataGC thay đổi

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

  const [container40IncrementedData, setContainer40IncrementedData] = useState<
    SavedDataGC[]
  >([]);
  const [container40DecrementedData, setContainer40DecrementedData] = useState<
    SavedDataGC[]
  >([]);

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
              isContOnJob: item.isContOnJob,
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
              isContOnJob: item.isContOnJob,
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

  const [tmp, setTmp] = useState<any[]>([]);
  const countSum = useRef(0);
  let countSeqMain = 0;
  const handleCellClick = (
    bay: string,
    tier: number,
    row: number,
    counterSeq: number,
    isScan: boolean,
    cellType: typeof DECK | typeof HOLD
  ) => {
    const position = `${cellType}-${tier}-${row}`;

    const cellData = allBayDataGC.find(
      (data) => data.cBay === bay && data.position === position
    );
    if (cellData) {
      // Tính toán giá trị mới cho counterMain và cntrSeqCounter ngay lập tức
      // Tăng counterMain mỗi lần gọi hàm
      const { cRow, cTier, cLoai } = cellData;
      // Nếu cLoai là "block", không cho phép thao tác
      if (cLoai === "block") {
        // console.log(
        //   `Vị trí ${position} bị khóa (cLoai === "block"). Không lưu.`
        // );
        return;
      }
      // Kiểm tra xem ô có trùng với cRow, cTier và cBay ("03") trong container20 hoặc container40IncrementedData
      const updateCntrSeq = (
        container: SavedDataGC[],
        bay: string,
        cRow: string,
        cTier: string,
        countSeqMain: number,
        isSize?: string
      ) => {
        // Sử dụng find để tìm phần tử đầu tiên thỏa mãn điều kiện
        const foundItem = container.find(
          (item) =>
            item.cRow === cRow && item.cTier === cTier && item.cBay === bay
        );

        if (
          foundItem?.cntrSeq === 0 ||
          foundItem?.cntrSeq === undefined ||
          foundItem?.cntrSeq === null
        ) {
          // Tính sequence number tiếp theo dựa trên maxCntrSeq đã có
          let nextSeq: number;

          if (isScan) {
            // Với scan mode, tăng sequence liên tục từ max sequence + 1
            if (countSum.current === 0) {
              countSum.current = countSeqMain + 1; // Bắt đầu từ max sequence + 1
            } else {
              countSum.current++; // Tăng dần cho các lần tiếp theo
            }
            nextSeq = countSum.current;
          } else {
            // Với single mode, luôn sử dụng max sequence + 1
            nextSeq = countSeqMain + 1;
            countSum.current = nextSeq;
          }

          const updatedItem: any = {
            ...foundItem,
            cntrSeq: Number(nextSeq), // Đảm bảo counter luôn là số
          };
          // console.log("updatedItem", updatedItem);
          // Thêm thông tin vào mảng tmpPos
          setGC_WORK((prev: dtoGCWORK[]) => {
            return prev.map((item) => {
              if (
                item.cVBay ===
                  (isSize === "40"
                    ? String(parseInt(bay) - 1).padStart(2, "0")
                    : bay) &&
                item.cVRow === cRow &&
                item.cVTier === cTier
              ) {
                return { ...item, cntrSeq: updatedItem.cntrSeq }; // Chỉ cập nhật cntrSeq
              }
              return item; // Giữ nguyên các item khác
            });
          });

          // Trả về phần tử đã được cập nhật cntrSeq
          return {
            ...foundItem,
            cntrSeq: nextSeq,
          };
        }

        return null;
      }; // Tìm trong container20 và container40IncrementedData
      if (selectedAction === "Sequence") {
        let isUpdated = false;

        // Reset countSum khi bắt đầu sequence mode cho single click (không phải scan)
        if (!isScan) {
          countSum.current = 0;
        }

        // const value = handleCheckChange();
        // if (value.PROFILE20.length > 0 || value.PROFILE40.length > 0) {
        //   setOpen(true);
        //   return;
        // }

        // Kiểm tra trong container20
        if (
          container20.some(
            (item) =>
              item.cRow === cRow && item.cTier === cTier && item.cBay === bay
          )
        ) {
          countSeqMain = counterSeq;

          const updatedContainer20 = updateCntrSeq(
            container20,
            bay,
            cRow,
            cTier,
            countSeqMain
          );
          // Kiểm tra điều kiện cho isTwoCnt và isFourCnt
          if (
            cntStatus[bay]?.isTwoCnt &&
            !updatedContainer20?.isoSztp?.startsWith("2")
          ) {
            // showError(
            //   "Kích thước không đúng! Vui lòng chọn Container 40!!!."
            // );
            return;
          } else if (
            cntStatus[bay]?.isFourCnt &&
            updatedContainer20?.isoSztp?.startsWith("2")
          ) {
            // showError("Kích thước không đúng! Vui lòng chọn Container 20!!!");
            return;
          }
          console.log("updatedContainer20", updatedContainer20);

          if (updatedContainer20 !== null) {
            tmp.push({
              counter: updatedContainer20.cntrSeq, // Sử dụng sequence number từ updatedContainer20
              data: updatedContainer20,
            });
            // console.log({ tmp });
            setTmp(tmp); // Cập nhật state tmp

            setContainer20((prevArray2) => {
              return prevArray2.map((item2) => {
                // Tìm item tương ứng trong array1
                const matchItem = tmp.find(
                  (item1) =>
                    item1.data.cBay === item2.cBay &&
                    item1.data.cRow === item2.cRow &&
                    item1.data.cTier === item2.cTier
                );
                if (matchItem) {
                  // Cập nhật thông tin từ item2 nếu tìm thấy match trong array1
                  return {
                    ...item2,
                    ...matchItem.data, // Cập nhật chỉ lấy data từ array1
                  };
                }

                return item2; // Giữ nguyên item nếu không có match
              });
            });
          } else {
            // console.log("updatedContainer20 is null, skipping...");
          }
          isUpdated = true;
          // console.log(
          //   `Cập nhật cntrSeq = 1 trong container20 cho vị trí ${position}`
          // );
        }

        // Kiểm tra trong container40IncrementedData
        if (
          container40IncrementedData.some(
            (item) =>
              item.cRow === cRow && item.cTier === cTier && item.cBay === bay
          )
        ) {
          // countSeqMain += counterSeq;
          // console.log("countArry", countSeqMain);
          const updatedContainer40 = updateCntrSeq(
            container40IncrementedData,
            bay,
            cRow,
            cTier,
            counterSeq,
            "40"
          );
          // Kiểm tra điều kiện cho isTwoCnt và isFourCnt
          if (
            cntStatus[bay]?.isTwoCnt &&
            !updatedContainer40?.isoSztp?.startsWith("2")
          ) {
            // showError(
            //   "Kích thước không đúng! Vui lòng chọn Container 40!!!."
            // );
            return;
          } else if (
            cntStatus[bay]?.isFourCnt &&
            updatedContainer40?.isoSztp?.startsWith("2")
          ) {
            // showError("Kích thước không đúng! Vui lòng chọn Container 20!!!");
            return;
          }
          if (updatedContainer40 !== null) {
            // Assuming cBay is the field you want to modify
            const updatedData = {
              ...updatedContainer40,
              cBay: (parseInt(updatedContainer40.cBay || "0", 10) - 1)
                .toString()
                .padStart(2, "0"), // Convert cBay, subtract 1, and ensure 2-digit format
            };

            tmp.push({
              counter: updatedContainer40.cntrSeq,
              data: updatedData,
            }); // Sử dụng sequence number từ updatedContainer40
            // console.log({ tmp });
            setTmp(tmp); // Cập nhật state tmp

            setContainer40((prevArray2) => {
              return prevArray2.map((item2) => {
                // Tìm item tương ứng trong array1
                const matchItem = tmp.find(
                  (item1) =>
                    item1.data.cBay === item2.cBay &&
                    item1.data.cRow === item2.cRow &&
                    item1.data.cTier === item2.cTier
                );

                if (matchItem) {
                  // Cập nhật thông tin từ item2 nếu tìm thấy match trong array1
                  return {
                    ...item2,
                    ...matchItem.data, // Cập nhật chỉ lấy data từ array1
                  };
                }

                return item2; // Giữ nguyên item nếu không có match
              });
            });
          } else {
            // console.log("updatedContainer40 is null, skipping...");
          }
          isUpdated = true;
          // console.log(
          //   `Cập nhật cntrSeq = 1 trong container40IncrementedData cho vị trí ${position}`
          // );
        }

        if (!isUpdated) {
          // console.log(
          //   `Không tìm thấy ô trùng khớp trong container20 hoặc container40IncrementedData`
          // );
        }
      } else {
        // Kiểm tra trùng lặp trong container40IncrementedData hoặc container40DecrementedData
        const isDuplicateInContainer40 = (
          bay: string,
          cRow: string,
          cTier: string
        ): boolean => {
          // Lấy cặp bay từ bayPairs
          const bayPair = bayPairs.find((pair) => pair.includes(bay));

          if (!bayPair) {
            console.error(`Không tìm thấy cặp bay cho Bay ${bay}`);
            return false;
          }
          const [primaryBay, secondaryBay] = bayPair;
          // Kiểm tra trong container40DecrementedData cho primaryBay
          const isDuplicateInDecremented = container40DecrementedData.some(
            (item) =>
              item.cBay === primaryBay &&
              item.cRow === cRow &&
              item.cTier === cTier
          );

          // Kiểm tra trong container40IncrementedData cho secondaryBay
          const isDuplicateInIncremented = container40IncrementedData.some(
            (item) =>
              item.cBay === secondaryBay &&
              item.cRow === cRow &&
              item.cTier === cTier
          );

          // Trả về true nếu có trùng lặp
          return isDuplicateInDecremented || isDuplicateInIncremented;
        };

        // Hàm kiểm tra trùng lặp trong container20Data và container40Data
        const isDuplicateInContainers = (
          position: string,
          cRow: string,
          cTier: string,
          isTwoCnt: boolean
        ) => {
          if (isTwoCnt) {
            // Nếu là container 20, kiểm tra vị trí với cùng cRow và cTier trong container20
            return container20.some(
              (item) =>
                item.position === position &&
                item.cBay === bay &&
                item.cRow === cRow &&
                item.cTier === cTier
            );
          } else {
            // Kiểm tra logic tương tự với container40 (bao gồm Incremented và Decremented)
            const bayPair = bayPairs.find((pair) => pair.includes(bay));

            if (bayPair) {
              const [primaryBay, secondaryBay] = bayPair;

              // Kiểm tra trùng lặp trong cả Incremented và Decremented
              const isDuplicateInDecremented = container40DecrementedData.some(
                (item) =>
                  item.cBay === primaryBay &&
                  item.cRow === cRow &&
                  item.cTier === cTier
              );

              const isDuplicateInIncremented = container40IncrementedData.some(
                (item) =>
                  item.cBay === secondaryBay &&
                  item.cRow === cRow &&
                  item.cTier === cTier
              );
              // Kiểm tra nếu container20 có chứa bất kỳ bay nào trong cặp bayPair
              const isDuplicateInContainer20 = container20.some(
                (item) =>
                  (item.cBay === primaryBay || item.cBay === secondaryBay) &&
                  item.cRow === cRow &&
                  item.cTier === cTier
              );
              return (
                isDuplicateInContainer20 ||
                isDuplicateInDecremented ||
                isDuplicateInIncremented
              );
            }

            // Nếu không tìm thấy cặp bay, kiểm tra trực tiếp trong container40
            return (
              container20.some((item) => item.position === position) ||
              container40.some(
                (item) =>
                  item.position === position &&
                  item.cBay === bay &&
                  item.cRow === cRow &&
                  item.cTier === cTier
              )
            );
          }
        };
        // Nếu isFourCnt và vị trí trùng lặp, không lưu
        if (
          isDuplicateInContainers(
            position,
            cRow,
            cTier,
            cntStatus[bay]?.isTwoCnt
          )
        ) {
          // console.log(
          //   isDuplicateInContainers(
          //     position,
          //     cRow,
          //     cTier,
          //     cntStatus[bay]?.isTwoCnt
          //   )
          // );
          // console.log(`Vị trí ${position} đã tồn tại. Không lưu.`, cellData);
          return;
        }

        if (cntStatus[bay]?.isFourCnt) {
          const bayPair = bayPairs.find((pair) => pair.includes(bay));

          if (bayPair) {
            const secondBay = bayPair[1];
            // Chuyển đổi bay từ dạng string sang số, trừ 1 và chuyển lại string
            const decrementedBay = String(
              parseInt(
                secondBay.startsWith("0") ? secondBay.substring(1) : secondBay,
                10
              ) - 1
            ).padStart(2, "0"); // Đảm bảo luôn có 2 chữ số
            const targetCellData = allBayDataGC.find(
              (data) =>
                data.cBay === decrementedBay &&
                data.cRow === cRow &&
                data.cTier === cTier
            );
            console.log({ targetCellData });

            if (targetCellData) {
              setContainer40((prevData) => [
                ...prevData,
                { ...targetCellData, poDischarge: selectedBlock?.portCD || "" },
              ]);
              // console.log(
              //   `Lưu dữ liệu vào container40Data cho Bay ${secondBay}`
              // );
            } else {
              // console.log(
              //   `Không tìm thấy dữ liệu cho Bay ${secondBay} với Row ${cRow} và Tier ${cTier}`
              // );
            }
          } else {
            // console.log(`Không tìm thấy cặp bay cho Bay ${bay}`);
          }
        } else if (cntStatus[bay]?.isTwoCnt) {
          if (isDuplicateInContainer40(bay, cRow, cTier)) {
            // console.log(
            //   `Vị trí ${position} đã tồn tại trong container40IncrementedData hoặc container40DecrementedData. Không lưu.`
            // );
            return;
          }
          setContainer20((prevData) => [
            ...prevData,
            { ...cellData, poDischarge: selectedBlock?.portCD || "" },
          ]);
          // console.log(`Lưu dữ liệu vào container20Data cho Bay ${bay}`);
        }
      }
    } else {
      // console.log(`Không có dữ liệu cho Bay ${bay} tại Vị trí ${position}`);
    }
  };
  // dispatch(saveContainer20(container20));
  const [contextMenuVisible, setContextMenuVisible] = useState(false);
  const [contextMenuPosition, setContextMenuPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [selectedCell, setSelectedCell] = useState<string | null>(null); // Lưu key của ô
  const [selectedCellBay, setSelectedCellBay] = useState<string | null>(null); // Lưu bay của ô
  const [formVisible, setFormVisible] = useState(false);
  const [cntrdetailsHaveSeq, setcntrdetailsHaveSeq] = useState<string>();
  const cntrdetails = useSelector(selectCntrDetailsList);
  // console.log({ cntrdetails });
  const handleClickDetail = (
    e: React.MouseEvent<HTMLDivElement>,
    cellKey: string,
    bay: string
  ) => {
    e.preventDefault();

    // Kiểm tra xem ô có nằm trong container20 hoặc container40 không
    const isInContainer20 = container20.some(
      (item) => item.cBay === bay && item.position === cellKey
    );
    const isInContainer40Inc = container40IncrementedData.some(
      (item) => item.cBay === bay && item.position === cellKey
    );

    if (isInContainer20 || isInContainer40Inc) {
      // Hiển thị form nhập
      // Gán dữ liệu vào form
      const selectedData =
        container20.find(
          (item) => item.cBay === bay && item.position === cellKey
        ) ||
        container40IncrementedData.find(
          (item) => item.cBay === bay && item.position === cellKey
        );
      // console.log(selectedData);

      if (selectedData) {
        let matchedGCWork = null;

        if (container20.some((item) => item === selectedData)) {
          // Tìm trong GC_WORK bằng cBay, cRow, cTier
          matchedGCWork = GC_WORK.find(
            (gcItem) =>
              gcItem.cVBay === selectedData.cBay &&
              gcItem.cVRow === selectedData.cRow &&
              gcItem.cVTier === selectedData.cTier
          );
        } else if (
          container40IncrementedData.some((item) => item === selectedData)
        ) {
          // Chuyển đổi cBay bằng cách giảm đi 1
          const decrementedBay = String(
            parseInt(
              selectedData.cBay.startsWith("0")
                ? selectedData.cBay.substring(1)
                : selectedData.cBay
            ) - 1
          ).padStart(2, "0");

          // Tìm trong GC_WORK bằng decrementedBay, cRow, cTier
          matchedGCWork = GC_WORK.find(
            (gcItem) =>
              gcItem.cVBay === decrementedBay &&
              gcItem.cVRow === selectedData.cRow &&
              gcItem.cVTier === selectedData.cTier
          );
        }

        if (matchedGCWork) {
          setcntrdetailsHaveSeq(matchedGCWork.cntrNo || "");
          const matchedDetail = cntrdetails?.find(
            (detail: any) => detail.cntrNo === matchedGCWork.cntrNo
          );
          console.log(" cntrdetails:", cntrdetails);
          console.log("matchedDetail", matchedDetail);
          console.log("matchedGCWork", matchedGCWork);

          if (matchedDetail) {
            form.setFieldsValue({
              cntrNo: matchedDetail.cntrNo || "",
              infoShip:
                `${shipData.shipData?.shipCD}/${shipData.shipData?.shipYear}/${shipData.shipData?.shipVoy}` ||
                "",
              cntrClassCD: "Import",
              portCD: matchedDetail.portCD,
              fpol: matchedDetail.fpol,
              pod: matchedDetail.pod,
              isoSztp: matchedDetail.isoSztp,
              position:
                matchedDetail.cXBay &&
                matchedDetail.cXRow &&
                matchedDetail.cXTier
                  ? `${matchedDetail.cXBay}-${matchedDetail.cXRow}-${matchedDetail.cXTier}`
                  : "---",
              positionYard:
                matchedDetail.cBlock &&
                matchedDetail.cBay &&
                matchedDetail.cRow &&
                matchedDetail.cTier
                  ? `${matchedDetail.cBlock}-${matchedDetail.cBay}-${matchedDetail.cRow}-${matchedDetail.cTier}`
                  : "---",
              cmdWeight: matchedDetail.cmdWeight,
              status: matchedDetail.status,
              temperature: matchedDetail.temperature,
              oprCD: matchedDetail.oprCD,
            });
          } else
            form.setFieldsValue({
              cntrNo: matchedGCWork.cntrNo || "",
              infoShip:
                `${shipData.shipData?.shipCD}/${shipData.shipData?.shipYear}/${shipData.shipData?.shipVoy}` ||
                "",
              cntrClassCD: "Import",
              portCD: matchedGCWork.poLoading,
              fpol: matchedGCWork.fpoDischarge,
              pod: matchedGCWork.poDischarge,
              isoSztp: matchedGCWork.isoSztp,
              position:
                matchedGCWork.cVBay &&
                matchedGCWork.cVRow &&
                matchedGCWork.cVTier
                  ? `${matchedGCWork.cVBay}-${matchedGCWork.cVRow}-${matchedGCWork.cVTier}`
                  : "---",
              positionYard:
                matchedGCWork.cBlock &&
                matchedGCWork.cBay &&
                matchedGCWork.cRow &&
                matchedGCWork.cTier
                  ? `${matchedGCWork.cBlock}-${matchedGCWork.cBay}-${matchedGCWork.cRow}-${matchedGCWork.cTier}`
                  : "---",
              cmdWeight: matchedGCWork.nTlCnt,
              status: matchedGCWork.status,
              temperature: matchedGCWork.temperature,
              oprCD: matchedGCWork.oprCD,
            });
        } else {
          console.warn(t("noDataInGC_WORK"));
        }
      }

      setFormVisible(true);
      setSelectedCell(cellKey); // Lưu key của ô
      setSelectedCellBay(bay); // Lưu thông tin bay
      setContextMenuPosition({ x: e.clientX, y: e.clientY });
      setContextMenuVisible(true);
    } else {
      // Ẩn menu nếu không thuộc container20 hoặc container40
      setContextMenuVisible(false);
    }
  };

  const handleRightClick = (
    e: React.MouseEvent<HTMLDivElement>,
    cellKey: string,
    bay: string
  ) => {
    e.preventDefault();
    console.log("Right click on cell:", cellKey, "Bay:", bay);

    // Kiểm tra xem ô có nằm trong container20 hoặc container40 không
    const isInContainer20 = container20.some(
      (item) => item.cBay === bay && item.position === cellKey
    );
    const isInContainer40Inc = container40IncrementedData.some(
      (item) => item.cBay === bay && item.position === cellKey
    );

    if (isInContainer20 || isInContainer40Inc) {
      setSelectedCell(cellKey); // Lưu key của ô
      setSelectedCellBay(bay); // Lưu thông tin bay
      setContextMenuPosition({ x: e.clientX, y: e.clientY });
      setContextMenuVisible(true);
    } else {
      // Ẩn menu nếu không thuộc container20 hoặc container40
      setContextMenuVisible(false);
    }
  };
  const [updatedDataState, setUpdatedDataState] = useState<any[]>([]);
  const deleteFromContainer = (bay: string, position: string) => {
    // Xóa khỏi container20
    setContainer20((prev) =>
      prev.map((item) => {
        if (item.cBay === bay && item.position === position) {
          console.log("item", item);
          const connter: any[] = findArrayContainingValue(bayPairs, bay) || [];
          const dataGCFilter: any[] =
            findMaxCntrSeqDo(GC_WORK, connter)?.filteredData ?? [];
          console.log("dataGCFilter", dataGCFilter);
          const updateSeq = updateCntrSeq(item, dataGCFilter as any[]);
          console.log("updateSeq", updateSeq);
          // console.log("GC_WORK", GC_WORK);
          setGC_WORK((prevData) =>
            prevData.map((item) => {
              const updateItem = updateSeq.find((u) => u.id === item.id);
              return updateItem
                ? { ...item, cntrSeq: updateItem.cntrSeq }
                : item;
            })
          );
          const updatedData = dataGCFilter.map((item: any) => {
            const updatedData = updateSeq.find((u) => u.id === item.id);
            return updatedData
              ? { ...item, cntrSeq: updatedData.cntrSeq }
              : { ...item, cntrSeq: null };
          });
          console.log("updatedData", updatedData);
          // Cập nhật state chứa updatedData để sử dụng sau
          setUpdatedDataState(updatedData);
          return { ...item, cntrSeq: null };
        } else {
          return item;
        }
      })
    );

    // Chuyển đổi cBay từ chuỗi sang số, trừ 1, và chuyển lại thành chuỗi
    const bayNumber = parseInt(bay.startsWith("0") ? bay.slice(1) : bay, 10); // Loại bỏ tiền tố '0' nếu có
    const decrementedBay = String(bayNumber - 1).padStart(2, "0"); // Trừ 1 và định dạng lại thành 2 chữ số

    // Xóa khỏi seq container40
    setContainer40((prev) =>
      prev.map((item) => {
        if (item.cBay === decrementedBay && item.position === position) {
          console.log("item", item);
          const connter: any[] = findArrayContainingValue(bayPairs, bay) || [];
          const dataGCFilter: any[] =
            findMaxCntrSeqDo(GC_WORK, connter)?.filteredData ?? [];
          console.log("dataGCFilter", dataGCFilter);
          const updateSeq = updateCntrSeq(item, dataGCFilter as any[]);
          console.log("updateSeq", updateSeq);
          // console.log("GC_WORK", GC_WORK);
          setGC_WORK((prevData) =>
            prevData.map((item) => {
              const updateItem = updateSeq.find((u) => u.id === item.id);
              return updateItem
                ? { ...item, cntrSeq: updateItem.cntrSeq }
                : item;
            })
          );
          const updatedData = dataGCFilter.map((item: any) => {
            const updatedData = updateSeq.find((u) => u.id === item.id);
            return updatedData
              ? { ...item, cntrSeq: updatedData.cntrSeq }
              : { ...item, cntrSeq: null };
          });
          console.log("updatedData", updatedData);
          // Cập nhật state chứa updatedData để sử dụng sau
          setUpdatedDataState(updatedData);
          return { ...item, cntrSeq: null };
        } else {
          return item;
        }
      })
    );

    // console.log(
    //   `Đã xóa profile tại Bay ${bay} (Key: ${position}) và Bay đã chuyển đổi ${decrementedBay}`
    // );
  };
  // Sử dụng useEffect để cập nhật lại container20 sau khi updatedDataState thay đổi
  useEffect(() => {
    if (updatedDataState.length > 0) {
      const updateCntr40 = updatedDataState.filter(
        (updatedDataState) =>
          !isNaN(Number(updatedDataState.cVBay)) &&
          Number(updatedDataState.cVBay) % 2 === 0
      );
      const updateCntr20 = updatedDataState.filter(
        (updatedDataState) =>
          !isNaN(Number(updatedDataState.cVBay)) &&
          Number(updatedDataState.cVBay) % 2 !== 0
      );

      setContainer20((prev) =>
        prev.map((item) => {
          const updatedItem = updateCntr20.find((u) => u.id === item.id);
          return updatedItem ? { ...item, cntrSeq: updatedItem.cntrSeq } : item;
        })
      );
      setContainer40((prev) =>
        prev.map((item) => {
          const updatedItem = updateCntr40.find((u) => u.id === item.id);
          return updatedItem ? { ...item, cntrSeq: updatedItem.cntrSeq } : item;
        })
      );
    }
  }, [updatedDataState]); // Theo dõi sự thay đổi của updatedDataState

  const menu = (
    <Menu
      onClick={({ key }) => {
        if (key === "deleteSequence") {
          if (selectedCell && selectedCellBay) {
            console.log(
              `Xóa deleteSequence: Bay ${selectedCellBay}, Key ${selectedCell}`
            );
            deleteFromContainer(selectedCellBay, selectedCell); // Gọi hàm xóa
          } else {
            // console.error("Không có thông tin Bay hoặc Key được chọn!");
          }
        } else if (key === "detailCntr") {
          // console.log(`Xóa sequence: ${selectedCell}`);
          // Thêm logic xóa sequence
        }
        setContextMenuVisible(false); // Đóng menu sau khi thực hiện hành động
      }}
      items={[
        { label: t("deleteSequence"), key: "deleteSequence" },
        { label: t("detailCntr"), key: "detailCntr" },
      ]}
    />
  );
  const formContent = (
    <div
      style={{
        backgroundColor: "white",
        border: "1px solid #ddd",
        padding: "8px",
        borderRadius: "4px",
        boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.1)",
        width: "700px",
      }}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={(e) => {
          e.preventDefault();
          setFormVisible(false);
        }}
      >
        <Row gutter={16}>
          <Col span={24} style={{ textAlign: "center", marginBottom: "12px" }}>
            <h2>{t("detailInfo")}</h2>
          </Col>
          <Col span={12}>
            <Form.Item name="cntrNo">
              <CInputLabel
                label={t("cntrNo")}
                disabled={cntrdetailsHaveSeq !== "" ? true : false}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="infoShip">
              <CInputLabel label={t("infoShip")} disabled />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="cntrClassCD">
              <CInputLabel label={t("plan")} disabled />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="portCD">
              <CPortSelect
                label={t("portCD")}
                disabled={cntrdetailsHaveSeq !== "" ? true : false}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="status">
              <CInputLabel
                label={t("status")}
                disabled={cntrdetailsHaveSeq !== "" ? true : false}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="position">
              <CInputLabel label={t("position")} disabled />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="pod">
              <CPodSelect
                label={t("pod")}
                disabled={cntrdetailsHaveSeq !== "" ? true : false}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="isoSztp">
              <CInputLabel
                label={t("isoSztp")}
                disabled={cntrdetailsHaveSeq !== "" ? true : false}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="positionYard">
              <CInputLabel label={t("positionYard")} disabled />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="fpol">
              <CportFpodSelect
                label={t("fpol")}
                disabled={cntrdetailsHaveSeq !== "" ? true : false}
              />
            </Form.Item>
          </Col>

          <Col span={8}>
            <Form.Item name="oprCD">
              <CoperatorSelect
                isOpr
                label={t("oprCD")}
                disabled={cntrdetailsHaveSeq !== "" ? true : false}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="cmdWeight">
              <CInputLabel
                label={t("cmdWeight")}
                disabled={cntrdetailsHaveSeq !== "" ? true : false}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="dgCD">
              <CInputLabel
                label={t("dgCD")}
                disabled={cntrdetailsHaveSeq !== "" ? true : false}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="temperature">
              <CInputLabel
                label={t("temperature")}
                disabled={cntrdetailsHaveSeq !== "" ? true : false}
              />
            </Form.Item>
          </Col>
        </Row>
        <div style={{ display: "flex", gap: "35px", justifyContent: "center" }}>
          <Cbutton
            origin={{
              bgcolor: "#fff",
              color: "#5DC9EF",
              border: "1px solid #5DC9EF",
            }}
            disabled={cntrdetailsHaveSeq !== "" ? true : false}
          >
            {t("cancelShifting")}
          </Cbutton>
          <Cbutton onClick={() => setFormVisible(false)}>{t("close")}</Cbutton>
        </div>
      </Form>
    </div>
  );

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

  // Sử dụng selector để truy cập dữ liệu từ Redux
  // const savedContainer20 = useSelector(selectContainer20);
  // const savedContainer40 = useSelector(selectContainer40);
  // const savedContainer40IncrementedData = useSelector(
  //   selectContainer40IncrementedData
  // );
  // const savedContainer40DecrementedData = useSelector(
  //   selectContainer40DecrementedData
  // );

  const firstContainer20 = useRef<SavedDataGC[] | null>(null);
  const firstContainer40 = useRef<SavedDataGC[] | null>(null);
  // const countFirstContainer20 = useRef<boolean>(true);
  // const countFirstContainer40 = useRef<boolean>(true);
  useEffect(() => {
    // Chỉ lưu giá trị lần đầu tiên
    if (
      firstContainer20.current === null &&
      // countFirstContainer20.current &&
      container20.length > 0
    ) {
      firstContainer20.current = [...container20];
    }
    // countFirstContainer20.current = false;
    // console.log("countFirstContainer20", countFirstContainer20);
  }, [container20]);

  useEffect(() => {
    // Chỉ lưu giá trị lần đầu tiên
    if (
      firstContainer40.current === null &&
      // countFirstContainer40.current &&
      container40.length > 0
    ) {
      firstContainer40.current = [...container40];
    }
    // countFirstContainer40.current = false;
  }, [container40]);
  // console.log("20", container20);
  // console.log("40", container40);
  // console.log("firstContainer20", firstContainer20);
  // console.log("firstContainer40", firstContainer40);
  const saveSeq = async (data: any[]) => {
    try {
      if (data.length > 0) {
        await updateSeq(data);
      } else {
        showWarning(t("noDataToSave"));
      }
    } catch (error: any) {
      console.log(error);
    }
  };
  const findDifferences = (GC_Work: dtoGCWORK[], tmpGC_WORK: any[]) => {
    const gcWorkMap = new Map(GC_Work.map((item) => [item.id, item.cntrSeq]));

    return tmpGC_WORK.filter((tmpItem) => {
      const originalSeq = gcWorkMap.get(tmpItem.id);
      return originalSeq !== undefined && tmpItem.cntrSeq !== originalSeq;
    });
  };

  useEffect(() => {
    const handleSave = async () => {
      if (handeSaveProfile) {
        try {
          const dataDete = findDifferences(tmpGC_WORK, GC_WORK);
          const filteredArray = dataDete.map((item) => ({
            cntrNo: item.cntrNo,
            shipKey: shipData?.shipData?.shipKey,
            cntrClass: item.cntrClass,
            cntrSeq: item.cntrSeq,
          }));

          await saveSeq(filteredArray); // Wait for saveSeq to complete
          setTmp([]);
          showSuccess(t("saveProfileSuccess"));
          getBayDesign(); // Run after saveSeq completes
        } catch (error) {
          console.log(error);
        }
        setOnSaveProfile(false);
      }
    };

    handleSave();
  }, [
    handeSaveProfile,
    setOnSaveProfile,
    container20,
    container40,
    tmp,
    GC_WORK,
    tmpGC_WORK,
    getBayDesign,
    shipData?.shipData?.shipKey,
  ]);

  // console.log("40I", container40IncrementedData);
  // console.log("40D", container40DecrementedData);
  // console.log("20", savedContainer20);
  // console.log("40", savedContainer40);
  // console.log("40I", savedContainer40IncrementedData);
  // console.log("40D", savedContainer40DecrementedData);

  // console.log("GC", GC_WORK);
  // console.log("tmpGC_WORK", tmpGC_WORK);
  // console.log("container20", container20);
  // console.log("container40", container40);
  console.log("bayPairs", bayPairs);
  console.log("selectedBayEVEN", selectedBayEVEN);

  return (
    <div
      style={{
        overflowX: "auto",
        whiteSpace: "nowrap",
        width: "100%",
      }}
    >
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
                  <div className="modal-content-container  no-copy">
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
                                              backgroundColor:
                                                getBackgroundColor(
                                                  selectedBay,
                                                  key,
                                                  container20,
                                                  container40IncrementedData,
                                                  container40DecrementedData,
                                                  blockData,
                                                  selectedBlock,
                                                  temporarySelection
                                                ),
                                            }}
                                            onMouseDown={() =>
                                              handleDragStart(
                                                selectedBay,
                                                tierIndex,
                                                rowIndex,
                                                DECK
                                              )
                                            }
                                            onMouseUp={handleDragEnd}
                                            onMouseMove={() =>
                                              handleDragMove(
                                                selectedBay,
                                                tierIndex,
                                                rowIndex,
                                                DECK
                                              )
                                            } // Cập nhật vùng tạm khi kéo
                                            onContextMenu={(e) => {
                                              if (
                                                selectedAction === "Sequence"
                                              ) {
                                                handleRightClick(
                                                  e,
                                                  key,
                                                  selectedBay
                                                );
                                              }
                                            }} // Thêm sự kiện chuột phải
                                            onClick={(e) => {
                                              if (selectedAction === "Detail") {
                                                handleClickDetail(
                                                  e,
                                                  key,
                                                  selectedBay
                                                );
                                              }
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
                                              {container20.some(
                                                (item) =>
                                                  item.cBay === selectedBay &&
                                                  item.position === key
                                              ) ? (
                                                container20.map(
                                                  (item) =>
                                                    item.cBay === selectedBay &&
                                                    item.position === key && (
                                                      <>
                                                        <div
                                                          style={{
                                                            color: "#FFF",
                                                            position:
                                                              "absolute",
                                                            top: "0",
                                                            left: "2px",
                                                            fontWeight: "bold",
                                                            fontSize: "6px",
                                                            transformOrigin:
                                                              "left center",
                                                            zIndex: 1,
                                                          }}
                                                        >
                                                          FX{" "}
                                                          {item.weight
                                                            ? `/${item.weight}`
                                                            : ""}
                                                        </div>
                                                        <div
                                                          style={{
                                                            color: "black",
                                                            position:
                                                              "absolute",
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
                                                            position:
                                                              "absolute",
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
                                                            position:
                                                              "absolute",
                                                            bottom: "20px",
                                                            right: "10px",
                                                            fontSize: "8px",
                                                            transformOrigin:
                                                              "left center",
                                                          }}
                                                        >
                                                          {item.iCntRf ? (
                                                            <BsSnow2
                                                              size={10}
                                                              color="#82b3f3"
                                                            />
                                                          ) : (
                                                            ""
                                                          )}
                                                        </div>
                                                        <div
                                                          style={{
                                                            color: "black",
                                                            position:
                                                              "absolute",
                                                            bottom: "-5px",
                                                            right: "12px",
                                                            fontSize: "8px",
                                                            zIndex: 1,
                                                            transformOrigin:
                                                              "left center",
                                                          }}
                                                        >
                                                          {item.iCntDg ? (
                                                            <PiDiamondThin
                                                              size={48}
                                                              color="#000"
                                                            />
                                                          ) : (
                                                            ""
                                                          )}
                                                        </div>
                                                        <div
                                                          style={{
                                                            color: "black",
                                                            position:
                                                              "absolute",
                                                            bottom: "-2px",
                                                            right: "23px",
                                                            fontWeight: "bold",
                                                            fontSize: "10px",
                                                            zIndex: 1,
                                                            transformOrigin:
                                                              "left center",
                                                          }}
                                                        >
                                                          {item.isContOnJob ? (
                                                            <MdOutlineWorkHistory
                                                              size={12}
                                                              color="#000"
                                                            />
                                                          ) : (
                                                            ""
                                                          )}
                                                        </div>
                                                        <div
                                                          style={{
                                                            color: "black",
                                                            position:
                                                              "absolute",
                                                            top: "2px",
                                                            right: "30px",
                                                            fontWeight: "bold",
                                                            fontSize: "10px",
                                                            zIndex: 1,
                                                            transformOrigin:
                                                              "left center",
                                                          }}
                                                        >
                                                          {item.class}
                                                        </div>
                                                        <div
                                                          style={{
                                                            color: "black",
                                                            position:
                                                              "absolute",
                                                            top: "0px",
                                                            right: "-2px",
                                                            fontSize: "8px",
                                                            transformOrigin:
                                                              "left center",
                                                          }}
                                                        >
                                                          {item.iCnt45 ? (
                                                            <Image
                                                              src="/assets/image/45.png"
                                                              alt="En"
                                                              width={15}
                                                              height={13}
                                                            />
                                                          ) : (
                                                            ""
                                                          )}
                                                        </div>
                                                        <div
                                                          style={{
                                                            color: "black",
                                                            position:
                                                              "absolute",
                                                            top: "0px",
                                                            zIndex: 0,
                                                            left: "0px",
                                                            fontSize: "8px",
                                                            transformOrigin:
                                                              "left center",
                                                          }}
                                                        >
                                                          {item.iCntHc ? (
                                                            <Image
                                                              src="/assets/image/HC.png"
                                                              alt="En"
                                                              width={20}
                                                              height={12}
                                                            />
                                                          ) : (
                                                            ""
                                                          )}
                                                        </div>

                                                        <div
                                                          style={{
                                                            color: "black",
                                                            position:
                                                              "absolute",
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
                                                            position:
                                                              "absolute",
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
                                                            position:
                                                              "absolute",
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
                                                            position:
                                                              "absolute",
                                                            top: "32px",
                                                            right: "2px",
                                                            fontSize: "6px",
                                                            transformOrigin:
                                                              "left center",
                                                          }}
                                                        >
                                                          {item.nTlCnt}
                                                          {item.status}
                                                        </div>
                                                      </>
                                                    )
                                                )
                                              ) : container40IncrementedData.some(
                                                  (item) =>
                                                    item.cBay === selectedBay &&
                                                    item.position === key
                                                ) ? (
                                                container40IncrementedData.map(
                                                  (item) =>
                                                    item.cBay === selectedBay &&
                                                    item.position === key && (
                                                      <>
                                                        <div
                                                          style={{
                                                            color: "#FFF",
                                                            position:
                                                              "absolute",
                                                            top: "0",
                                                            left: "2px",
                                                            fontWeight: "bold",
                                                            fontSize: "6px",
                                                            transformOrigin:
                                                              "left center",
                                                            zIndex: 1,
                                                          }}
                                                        >
                                                          FX
                                                        </div>
                                                        <div
                                                          style={{
                                                            color: "black",
                                                            position:
                                                              "absolute",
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
                                                            position:
                                                              "absolute",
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
                                                            position:
                                                              "absolute",
                                                            bottom: "1px",
                                                            right: "25px",
                                                            fontSize: "8px",
                                                            transformOrigin:
                                                              "left center",
                                                          }}
                                                        >
                                                          {item.iCntRf ? (
                                                            <BsSnow2
                                                              size={10}
                                                              color="#82b3f3"
                                                            />
                                                          ) : (
                                                            ""
                                                          )}
                                                        </div>
                                                        <div
                                                          style={{
                                                            color: "black",
                                                            position:
                                                              "absolute",
                                                            bottom: "-5px",
                                                            right: "12px",
                                                            fontSize: "8px",
                                                            zIndex: 1,
                                                            transformOrigin:
                                                              "left center",
                                                          }}
                                                        >
                                                          {item.iCntDg ? (
                                                            <PiDiamondThin
                                                              size={48}
                                                              color="#000"
                                                            />
                                                          ) : (
                                                            ""
                                                          )}
                                                        </div>
                                                        <div
                                                          style={{
                                                            color: "black",
                                                            position:
                                                              "absolute",
                                                            top: "2px",
                                                            right: "30px",
                                                            fontWeight: "bold",
                                                            fontSize: "10px",
                                                            zIndex: 1,
                                                            transformOrigin:
                                                              "left center",
                                                          }}
                                                        >
                                                          {item.class}
                                                        </div>
                                                        <div
                                                          style={{
                                                            color: "black",
                                                            position:
                                                              "absolute",
                                                            bottom: "-2px",
                                                            right: "23px",
                                                            fontWeight: "bold",
                                                            fontSize: "10px",
                                                            zIndex: 1,
                                                            transformOrigin:
                                                              "left center",
                                                          }}
                                                        >
                                                          {item.isContOnJob ? (
                                                            <MdOutlineWorkHistory
                                                              size={12}
                                                              color="#000"
                                                            />
                                                          ) : (
                                                            ""
                                                          )}
                                                        </div>
                                                        <div
                                                          style={{
                                                            color: "black",
                                                            position:
                                                              "absolute",
                                                            top: "0px",
                                                            right: "-2px",
                                                            fontSize: "8px",
                                                            transformOrigin:
                                                              "left center",
                                                          }}
                                                        >
                                                          {item.iCnt45 ? (
                                                            <Image
                                                              src="/assets/image/45.png"
                                                              alt="En"
                                                              width={15}
                                                              height={13}
                                                            />
                                                          ) : (
                                                            ""
                                                          )}
                                                        </div>
                                                        <div
                                                          style={{
                                                            color: "black",
                                                            position:
                                                              "absolute",
                                                            top: "0px",
                                                            zIndex: 0,
                                                            left: "0px",
                                                            fontSize: "8px",
                                                            transformOrigin:
                                                              "left center",
                                                          }}
                                                        >
                                                          {item.iCntHc ? (
                                                            <Image
                                                              src="/assets/image/HC.png"
                                                              alt="En"
                                                              width={20}
                                                              height={12}
                                                            />
                                                          ) : (
                                                            ""
                                                          )}
                                                        </div>
                                                        <div
                                                          style={{
                                                            color: "black",
                                                            position:
                                                              "absolute",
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
                                                            position:
                                                              "absolute",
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
                                                            position:
                                                              "absolute",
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
                                                            position:
                                                              "absolute",
                                                            top: "32px",
                                                            right: "2px",
                                                            fontSize: "6px",
                                                            transformOrigin:
                                                              "left center",
                                                          }}
                                                        >
                                                          {item.nTlCnt}
                                                          {item.status}
                                                        </div>
                                                      </>
                                                    )
                                                )
                                              ) : container40DecrementedData.some(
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
                                                      transform:
                                                        "rotate(29deg)",
                                                      top: "0",
                                                      left: "0",
                                                      transformOrigin:
                                                        "left center",
                                                    }}
                                                  ></div>
                                                  {/* Đường chéo 2 */}
                                                  <div
                                                    style={{
                                                      position: "absolute",
                                                      width: "80px",
                                                      height: "2px",
                                                      backgroundColor: "gray",
                                                      transform:
                                                        "rotate(-29deg)",
                                                      top: "38px",
                                                      left: "0",
                                                      transformOrigin:
                                                        "left center",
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
                    <div className="modal-grid-horizontal nap">
                      {Array.from({ length: dataNap.tierNap }).map(
                        (_, tierIndex) => {
                          const selectedInTier = Array.from({
                            length: dataNap.rowNap,
                          })
                            .map((_, rowIndex) => {
                              const key = `${COVER}-${tierIndex}-${rowIndex}`;
                              return selectedDivsMap[selectedBay]?.has(key)
                                ? rowIndex
                                : -1;
                            })
                            .filter((index) => index !== -1);

                          const minSelected =
                            selectedInTier.length > 0
                              ? Math.min(...selectedInTier)
                              : -1;
                          const maxSelected =
                            selectedInTier.length > 0
                              ? Math.max(...selectedInTier)
                              : -1;

                          return (
                            <div key={tierIndex} className="tier">
                              {Array.from({ length: dataNap.rowNap }).map(
                                (_, rowIndex) => {
                                  const key = `${COVER}-${tierIndex}-${rowIndex}`;
                                  const isSelected =
                                    selectedDivsMap[selectedBay]?.has(key);
                                  if (
                                    !isSelected &&
                                    (minSelected === -1 ||
                                      rowIndex < minSelected ||
                                      rowIndex > maxSelected)
                                  ) {
                                    return (
                                      <div
                                        key={rowIndex}
                                        className="nap_ham"
                                        style={{ display: "none" }}
                                      ></div>
                                    );
                                  }

                                  return (
                                    <div
                                      key={rowIndex}
                                      className={`nap_ham ${
                                        isSelected ? "selected" : "unselected"
                                      }`}
                                    ></div>
                                  );
                                }
                              )}
                            </div>
                          );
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
                                      dataBay.find(
                                        (b) => b.bayAmount === selectedBay
                                      )?.maxHoldTier || 0,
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
                                            container20,
                                            container40IncrementedData,
                                            container40DecrementedData,
                                            blockData,
                                            selectedBlock,
                                            temporarySelection
                                          ),
                                        }}
                                        onMouseDown={() =>
                                          handleDragStart(
                                            selectedBay,
                                            tierIndex,
                                            rowIndex,
                                            HOLD
                                          )
                                        }
                                        onContextMenu={(e) => {
                                          if (selectedAction === "Sequence") {
                                            handleRightClick(
                                              e,
                                              key,
                                              selectedBay
                                            );
                                          }
                                        }}
                                        onMouseUp={handleDragEnd}
                                        onClick={(e) => {
                                          if (selectedAction === "Detail") {
                                            handleClickDetail(
                                              e,
                                              key,
                                              selectedBay
                                            );
                                          }
                                        }}
                                        onMouseMove={() =>
                                          handleDragMove(
                                            selectedBay,
                                            tierIndex,
                                            rowIndex,
                                            HOLD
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
                                        <div
                                          style={{
                                            position: "relative",
                                            width: "100%",
                                            height: "100%",
                                          }}
                                        >
                                          {container20.some(
                                            (item) =>
                                              item.cBay === selectedBay &&
                                              item.position === key
                                          ) ? (
                                            container20.map(
                                              (item) =>
                                                item.cBay === selectedBay &&
                                                item.position === key && (
                                                  <>
                                                    <div
                                                      style={{
                                                        color: "#FFF",
                                                        position: "absolute",
                                                        top: "0",
                                                        left: "2px",
                                                        fontWeight: "bold",
                                                        fontSize: "6px",
                                                        transformOrigin:
                                                          "left center",
                                                        zIndex: 1,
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
                                                        bottom: "1px",
                                                        right: "25px",
                                                        fontSize: "8px",
                                                        transformOrigin:
                                                          "left center",
                                                      }}
                                                    >
                                                      {item.iCntRf ? (
                                                        <BsSnow2
                                                          size={10}
                                                          color="#82b3f3"
                                                        />
                                                      ) : (
                                                        ""
                                                      )}
                                                    </div>
                                                    <div
                                                      style={{
                                                        color: "black",
                                                        position: "absolute",
                                                        bottom: "-5px",
                                                        right: "12px",
                                                        fontSize: "8px",
                                                        zIndex: 1,
                                                        transformOrigin:
                                                          "left center",
                                                      }}
                                                    >
                                                      {item.iCntDg ? (
                                                        <PiDiamondThin
                                                          size={48}
                                                          color="#000"
                                                        />
                                                      ) : (
                                                        ""
                                                      )}
                                                    </div>
                                                    <div
                                                      style={{
                                                        color: "black",
                                                        position: "absolute",
                                                        top: "2px",
                                                        right: "30px",
                                                        fontWeight: "bold",
                                                        fontSize: "10px",
                                                        zIndex: 1,
                                                        transformOrigin:
                                                          "left center",
                                                      }}
                                                    >
                                                      {item.class}
                                                    </div>
                                                    <div
                                                      style={{
                                                        color: "black",
                                                        position: "absolute",
                                                        top: "0px",
                                                        right: "-2px",
                                                        fontSize: "8px",
                                                        transformOrigin:
                                                          "left center",
                                                      }}
                                                    >
                                                      {item.iCnt45 ? (
                                                        <Image
                                                          src="/assets/image/45.png"
                                                          alt="En"
                                                          width={15}
                                                          height={13}
                                                        />
                                                      ) : (
                                                        ""
                                                      )}
                                                    </div>
                                                    <div
                                                      style={{
                                                        color: "black",
                                                        position: "absolute",
                                                        top: "0px",
                                                        zIndex: 0,
                                                        left: "0px",
                                                        fontSize: "8px",
                                                        transformOrigin:
                                                          "left center",
                                                      }}
                                                    >
                                                      {item.iCntHc ? (
                                                        <Image
                                                          src="/assets/image/HC.png"
                                                          alt="En"
                                                          width={20}
                                                          height={12}
                                                        />
                                                      ) : (
                                                        ""
                                                      )}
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
                                                      {item.nTlCnt}
                                                      {item.status}
                                                    </div>
                                                    <div
                                                      style={{
                                                        color: "black",
                                                        position: "absolute",
                                                        bottom: "-2px",
                                                        right: "23px",
                                                        fontWeight: "bold",
                                                        fontSize: "10px",
                                                        zIndex: 1,
                                                        transformOrigin:
                                                          "left center",
                                                      }}
                                                    >
                                                      {item.isContOnJob ? (
                                                        <MdOutlineWorkHistory
                                                          size={12}
                                                          color="#000"
                                                        />
                                                      ) : (
                                                        ""
                                                      )}
                                                    </div>
                                                  </>
                                                )
                                            )
                                          ) : container40IncrementedData.some(
                                              (item) =>
                                                item.cBay === selectedBay &&
                                                item.position === key
                                            ) ? (
                                            container40IncrementedData.map(
                                              (item) =>
                                                item.cBay === selectedBay &&
                                                item.position === key && (
                                                  <>
                                                    <div
                                                      style={{
                                                        color: "#FFF",
                                                        position: "absolute",
                                                        top: "0",
                                                        left: "2px",
                                                        fontWeight: "bold",
                                                        fontSize: "6px",
                                                        transformOrigin:
                                                          "left center",
                                                        zIndex: 1,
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
                                                        bottom: "1px",
                                                        right: "25px",
                                                        fontSize: "8px",
                                                        transformOrigin:
                                                          "left center",
                                                      }}
                                                    >
                                                      {item.iCntRf ? (
                                                        <BsSnow2
                                                          size={10}
                                                          color="#82b3f3"
                                                        />
                                                      ) : (
                                                        ""
                                                      )}
                                                    </div>
                                                    <div
                                                      style={{
                                                        color: "black",
                                                        position: "absolute",
                                                        bottom: "-5px",
                                                        right: "12px",
                                                        fontSize: "8px",
                                                        zIndex: 1,
                                                        transformOrigin:
                                                          "left center",
                                                      }}
                                                    >
                                                      {item.iCntDg ? (
                                                        <PiDiamondThin
                                                          size={48}
                                                          color="#000"
                                                        />
                                                      ) : (
                                                        ""
                                                      )}
                                                    </div>
                                                    <div
                                                      style={{
                                                        color: "black",
                                                        position: "absolute",
                                                        top: "2px",
                                                        right: "30px",
                                                        fontWeight: "bold",
                                                        fontSize: "10px",
                                                        zIndex: 1,
                                                        transformOrigin:
                                                          "left center",
                                                      }}
                                                    >
                                                      {item.class}
                                                    </div>
                                                    <div
                                                      style={{
                                                        color: "black",
                                                        position: "absolute",
                                                        top: "0px",
                                                        right: "-2px",
                                                        fontSize: "8px",
                                                        transformOrigin:
                                                          "left center",
                                                      }}
                                                    >
                                                      {item.iCnt45 ? (
                                                        <Image
                                                          src="/assets/image/45.png"
                                                          alt="En"
                                                          width={15}
                                                          height={13}
                                                        />
                                                      ) : (
                                                        ""
                                                      )}
                                                    </div>
                                                    <div
                                                      style={{
                                                        color: "black",
                                                        position: "absolute",
                                                        top: "0px",
                                                        zIndex: 0,
                                                        left: "0px",
                                                        fontSize: "8px",
                                                        transformOrigin:
                                                          "left center",
                                                      }}
                                                    >
                                                      {item.iCntHc ? (
                                                        <Image
                                                          src="/assets/image/HC.png"
                                                          alt="En"
                                                          width={20}
                                                          height={12}
                                                        />
                                                      ) : (
                                                        ""
                                                      )}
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
                                                      {item.nTlCnt}
                                                      {item.status}
                                                    </div>
                                                    <div
                                                      style={{
                                                        color: "black",
                                                        position: "absolute",
                                                        bottom: "-2px",
                                                        right: "23px",
                                                        fontWeight: "bold",
                                                        fontSize: "10px",
                                                        zIndex: 1,
                                                        transformOrigin:
                                                          "left center",
                                                      }}
                                                    >
                                                      {item.isContOnJob ? (
                                                        <MdOutlineWorkHistory
                                                          size={12}
                                                          color="#000"
                                                        />
                                                      ) : (
                                                        ""
                                                      )}
                                                    </div>
                                                  </>
                                                )
                                            )
                                          ) : container40DecrementedData.some(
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
                                                  transformOrigin:
                                                    "left center",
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
                                                  transformOrigin:
                                                    "left center",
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
                            }
                          )}
                        </div>
                        <div
                          className="row-ham"
                          style={{
                            marginBottom: `${
                              28 * 1.64 * getHamHeightDifference(selectedBay)
                            }px`,
                          }}
                        >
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
      {contextMenuVisible && contextMenuPosition && (
        <Dropdown
          overlay={menu}
          open={contextMenuVisible}
          trigger={["contextMenu"]}
          onOpenChange={(visible) => setContextMenuVisible(visible)}
          overlayStyle={{
            position: "absolute",
            left: contextMenuPosition.x,
            top: contextMenuPosition.y,
            zIndex: 1000,
          }}
        >
          {/* Trigger hợp lệ */}
          <div
            style={{
              width: "1px",
              height: "1px",
              position: "absolute",
              left: contextMenuPosition.x,
              top: contextMenuPosition.y,
            }}
          />
        </Dropdown>
      )}
      {contextMenuPosition && formVisible && (
        <Dropdown
          overlay={formVisible ? formContent : menu}
          open={contextMenuVisible || formVisible}
          trigger={["contextMenu"]}
          onOpenChange={(visible) => {
            if (!visible) {
              setContextMenuVisible(false);
              setFormVisible(false);
            }
          }}
          overlayStyle={{
            position: "absolute",
            left: contextMenuPosition.x,
            top: contextMenuPosition.y,
            zIndex: 1000,
          }}
        >
          {/* Trigger invisible */}
          <div
            style={{
              width: "1px",
              height: "1px",
              position: "absolute",
              left: contextMenuPosition.x,
              top: contextMenuPosition.y,
            }}
          />
        </Dropdown>
      )}
    </div>
  );
};

export default BayContainer;
