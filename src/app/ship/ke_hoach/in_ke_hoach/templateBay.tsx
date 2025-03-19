/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CustomPinnedRowRenderer from "@/app/rp/thiet_bi/san_luong_co_gioi/CustomPinnedRowRenderer";
import AgGridComponent from "@/components/basicUI/cTableAG";
import {
  saveContainer20,
  saveContainer40,
  saveContainer40DecrementedData,
  saveContainer40IncrementedData,
} from "@/lib/store/slices/bayDataGCSlice";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import { BayDesign } from "@/model/enums";
import { dtoGCWORK } from "@/model/ship/ke-hoach/GC_WORK";
import { BayData, ShipDataPrint } from "@/model/ship/ship-definition/shipInfo";
import {
  getBayDesignByShipCD,
  getGCWORKDo,
  getShipDesign,
} from "@/services/ship-planning/api";
import { getProcessedBayData } from "@/utils/client/om/processBayData";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Col, Row } from "antd";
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
import { getBackgroundColor } from "../ke_hoach_xep_container/getBackgroundColor";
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

const data = { row: 24, tier: 17 };
const dataNap = { rowNap: 118, tierNap: 2 };
interface BlockData {
  portCD: string;
  backColor: string;
  foreColor?: string;
}

interface BayContainerProps {
  blockData: BlockData[];
  pod?: string;
  selectedColor?: boolean;
  dataPrint: string[];
}

const TemplateBay = React.forwardRef<HTMLDivElement, BayContainerProps>(
  ({ blockData, pod, selectedColor, dataPrint }, ref) => {
    const dispatch = useDispatch();
    const gridRef = useRef<AgGridReact>(null);
    const { DECK, COVER, HOLD } = BayDesign;
    const [dataBay, setDataBay] = useState<BayData[]>([]);
    const [GC_WORK, setGC_WORK] = useState<dtoGCWORK[]>([]);
    const [printValue, setPrintValue] = useState<ShipDataPrint[]>([]);
    console.log(printValue);

    const [selectedBay, setSelectedBay] = useState<string[]>([]);
    const [selectedBayEVEN, setSelectedBayEVEN] = useState<string[]>([]);
    const shipData = useSelector(selectShipData);
    useEffect(() => {
      if (
        Array.isArray(dataPrint) &&
        dataPrint.every((item) => typeof item === "object")
      ) {
        setPrintValue(dataPrint as ShipDataPrint[]);
      }
    }, [dataPrint]);

    // Tòa độ của tất cả bay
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
    // Chuyển danh sách thành object để truy xuất nhanh hơn
    const portStyles: Record<string, { backgroundColor: string }> =
      blockData.reduce((acc, item) => {
        acc[item.portCD] = { backgroundColor: item.backColor };
        return acc;
      }, {} as Record<string, { backgroundColor: string }>);

    // Hàm kiểm tra độ sáng của màu HEX để chọn màu chữ đen hoặc trắng
    const getContrastColor = (hex: string | undefined): string => {
      if (!hex) return "#000000"; // Mặc định chữ đen nếu không có màu nền

      // Chuyển HEX thành RGB
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);

      // Tính độ sáng theo công thức chuẩn (luminance)
      const brightness = (r * 299 + g * 587 + b * 114) / 1000;

      // Nếu màu sáng -> chữ đen, nếu màu tối -> chữ trắng
      return brightness > 128 ? "#000000" : "#FFFFFF";
    };

    const columnDefs: ColDef[] = useMemo(
      () => [
        {
          field: "port",
          headerName: "Port",
          cellStyle: (params) => {
            const style = portStyles[params.value] || {};
            return {
              backgroundColor: style.backgroundColor || "transparent",
              color: getContrastColor(style.backgroundColor), // Tự động chọn màu chữ
              fontWeight: "bold",
              WebkitPrintColorAdjust: "exact",
              printColorAdjust: "exact",
              colorAdjust: "exact",
            };
          },
        },
        {
          field: "20F",
          headerName: "20F",
          cellStyle: (params) => {
            const style = portStyles[params.data?.port] || {};
            return {
              backgroundColor: style.backgroundColor || "transparent",
              color: getContrastColor(style.backgroundColor), // Tự động chọn màu chữ
              fontWeight: "bold",
              WebkitPrintColorAdjust: "exact",
              printColorAdjust: "exact",
              colorAdjust: "exact",
            };
          },
        },
        {
          field: "20E",
          headerName: "20E",
          cellStyle: (params) => {
            const style = portStyles[params.data?.port] || {};
            return {
              backgroundColor: style.backgroundColor || "transparent",
              color: getContrastColor(style.backgroundColor), // Tự động chọn màu chữ
              fontWeight: "bold",
              WebkitPrintColorAdjust: "exact",
              printColorAdjust: "exact",
              colorAdjust: "exact",
            };
          },
        },
        {
          field: "40F",
          headerName: "20F",
          cellStyle: (params) => {
            const style = portStyles[params.data?.port] || {};
            return {
              backgroundColor: style.backgroundColor || "transparent",
              color: getContrastColor(style.backgroundColor), // Tự động chọn màu chữ
              fontWeight: "bold",
              WebkitPrintColorAdjust: "exact",
              printColorAdjust: "exact",
              colorAdjust: "exact",
            };
          },
        },
        {
          field: "40E",
          headerName: "20E",
          cellStyle: (params) => {
            const style = portStyles[params.data?.port] || {};
            return {
              backgroundColor: style.backgroundColor || "transparent",
              color: getContrastColor(style.backgroundColor), // Tự động chọn màu chữ
              fontWeight: "bold",
              WebkitPrintColorAdjust: "exact",
              printColorAdjust: "exact",
              colorAdjust: "exact",
            };
          },
        },
        {
          field: "TTL",
          headerName: "TTL",
          cellStyle: (params) => {
            const style = portStyles[params.data?.port] || {};
            return {
              backgroundColor: style.backgroundColor || "transparent",
              color: getContrastColor(style.backgroundColor), // Tự động chọn màu chữ
              fontWeight: "bold",
              WebkitPrintColorAdjust: "exact",
              printColorAdjust: "exact",
              colorAdjust: "exact",
            };
          },
        },
      ],
      [portStyles] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
    );
    const columnDefsPOD = [
      {
        headerName: "POD",
        field: "pod",
        width: 84,
      },
      {
        headerName: "Full", //Hàng
        children: [
          {
            headerName: "20'",
            field: "haimuoi",
            cellRenderer: (params: any) => {
              // Only merge for TEUs row
              if (params.data.pod === "TEUs") {
                return params.data.haimuoi;
              }
              // For other rows, show both values normally
              return `${params.data.haimuoi}`;
            },
            cellStyle: {
              textAlign: "center",
            },
            colSpan: (params: any) => {
              // Use colSpan 2 for TEUs row to merge cells
              return params.data.pod === "TEUs" ? 2 : 1;
            },
          },
          {
            headerName: "40'",
            field: "bonmuoi",
            cellStyle: {
              textAlign: "center",
            },
            hide: false, // Keep column visible but it will be merged for TEUs row
          },
        ],
      },
      {
        headerName: "RF", //Hàng
        children: [
          {
            headerName: "20'",
            field: "haimuoiRf",
            cellRenderer: (params: any) => {
              if (params.data.pod === "TEUs") {
                return params.data.haimuoiRf;
              }
              return `${params.data.haimuoiRf}`;
            },
            cellStyle: {
              textAlign: "center",
            },
            colSpan: (params: any) => {
              return params.data.pod === "TEUs" ? 2 : 1;
            },
          },
          {
            headerName: "40'",
            field: "bonmuoiRf",
            cellStyle: {
              textAlign: "center",
            },
            hide: false,
          },
        ],
      },
      {
        headerName: "MTY", //Hàng
        children: [
          {
            headerName: "20'",
            field: "haimuoiMty",
            cellRenderer: (params: any) => {
              if (params.data.pod === "TEUs") {
                return params.data.haimuoiMty;
              }
              return `${params.data.haimuoiMty}`;
            },
            cellStyle: {
              textAlign: "center",
            },
            colSpan: (params: any) => {
              return params.data.pod === "TEUs" ? 2 : 1;
            },
          },
          {
            headerName: "40'",
            field: "bonmuoiMty",
            cellStyle: {
              textAlign: "center",
            },
            hide: false,
          },
        ],
      },
      {
        headerName: "TTL",
        field: "ttl",
        cellRendererSelector: (params: any) => {
          if (params.node.rowPinned) {
            return {
              component: CustomPinnedRowRenderer,
              params: {
                style: { color: "#5577CC" },
              },
            };
          }
          return undefined;
        },
      },
    ];
    const [rowDataPOD] = useState([
      {
        pod: "HCM",
        haimuoi: 10,
        bonmuoi: 20,
        haimuoiRf: 5,
        bonmuoiRf: 10,
        haimuoiMty: 3,
        bonmuoiMty: 6,
        ttl: 54,
      },
      {
        pod: "DN",
        haimuoi: 8,
        bonmuoi: 16,
        haimuoiRf: 4,
        bonmuoiRf: 9,
        haimuoiMty: 2,
        bonmuoiMty: 5,
        ttl: 44,
      },
      {
        pod: "HP",
        haimuoi: 12,
        bonmuoi: 25,
        haimuoiRf: 6,
        bonmuoiRf: 12,
        haimuoiMty: 4,
        bonmuoiMty: 8,
        ttl: 67,
      },
      {
        pod: "Total",
        haimuoi: 10 + 8 + 12, // Tổng các giá trị từ các dòng trên
        bonmuoi: 20 + 16 + 25,
        haimuoiRf: 5 + 4 + 6,
        bonmuoiRf: 10 + 9 + 12,
        haimuoiMty: 3 + 2 + 4,
        bonmuoiMty: 6 + 5 + 8,
        ttl: 54 + 44 + 67,
        pinned: "bottom", // Đánh dấu là dòng tổng
      },
      {
        pod: "TEUs",
        haimuoi: 10 + 8 + 12 + 20 + 16 + 25, // Tổng các giá trị từ các dòng trên
        bonmuoi: null,
        haimuoiRf: 5 + 4 + 6 + 10 + 9 + 12,
        bonmuoiRf: null,
        haimuoiMty: 3 + 2 + 4 + 6 + 5 + 8,
        bonmuoiMty: null,
        ttl: null,
        pinned: "bottom", // Đánh dấu là dòng tổng
      },
    ]);
    // Khai báo state cho rowData
    const [rowData] = useState([
      { port: "MMK", "20F": 10, "20E": 15, "40F": 20, "40E": 25, TTL: 70 },
      { port: "IDJKT", "20F": 5, "20E": 10, "40F": 15, "40E": 20, TTL: 50 },
      { port: "VNHAP", "20F": 8, "20E": 12, "40F": 18, "40E": 22, TTL: 60 },
      { port: "SGSIN", "20F": 3, "20E": 7, "40F": 12, "40E": 17, TTL: 39 },
      { port: "TỔNG", "20F": 26, "20E": 44, "40F": 65, "40E": 84, TTL: 219 },
    ]);
    // Block
    const block = (title: string, bgcolor: string, color?: string) => {
      return (
        <div
          style={{
            width: "150px",
            display: "flex",
            alignItems: "center",
            padding: "5px 0px",
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              backgroundColor: bgcolor,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "bold",
              color: color || "black",
              border: "1.4px solid black",
              WebkitPrintColorAdjust: "exact",
              printColorAdjust: "exact",
              colorAdjust: "exact",
            }}
          ></div>
          <p
            style={{
              fontWeight: "bold",
              fontSize: "15px",
              paddingLeft: "10px",
            }}
          >
            {title}
          </p>
        </div>
      );
    };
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
      const res = await getBayDesignByShipCD(shipData.shipData.shipCD);
      setBayDesign(res.data.data);
      const response = await getShipDesign(shipData.shipData?.shipCD || "");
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
      const resGC = await getGCWORKDo(searchFilter);

      setGC_WORK(resGC.data.data);
      setPrintValue(
        res.data.data.map((item: ShipDataPrint) => ({
          ...item,
          poDischarge: item.podischarge ?? "", // Default poDischarge to an empty string
        }))
      );
    };
    useEffect(() => {
      getBayDesign();
    }, [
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
      const uniqueBays = Array.from(
        new Set(allBayData.map((item) => item.cBay))
      );
      // Create an order map based on dataBay
      const bayOrderMap = dataBay.reduce((acc, { bayAmount }, index) => {
        acc[bayAmount] = index;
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

    const baysEven = new Set(
      bayPairs.map((pair) => pair[1]) // Take the second item of each pair
    );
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
                poDischarge:
                  pod === "pod"
                    ? poDischarge ?? ""
                    : pod === "pol"
                    ? poLoading ?? ""
                    : pod === "finalPod"
                    ? fpoDischarge ?? ""
                    : "", // Đảm bảo poDischarge luôn là string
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
    }, [allBayDataGC, pod]); // Chạy lại nếu GC_WORK hoặc allBayDataGC thay đổi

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
    // console.log("40I", container40IncrementedData);
    // console.log("40D", container40DecrementedData);
    // console.log("20", savedContainer20);
    // console.log("40", savedContainer40);
    // console.log("40I", savedContainer40IncrementedData);
    // console.log("40D", savedContainer40DecrementedData);

    // console.log("GC", GC_WORK);
    // console.log("tmpGC_WORK", tmpGC_WORK);

    return (
      <div ref={ref} className="print-container">
        <div>
          <div
            style={{
              width: "717px",
              display: "inline-block",
              padding: "8px",
              marginRight: "16px",
              boxSizing: "border-box",
              // textAlign: "center",
            }}
          >
            {selectedColor ? (
              <>
                {" "}
                {/* Information */}
                <Row style={{ marginBottom: 20 }}>
                  <Col style={{ fontSize: "10px " }}>
                    {block("N/A", "#FFFF", "#000")}
                  </Col>
                  {blockData.map(({ portCD, backColor }) => (
                    <Col key={portCD}>{block(portCD, backColor)}</Col>
                  ))}
                </Row>
              </>
            ) : (
              ""
            )}
            {pod === "pol" ? (
              <>
                {" "}
                {/* POL */}
                <AgGridComponent
                  rowData={rowData}
                  columnDefs={columnDefs}
                  maxRowsVisible={22}
                  columnFlex={1}
                  gridRef={gridRef}
                  showSTT={false}
                  enableFilter={false}
                  getRowStyle={(params: any) => {
                    if (params.data.port === "TỔNG") {
                      return {
                        color: "red",
                        fontWeight: "bold",
                        fontSize: "25px",
                        // backgroundImage: "url('/assets/image/bg.png')",
                      }; // Gán lớp CSS cho dòng "TỔNG"
                    }
                    return {};
                  }}
                />
              </>
            ) : (
              ""
            )}
            {pod === "pod" ? (
              <>
                {" "}
                {/* POL */}
                <AgGridComponent
                  rowData={rowDataPOD}
                  columnDefs={columnDefsPOD}
                  maxRowsVisible={22}
                  columnFlex={1}
                  enableFilter={false}
                  headerHeight={50}
                  gridRef={gridRef}
                  showSTT={false}
                  getRowStyle={(params: any) => {
                    if (
                      params.data.pod === "Total" ||
                      params.data.pod === "TEUs"
                    ) {
                      return {
                        color: "red",
                        fontWeight: "bold",
                        fontSize: "20px",
                        // backgroundImage: "url('/assets/image/bg.png')",
                      }; // Gán lớp CSS cho dòng "TỔNG"
                    }
                    return {};
                  }}
                />
              </>
            ) : (
              ""
            )}
          </div>
          {bayPairs.map((selectedBay, colIndex) => (
            <div
              key={colIndex}
              style={{
                width: "717px",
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

                                  if (!tierHasSelectedOrBlockedCells)
                                    return null;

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
                                            blockedDivsMap[selectedBay]?.has(
                                              key
                                            );
                                          const isDanger =
                                            dangeredDivsMap[selectedBay]?.has(
                                              key
                                            );
                                          const isHigh =
                                            highedDivsMap[selectedBay]?.has(
                                              key
                                            );
                                          const isSnow =
                                            snowedDivsMap[selectedBay]?.has(
                                              key
                                            );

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
                                                selectedDivsMap[
                                                  selectedBay
                                                ]?.has(key) ||
                                                blockedDivsMap[
                                                  selectedBay
                                                ]?.has(key) ||
                                                dangeredDivsMap[
                                                  selectedBay
                                                ]?.has(key) ||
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
                                                    blockData
                                                  ),
                                                WebkitPrintColorAdjust: "exact",
                                                printColorAdjust: "exact",
                                                colorAdjust: "exact",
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
                                                      item.cBay ===
                                                        selectedBay &&
                                                      item.position === key && (
                                                        <>
                                                          <div
                                                            style={{
                                                              color: "#FFF",
                                                              position:
                                                                "absolute",
                                                              top: "0",
                                                              left: "2px",
                                                              fontWeight:
                                                                "bold",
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
                                                              fontWeight:
                                                                "bold",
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
                                                              top: "2px",
                                                              right: "30px",
                                                              fontWeight:
                                                                "bold",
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
                                                      item.cBay ===
                                                        selectedBay &&
                                                      item.position === key
                                                  ) ? (
                                                  container40IncrementedData.map(
                                                    (item) =>
                                                      item.cBay ===
                                                        selectedBay &&
                                                      item.position === key && (
                                                        <>
                                                          <div
                                                            style={{
                                                              color: "#FFF",
                                                              position:
                                                                "absolute",
                                                              top: "0",
                                                              left: "2px",
                                                              fontWeight:
                                                                "bold",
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
                                                              fontWeight:
                                                                "bold",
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
                                                              fontWeight:
                                                                "bold",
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
                                                ) : container40DecrementedData.some(
                                                    (item) =>
                                                      item.cBay ===
                                                        selectedBay &&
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
                                                      className="diagonal-line diagonal-line-1"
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
                                                      className="diagonal-line diagonal-line-2"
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
                      <div className="modal-grid-horizontal nap__ham">
                        {Array.from({ length: dataNap.rowNap }).map(
                          (_, rowIndex) => {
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
                                key={`${COVER}-row-${rowIndex}`}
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
                                const rowHasSelectedOrBlockedCells = Array.from(
                                  {
                                    length: data.tier,
                                  }
                                ).some((_, tierIndex) => {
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
                                              blockData
                                            ),
                                            WebkitPrintColorAdjust: "exact",
                                            printColorAdjust: "exact",
                                            colorAdjust: "exact",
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
                                                  className="diagonal-line diagonal-line-1"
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
                                                  className="diagonal-line diagonal-line-2"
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
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }
);

export default TemplateBay;
TemplateBay.displayName = "TemplateBay";
