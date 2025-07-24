/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Cbutton from "@/components/basicUI/Cbutton";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { showError } from "@/hooks/useNotification";
import { BlockData, ContainerData } from "@/model/yard/ke-hoach/blockdata";
import {
  areaCoordinate,
  blockCoordinate,
  geBlockAllData,
  geBlockDetail,
  getPreviewSummary,
} from "@/services/yard/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import type { ColorPickerProps, GetProp } from "antd";
import { Col, ColorPicker, Row, Skeleton, Spin } from "antd";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DraggableData, DraggableEvent } from "react-draggable";
import { LuSquareMousePointer } from "react-icons/lu";
import { SlSizeActual } from "react-icons/sl";
import { TiDeleteOutline } from "react-icons/ti";
import AreaDraggable, { AreaData } from "./AreaDraggable";
import BlockDraggable from "./BlockDraggable";
import "./index.scss";
import { Modal, Radio } from "antd/lib";
const YBayDetail = dynamic(() => import("./YBayDetail"), {
  loading: () => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: 60,
        padding: 8,
      }}
    >
      <Spin size="small" style={{ marginRight: 8 }} />
    </div>
  ),
  ssr: false,
});
const JobTable = dynamic(() => import("./JobTable"), {
  loading: () => <div>Đang tải JobTable...</div>,
  ssr: false,
});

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
export interface SearchContainer {
  cntrNo: string;
  block: string;
  bay: string;
  row: string;
  tier: string;
  bayIndex: number;
}
export default function DisplayEntireBlock() {
  // Brush colors for all blocks/bays: { [block_bay]: { [cellKey]: color } }
  const [allCellColors, setAllCellColors] = useState<{
    [blockBayKey: string]: { [cellKey: string]: any };
  }>({});
  // Temp refs for dragging
  // Lưu vị trí tạm thời của block theo id
  const tempBlockPosition = useRef<{
    [blockId: string]: { x: number; y: number };
  }>({});
  // Lưu id block đang kéo
  const draggingBlockId = useRef<string | null>(null);
  const tempAreaPosition = useRef<{ [key: number]: { x: number; y: number } }>(
    {}
  );
  const [radioFilter, setRadioFilter] = useState<string>("OPR");
  const [previewData, setPreviewData] = useState<string>("OPR");
  const [color, setColor] = useState<Color>();
  const [mode, setMode] = useState("");
  const dragStartPosition = useRef({ x: 0, y: 0 });
  const [isDraggable, setIsDraggable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSelectDetail, setIsSelectDetail] = useState(false);
  const [combinedData, setCombinedData] = useState<ContainerData[]>([]);
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);
  const [selectedBay, setSelectedBay] = useState<number | null>(null);
  const [loadedBlocks, setLoadedBlocks] = useState<Record<string, boolean>>({});
  const [isColorBrushMode, setIsColorBrushMode] = useState(true);
  const [viewMode, setViewMode] = useState<"blocks" | "bays" | "bayDetail">(
    "blocks"
  );
  const [loadedBays, setLoadedBays] = useState<
    Record<string, Record<string, boolean>>
  >({});
  const content3Ref = useRef<HTMLDivElement | null>(null);

  // Thêm state để quản lý lưới
  const [gridLayout, setGridLayout] = useState<{
    rows: Array<Array<{ blockId: string; width: number; height: number }>>;
    rowHeight: number;
    containerWidth: number;
  }>({
    rows: [],
    rowHeight: 120,
    containerWidth: 0,
  });

  const [dataAllBlock, setDataAllBlock] = useState<BlockData[]>();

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
  const [searchContainer, setSearchContainer] = useState<SearchContainer>();
  const container = {
    cntrNo: "HLBU1133548",
    block: "B1",
    bay: "01",
    row: "01",
    tier: "1",
    bayIndex: 2,
  };
  //tìm trong combinedData set isSearch = true dựa trên số container
  const filteredContainers = (containerFilter: string): void => {
    if (!containerFilter) {
      setSearchContainer(undefined);
      return;
    }
    Modal.success({
      title: "Tìm kiếm",
      content: `Container "${containerFilter}" đang ở bị trí ${container.block}-${container.bay}-${container.row}-${container.tier} !!!`,
      onOk: () => {
        setSearchContainer(container);
      },
      onCancel: () => {
        setSearchContainer(undefined);
      },
    });
  };

  // Thêm hàm tính toán lưới
  const calculateGridLayout = useCallback((blocks: BlockData[]) => {
    const rowHeight = 120;
    const containerWidth = window.innerWidth - 100; // Trừ đi padding
    const rows: Array<
      Array<{ blockId: string; width: number; height: number }>
    > = [];
    let currentRow: Array<{ blockId: string; width: number; height: number }> =
      [];
    let currentRowWidth = 0;

    blocks.forEach((block) => {
      const blockWidth =
        block.mxbay * (block.mxrow * 10) + 50 + (block.mxrow * 2 + 3);
      const blockHeight = rowHeight;

      // Nếu thêm block này vào hàng hiện tại sẽ vượt quá chiều rộng
      if (
        currentRowWidth + blockWidth > containerWidth &&
        currentRow.length > 0
      ) {
        // Lưu hàng hiện tại và bắt đầu hàng mới
        rows.push([...currentRow]);
        currentRow = [];
        currentRowWidth = 0;
      }

      // Thêm block vào hàng hiện tại
      currentRow.push({
        blockId: String(block.id),
        width: blockWidth,
        height: blockHeight,
      });
      currentRowWidth += blockWidth;
    });

    // Thêm hàng cuối cùng nếu còn
    if (currentRow.length > 0) {
      rows.push(currentRow);
    }

    return { rows, rowHeight, containerWidth };
  }, []);

  // Hàm tính toán vị trí block trong lưới
  const getBlockPositionInGrid = useCallback(
    (blockId: string, layout?: typeof gridLayout) => {
      const currentLayout = layout || gridLayout;
      for (let rowIndex = 0; rowIndex < currentLayout.rows.length; rowIndex++) {
        const row = currentLayout.rows[rowIndex];
        let currentX = 0;

        for (const blockInfo of row) {
          if (blockInfo.blockId === blockId) {
            return {
              x: currentX,
              y: rowIndex * currentLayout.rowHeight,
            };
          }
          currentX += blockInfo.width;
        }
      }
      return { x: 0, y: 0 };
    },
    [gridLayout]
  );

  // State để force re-render khi scroll
  const [scrollPosition, setScrollPosition] = useState({ x: 0, y: 0 });

  // State để lưu tọa độ gốc của block (từ API)
  const [originalBlockPositions, setOriginalBlockPositions] = useState<
    Record<string, { x: number; y: number }>
  >({});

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

  const [areaData, setAreaData] = useState<AreaData[]>([]);

  // 1. Add loadedBlockContainers state to track loaded blocks
  const [loadedBlockContainers, setLoadedBlockContainers] = useState<
    Record<string, Set<number>>
  >({});
  // 1. Thêm biến ref lưu block đang loading
  const loadingBlockRef = useRef<Set<string>>(new Set());

  // 2. Update fetchContainerData to only take block (no offset/limit)
  const fetchContainerData = useCallback(
    async (block: string) => {
      if (
        loadedBlockContainers[block]?.has(0) ||
        loadingBlockRef.current.has(block)
      ) {
        // Đã load hoặc đang loading, bỏ qua
        return [];
      }
      loadingBlockRef.current.add(block);
      try {
        const searchFilter = [
          {
            key: "cBlock",
            type: FilterOperationType.Eq,
            value: block,
          },
        ];
        const response = await geBlockDetail(searchFilter);
        // const responseYardJob = await geYardJob(searchFilter);
        setLoadedBlockContainers((prev) => {
          const prevSet = prev[block]
            ? new Set(Array.from(prev[block]!))
            : new Set<number>();
          prevSet.add(0);
          return { ...prev, [block]: prevSet };
        });
        setCombinedData((prevData) => {
          const filtered = prevData.filter((item) => item.block !== block);
          return [...filtered, ...response.data.data];
        });
        return response.data.data;
      } catch (error) {
        console.error("Error fetching container data for block", block, error);
        showError("Failed to load container data");
        return [];
      } finally {
        loadingBlockRef.current.delete(block);
      }
    },
    [loadedBlockContainers]
  );

  // 3. In fetchDataAllBlock, load containers per block as each block is loaded
  const fetchDataAllBlock = async () => {
    setIsLoading(true);
    try {
      const res = await geBlockAllData();
      const data = res.data?.[0];
      const blocks: BlockData[] = data?.blocks ?? [];
      const areas = data?.areas ?? [];
      setDataAllBlock(blocks);
      setAreaData(areas);
      // Transform block data
      blocks.forEach((item: BlockData) => {
        item.mxbay = Number(item.mxbay);
        item.mxrow = Number(item.mxrow);
        item.mxtier = Number(item.mxtier);
        item.x = Number(item.x);
        item.y = Number(item.y);
      });

      // Tính toán layout lưới
      const newGridLayout = calculateGridLayout(blocks);
      setGridLayout(newGridLayout);

      // Lưu tọa độ gốc và tính toán vị trí hiển thị
      const originalPositions: Record<string, { x: number; y: number }> = {};
      const updatedBlocks = blocks.map((block) => {
        // Nếu block chưa có tọa độ (x=0, y=0), thì tính toán vị trí mặc định
        if (block.x === 0 && block.y === 0) {
          const gridPosition = getBlockPositionInGrid(String(block.id));
          const defaultPos = { x: gridPosition.x, y: gridPosition.y };
          originalPositions[String(block.id)] = defaultPos;
          return {
            ...block,
            x: gridPosition.x,
            y: gridPosition.y,
          };
        }
        // Nếu đã có tọa độ từ API, lưu làm tọa độ gốc
        originalPositions[String(block.id)] = { x: block.x, y: block.y };
        return block;
      });

      setOriginalBlockPositions(originalPositions);
      setDataAllBlock(updatedBlocks);

      // Initialize loading states
      const blockLoadState: Record<string, boolean> = {};
      const bayLoadState: Record<string, Record<string, boolean>> = {};
      blocks.forEach((block: BlockData) => {
        blockLoadState[block.id] = false;
        bayLoadState[block.block] = {};
        for (let i = 1; i <= block.mxbay; i++) {
          bayLoadState[block.block][i.toString()] = false;
        }
      });
      setLoadedBlocks(blockLoadState);
      setLoadedBays(bayLoadState);
      // Gradually load blocks and their containers
      blocks.forEach((block: BlockData, blockIndex: number) => {
        setTimeout(() => {
          setLoadedBlocks((prev) => ({ ...prev, [block.id]: true }));
          fetchContainerData(block.block.toString());
          for (let bayIndex = 1; bayIndex <= block.mxbay; bayIndex++) {
            setTimeout(() => {
              setLoadedBays((prev) => ({
                ...prev,
                [block.block.toString()]: {
                  ...prev[block.block.toString()],
                  [bayIndex.toString()]: true,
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

  // 4. Update scroll logic to load more containers for the current block
  const loadMoreContainers = useCallback(
    (block: string) => {
      // No batching, just load per block if not already loaded
      fetchContainerData(block);
    },
    [fetchContainerData]
  );

  useEffect(() => {
    const handleScroll = (event: Event) => {
      const target = event.target as HTMLElement;

      // Cập nhật scroll position để force re-render
      setScrollPosition({
        x: target.scrollLeft,
        y: target.scrollTop,
      });

      if (target.scrollTop + target.clientHeight >= target.scrollHeight - 100) {
        // Use selectedBlock if in bays/bayDetail mode, else load for all visible blocks
        if (selectedBlock) {
          loadMoreContainers(selectedBlock);
        } else if (dataAllBlock) {
          dataAllBlock.forEach((block: BlockData) => {
            loadMoreContainers(block.block);
          });
        }
      }
    };
    const content3Element = document.querySelector(".content3");
    if (content3Element) {
      content3Ref.current = content3Element as HTMLDivElement;
      content3Element.addEventListener("scroll", handleScroll);
      return () => content3Element.removeEventListener("scroll", handleScroll);
    }
  }, [loadMoreContainers, selectedBlock, dataAllBlock]);

  useEffect(() => {
    fetchDataAllBlock();
  }, []);

  // Cập nhật tọa độ block khi scroll thay đổi
  useEffect(() => {
    if (dataAllBlock && dataAllBlock.length > 0) {
      const scrollContainer = content3Ref.current;
      if (scrollContainer) {
        const scrollOffsetX = scrollContainer.scrollLeft;
        const scrollOffsetY = scrollContainer.scrollTop;

        // Cập nhật tọa độ block dựa trên tọa độ gốc và scroll offset
        setDataAllBlock((prevBlocks) =>
          (prevBlocks ?? []).map((block) => {
            const originalPos = originalBlockPositions[String(block.id)];
            if (originalPos) {
              // Tính toán vị trí hiển thị từ tọa độ gốc
              return {
                ...block,
                x: Math.max(0, originalPos.x - scrollOffsetX),
                y: Math.max(0, originalPos.y - scrollOffsetY),
              };
            }
            return block;
          })
        );
      }
    }
  }, [scrollPosition, originalBlockPositions]);

  // Thêm useEffect để cập nhật layout khi window resize
  useEffect(() => {
    const handleResize = () => {
      if (dataAllBlock && dataAllBlock.length > 0) {
        const newGridLayout = calculateGridLayout(dataAllBlock);
        setGridLayout(newGridLayout);

        // Cập nhật vị trí block theo layout mới
        const updatedBlocks = dataAllBlock.map((block) => {
          const gridPosition = getBlockPositionInGrid(String(block.id));
          return {
            ...block,
            x: gridPosition.x,
            y: gridPosition.y,
          };
        });
        setDataAllBlock(updatedBlocks);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [dataAllBlock, calculateGridLayout, getBlockPositionInGrid]);

  // OPR Data
  const [previewSummary, setPreviewSummary] = useState<
    { color: string; key: string; count: number }[]
  >([]);
  const [previewLoading, setPreviewLoading] = useState(false);

  const fetchPreviewSummary = async () => {
    try {
      setPreviewLoading(true);
      const res = await getPreviewSummary(previewData);
      setPreviewSummary(res.data);
    } catch (error) {
      console.error("Error fetching preview summary:", error);
    } finally {
      setPreviewLoading(false);
    }
  };
  useEffect(() => {
    fetchPreviewSummary();
  }, [previewData]);
  // Handle Drag
  // Khi bắt đầu kéo block, lưu lại vị trí bắt đầu và id block
  const handleDragStart =
    (blockId: string) => (e: DraggableEvent, data: DraggableData) => {
      dragStartPosition.current = { x: data.x, y: data.y };
      draggingBlockId.current = blockId;
    };

  const handleDragArea =
    (areaIndex: number) => (e: DraggableEvent, data: DraggableData) => {
      requestAnimationFrame(() => {
        tempAreaPosition.current[areaIndex] = { x: data.x, y: data.y };
      });
    };

  // Khi kết thúc kéo block, chỉ cập nhật vị trí và gọi API cho block vừa kéo
  const handleDragEnd = () => {
    const blockId = draggingBlockId.current;
    if (blockId && tempBlockPosition.current[blockId]) {
      const pos = tempBlockPosition.current[blockId];

      // Lấy scroll offset hiện tại
      const scrollContainer = content3Ref.current;
      const scrollOffsetX = scrollContainer ? scrollContainer.scrollLeft : 0;
      const scrollOffsetY = scrollContainer ? scrollContainer.scrollTop : 0;

      // Tính toán tọa độ tuyệt đối (bao gồm scroll offset)
      const absoluteX = pos.x + scrollOffsetX;
      const absoluteY = pos.y + scrollOffsetY;

      // Cập nhật vị trí trong state và gọi API
      setDataAllBlock((prevBlocks) =>
        (prevBlocks ?? []).map((block) => {
          if (String(block.id) === blockId) {
            // Gọi API với tọa độ tuyệt đối
            blockCoordinate(String(block.id), {
              x: absoluteX.toString(),
              y: absoluteY.toString(),
            });
            // Cập nhật state với tọa độ tương đối (không bao gồm scroll)
            return { ...block, x: pos.x, y: pos.y };
          }
          return block;
        })
      );

      // Cập nhật tọa độ gốc
      setOriginalBlockPositions((prev) => ({
        ...prev,
        [blockId]: { x: absoluteX, y: absoluteY },
      }));
    }

    // Xử lý area như cũ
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
      setTimeout(() => {
        tempAreaPosition.current = {};
      }, 0);
      return updatedAreas;
    });

    // Reset tempBlockPosition và draggingBlockId
    setTimeout(() => {
      tempBlockPosition.current = {};
      draggingBlockId.current = null;
    }, 0);
  };
  // previewSummary
  const previewSummaryNum = (
    backgroundColor: string,
    key: string,
    number: number
  ) => {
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
          {key}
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
          height: viewMode === "blocks" ? "75vh" : "88vh",
          // overflow: "auto",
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
                {/* Loading indicator for blocks */}
                {(() => {
                  // Đếm số block đang loading
                  const loadingBlockCount = Object.values(loadedBlocks).filter(
                    (v) => !v
                  ).length;
                  if (loadingBlockCount > 0) {
                    return (
                      <div
                        style={{
                          position: "fixed",
                          bottom: "20px",
                          right: "20px",
                          backgroundColor: "rgba(0, 0, 0, 0.8)",
                          color: "white",
                          padding: "10px 15px",
                          borderRadius: "8px",
                          zIndex: 1000,
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          fontSize: "12px",
                        }}
                      >
                        <Spin size="small" />
                        <span>Đang tải {loadingBlockCount} block...</span>
                      </div>
                    );
                  }
                  return null;
                })()}

                {/* Container với scroll */}
                <div
                  ref={content3Ref}
                  className="content3"
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "75vh",
                    overflow: "auto",
                    border: "1px solid var(--border-color)",
                    padding: "20px",
                  }}
                >
                  {/* Display all block */}
                  {(dataAllBlock ?? []).map(
                    (block: BlockData, index: number) => {
                      // Tính toán vị trí hiển thị từ tọa độ gốc và scroll hiện tại
                      const scrollContainer = content3Ref.current;
                      const scrollOffsetX = scrollContainer
                        ? scrollContainer.scrollLeft
                        : 0;
                      const scrollOffsetY = scrollContainer
                        ? scrollContainer.scrollTop
                        : 0;

                      const originalPos =
                        originalBlockPositions[String(block.id)];
                      const displayX = originalPos
                        ? Math.max(0, originalPos.x - scrollOffsetX)
                        : block.x;
                      const displayY = originalPos
                        ? Math.max(0, originalPos.y - scrollOffsetY)
                        : block.y;

                      const displayBlock = {
                        ...block,
                        x: displayX,
                        y: displayY,
                      };

                      return (
                        <BlockDraggable
                          key={`${block.id}-${scrollPosition.x}-${scrollPosition.y}`}
                          block={displayBlock}
                          index={index}
                          searchContainer={searchContainer}
                          tempBlockPosition={tempBlockPosition}
                          handleDragStart={handleDragStart}
                          isDraggable={isDraggable}
                          loadedBlocks={loadedBlocks}
                          loadedBays={loadedBays}
                          handleDragEnd={handleDragEnd}
                          setSelectedBlock={setSelectedBlock}
                          setSelectedBay={setSelectedBay}
                          setViewMode={setViewMode}
                          allCellColors={allCellColors}
                          combinedData={combinedData}
                          sizeSmall={sizeSmall}
                          radioFilter={previewData}
                          viewMode={viewMode}
                        />
                      );
                    }
                  )}

                  {/* Display all area */}
                  {areaData &&
                    areaData.map((area: AreaData, index: number) => {
                      const scrollContainer = content3Ref.current;
                      const scrollOffsetX = scrollContainer
                        ? scrollContainer.scrollLeft
                        : 0;
                      const scrollOffsetY = scrollContainer
                        ? scrollContainer.scrollTop
                        : 0;
                      const displayX = Math.max(0, area.x - scrollOffsetX);
                      const displayY = Math.max(0, area.y - scrollOffsetY);
                      const displayArea = { ...area, x: displayX, y: displayY };
                      return (
                        <AreaDraggable
                          key={area.id}
                          area={displayArea}
                          index={index}
                          isDraggable={isDraggable}
                          handleDragArea={handleDragArea}
                          handleDragStart={(e, data) =>
                            handleDragStart(area.id)(e, data)
                          }
                          handleDragEnd={handleDragEnd}
                        />
                      );
                    })}
                </div>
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
                        radioFilter={previewData}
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
                radioFilter={previewData}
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
                        onChange={(e) => {
                          if (e.target.value === "") {
                            filteredContainers(e.target.value);
                          }
                        }}
                        onKeyDown={(e) => {
                          //enter
                          if (e.key === "Enter") {
                            filteredContainers(e.currentTarget.value);
                          }
                        }}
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
              {" "}
              <Radio.Group
                value={radioFilter}
                defaultValue="OPR"
                onChange={(e) => setRadioFilter(e.target.value)}
              >
                <Row gutter={[12, 12]}>
                  <Col span={24}>
                    <Row gutter={[12, 12]} align={"middle"}>
                      <Col span={2}>
                        <Radio value="OPR"></Radio>
                      </Col>
                      <Col span={22}>
                        <Cselect
                          style={{ borderRadius: 8 }}
                          className="fullW"
                          label="Operator"
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col span={24}>
                    <Row gutter={[12, 12]} align={"middle"}>
                      <Col span={2}>
                        <Radio value="CARGOTYPE"></Radio>
                      </Col>
                      <Col span={22}>
                        <Cselect
                          className="fullW"
                          style={{ borderRadius: 8 }}
                          label="Cargo Type"
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col span={24}>
                    <Row gutter={[12, 12]} align={"middle"}>
                      <Col span={2}>
                        <Radio value="SZTP"></Radio>
                      </Col>
                      <Col span={22}>
                        <Cselect
                          className="fullW"
                          style={{ borderRadius: 8 }}
                          label="SzTp"
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col span={24}>
                    <Row gutter={[12, 12]} align={"middle"}>
                      <Col span={2}>
                        <Radio value="FPOD"></Radio>
                      </Col>
                      <Col span={22}>
                        <Cselect
                          className="fullW"
                          style={{ borderRadius: 8 }}
                          label="FPOD"
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col span={24}>
                    <Row gutter={[12, 12]} align={"middle"}>
                      <Col span={2}>
                        <Radio value="POD"></Radio>
                      </Col>
                      <Col span={22}>
                        <Cselect
                          className="fullW"
                          style={{ borderRadius: 8 }}
                          label="POD"
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col span={24}>
                    <Row gutter={[12, 12]} align={"middle"}>
                      <Col span={2}>
                        <Radio value="VESSEL"></Radio>
                      </Col>
                      <Col span={22}>
                        <Cselect
                          className="fullW"
                          style={{ borderRadius: 8 }}
                          label="Vessel"
                        />
                      </Col>
                    </Row>
                  </Col>

                  <Col span={24}>
                    <Cbutton
                      style={{ width: 110 }}
                      onClick={() => setPreviewData(radioFilter)}
                    >
                      Preview
                    </Cbutton>
                  </Col>
                  {/* Preview summary loading and data */}
                  {previewLoading ? (
                    <Col span={24}>
                      <Skeleton />
                    </Col>
                  ) : (
                    previewSummary.map((previewSummary, index) => (
                      <Col span={24} key={index}>
                        {previewSummaryNum(
                          previewSummary.color,
                          previewSummary.key,
                          previewSummary.count
                        )}
                      </Col>
                    ))
                  )}
                </Row>
              </Radio.Group>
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
