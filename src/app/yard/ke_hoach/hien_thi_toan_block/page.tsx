/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Cbutton from "@/components/basicUI/Cbutton";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { showError } from "@/hooks/useNotification";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import { BlockData, ContainerData } from "@/model/yard/ke-hoach/blockdata";
import { dtoBlockTopBayPlan } from "@/model/yard/ke-hoach/DisplayBlock";
import {
  areaCoordinate,
  blockCoordinate,
  geBlockAllData,
  geBlockDetail,
  getJobData,
  getOperatorYard,
  getPreviewSummary,
  handlesearchContainer,
  ModeType,
} from "@/services/yard/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import type { ColorPickerProps, GetProp } from "antd";
import { Col, ColorPicker, Row, Skeleton, Spin, Tooltip } from "antd";
import { Modal, Radio } from "antd/lib";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DraggableData, DraggableEvent } from "react-draggable";
import { LuSquareMousePointer } from "react-icons/lu";
import { SlSizeActual } from "react-icons/sl";
import { TiDeleteOutline } from "react-icons/ti";
import { AiOutlineZoomIn, AiOutlineZoomOut } from "react-icons/ai";
import { MdOutlineZoomOutMap } from "react-icons/md";
import { useSelector } from "react-redux";
import AreaDraggable, { AreaData } from "./AreaDraggable";
import BlockDraggable from "./BlockDraggable";
import "./index.scss";

// Dynamic imports with loading states for better performance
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

// const JobTable = dynamic(() => import("./JobTable"), {
//   loading: () => <div>Đang tải JobTable...</div>,
//   ssr: false,
// });

// Import trực tiếp để test ref
import JobTable from "./JobTable";

type Color = Extract<
  GetProp<ColorPickerProps, "value">,
  string | { cleared: any }
>;

// Memoize sz configurations to prevent recreation
const sizeConfigs = {
  sizeMedium: {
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
  },
  sizeLarge: {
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
  },
  sizeSmall: {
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
  },
};

export interface SearchContainer {
  cntrNo: string;
  block: string;
  bay: string;
  row: string;
  tier: string;
  bayIdx: string;
}

// Debounce utility function
const debounce = (func: (...args: any[]) => void, wait: number) => {
  let timeout: NodeJS.Timeout;
  return function executedFunction(...args: any[]) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

export default function DisplayEntireBlock() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("DisplayEntireBlock");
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
  const [mode, setMode] = useState<ModeType>();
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
  const { shipData } = useSelector(selectShipData);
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
  const [selectedContainer, setSelectedContainer] = useState<any[]>([]);
  const [searchContainer, setSearchContainer] = useState<SearchContainer>();

  const [getOpr, setOpr] = useState<any[]>([]);

  // Zoom state for content3
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const minZoomLevel = 0.5;
  const maxZoomLevel = 3;

  // Block rotation state - stores rotation degree for each block
  const [blockRotations, setBlockRotations] = useState<Record<string, number>>(
    {}
  );

  // Delete state management only
  // const [lastDeleteState, setLastDeleteState] = useState<any[]>([]);
  const fetchFilterData = useCallback(async () => {
    try {
      const resOpr = await getOperatorYard();
      setOpr(resOpr.data);
    } catch (error: any) {
      showError(error.response?.data || "Error fetching data");
    }
  }, []);

  useEffect(() => {
    fetchFilterData();
  }, [fetchFilterData]);

  // // Memoize container search data
  // const containerSearchData = useMemo(
  //   () => ({
  //     cntrNo: "HLBU1133548",
  //     block: "B1",
  //     bay: "01",
  //     row: "01",
  //     tier: "1",
  //     bayIndex: 2,
  //   }),
  //   []
  // );

  // Optimize container search with useCallback
  const filteredContainers = useCallback(
    async (containerFilter: string): Promise<void> => {
      if (!containerFilter) {
        setSearchContainer(undefined);
        return;
      }
      const res = await handlesearchContainer([
        {
          key: "cntrNo",
          type: FilterOperationType.Eq,
          value: containerFilter,
        },
      ]);
      const container = res.data;
      Modal.success({
        title: t("search"),
        content: `Container "${containerFilter}" ${t("atPosition")} ${
          container.block
        }-${container.bay}-${container.row}-${container.tier} !!!`,
        onOk: () => {
          setSearchContainer(container);
        },
        onCancel: () => {
          setSearchContainer(undefined);
        },
      });
    },
    []
  );

  // Memoize grid layout calculation
  const calculateGridLayout = useCallback((blocks: BlockData[]) => {
    const rowHeight = 120;
    const containerWidth = window.innerWidth - 100;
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

      if (
        currentRowWidth + blockWidth > containerWidth &&
        currentRow.length > 0
      ) {
        rows.push([...currentRow]);
        currentRow = [];
        currentRowWidth = 0;
      }

      currentRow.push({
        blockId: String(block.id),
        width: blockWidth,
        height: blockHeight,
      });
      currentRowWidth += blockWidth;
    });

    if (currentRow.length > 0) {
      rows.push(currentRow);
    }

    return { rows, rowHeight, containerWidth };
  }, []);

  // Memoize block position calculation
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

  const [jobList, setJobList] = useState<dtoBlockTopBayPlan[]>([]);
  const [header, setHeader] = useState<string[]>([]);
  const [showJobTable, setShowJobTable] = useState(true);
  const [isLoadingJobData, setIsLoadingJobData] = useState(false);
  const [selectedJob, setSelectedJob] = useState<dtoBlockTopBayPlan | null>(
    null
  );

  // Ref để gọi function refresh JobTable
  const jobTableRef = useRef<any>(null);

  const fetchJobData = async (modeType: ModeType) => {
    if (!shipData || !modeType) return;
    setIsLoadingJobData(true);
    try {
      const res = await getJobData(
        shipData.shipCD!,
        shipData.shipYear!,
        shipData.shipVoy!,
        modeType
      );
      setHeader(res.data.header);
      setJobList(res.data.data);
    } catch (error) {
      console.error("Error fetching job data:", error);
      showError(t("errorFetchingJobData"));
    } finally {
      setIsLoadingJobData(false);
    }
  };

  // Handle mode change from page.tsx - sync with JobTable
  const handleModeChange = (newMode: ModeType) => {
    setMode(newMode);
    // Reset header and jobList trước khi fetch để UI cập nhật ngay lập tức
    setHeader([]);
    setJobList([]);
    // Show JobTable when mode changes
    setShowJobTable(true);
    fetchJobData(newMode);
  };

  // Callback để refresh JobTable data sau khi delete thành công
  const handleRefreshJobTableData = useCallback(() => {
    if (jobTableRef.current) {
      jobTableRef.current.refreshContainerData();
    }
  }, [selectedJob, selectedJobIndex]);

  // State để track khi nào cần refresh
  const [pendingRefresh, setPendingRefresh] = useState(false);
  useEffect(() => {
    if (pendingRefresh && jobTableRef.current && mode && showJobTable) {
      jobTableRef.current.fetchContainerAssignPos();
      setPendingRefresh(false);
    }
  }, [jobTableRef.current, pendingRefresh, mode, showJobTable]);

  // Callback để gọi trực tiếp API assignpos
  const handleRefreshAssignPos = useCallback(() => {
    if (jobTableRef.current) {
      jobTableRef.current.fetchContainerAssignPos();
      return;
    }
    setPendingRefresh(true);
  }, [mode, showJobTable]);

  // Callback để refresh toàn bộ job data sau khi delete thành công
  const handleRefreshJobData = useCallback(() => {
    if (mode) {
      fetchJobData(mode);
    }
  }, [mode]);

  const handleRefreshContainerData = useCallback(() => {
    // Refresh container data cho block hiện tại
    if (selectedBlock) {
      fetchContainerData(selectedBlock);
    }
    // Nếu đang ở view blocks, refresh tất cả container data
    if (viewMode === "blocks" && dataAllBlock) {
      dataAllBlock.forEach((block) => {
        fetchContainerData(block.block);
      });
    }
  }, [selectedBlock, viewMode, dataAllBlock]);

  // Callback để xóa containers khỏi combinedData dựa trên vị trí
  const handleRemoveContainerFromData = useCallback(
    (
      positions: Array<{
        block: string;
        bay: string;
        row: string;
        tier: string;
      }>
    ) => {
      console.log(
        "Removing containers from combinedData by position:",
        positions
      );
      setCombinedData((prevData) => {
        const filteredData = prevData.filter((container) => {
          // Kiểm tra nếu container ở vị trí cần xóa
          const shouldRemove = positions.some(
            (pos) =>
              container.block === pos.block &&
              container.bay === pos.bay &&
              container.row === pos.row &&
              container.tier === pos.tier
          );
          return !shouldRemove; // Giữ lại container không ở vị trí cần xóa
        });
        console.log(
          `Removed ${
            prevData.length - filteredData.length
          } containers from combinedData by position`
        );
        return filteredData;
      });
    },
    []
  );

  // Callback để chuyển sang bayDetail mode và tìm container
  const handleNavigateToContainer = useCallback(
    (cntrNo: string, block: string, bay?: string) => {
      console.log(
        `Navigating to container ${cntrNo} in block ${block}${
          bay ? `, bay ${bay}` : ""
        }`
      );

      // Chuyển sang bayDetail mode
      setViewMode("bayDetail");

      // Set selectedBlock và selectedBay
      setSelectedBlock(block);

      if (bay) {
        // Nếu có bay từ viTriBai, tính toán bay index
        const actualBayNumber = parseInt(bay, 10);
        // Bay index = (actualBayNumber + 1) / 2 và làm tròn lên
        // Ví dụ: bay 01,02 -> index 1; bay 03,04 -> index 2; bay 05,06 -> index 3
        const bayIndex = Math.ceil(actualBayNumber / 2);
        setSelectedBay(bayIndex);
        console.log(
          `Switched to bayDetail mode - Block: ${block}, Actual Bay: ${bay} (${actualBayNumber}) -> Bay Index: ${bayIndex}`
        );
      } else {
        // Fallback: tìm container trong combinedData nếu không có bay
        console.log("No bay provided, searching in combinedData...");
        const targetContainer = combinedData.find(
          (container) =>
            container.cntrNo === cntrNo && container.block === block
        );

        if (targetContainer) {
          const actualBayNumber = parseInt(targetContainer.bay, 10);
          const bayIndex = Math.ceil(actualBayNumber / 2);
          setSelectedBay(bayIndex);
          console.log(
            `Found container in combinedData - Actual Bay: ${targetContainer.bay} (${actualBayNumber}) -> Bay Index: ${bayIndex}`
          );
        } else {
          setSelectedBay(1); // Default bay index
          console.log(
            `Container not found in combinedData, using default bay index: 1`
          );
        }
      }
    },
    [combinedData]
  );

  // Zoom functions for content3
  const handleZoomIn = useCallback(() => {
    setZoomLevel((prev) => Math.min(prev + 0.2, maxZoomLevel));
  }, [maxZoomLevel]);

  const handleZoomOut = useCallback(() => {
    setZoomLevel((prev) => Math.max(prev - 0.2, minZoomLevel));
  }, [minZoomLevel]);

  const handleZoomReset = useCallback(() => {
    setZoomLevel(1);
  }, []);

  // Reset scroll position and zoom when switching to blocks view
  const resetViewToDefault = useCallback(() => {
    // Reset zoom level
    setZoomLevel(1);
    // Reset scroll position
    if (content3Ref.current) {
      content3Ref.current.scrollTo(0, 0);
    }
    // Reset scroll position state
    setScrollPosition({ x: 0, y: 0 });
  }, []);

  // Custom setViewMode with reset functionality
  const handleSetViewMode = useCallback(
    (
      mode:
        | "blocks"
        | "bays"
        | "bayDetail"
        | ((
            prevState: "blocks" | "bays" | "bayDetail"
          ) => "blocks" | "bays" | "bayDetail")
    ) => {
      const newMode = typeof mode === "function" ? mode(viewMode) : mode;
      if (newMode === "blocks") {
        resetViewToDefault();
      }
      setViewMode(newMode);
    },
    [resetViewToDefault, viewMode]
  );

  // Handle wheel zoom on content3
  const handleWheelZoom = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        setZoomLevel((prev) =>
          Math.min(Math.max(prev + delta, minZoomLevel), maxZoomLevel)
        );
      }
    },
    [minZoomLevel, maxZoomLevel]
  );

  // Handle keyboard shortcuts for zoom
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case "=":
          case "+":
            e.preventDefault();
            handleZoomIn();
            break;
          case "-":
          case "_":
            e.preventDefault();
            handleZoomOut();
            break;
          case "0":
            e.preventDefault();
            handleZoomReset();
            break;
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleZoomIn, handleZoomOut, handleZoomReset]);

  // Handle block rotation
  const handleRotateBlock = useCallback((blockId: string) => {
    console.log("handleRotateBlock called for blockId:", blockId);
    setBlockRotations((prev) => {
      const currentRotation = prev[blockId] || 0;
      const nextRotation = (currentRotation + 90) % 360;
      console.log(
        "Rotating block",
        blockId,
        "from",
        currentRotation,
        "to",
        nextRotation
      );

      setTimeout(() => {
        blockCoordinate(String(blockId), {
          deg: nextRotation,
        }).catch(console.error);
      }, 0);

      return {
        ...prev,
        [blockId]: nextRotation,
      };
    });
  }, []);

  // Brushing color
  const handleBrushCells = useCallback(
    (blockBayKey: string, cellKeys: string[], color: string | "delete") => {
      setAllCellColors((prev) => {
        const prevBay = prev[blockBayKey] || {};
        const newBay: any = { ...prevBay };

        if (color === "delete") {
          // Logic delete - chỉ xóa planning data, không xóa container thực tế
          cellKeys.forEach((key) => {
            const cellData = newBay[key];

            // Chỉ xóa nếu có planning data (cellColors), không xóa container thực tế
            if (cellData && typeof cellData === "object") {
              console.log(`Deleting planning cell ${key}:`, cellData);

              // Xóa ô cấm nếu đang xóa container 40'
              if (cellData.jobInfo?.sz === "40") {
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
                !existingCell.uniqueKey ||
                existingCell.uniqueKey === currentJob?.uniqueKey;

              if (canBrush) {
                newBay[key] = {
                  color: bgColor,
                  uniqueKey: currentJob?.uniqueKey,
                  jobInfo: {
                    sz: currentJob?.sz,
                    tp: currentJob?.tp,
                  },
                  containerInfo: null,
                  cellType: "pending",
                };

                // Tạo ô cấm cho pending 40'
                if (currentJob?.sz === "40") {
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
                      uniqueKey: currentJob?.uniqueKey,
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
            console.log("Processing selected containers:", availableContainers);

            // Chỉ xử lý số lượng cell tương ứng với số container đã chọn
            const cellsToProcess = cellKeys.slice(
              0,
              availableContainers.length
            );
            console.log(
              `Processing ${cellsToProcess.length} cells for ${availableContainers.length} containers`
            );

            cellsToProcess.forEach((key, index) => {
              const existingCell = newBay[key];
              const canBrush =
                !existingCell ||
                !existingCell.uniqueKey ||
                existingCell.uniqueKey === currentJob?.uniqueKey;

              if (canBrush && index < availableContainers.length) {
                // Lấy container theo index thay vì shift để đảm bảo thứ tự
                const containerToPlace = availableContainers[index];

                newBay[key] = {
                  color: bgColor,
                  uniqueKey: currentJob?.uniqueKey,
                  jobInfo: {
                    sz: currentJob?.sz,
                    tp: currentJob?.tp,
                  },
                  containerInfo: {
                    oprCD: containerToPlace.oprCD || containerToPlace.oprCd,
                    status: containerToPlace.status,
                    tp: containerToPlace.localSztp || containerToPlace.isoSztp,
                    cntrNo: containerToPlace.cntrNo,
                    weight: containerToPlace.weight,
                    position:
                      containerToPlace.vPos || containerToPlace.position,
                  },
                  cellType: "container-placement",
                };

                console.log(
                  `Placed container ${containerToPlace.cntrNo} at cell ${key}`
                );

                // Tạo ô cấm cho container 40'
                if (currentJob?.sz === "40") {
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
                      uniqueKey: currentJob?.uniqueKey,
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
                cell.uniqueKey === job.uniqueKey
              ) {
                planQty++;
              }
            });
          }
        });
        return {
          ...job,
          planQty,
          remainQty: job.qty - planQty,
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
        showError(t("errorFetchingContainerData"));
        return [];
      } finally {
        loadingBlockRef.current.delete(block);
      }
    },
    [loadedBlockContainers]
  );

  // Optimized data fetching with better error handling and loading states
  const fetchDataAllBlock = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await geBlockAllData();
      const data = res.data?.[0];
      const blocks: BlockData[] = data?.blocks ?? [];
      const areas = data?.areas ?? [];

      // Batch transform block data for better performance
      const transformedBlocks = blocks.map((item: BlockData) => ({
        ...item,
        mxbay: Number(item.mxbay),
        mxrow: Number(item.mxrow),
        mxtier: Number(item.mxtier),
        x: Number(item.x),
        y: Number(item.y),
        deg: Number(item.deg),
      }));

      setDataAllBlock(transformedBlocks);
      setAreaData(areas);

      // Calculate grid layout
      const newGridLayout = calculateGridLayout(transformedBlocks);
      setGridLayout(newGridLayout);

      // Initialize positions and states
      const originalPositions: Record<string, { x: number; y: number }> = {};
      const blockLoadState: Record<string, boolean> = {};
      const bayLoadState: Record<string, Record<string, boolean>> = {};

      const updatedBlocks = transformedBlocks.map((block) => {
        // Initialize load states - start all blocks as hidden initially
        blockLoadState[block.id] = false;
        bayLoadState[block.block] = {};
        for (let i = 1; i <= block.mxbay; i++) {
          bayLoadState[block.block][i.toString()] = false;
        }

        // Handle positions - ensure all blocks have proper positions from start
        if (block.x === 0 && block.y === 0) {
          const gridPosition = getBlockPositionInGrid(
            String(block.id),
            newGridLayout
          );
          originalPositions[String(block.id)] = gridPosition;
          return { ...block, ...gridPosition };
        }
        originalPositions[String(block.id)] = { x: block.x, y: block.y };
        return block;
      });

      setOriginalBlockPositions(originalPositions);
      setLoadedBlocks(blockLoadState);
      setLoadedBays(bayLoadState);
      setDataAllBlock(updatedBlocks);

      // Smooth staggered loading with optimized timing for fluid animations
      updatedBlocks.forEach((block: BlockData, blockIndex: number) => {
        setTimeout(() => {
          setLoadedBlocks((prev) => ({ ...prev, [block.id]: true }));
          fetchContainerData(block.block.toString());

          // Load bays with smooth timing to allow transitions to complete
          for (let bayIndex = 1; bayIndex <= block.mxbay; bayIndex++) {
            setTimeout(() => {
              setLoadedBays((prev) => ({
                ...prev,
                [block.block.toString()]: {
                  ...prev[block.block.toString()],
                  [bayIndex.toString()]: true,
                },
              }));
            }, bayIndex * 40); // Increased to 40ms to allow smoother transitions
          }
        }, blockIndex * 80); // Increased to 80ms to prevent jerky overlapping animations
      });

      setTimeout(() => setIsLoading(false), 400); // Increased to allow all animations to complete
    } catch (error) {
      console.error("Error loading block data:", error);
      setIsLoading(false);
      showError(t("errorFetchingData"));
    }
  }, [calculateGridLayout, getBlockPositionInGrid, fetchContainerData]);

  // Optimize data loading with useCallback
  const loadMoreContainers = useCallback(
    (block: string) => {
      fetchContainerData(block);
    },
    [fetchContainerData]
  );

  // Debounced scroll handler for better performance
  const debouncedScrollHandler = useMemo(
    () =>
      debounce((target: HTMLElement) => {
        setScrollPosition({
          x: target.scrollLeft,
          y: target.scrollTop,
        });

        // Load more data when near bottom
        if (
          target.scrollTop + target.clientHeight >=
          target.scrollHeight - 100
        ) {
          if (selectedBlock) {
            loadMoreContainers(selectedBlock);
          } else if (dataAllBlock) {
            dataAllBlock.forEach((block: BlockData) => {
              loadMoreContainers(block.block);
            });
          }
        }
      }, 100), // 100ms debounce
    [loadMoreContainers, selectedBlock, dataAllBlock]
  );

  useEffect(() => {
    const handleScroll = (event: Event) => {
      const target = event.target as HTMLElement;
      debouncedScrollHandler(target);
    };

    const content3Element = document.querySelector(".content3");
    if (content3Element) {
      content3Ref.current = content3Element as HTMLDivElement;
      content3Element.addEventListener("scroll", handleScroll, {
        passive: true,
      });
      return () => content3Element.removeEventListener("scroll", handleScroll);
    }
  }, [debouncedScrollHandler]);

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

  // Preview summary state with optimized fetching
  const [previewSummary, setPreviewSummary] = useState<
    { color: string; key: string; count: number }[]
  >([]);
  const [previewLoading, setPreviewLoading] = useState(false);

  // Optimized preview summary fetching with useCallback
  const fetchPreviewSummary = useCallback(async () => {
    try {
      setPreviewLoading(true);
      const res = await getPreviewSummary(previewData);
      setPreviewSummary(res.data);
    } catch (error) {
      console.error("Error fetching preview summary:", error);
      showError(t("errorFetchingPreviewSummary"));
    } finally {
      setPreviewLoading(false);
    }
  }, [previewData]);

  useEffect(() => {
    fetchPreviewSummary();
  }, [fetchPreviewSummary]);
  // Optimized drag handlers with useCallback
  const handleDragStart = useCallback(
    (blockId: string) => (e: DraggableEvent, data: DraggableData) => {
      dragStartPosition.current = { x: data.x, y: data.y };
      draggingBlockId.current = blockId;
    },
    []
  );

  const handleDragArea = useCallback(
    (areaIndex: number) => (e: DraggableEvent, data: DraggableData) => {
      // Loại bỏ requestAnimationFrame để giảm delay
      tempAreaPosition.current[areaIndex] = { x: data.x, y: data.y };
    },
    []
  );

  const handleDragEnd = useCallback(() => {
    const blockId = draggingBlockId.current;
    if (blockId && tempBlockPosition.current[blockId]) {
      const pos = tempBlockPosition.current[blockId];
      const scrollContainer = content3Ref.current;
      const scrollOffsetX = scrollContainer ? scrollContainer.scrollLeft : 0;
      const scrollOffsetY = scrollContainer ? scrollContainer.scrollTop : 0;
      const absoluteX = pos.x + scrollOffsetX;
      const absoluteY = pos.y + scrollOffsetY;

      // Update block position with API call - bất đồng bộ để không block UI
      setDataAllBlock((prevBlocks) =>
        (prevBlocks ?? []).map((block) => {
          if (String(block.id) === blockId) {
            // Chạy API call bất đồng bộ trong background
            setTimeout(() => {
              blockCoordinate(String(block.id), {
                x: absoluteX.toString(),
                y: absoluteY.toString(),
              }).catch(console.error);
            }, 0);
            return { ...block, x: pos.x, y: pos.y };
          }
          return block;
        })
      );

      setOriginalBlockPositions((prev) => ({
        ...prev,
        [blockId]: { x: absoluteX, y: absoluteY },
      }));
    }

    // Handle area updates
    setAreaData((prevAreas) => {
      const updatedAreas = prevAreas.map((area, index) => {
        const pos = tempAreaPosition.current[index];
        if (pos) {
          // Chạy API call bất đồng bộ trong background
          setTimeout(() => {
            areaCoordinate(String(area.id), {
              x: pos.x.toString(),
              y: pos.y.toString(),
            }).catch(console.error);
          }, 0);
          return { ...area, x: Math.max(0, pos.x), y: Math.max(0, pos.y) };
        }
        return area;
      });

      // Clean up temp positions ngay lập tức thay vì dùng requestAnimationFrame
      tempAreaPosition.current = {};
      tempBlockPosition.current = {};
      draggingBlockId.current = null;

      return updatedAreas;
    });
  }, []);
  // Memoized preview summary component for better performance
  const PreviewSummaryNum = (
    backgroundColor: string,
    key: string,
    number: number
  ) => (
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
          backgroundColor,
          borderRadius: "4px",
        }}
      />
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
  PreviewSummaryNum.displayName = "PreviewSummaryNum";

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
        {/* Zoom Controls */}
        {viewMode === "blocks" && (
          <div className="zoom-controls">
            <div className="zoom-controls__label">
              Zoom: {Math.round(zoomLevel * 100)}%
            </div>
            <button
              onClick={handleZoomIn}
              disabled={zoomLevel >= maxZoomLevel}
              className="zoom-controls__button"
              title="Zoom In (Ctrl + Mouse Wheel Up / Ctrl + +)"
            >
              <AiOutlineZoomIn size={16} />
            </button>
            <button
              onClick={handleZoomOut}
              disabled={zoomLevel <= minZoomLevel}
              className="zoom-controls__button"
              title="Zoom Out (Ctrl + Mouse Wheel Down / Ctrl + -)"
            >
              <AiOutlineZoomOut size={16} />
            </button>
            <button
              onClick={handleZoomReset}
              className="zoom-controls__button"
              title="Reset Zoom to 100% (Ctrl + 0)"
            >
              <MdOutlineZoomOutMap size={16} />
            </button>
          </div>
        )}
        {/* Hiển thị toàn bộ các block - mode = blocks */}
        {viewMode === "blocks" && (
          <>
            {isLoading ? (
              <div
                className="loading-container"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  height: "100%",
                  gap: "16px",
                }}
              >
                <Spin size="large" tip="Đang tải dữ liệu..." />
                <div style={{ color: "#666", fontSize: "14px" }}>
                  Đang tải blocks và containers...
                </div>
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
                  onWheel={handleWheelZoom}
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "75vh",
                    overflow: "auto !important",
                    border: "1px solid var(--border-color)",
                    padding: "20px",
                  }}
                >
                  {/* Scaled content wrapper */}
                  <div
                    style={{
                      transform: `scale(${zoomLevel})`,
                      transformOrigin: "0 0",
                      width: `${100 / zoomLevel}%`,
                      height: `${100 / zoomLevel}%`,
                      position: "relative",
                      transition: "transform 0.15s ease-out",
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
                          deg:
                            blockRotations[String(block.id)] !== undefined
                              ? blockRotations[String(block.id)]
                              : block.deg,
                        };

                        return (
                          <BlockDraggable
                            key={`${block.id}-${scrollPosition.x}-${scrollPosition.y}`}
                            block={displayBlock}
                            index={index}
                            searchContainer={searchContainer}
                            color={bgColor}
                            tempBlockPosition={tempBlockPosition}
                            handleDragStart={handleDragStart}
                            isDraggable={isDraggable}
                            loadedBlocks={loadedBlocks}
                            loadedBays={loadedBays}
                            handleDragEnd={handleDragEnd}
                            setSelectedBlock={setSelectedBlock}
                            setSelectedBay={setSelectedBay}
                            setViewMode={handleSetViewMode}
                            allCellColors={allCellColors}
                            combinedData={combinedData}
                            sizeSmall={sizeConfigs.sizeSmall}
                            radioFilter={previewData}
                            viewMode={viewMode}
                            onRotateBlock={handleRotateBlock} // Pass rotation handler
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
                        const displayArea = {
                          ...area,
                          x: displayX,
                          y: displayY,
                        };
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
                        SIZE={sizeConfigs.sizeMedium}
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
                        shipCD={shipData?.shipCD || "DEFAULT"}
                        shipYear={shipData?.shipYear || "2024"}
                        shipVoy={shipData?.shipVoy || "001"}
                        onRefreshJobTableData={handleRefreshJobTableData}
                        onRefreshJobData={handleRefreshJobData}
                        onRefreshContainerData={handleRefreshContainerData}
                        onRefreshAssignPos={handleRefreshAssignPos}
                        onRemoveContainerFromData={
                          handleRemoveContainerFromData
                        }
                        onDeleteStateChange={(deleteData) => {
                          handleDeleteStateChange(
                            deleteData,
                            `${block.block}_${index + 1}`
                          );
                        }}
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
                SIZE={sizeConfigs.sizeLarge}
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
                shipCD={shipData?.shipCD || "DEFAULT"}
                shipYear={shipData?.shipYear || "2024"}
                shipVoy={shipData?.shipVoy || "001"}
                onRefreshJobTableData={handleRefreshJobTableData}
                onRefreshJobData={handleRefreshJobData}
                onRefreshContainerData={handleRefreshContainerData}
                onRefreshAssignPos={handleRefreshAssignPos}
                onRemoveContainerFromData={handleRemoveContainerFromData}
                onDeleteStateChange={(deleteData) => {
                  handleDeleteStateChange(
                    deleteData,
                    `${selectedBlock}_${selectedBay}`
                  );
                }}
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
              ? handleSetViewMode("blocks")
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

  const handleSelectJob = (index: number) => {
    setSelectedJobIndex(index);
    // Cập nhật selectedJob khi chọn job
    if (index !== null && index !== undefined && jobList && jobList[index]) {
      setSelectedJob(jobList[index]);
    } else {
      setSelectedJob(null);
    }
  };

  const handleSelectContainer = (containers: any[]) => {
    setSelectedContainer(containers);
  };

  // Handle delete state change from YBayDetail
  const handleDeleteStateChange = useCallback(
    (deleteData: any[], blockBayKey?: string) => {
      console.log("🗑️ Handling delete state change:", {
        deleteData,
        blockBayKey,
      });

      // Lưu delete state với thông tin block/bay
      // const enrichedDeleteData = deleteData.map((item) => ({
      //   ...item,
      //   blockBayKey: blockBayKey || "",
      //   timestamp: Date.now(),
      // }));

      // setLastDeleteState(enrichedDeleteData);
    },
    []
  );

  // // Function to undo last delete operation
  // const undoLastDelete = useCallback(() => {
  //   if (lastDeleteState.length > 0) {
  //     console.log("↩️ Undoing last delete operation:", lastDeleteState);
  //     // Logic để undo delete sẽ được implement tại đây
  //     // Có thể gọi API hoặc cập nhật state
  //     setLastDeleteState([]);
  //   }
  // }, [lastDeleteState]);
  return (
    <div style={{ userSelect: "none" }}>
      <LayoutContent
        layoutType={viewMode === "bays" || viewMode === "bayDetail" ? 1 : 10}
        option={{
          floatButton: true,
          hideContent: 4,
        }}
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
                        <Tooltip title="Di chuyển vị trí block">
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
                        </Tooltip>
                      </div>
                    </Col>
                    {/* Help ?? */}
                    <Col span={1}>
                      <Tooltip title="Chi tiết container">
                        <Image
                          width={30}
                          height={30}
                          alt="ruler"
                          style={{
                            backgroundColor: "white",
                            borderRadius: "4px",
                            scale: 1.3,
                            cursor: "pointer",
                          }}
                          src="/assets/image/action/tsContextHelp.png"
                        />
                      </Tooltip>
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
                                      ? t("turnOffColorBrush")
                                      : t("turnOnColorBrush")}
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
                        label={t("cntrNo")}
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
                        label={t("mode")}
                        allowClear
                        showSearch
                        options={
                          shipData?.shipCD
                            ? [
                                {
                                  label: mes("importFull"),
                                  value: "import_full",
                                },
                                {
                                  label: mes("importEmpty"),
                                  value: "import_empty",
                                },
                                {
                                  label: mes("exportFull"),
                                  value: "export_full",
                                },
                                {
                                  label: mes("exportEmpty"),
                                  value: "export_empty",
                                },
                              ]
                            : []
                        }
                        onChange={(value) => {
                          setMode(value);
                          fetchJobData(value);
                        }}
                      />
                    </Col>
                  </Row>
                </Col>
                {/* Save */}
                <Col style={{ marginBottom: -12 }} span={4}>
                  <ActionButtons
                    hideAdd
                    hideDelete
                    hideDivider
                    onSave={() => {}}
                  />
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
                          label={t("opr")}
                          options={[
                            { value: "*", label: "*" },
                            ...getOpr.map((item) => ({
                              value: item,
                              label: item,
                            })),
                          ]}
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
                          label={t("cargoType")}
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
                          label={t("szTp")}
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
                          label={t("fPod")}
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
                          label={t("pod")}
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
                          label={t("vessel")}
                        />
                      </Col>
                    </Row>
                  </Col>

                  <Col span={24}>
                    <Cbutton
                      style={{ width: 110 }}
                      onClick={() => setPreviewData(radioFilter)}
                    >
                      {t("preview")}
                    </Cbutton>
                  </Col>
                  {/* Preview summary loading and data */}
                  {previewLoading ? (
                    <Col span={24}>
                      <Skeleton active paragraph={{ rows: 4 }} />
                    </Col>
                  ) : (
                    previewSummary.map((item, index) => (
                      <Col span={24} key={`${item.key}-${index}`}>
                        {PreviewSummaryNum(item.color, item.key, item.count)}
                      </Col>
                    ))
                  )}
                </Row>
              </Radio.Group>
            </>
          ) : null
        }
        content3={content3()}
      />
      {mode && showJobTable && (
        <JobTable
          ref={jobTableRef}
          key={mode} // Force re-mount when mode changes
          mode={mode}
          header={header}
          setMode={setMode}
          onModeChange={handleModeChange}
          onClose={() => {
            setShowJobTable(false);
            setMode(undefined); // Reset mode khi đóng JobTable
            setHeader([]);
            setJobList([]);
          }}
          jobList={jobList}
          selectedJobIndex={selectedJobIndex}
          onSelectJob={handleSelectJob}
          selectedContainer={selectedContainer}
          onSelectContainer={handleSelectContainer}
          isLoadingJobData={isLoadingJobData}
          setSelectedJob={setSelectedJob}
          selectedJob={selectedJob}
          onNavigateToContainer={handleNavigateToContainer}
        />
      )}
      {/* Debug info */}
      {mode && showJobTable && (
        <div style={{ display: "none" }}>
          JobTable should be rendered with mode: {mode}
        </div>
      )}
    </div>
  );
}
