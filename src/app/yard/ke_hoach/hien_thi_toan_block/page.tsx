/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { LuSquareMousePointer } from "react-icons/lu";
import { Col, Row, Spin } from "antd";
import { ColorPicker } from "antd";
import { SlSizeActual } from "react-icons/sl";
import Image from "next/image";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ColorPickerProps, GetProp } from "antd";
import YBayDetail from "./YBayDetail";
import "./index.scss";
import Draggable, { DraggableData, DraggableEvent } from "react-draggable";
import Cbutton from "@/components/basicUI/Cbutton";
import { BlockData, ContainerData } from "@/model/yard/ke-hoach/blockdata";
import {
  geBlockAllData,
  geBlockDetail,
  blockCoordinate,
  areaCoordinate,
} from "@/services/yard/api";

interface AreaData {
  id: string;
  x: number;
  y: number;
  deg: number;
}
import JobTable from "./JobTable";
import { TiDeleteOutline } from "react-icons/ti";
import { showError } from "@/hooks/useNotification";

type Color = Extract<
  GetProp<ColorPickerProps, "value">,
  string | { cleared: any }
>;

const sizeMedium = {
  nameDisplay: "block",
  nameFontSize: "25px",
  gridTiersGap: "10px",
  gridTiersMarginBottom: "10px",
  gridCellBorder: "1px solid var(--border-color)",
  gridCellsWidth: "60px",
  gridCellHeight: "60px",
  rowLabelWidth: "60px",
  gridTiersDisplay: "flex",
  gridRowDisplay: "flex",
  type: "sizeMedium",
};

const sizeLarge = {
  nameDisplay: "block",
  nameFontSize: "35px",
  gridTiersGap: "50px",
  gridTiersMarginBottom: "25px",
  gridCellBorder: "1px solid var(--border-color)",
  gridCellsWidth: "100px",
  gridCellHeight: "100px",
  rowLabelWidth: "100px",
  gridTiersDisplay: "flex",
  gridRowDisplay: "flex",
  type: "sizeLarge",
};

const sizeSmall = {
  nameDisplay: "none",
  nameFontSize: "25px",
  gridTiersGap: "5px",
  gridTiersMarginBottom: "25px",
  gridCellsWidth: "10px",
  gridCellHeight: "10px",
  gridCellBorder: "0px solid var(--border-color)",
  rowLabelWidth: "10px",
  gridTiersDisplay: "none",
  gridRowDisplay: "none",
  type: "sizeSmall",
};

const dataDetail2: ContainerData[] = [
  {
    id: "3803",
    cntrNo: "NTAU0000002",
    cntrClass: "1",
    cmStatus: "O",
    block: "A3",
    cArea: null,
    bay: "05",
    row: "03",
    tier: "2",
    position: "A3-05-03-2",
    oprCd: "HAC",
    isoSztp: "20DC",
    status: "F",
    vesselInfo: "HABL/2023/0010",
    imExVoy: "HABL20230922043825",
    portCd: "VNDAD",
    pod: "",
    fpod: "",
    cargoType: "",
    weight: "1.0",
    cmdCd: "214",
    dateIn: "2023-10-11 09:44:40.103",
    ngayTonBai: "",
    cusCd: "",
    temperature: "",
    classUnno: "",
    oog: "",
    jobStatus: "A",
  },
  {
    id: "912",
    cntrNo: "HLBU3336251",
    cntrClass: "1",
    cmStatus: "S",
    block: "A3",
    cArea: null,
    bay: "06",
    row: "04",
    tier: "1",
    position: "A3-06-04-1",
    oprCd: "HAL",
    isoSztp: "40HC",
    status: "F",
    vesselInfo: "HAWT/2023/0005",
    imExVoy: "HAWT20230905090742",
    portCd: "HKHKG",
    pod: "",
    fpod: "",
    cargoType: "",
    weight: "30.11",
    cmdCd: "SOBE",
    dateIn: "2023-09-26 21:57:29.427",
    ngayTonBai: "",
    cusCd: "KHL26568",
    temperature: "",
    classUnno: "",
    oog: "",
    jobStatus: "B",
  },
  {
    id: "1530",
    cntrNo: "TCNU8709364",
    cntrClass: "1",
    cmStatus: "S",
    block: "A3",
    cArea: null,
    bay: "06",
    row: "02",
    tier: "1",
    position: "A3-06-02-1",
    oprCd: "HAC",
    isoSztp: "40HC",
    status: "F",
    vesselInfo: "HALI/2023/0022",
    imExVoy: "HALI20230915222950",
    portCd: "VNSGN",
    pod: "",
    fpod: "",
    cargoType: "",
    weight: "22.32",
    cmdCd: "THEPTICHE",
    dateIn: "2023-09-28 21:28:53.953",
    ngayTonBai: "",
    cusCd: "0108111428",
    temperature: "",
    classUnno: "",
    oog: "",
    jobStatus: "A",
  },
  {
    id: "1646",
    cntrNo: "HLBU1133548",
    cntrClass: "1",
    cmStatus: "S",
    block: "A3",
    cArea: null,
    bay: "06",
    row: "01",
    tier: "2",
    position: "A3-06-01-2",
    oprCd: "HAL",
    isoSztp: "40DC",
    status: "F",
    vesselInfo: "HAWT/2023/0005",
    imExVoy: "HAWT20230905090742",
    portCd: "HKHKG",
    pod: "",
    fpod: "",
    cargoType: "",
    weight: "30.24",
    cmdCd: "SOBE",
    dateIn: "2023-09-26 22:00:23.130",
    ngayTonBai: "",
    cusCd: "KHL26568",
    temperature: "",
    classUnno: "",
    oog: "",
  },
  {
    id: "2280",
    cntrNo: "CAIU9616030",
    cntrClass: "1",
    cmStatus: "S",
    block: "A3",
    cArea: null,
    bay: "06",
    row: "03",
    tier: "1",
    position: "A3-06-03-1",
    oprCd: "SOC",
    isoSztp: "40HC",
    status: "F",
    vesselInfo: "HALI/2023/0021",
    imExVoy: "HALI20230905080642",
    portCd: "VNSGN",
    pod: "",
    fpod: "",
    cargoType: "",
    weight: "28.0",
    cmdCd: "BOGI",
    dateIn: "2023-09-21 15:44:57.120",
    ngayTonBai: "",
    cusCd: "0106812107",
    temperature: "",
    classUnno: "",
    oog: "",
  },
  {
    id: "2746",
    cntrNo: "SEGU5473807",
    cntrClass: "1",
    cmStatus: "S",
    block: "A3",
    cArea: null,
    bay: "06",
    row: "02",
    tier: "2",
    position: "A3-06-02-2",
    oprCd: "DYS",
    isoSztp: "40HC",
    status: "F",
    vesselInfo: "DYTR/2023/0017",
    imExVoy: "DYTR20230824013330",
    portCd: "KRKAN",
    pod: "",
    fpod: "",
    cargoType: "",
    weight: "25.3",
    cmdCd: "SAC",
    dateIn: "2023-09-20 01:52:29.053",
    ngayTonBai: "",
    cusCd: "KH20210222084849",
    temperature: "",
    classUnno: "",
    oog: "",
  },
  {
    id: "2216",
    cntrNo: "HLXU8557756",
    cntrClass: "1",
    cmStatus: "S",
    block: "A3",
    cArea: null,
    bay: "06",
    row: "01",
    tier: "1",
    position: "A3-06-01-1",
    oprCd: "HAL",
    isoSztp: "40HC",
    status: "F",
    vesselInfo: "HABL/2023/0008",
    imExVoy: "HABL20230915221820",
    portCd: "VNVUT",
    pod: "",
    fpod: "",
    cargoType: "",
    weight: "29.75",
    cmdCd: "DDGWS",
    dateIn: "2023-09-23 15:58:52.297",
    ngayTonBai: "",
    cusCd: "KHL156656",
    temperature: "",
    classUnno: "",
    oog: "",
    jobStatus: "A",
  },
];

export default function DisplayEntireBlock() {
  // Brush colors for all blocks/bays: { [block_bay]: { [cellKey]: color } }
  const [allCellColors, setAllCellColors] = useState<{
    [blockBayKey: string]: { [cellKey: string]: any };
  }>({});
  // Temp refs for dragging
  const tempBlockPosition = useRef<{ [key: number]: { x: number; y: number } }>(
    {}
  );
  const tempAreaPosition = useRef<{ [key: number]: { x: number; y: number } }>(
    {}
  );
  const [color, setColor] = useState<Color>();
  const [mode, setMode] = useState("");
  const dragStartPosition = useRef({ x: 0, y: 0 });
  const [isDraggable, setIsDraggable] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSelectDetail, setIsSelectDetail] = useState(false);
  const [isLoadingContainers, setIsLoadingContainers] = useState(false);
  const [combinedData, setCombinedData] = useState<ContainerData[]>([]);
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);
  const [selectedBay, setSelectedBay] = useState<number | null>(null);
  const [loadedBlocks, setLoadedBlocks] = useState<Record<string, boolean>>({});
  const [isColorBrushMode, setIsColorBrushMode] = useState(true);
  const [viewMode, setViewMode] = useState<"blocks" | "bays" | "bayDetail">(
    "blocks"
  );
  const [loadedBays, setLoadedBays] = useState<
    Record<string, Record<number, boolean>>
  >({});
  const [containerPagination, setContainerPagination] = useState({
    offset: 0,
    limit: 15,
    totalCount: 0,
    hasMore: true,
  });
  // Tính toán màu nền từ giá trị của ColorPicker
  const bgColor = useMemo<string>(
    () =>
      typeof color === "string" ? color : color?.toHexString() || "#c80a85",
    [color]
  );

  const [selectedJobIndex, setSelectedJobIndex] = useState<number>(0);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [contList] = useState<ContainerData[]>(dataDetail2);
  const [selectedContainer, setSelectedContainer] = useState<any[]>([]); // Thay đổi thành array
  const [jobList, setJobList] = useState([
    {
      jobId: 1,
      type: "emf",
      size: 40,
      oprCD: "ONE",
      contType: "G0",
      cargoType: "GP",
      hiCubic: 0,
      gcNo: "G0",
      gcSeq: 0,
      total: 10,
      planQty: 0,
      stackQty: 0,
      remainQty: 10,
      availableQty: 10,
    },
    {
      jobId: 2,
      type: "emf",
      size: 20,
      oprCD: "SOC",
      contType: "G0",
      cargoType: "GP",
      hiCubic: 0,
      gcNo: "G0",
      gcSeq: 0,
      total: 5,
      planQty: 0,
      stackQty: 0,
      remainQty: 5,
      availableQty: 5,
    },
    {
      jobId: 3,
      type: "imf",
      oprCD: "VOC",
      contType: "G0",
      cargoType: "GP",
      hiCubic: 0,
      gcNo: "G0",
      gcSeq: 0,
      size: 40,
      total: 8,
      planQty: 0,
      stackQty: 0,
      remainQty: 8,
      availableQty: 8,
    },
    {
      jobId: 4,
      type: "imf",
      size: 20,
      oprCD: "VLC",
      contType: "G0",
      cargoType: "GP",
      hiCubic: 0,
      gcNo: "G0",
      gcSeq: 0,
      total: 6,
      planQty: 0,
      stackQty: 0,
      remainQty: 6,
      availableQty: 6,
    },
  ]);
  // Brushing color
  const handleBrushCells = useCallback(
    (blockBayKey: string, cellKeys: string[], color: string | "delete") => {
      setAllCellColors((prev) => {
        const prevBay = prev[blockBayKey] || {};
        const newBay: any = { ...prevBay };

        if (color === "delete") {
          // Logic delete giữ nguyên
          cellKeys.forEach((key) => {
            if (
              newBay[key] &&
              typeof newBay[key] === "object" &&
              newBay[key].jobId === jobList[selectedJobIndex]?.jobId
            ) {
              // Xóa ô cấm nếu đang xóa container 40'
              if (newBay[key].jobInfo?.size === 40) {
                const [block, bay] = blockBayKey.split("_");
                const nextBayKey = `${block}_${parseInt(bay) + 1}`;
                const nextBayData = prev[nextBayKey] || {};

                if (
                  nextBayData[key] &&
                  nextBayData[key].cellType === "restricted"
                ) {
                  delete nextBayData[key];
                }
              }
              delete newBay[key];
            }
          });
        } else {
          const currentJob = jobList[selectedJobIndex];

          // CASE 1: Không chọn container - tô pending bình thường
          if (!selectedContainer || selectedContainer.length === 0) {
            cellKeys.forEach((key) => {
              const existingCell = newBay[key];
              const canBrush =
                !existingCell ||
                !existingCell.jobId ||
                existingCell.jobId === currentJob?.jobId;

              if (canBrush) {
                newBay[key] = {
                  color: bgColor,
                  jobId: currentJob?.jobId,
                  jobInfo: {
                    size: currentJob?.size,
                    contType: currentJob?.contType,
                  },
                  containerInfo: null,
                  cellType: "pending",
                };

                // Tạo ô cấm cho pending 40'
                if (currentJob?.size === 40) {
                  const [block, bay] = blockBayKey.split("_");
                  const nextBayNumber = parseInt(bay) + 1;
                  const nextBayKey = `${block}_${nextBayNumber}`;

                  const nextBayData = prev[nextBayKey] || {};
                  nextBayData[key] = {
                    color: "rgba(255, 0, 0, 0.3)",
                    cellType: "restricted",
                    restrictedBy: {
                      bayKey: blockBayKey,
                      cellKey: key,
                      jobId: currentJob?.jobId,
                    },
                  };
                  prev[nextBayKey] = nextBayData;
                }
              }
            });
          }
          // CASE 2: Đã chọn container - tô từng container theo thứ tự
          else {
            const availableContainers = [...selectedContainer]; // Copy array

            cellKeys.forEach((key) => {
              const existingCell = newBay[key];
              const canBrush =
                !existingCell ||
                !existingCell.jobId ||
                existingCell.jobId === currentJob?.jobId;

              if (canBrush && availableContainers.length > 0) {
                // Lấy container theo thứ tự
                const containerToPlace = availableContainers.shift(); // Lấy và xóa container đầu tiên

                newBay[key] = {
                  color: bgColor,
                  jobId: currentJob?.jobId,
                  jobInfo: {
                    size: currentJob?.size,
                    contType: currentJob?.contType,
                  },
                  containerInfo: {
                    oprCD: containerToPlace.oprCd,
                    status: containerToPlace.status,
                    contType: containerToPlace.isoSztp,
                    cntrNo: containerToPlace.cntrNo,
                    weight: containerToPlace.weight,
                    position: containerToPlace.position,
                  },
                  cellType: "container-placement",
                };

                // Tạo ô cấm cho container 40'
                if (currentJob?.size === 40) {
                  const [block, bay] = blockBayKey.split("_");
                  const nextBayNumber = parseInt(bay) + 1;
                  const nextBayKey = `${block}_${nextBayNumber}`;

                  const nextBayData = prev[nextBayKey] || {};
                  nextBayData[key] = {
                    color: "rgba(255, 0, 0, 0.3)",
                    cellType: "restricted",
                    restrictedBy: {
                      bayKey: blockBayKey,
                      cellKey: key,
                      jobId: currentJob?.jobId,
                      containerInfo: containerToPlace,
                    },
                  };
                  prev[nextBayKey] = nextBayData;
                }
              }
            });
          }
        }

        return {
          ...prev,
          [blockBayKey]: newBay,
        };
      });
    },
    [bgColor, jobList, selectedJobIndex, selectedContainer]
  );
  // Update jobList planQty/remainQty when brush colors or selected block changes
  useEffect(() => {
    if (!selectedBlock) return;
    setJobList((jobs) =>
      jobs.map((job) => {
        let planQty = 0;
        Object.entries(allCellColors).forEach(([blockBayKey, cells]) => {
          if (blockBayKey.startsWith(selectedBlock + "_")) {
            Object.values(cells).forEach((cell: any) => {
              if (
                cell &&
                typeof cell === "object" &&
                cell.color &&
                cell.color !== "delete" &&
                cell.jobId === job.jobId
              ) {
                planQty++;
              }
            });
          }
        });
        return {
          ...job,
          planQty,
          remainQty: job.total - planQty,
        };
      })
    );
  }, [allCellColors, selectedBlock]);

  // Disable horizontal scroll
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const [dataAllBlock, setDataAllBlock] = useState<BlockData[]>();
  const [areaData, setAreaData] = useState<AreaData[]>([]);

  const fetchContainerData = useCallback(async (offset = 0, limit = 15) => {
    try {
      setIsLoadingContainers(true);
      const response = await geBlockDetail({
        limit: limit,
        offset: offset,
      });
      // Update pagination info
      setContainerPagination({
        offset: offset,
        limit: limit,
        totalCount: response.data.count || 0,
        hasMore: offset + response.data.data.length < response.data.count,
      });

      // Merge data
      if (offset === 0) {
        // First batch: Replace existing data
        // setDataDetail(response.data.data);
        setCombinedData([...dataDetail2, ...response.data.data]);
      } else {
        // Subsequent batches: Append to existing data
        // setDataDetail((prevData) => [...prevData, ...response.data.data]);
        setCombinedData((prevData) => [
          ...dataDetail2,
          ...prevData,
          ...response.data.data,
        ]);
      }

      return response.data.data;
    } catch (error) {
      console.error("Error fetching container data:", error);
      showError("Failed to load container data");
      return [];
    } finally {
      setIsLoadingContainers(false);
    }
  }, []);

  const fetchDataAllBlock = async () => {
    setIsLoading(true);
    try {
      const res = await geBlockAllData();
      const data = res.data?.[0];

      const blocks = data?.blocks ?? [];
      const areas = data?.areas ?? [];

      setDataAllBlock(blocks);
      setAreaData(areas);

      // Transform block data
      blocks.forEach((item: any) => {
        item.mxbay = Number(item.mxbay);
        item.mxrow = Number(item.mxrow);
        item.mxtier = Number(item.mxtier);
        item.x = Number(item.x);
        item.y = Number(item.y);
      });

      // Initialize loading states
      const blockLoadState: Record<string, boolean> = {};
      const bayLoadState: Record<string, Record<number, boolean>> = {};

      blocks.forEach((block: BlockData) => {
        blockLoadState[block.id] = false;
        bayLoadState[block.block] = {};
        for (let i = 1; i <= block.mxbay; i++) {
          bayLoadState[block.block][i] = false;
        }
      });

      setLoadedBlocks(blockLoadState);
      setLoadedBays(bayLoadState);

      // Load initial container data (offset 0)
      await fetchContainerData(0, containerPagination.limit);

      // Load blocks gradually
      blocks.forEach((block: BlockData, blockIndex: number) => {
        setTimeout(() => {
          setLoadedBlocks((prev) => ({ ...prev, [block.id]: true }));

          for (let bayIndex = 1; bayIndex <= block.mxbay; bayIndex++) {
            setTimeout(() => {
              setLoadedBays((prev) => ({
                ...prev,
                [block.block]: {
                  ...prev[block.block],
                  [bayIndex]: true,
                },
              }));
            }, bayIndex * 150);
          }
        }, blockIndex * 300);
      });

      setTimeout(() => setIsLoading(false), 500);
    } catch (error) {
      console.log(error);
      setIsLoading(false);
      showError("Failed to load data");
    }
  };

  const loadMoreContainers = useCallback(() => {
    if (!isLoadingContainers && containerPagination.hasMore) {
      const nextOffset = containerPagination.offset + containerPagination.limit;
      fetchContainerData(nextOffset, containerPagination.limit);
    }
  }, [
    isLoadingContainers,
    containerPagination.hasMore,
    containerPagination.offset,
    containerPagination.limit,
    fetchContainerData,
  ]);

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - 100
      ) {
        loadMoreContainers();
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loadMoreContainers]);

  useEffect(() => {
    fetchDataAllBlock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // OPR Data
  const oprData = [
    { color: "#FF5733", name: "HAC", quantity: 1200 },
    { color: "lightgray", name: "PQR", quantity: 2050 },
    { color: "lightgray", name: "STU", quantity: 1100 },
    { color: "#27AE60", name: "GHI", quantity: 1450 },
    { color: "lightgray", name: "VWX", quantity: 1340 },
    { color: "#8E44AD", name: "MNO", quantity: 1760 },
    { color: "lightgray", name: "YZA", quantity: 1570 },
    { color: "#F1C40F", name: "JKL", quantity: 980 },
    { color: "lightgray", name: "BCD", quantity: 1880 },
    { color: "#3498DB", name: "DEF", quantity: 2300 },
    { color: "lightgray", name: "HIJ", quantity: 2190 },
    { color: "lightgray", name: "EFG", quantity: 1720 },
    { color: "lightgray", name: "KLM", quantity: 1430 },
  ];
  // Handle Drag
  const handleDragStart = (e: DraggableEvent, data: DraggableData) => {
    dragStartPosition.current = { x: data.x, y: data.y };
    setIsDragging(false);
  };

  const handleBlockDrag =
    (blockIndex: number) => (e: DraggableEvent, data: DraggableData) => {
      const deltaX = data.x - dragStartPosition.current.x;
      const deltaY = data.y - dragStartPosition.current.y;

      requestAnimationFrame(() => {
        tempBlockPosition.current[blockIndex] = {
          x: dragStartPosition.current.x + deltaX,
          y: dragStartPosition.current.y + deltaY,
        };
      });
    };

  const handleDragArea =
    (areaIndex: number) => (e: DraggableEvent, data: DraggableData) => {
      requestAnimationFrame(() => {
        tempAreaPosition.current[areaIndex] = { x: data.x, y: data.y };
      });
    };

  const handleDragEnd = () => {
    setDataAllBlock((prevBlocks) =>
      (prevBlocks ?? []).map((block, index) => {
        const pos = tempBlockPosition.current[index];
        if (pos) {
          blockCoordinate(String(block.id), {
            x: pos.x.toString(),
            y: pos.y.toString(),
          });
          return { ...block, x: Math.max(0, pos.x), y: Math.max(0, pos.y) };
        }
        return block;
      })
    );

    setAreaData((prevAreas) => {
      const updatedAreas = prevAreas.map((area, index) => {
        const pos = tempAreaPosition.current[index];
        if (pos) {
          // Gọi API trước khi cập nhật state
          areaCoordinate(String(area.id), {
            x: pos.x.toString(),
            y: pos.y.toString(),
          });
          return { ...area, x: Math.max(0, pos.x), y: Math.max(0, pos.y) };
        }
        return area;
      });
      // Sau khi cập nhật state, mới reset tempAreaPosition
      setTimeout(() => {
        tempAreaPosition.current = {};
      }, 0);
      return updatedAreas;
    });

    // Reset tempBlockPosition sau khi setDataAllBlock xong
    setTimeout(() => {
      tempBlockPosition.current = {};
    }, 0);

    setIsDragging(false);
  };
  // Operator
  const oprNum = (backgroundColor: string, oprCD: string, number: number) => {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          height: 36,
          boxShadow: "2px 2px 2px 0px var(--shadow-black-02)",
          borderRadius: "4px",
        }}
      >
        <div
          style={{
            width: "30%",
            height: "100%",
            backgroundColor: backgroundColor,
            borderRadius: "4px",
          }}
        ></div>
        <div
          style={{
            width: "35%",
            height: "100%",
            display: "flex",
            justifyContent: "center",
            fontWeight: "bold",
            fontSize: "20px",
            alignItems: "center",
            borderRadius: "4px",
          }}
        >
          {oprCD}
        </div>
        <div
          style={{
            width: "35%",
            height: "100%",
            display: "flex",
            justifyContent: "center",
            fontWeight: "bold",
            fontSize: "20px",
            alignItems: "center",
            borderRadius: "4px",
          }}
        >
          {number}
        </div>
      </div>
    );
  };

  const content3 = () => {
    return (
      <div
        className="drag-container"
        style={{
          height: viewMode === "blocks" ? "80vh" : "88vh",
          overflow: "auto",
          position: "relative",
        }}
      >
        {/* Hiển thị toàn bộ các block - mode = blocks */}
        {viewMode === "blocks" && (
          <>
            {isLoading ? (
              <div
                className="loading-container"
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  height: "100%",
                }}
              >
                <Spin size="large" tip="Đang tải dữ liệu..." />
              </div>
            ) : (
              <>
                {/* Display all block */}
                {(dataAllBlock ?? []).map((block: BlockData, index: number) => (
                  <Draggable
                    key={block.id}
                    disabled={!isDraggable}
                    position={{ x: block.x, y: block.y }}
                    onDrag={handleBlockDrag(index)}
                    onStart={handleDragStart}
                    onStop={handleDragEnd}
                    grid={[1, 1]}
                    scale={1}
                    enableUserSelectHack={false}
                  >
                    <div
                      className={`main-container ${
                        loadedBlocks[block.id] ? "fade-in" : "hidden"
                      }`}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        cursor: isDraggable ? "grab" : "default",
                        width: `${
                          block.mxbay * (block.mxrow * 10) +
                          50 +
                          (block.mxrow * 2 + 3)
                        }px`,
                        borderRight: "none",
                        opacity: loadedBlocks[block.id] ? 1 : 0,
                        transition: "opacity 0.5s ease-in-out",
                      }}
                    >
                      {/* Block name */}
                      <div
                        style={{
                          width: "100%",
                          height: 45,
                        }}
                        className="main-container__blockName"
                        onDoubleClick={
                          isDragging === false
                            ? () => {
                                setSelectedBlock(block.block);
                                setViewMode("bays");
                              }
                            : () => {}
                        }
                      >
                        {block.block}
                      </div>
                      {/* Block Bay */}
                      <div
                        style={{
                          display: "flex",
                          width: "100%",
                          height: 45,
                          borderLeft: "1px solid var(--border-color)",
                        }}
                      >
                        {[...Array(Number(block?.mxbay) || 0)].map(
                          (_, bayIndex: number) => {
                            const isLoaded: boolean =
                              loadedBays[block.block]?.[bayIndex + 1] || false;
                            return (
                              <div
                                key={bayIndex}
                                style={{
                                  borderRight: "1px solid var(--border-color)",
                                  cursor: "pointer",
                                  display: "flex",
                                  justifyContent: "flex-end",
                                }}
                                onDoubleClick={
                                  !isDragging
                                    ? () => {
                                        setSelectedBlock(block.block);
                                        setSelectedBay(bayIndex + 1);
                                        setViewMode("bayDetail");
                                      }
                                    : () => {}
                                }
                              >
                                {isLoaded ? (
                                  <YBayDetail
                                    key={bayIndex}
                                    index={bayIndex + 1}
                                    MXROW={block.mxrow}
                                    MXTIER={block.mxtier}
                                    BLOCK={block.block}
                                    SIZE={sizeSmall}
                                    oprData={oprData}
                                    combinedData={combinedData}
                                    selectedColor={""}
                                    isColorBrushMode={false}
                                    jobList={[]}
                                    selectedJobIndex={null}
                                    isDeleteMode={false}
                                    cellColors={
                                      allCellColors[
                                        `${block.block}_${bayIndex + 1}`
                                      ] || {}
                                    }
                                    selectedContainer={null}
                                    onBrushCells={() => {}}
                                    viewMode={viewMode}
                                  />
                                ) : (
                                  <div
                                    className="bay-loading"
                                    style={{
                                      width: block.mxrow * 10,
                                      height: 45,
                                      display: "flex",
                                      justifyContent: "center",
                                      alignItems: "center",
                                    }}
                                  >
                                    <Spin size="small" />
                                  </div>
                                )}
                              </div>
                            );
                          }
                        )}
                      </div>
                    </div>
                  </Draggable>
                ))}

                {/* Display all area */}
                {areaData &&
                  areaData.map((area: AreaData, index: number) => (
                    <Draggable
                      key={area.id}
                      disabled={!isDraggable}
                      // position={{ x: area.x, y: area.y }}
                      axis="both"
                      onDrag={handleDragArea(index)}
                      onStart={handleDragStart}
                      onStop={handleDragEnd}
                      grid={[1, 1]}
                      scale={1}
                      enableUserSelectHack={false}
                    >
                      <div
                        style={{
                          position: "relative",
                          cursor: isDraggable ? "grab" : "default",
                        }}
                      >
                        <div
                          style={{
                            position: "absolute",
                            width: 80,
                            height: 45,
                            border: "1px solid var(--border-color)",
                            borderRight: "none",
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            fontWeight: "bold",
                          }}
                        >
                          {area.id}
                        </div>
                        <div
                          style={{
                            height: 45,
                            width: area.deg * 3,
                            border: "1px dashed var(--border-color)",
                            position: "absolute",
                            left: 80,
                          }}
                        ></div>
                      </div>
                    </Draggable>
                  ))}
              </>
            )}
          </>
        )}

        {/* Hiển thị các bay của Block đã chọn - mode = bays */}
        {viewMode === "bays" && (
          <div style={{ position: "relative" }}>
            {(dataAllBlock ?? [])
              .filter((block) => block.block === selectedBlock)
              .map((block) => (
                <div
                  key={block.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "10px",
                    justifyContent: "center",
                    flexWrap: "wrap",
                    alignItems: "center",
                    width: "100%",
                    height: "100%",
                  }}
                >
                  {[...Array(block.mxbay)].map((_, index) => (
                    <div
                      key={index}
                      style={{
                        cursor: "pointer",
                      }}
                      onDoubleClick={() => {
                        setSelectedBay(index + 1);
                        setViewMode("bayDetail");
                      }}
                    >
                      <YBayDetail
                        MXROW={block.mxrow}
                        MXTIER={block.mxtier}
                        SIZE={sizeMedium}
                        BLOCK={block.block}
                        index={index + 1}
                        key={index}
                        isSelectDetail={isSelectDetail}
                        combinedData={combinedData}
                        selectedColor={bgColor}
                        isColorBrushMode={isColorBrushMode}
                        jobList={jobList}
                        selectedContainer={selectedContainer}
                        isDeleteMode={isDeleteMode}
                        selectedJobIndex={selectedJobIndex}
                        cellColors={
                          allCellColors[`${block.block}_${index + 1}`] || {}
                        }
                        onBrushCells={(keys) =>
                          handleBrushCells(
                            `${block.block}_${index + 1}`,
                            keys,
                            isDeleteMode ? "delete" : bgColor
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
              ))}
            <div
              className="detail"
              onClick={() => setIsSelectDetail(!isSelectDetail)}
              style={{
                backgroundColor: isSelectDetail ? "#108714" : "#07b5c5",
              }}
            >
              <LuSquareMousePointer size={30} color="#fff" />
            </div>
          </div>
        )}
        {/* Hiển thị chi tiết Bay - mode = bayDetails */}
        {viewMode === "bayDetail" && (
          <>
            {selectedBay !== null && (
              <YBayDetail
                MXROW={
                  (dataAllBlock ?? []).find(
                    (block) => block.block === selectedBlock
                  )?.mxrow || 0
                }
                MXTIER={
                  (dataAllBlock ?? []).find(
                    (block) => block.block === selectedBlock
                  )?.mxtier || 0
                }
                BLOCK={
                  (dataAllBlock ?? []).find(
                    (block) => block.block === selectedBlock
                  )?.block || ""
                }
                SIZE={sizeLarge}
                index={selectedBay}
                key={selectedBay}
                selectedContainer={selectedContainer}
                isSelectDetail={isSelectDetail}
                combinedData={combinedData}
                selectedColor={bgColor}
                isDeleteMode={isDeleteMode}
                jobList={jobList}
                selectedJobIndex={selectedJobIndex}
                cellColors={
                  allCellColors[`${selectedBlock}_${selectedBay}`] || {}
                }
                onBrushCells={(keys) =>
                  handleBrushCells(
                    `${selectedBlock}_${selectedBay}`,
                    keys,
                    isDeleteMode ? "delete" : bgColor
                  )
                }
                isColorBrushMode={isColorBrushMode}
              />
            )}
            <div
              className="detail"
              onClick={() => setIsSelectDetail(!isSelectDetail)}
              style={{
                backgroundColor: isSelectDetail
                  ? "rgb(23, 121, 40, 0.8)"
                  : "#05cfd6",
              }}
            >
              <LuSquareMousePointer size={30} color="#fff" />
            </div>
          </>
        )}
        {/* DownSize */}
        <div
          className="downSize"
          style={{ display: `${viewMode === "blocks" ? "none" : ""}` }}
          onClick={() =>
            viewMode === "bays"
              ? setViewMode("blocks")
              : viewMode === "bayDetail"
              ? setViewMode("bays")
              : ""
          }
        >
          <SlSizeActual size={28} color="#fff" />
        </div>
        <div
          className="deleteCont"
          style={{
            display: `${viewMode === "blocks" ? "none" : ""}`,
            backgroundColor: isDeleteMode ? "#ff4d4f" : "#2eb85c",
            transition: "all 0.3s ease",
          }}
          onClick={() => setIsDeleteMode((prev) => !prev)}
        >
          <TiDeleteOutline size={40} color="#fff" />
        </div>
      </div>
    );
  };

  const handleSelectJob = (index: number) => setSelectedJobIndex(index);

  const handleSelectContainer = (containers: any[]) => {
    setSelectedContainer(containers);
  };

  return (
    <div style={{ userSelect: "none" }}>
      <LayoutContent
        layoutType={viewMode === "bays" || viewMode === "bayDetail" ? 1 : 10}
        content1={
          viewMode === "blocks" ? (
            <>
              <Row gutter={16}>
                <Col span={20}>
                  <Row gutter={16}>
                    {/* Move Position */}
                    <Col span={1}>
                      <div
                        style={{
                          transform: "scale(1.2)",
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          cursor: "pointer",
                        }}
                      >
                        <Image
                          width={30}
                          height={30}
                          alt="ruler"
                          style={{
                            borderRadius: "4px",
                            border: `${
                              isDraggable ? "1.3px solid #2eb85c" : "none"
                            }`,
                            transition: "all 0.3s ease",
                            padding: 0,
                          }}
                          src="/assets/image/tsRuler1.png"
                          onClick={() => setIsDraggable((prev) => !prev)}
                        />
                      </div>
                    </Col>
                    {/* Help ?? */}
                    <Col span={1}>
                      <Image
                        width={30}
                        height={30}
                        alt="ruler"
                        style={{
                          backgroundColor: "white",
                          borderRadius: "4px",
                          scale: 1.3,
                        }}
                        src="/assets/image/action/tsContextHelp.png"
                      />
                    </Col>
                    {/* List Containers */}
                    <Col span={1}>
                      <Image
                        width={30}
                        height={30}
                        alt="ruler"
                        style={{
                          backgroundColor: "white",
                          borderRadius: "4px",
                          scale: 1.3,
                        }}
                        src="/assets/image/ListCont.png"
                      />
                    </Col>
                    {/* Color Picker */}
                    <Col span={1}>
                      <Col span={1}>
                        <div style={{ position: "relative" }}>
                          <ColorPicker
                            value={color}
                            onChange={setColor}
                            placement="bottom"
                            trigger="click"
                            style={{ cursor: "pointer" }}
                            panelRender={(panel) => (
                              <div>
                                {panel}
                                <div
                                  style={{ marginTop: 8, textAlign: "center" }}
                                >
                                  <button
                                    onClick={() =>
                                      setIsColorBrushMode((v) => !v)
                                    }
                                    style={{
                                      borderRadius: 4,
                                      height: 36,
                                      width: "100%",
                                      background: isColorBrushMode
                                        ? "#2eb85c"
                                        : "#ccc",
                                      border: "none",
                                      color: "#222",
                                      fontWeight: "bold",
                                      padding: "2px 10px",
                                      margin: "0 auto",
                                      cursor: "pointer",
                                      transition: "background-color 1s ease",
                                    }}
                                  >
                                    {isColorBrushMode
                                      ? "Tắt Quét màu"
                                      : "Bật Quét màu"}
                                  </button>
                                </div>
                              </div>
                            )}
                          >
                            <Image
                              width={30}
                              height={30}
                              alt="color"
                              src="/assets/image/action/tsColor.png"
                              quality={100}
                              style={{
                                backgroundColor: bgColor,
                                borderRadius: "4px",
                                scale: 1.3,
                                cursor: "pointer",
                                border: `${
                                  isColorBrushMode
                                    ? "1.2px solid #2eb85c"
                                    : "none"
                                }`,
                              }}
                            />
                          </ColorPicker>
                        </div>
                      </Col>
                    </Col>
                    {/* Filters */}
                    <Col span={5}>
                      <CInputLabel
                        label="Số container"
                        style={{ width: "100%", height: 36 }}
                      />
                    </Col>
                    <Col span={5}>
                      <Cselect
                        value={mode}
                        style={{ width: "100%", borderRadius: 8 }}
                        label="Mode"
                        allowClear
                        showSearch
                        options={[
                          { label: "Import (Full)", value: "imf" },
                          { label: "Import (Empty)", value: "ime" },
                          { label: "Export (Full)", value: "emf" },
                          { label: "Export (Empty)", value: "eme" },
                        ]}
                        onChange={(value) => setMode(value)}
                      />
                    </Col>
                  </Row>
                </Col>
                {/* Save */}
                <Col style={{ marginBottom: -12 }} span={4}>
                  <ActionButtons hideAdd hideDelete onSave={() => {}} />
                </Col>
              </Row>
            </>
          ) : (
            content3()
          )
        }
        content2={
          viewMode === "blocks" ? (
            <>
              <Row
                style={{ overflow: "auto", height: "80vh" }}
                gutter={[12, 12]}
              >
                <Col span={24}>
                  <Cselect
                    style={{ borderRadius: 8 }}
                    className="fullW"
                    label="Operator"
                  ></Cselect>
                </Col>
                <Col span={24}>
                  <Cselect
                    className="fullW"
                    style={{ borderRadius: 8 }}
                    label="Cargo Type"
                  ></Cselect>
                </Col>
                <Col span={24}>
                  <Cselect
                    className="fullW"
                    style={{ borderRadius: 8 }}
                    label="SzTp"
                  ></Cselect>
                </Col>
                <Col span={24}>
                  <Cselect
                    className="fullW"
                    style={{ borderRadius: 8 }}
                    label="FPOD"
                  ></Cselect>
                </Col>
                <Col span={24}>
                  <Cselect
                    className="fullW"
                    style={{ borderRadius: 8 }}
                    label="POD"
                  ></Cselect>
                </Col>
                <Col span={24}>
                  <Cselect
                    className="fullW"
                    style={{ borderRadius: 8 }}
                    label="Vessel"
                  ></Cselect>
                </Col>
                <Col span={24}>
                  <Cbutton style={{ width: 110 }}>Preview</Cbutton>
                </Col>
                {oprData.map((opr, index) => (
                  <Col span={24} key={index}>
                    {oprNum(opr.color, opr.name, opr.quantity)}
                  </Col>
                ))}
              </Row>
            </>
          ) : null
        }
        content3={viewMode === "blocks" ? content3() : null}
      />
      {mode && (
        <JobTable
          mode={mode}
          setMode={setMode}
          jobList={jobList}
          contList={contList}
          selectedJobIndex={selectedJobIndex}
          onSelectJob={handleSelectJob}
          selectedContainer={selectedContainer}
          onSelectContainer={handleSelectContainer}
        />
      )}
    </div>
  );
}
