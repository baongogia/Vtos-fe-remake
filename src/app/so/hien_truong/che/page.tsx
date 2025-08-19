/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import InputEquipment from "@/components/basicUI/CapiSelect/ChooseEquipment";
import InputNumKeyboard from "@/components/basicUI/CapiSelect/SiteSearchCont";
import LayoutContent from "@/components/layoutContent";
import {
  changeJobPosition,
  changeJobPositionDaoChuyen,
  completeJobChe,
  getAllJobList,
  getBayMap,
  getContInArea,
  getContInBay,
  changePosArea,
  changePos,
} from "@/services/so/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  Modal,
  notification,
  Radio,
  Row,
  Segmented,
  Tooltip,
} from "antd";
import { useTranslations } from "next-intl";
import {
  useEffect,
  useRef,
  useState,
  useCallback,
  useLayoutEffect,
} from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import SearchContKeyboard from "./components/SearchCont";
import "./index.scss";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { IoMdCloseCircle } from "react-icons/io";
import { IoFilter } from "react-icons/io5";

interface ContainerData {
  id: string;
  cntrNo: string;
  oprCD: string;
  cntrDetailCD: string;
  isoSztp: string;
  status: string;
  contCondition: string | null;
  cBlock: string;
  cBay: string;
  cRow: string;
  cTier: string;
  TruckNo: string;
  cmdWeight: string;
  pod: string | null;
  cntrClassCD: string | null;
  contCode: string | null;
  cYardJob?: string;
  ctractor?: string;
  isFromCard?: boolean;
  isTail?: boolean;
}

interface AreaData {
  capacity: number;
  capacityUsed: number;
  capacityLeft: number;
}

interface JobListResponse {
  jobList: Array<{
    cntrNo: string;
    oprCD: string;
    isoSztp: string;
    cFE: string;
    cjModeCD: string;
    cmdWeight: string;
    ctractor?: string;
    cBlock?: string;
    cBay?: string;
    cRow?: string;
    cTier?: string;
    cYardJob?: string;
    cPOD?: string | null;
    contCondition?: string | null;
    [key: string]: any;
  }>;
}

interface BlockData {
  location: string;
  type: string;
}

function CHE() {
  const [form] = Form.useForm();
  const [bay, setBay] = useState("");
  const [equip, setEquip] = useState("");
  const [selectedArea, setSelectedArea] = useState("");
  const [containerData, setContainerData] = useState<ContainerData[]>([]);
  const t = useTranslations("CHE");
  const [filteredJobs, setFilteredJobs] = useState<JobListResponse>({
    jobList: [],
  });
  const [actionType, setActionType] = useState<
    "DROP" | "REPOSITION" | "REPOSITION_TO_BLOCK_BAY" | null
  >(null);
  const lastFetchedBlock = useRef<string | null>(null);
  const [api, contextHolder] = notification.useNotification();
  const [containerOnByBay, setContainerOnByBay] = useState<any[]>([]);
  const [isAutoGetJob, setAutoGetJob] = useState<boolean>(false);
  const [containerAreaData, setContainerAreaData] = useState<AreaData>();
  const [selectedContainer, setSelectedContainer] =
    useState<ContainerData | null>(null);
  const [pendingDrop, setPendingDrop] = useState<{
    cTier: string;
    cRow: string;
    cBay?: string;
  } | null>(null);
  const [block, setBlock] = useState<BlockData | null>(null);
  const [bayMapData, setBayMapData] = useState<{
    tier: string;
    row: string;
  } | null>(null);
  const [bayList, setBayList] = useState<string[]>([]);
  // Modal xác nhận hoàn tất công việc
  const [completeModal, setCompleteModal] = useState<{
    open: boolean;
    job: any | null;
  }>({ open: false, job: null });

  // Filter modal state
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>(t("all"));

  // Auto-scaling for renderBayMap inside content3
  const containerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState<number>(1);
  const [contentSize, setContentSize] = useState<{
    width: number;
    height: number;
  }>({
    width: 0,
    height: 0,
  });

  const updateScale = useCallback(() => {
    const containerEl = containerRef.current;
    const contentEl = contentRef.current;
    if (!containerEl || !contentEl) return;

    // Measure available space
    const containerRect = containerEl.getBoundingClientRect();
    const containerWidth = Math.max(0, containerRect.width);
    const containerHeight = Math.max(0, containerRect.height);

    // Measure content's natural size (unscaled)
    const contentWidth =
      contentEl.scrollWidth || contentEl.getBoundingClientRect().width;
    const contentHeight =
      contentEl.scrollHeight || contentEl.getBoundingClientRect().height;

    if (
      contentWidth === 0 ||
      contentHeight === 0 ||
      containerWidth === 0 ||
      containerHeight === 0
    ) {
      setScale(1);
      return;
    }

    // Add a buffer to ensure content fits completely
    const scaleX = (containerWidth * 0.98) / contentWidth;
    const scaleY = (containerHeight * 0.98) / contentHeight;
    const nextScale = Math.min(scaleX, scaleY, 1);

    // Prevent extreme scaling (too small or too large)
    const clampedScale = Math.max(0.2, Math.min(nextScale, 1.5));

    setContentSize({ width: contentWidth, height: contentHeight });
    setScale(clampedScale);
  }, []);

  const fetch = async () => {
    try {
      if (selectedArea) {
        const areaRes = await getContInArea(selectedArea);
        if (areaRes.data.data) {
          setContainerData(areaRes.data.data.data);
          setContainerAreaData(areaRes.data.total);
        }
      } else if (block && bay) {
        const searchFilter: any = [
          {
            key: "block",
            type: FilterOperationType.Ilike,
            value: block.location,
          },
          { key: "bay", type: FilterOperationType.Ilike, value: bay },
        ];
        const bayRes = await getBayMap(searchFilter);
        setBayMapData(bayRes.data);

        const contRes = await getContInBay(block.location, bay);
        if (contRes.data.data) {
          setContainerData(contRes.data.data);
        }
      }
    } catch (error: any) {
      api.error({
        message: t("error"),
        description: error.message,
        placement: "topRight",
        duration: 3,
      });
    }
  };
  useEffect(() => {
    fetch();
  }, [block, bay, selectedArea]);

  const handleGetCongViec = async (
    value?: string,
    block?: BlockData,
    bay?: string,
    selectedArea?: string,
    equip?: string
  ) => {
    try {
      const params: {
        cBlock?: string;
        cBay?: string;
        area?: string;
        equPre?: string;
        cntrNo?: string;
      } = {};
      if (!equip) {
        api.warning({
          message: t("equipment_not_selected"),
          description: t("equipment_please_select"),
          placement: "topRight",
          duration: 3,
        });
        return;
      }
      if (!isAutoGetJob) {
        if (selectedArea) {
          params.area = selectedArea;
        } else {
          if (block?.location) params.cBlock = block.location;
          if (bay) params.cBay = bay;
          if (equip) params.equPre = equip;
          // if (value) params.cntrNo = value;
        }
      } else {
        if (selectedArea) {
          params.area = selectedArea;
        } else {
          if (block?.location) params.cBlock = block.location;
          if (equip) params.equPre = "*";
        }
      }

      const jobRes = await getAllJobList(
        params.cBlock,
        params.cBay,
        params.area,
        params.equPre,
        params.cntrNo
      );
      if (jobRes.data.jobList && jobRes.data.jobList.length > 0) {
        setFilteredJobs(jobRes.data);
        if (value) {
          api.success({
            message: t("job_info_complete"),
            description: t("job_get_success"),
            placement: "topRight",
            duration: 3,
            className: "custom-notification",
          });
        }
      } else {
        setFilteredJobs({ jobList: [] });
        api.warning({
          message: t("warning"),
          description: t("job_not_found"),
          placement: "topRight",
          duration: 3,
        });
      }
    } catch (error: any) {
      api.error({
        message: t("error"),
        description: error.message,
        placement: "topRight",
        duration: 3,
      });
    }
  };

  useEffect(() => {
    if (!block?.location) return;
    if (lastFetchedBlock.current !== block.location) {
      const isReady = bay && equip;
      const equPre = isAutoGetJob ? "*" : equip;

      if ((isAutoGetJob || isReady) && equPre) {
        handleGetCongViec(
          undefined,
          block,
          isAutoGetJob ? undefined : bay,
          undefined,
          equPre
        );
        lastFetchedBlock.current = block.location;
      }
    }
  }, [block?.location, bay, equip, isAutoGetJob]);

  useEffect(() => {
    try {
      if (!bay) return;

      const bayMatchRegex = /\(([^)]+)\)/;
      const normalizedCurrentBay = bay.split("(")[0].trim();
      const matched = bay.match(bayMatchRegex);
      const pairedBay = matched?.[1]?.trim();

      const jobsWithFromCard = filteredJobs.jobList
        .filter((job) => {
          const jobBay = job.cBay?.split("(")[0].trim();
          return jobBay === normalizedCurrentBay || jobBay === pairedBay;
        })
        .map((job) => ({
          ...job,
          isFromCard: true,
        }));

      setContainerOnByBay([...containerData, ...jobsWithFromCard]);
    } catch (error) {
      console.log("Error in CHE component:", error);
    }
  }, [filteredJobs, containerData, bay]);

  useLayoutEffect(() => {
    // Initial measure after mount
    const raf = requestAnimationFrame(updateScale);

    // Recalculate on window resize
    const onResize = () => {
      setTimeout(() => {
        updateScale();
      }, 100);
    };

    window.addEventListener("resize", onResize);

    // Handle orientation change specifically
    const onOrientationChange = () => {
      setScale(1);
      setTimeout(() => {
        updateScale();
      }, 500);
    };

    window.addEventListener("orientationchange", onOrientationChange);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onOrientationChange);
    };
  }, [updateScale]);

  // Recalculate when BayMap-relevant inputs change
  useEffect(() => {
    const raf = requestAnimationFrame(updateScale);
    return () => cancelAnimationFrame(raf);
  }, [
    updateScale,
    containerOnByBay,
    bayMapData,
    equip,
    block,
    bay,
    selectedArea,
  ]);

  // Force scale update when BayMap data changes
  useEffect(() => {
    if (bayMapData?.tier && bayMapData?.row && containerOnByBay.length >= 0) {
      // Wait for BayMap to render, then update scale
      const timeoutId = setTimeout(() => {
        updateScale();
      }, 200);

      // Also update after a longer delay to ensure full render
      const timeoutId2 = setTimeout(() => {
        updateScale();
      }, 1000);

      return () => {
        clearTimeout(timeoutId);
        clearTimeout(timeoutId2);
      };
    }
  }, [bayMapData?.tier, bayMapData?.row, containerOnByBay, updateScale]);

  const handleSelectEquip = (selectedEquip: string) => {
    form.setFieldsValue({ equip: selectedEquip });
    setEquip(selectedEquip);
  };

  const handleSelectBlock = (selectedBlock: any) => {
    if (selectedBlock.type === "Area") {
      form.setFieldsValue({
        area: selectedBlock.location,
        block: "Block",
        bay: "Bay",
      });
      setSelectedArea(selectedBlock.location);
      setBlock(null);
    } else {
      form.setFieldsValue({
        block: selectedBlock.location,
        area: "Area",
      });
      setBlock(selectedBlock);
      setSelectedArea("");

      // Nếu đang ở vùng và có container được chọn, tự động set actionType cho đảo chuyển vào block/bay
      if (selectedArea && selectedContainer) {
        setActionType("REPOSITION_TO_BLOCK_BAY");
        showInfo(t("block_selected_for_reposition"));
      }
    }
  };

  const handleSelectBay = (selectedBay: string) => {
    form.setFieldsValue({ bay: selectedBay });
    setBay(selectedBay);

    // Nếu đang ở vùng và có container được chọn, tự động set actionType cho đảo chuyển vào block/bay
    if (selectedArea && selectedContainer && block?.location) {
      setActionType("REPOSITION_TO_BLOCK_BAY");
      showInfo(t("bay_selected_for_reposition"));
    }
  };

  // Hàm lọc dữ liệu khi tìm kiếm
  const onSearch = (searchText: string) => {
    const filtered = filteredJobs?.jobList.filter((job: any) =>
      job.cntrNo.toLowerCase().includes(searchText.toLowerCase())
    );
    setFilteredJobs({ jobList: filtered });
  };

  // Hàm xử lý đảo chuyển container vào vùng
  const handleRepositionToArea = async () => {
    if (!selectedContainer) {
      showWarning(t("please_select_container"));
      return;
    }
    console.log("selectedContainer", selectedContainer);

    try {
      // Dữ liệu mẫu cho API changePosArea
      const payload = {
        cntrNo: selectedContainer.cntrNo,
        cArea: selectedArea, // Vùng đích (ví dụ: "APRON")
      };

      console.log("Đảo chuyển container vào vùng - Payload:", payload);

      // Gọi API đảo chuyển vào vùng
      await changePosArea(selectedContainer.id, payload);

      showSuccess(t("container_repositioned_to_area_success"));

      // Reset state và fetch lại dữ liệu
      setSelectedContainer(null);
      setPendingDrop(null);
      setActionType(null);

      // Fetch lại dữ liệu để cập nhật UI
      await fetch();
    } catch (error: any) {
      showError(
        error?.response?.data?.message ||
          t("container_reposition_to_area_error")
      );
    }
  };

  // Hàm xử lý drop job vào vùng
  const handleDropJobToArea = async () => {
    if (!selectedContainer) {
      showWarning(t("please_select_container"));
      return;
    }

    try {
      // Dữ liệu mẫu cho API changePosArea với job
      const payload = {
        cntrNo: selectedContainer.cntrNo,
        cArea: selectedArea, // Vùng đích (ví dụ: "APRON")
        cYardJob: selectedContainer.cYardJob, // Thêm thông tin job nếu có
        equPre: equip, // Thiết bị thực hiện
      };

      console.log("Drop job vào vùng - Payload:", payload);

      // Gọi API đảo chuyển vào vùng
      await changePosArea(selectedContainer.id, payload);

      api.success({
        message: t("success"),
        description: t("job_dropped_to_area_success"),
        placement: "topRight",
        duration: 3,
      });

      // Reset state và fetch lại dữ liệu
      setSelectedContainer(null);
      setPendingDrop(null);
      setActionType(null);

      // Fetch lại dữ liệu để cập nhật UI
      await fetch();

      // Reload job list
      if (block?.location || selectedArea) {
        await handleGetCongViec(
          undefined,
          block || undefined,
          bay,
          selectedArea,
          equip
        );
      }
    } catch (error: any) {
      api.error({
        message: t("error"),
        description:
          error?.response?.data?.message || t("job_drop_to_area_error"),
        placement: "topRight",
        duration: 3,
      });
    }
  };

  const getContainerSize = (isoSztp: string): 20 | 40 | null => {
    if (isoSztp && (isoSztp.startsWith("45") || isoSztp.startsWith("40"))) {
      return 40;
    }
    if (isoSztp && (isoSztp.startsWith("22") || isoSztp.startsWith("20"))) {
      return 20;
    }
    return null;
  };

  const getContainerSizeReal = (isoSztp: string): number | null => {
    if (!isoSztp) return null;
    if (isoSztp.startsWith("4") || ["L", "M", "N"].includes(isoSztp)) return 40;
    if (isoSztp.startsWith("2")) return 20;
    return null;
  };

  // Hàm kiểm tra vị trí đặt container hợp lệ
  const isValidPlacement = (
    tierIndex: number,
    rowIndex: number,
    containers: ContainerData[],
    newIsoSztp: string
  ): boolean => {
    // Xác định vị trí đặt
    const targetTier = tierIndex + 1;
    const targetRow = rowIndex + 1;
    const newSize = getContainerSizeReal(newIsoSztp);

    if (targetTier > 1) {
      const below = containers.find(
        (c: ContainerData) =>
          parseInt(c.cTier) === targetTier - 1 && parseInt(c.cRow) === targetRow
      );
      if (!below) return false;
      const belowSize = getContainerSizeReal(below.isoSztp);

      // Không đặt cont 40 lên cont 20
      if (belowSize === 20 && newSize === 40) return false;

      // Nếu đặt cont 20 lên cont 40, chỉ được khi là đuôi cont 40
      if (belowSize === 40 && newSize === 20) return false;

      // Nếu đặt cont 40 lên cont 40, chỉ được nếu isTail === false
      if (belowSize === 40 && newSize === 40 && below.isTail) return false;
    }

    return true;
  };

  const isContainerValidToPlace = (
    tierIndex: number,
    rowIndex: number,
    containers: ContainerData[],
    selectedContainer: ContainerData | null
  ): boolean => {
    const targetTier = tierIndex + 1;
    const targetRow = rowIndex + 1;

    if (targetTier > 1) {
      const below = containers.find(
        (c: ContainerData) =>
          parseInt(c.cTier) === targetTier - 1 &&
          parseInt(c.cRow) === targetRow &&
          (selectedContainer == null ||
            c.cntrNo !== selectedContainer.cntrNo ||
            c.cntrDetailCD !== selectedContainer.cntrDetailCD)
      );
      return !!below;
    }
    return true;
  };

  const contNotAllowedToDaoChuyen = (
    containers: ContainerData[],
    selectedContainer: ContainerData | null
  ): boolean => {
    if (!selectedContainer) return false;

    const currentTier = parseInt(selectedContainer.cTier);
    const currentRow = parseInt(selectedContainer.cRow);
    const currentBay = selectedContainer.cBay;
    const currentBlock = selectedContainer.cBlock;

    const containerAbove = containers.find(
      (c: ContainerData) =>
        parseInt(c.cTier) === currentTier + 1 &&
        parseInt(c.cRow) === currentRow &&
        c.cBay === currentBay &&
        c.cBlock === currentBlock &&
        c.cntrNo !== selectedContainer.cntrNo
    );

    return !!containerAbove;
  };

  // Xử lý click cell trong lưới bay map, kiểm tra nghiệp vụ trước khi thực hiện drop
  const handleBayCellClick = async (
    tierIndex: number,
    rowIndex: number,
    selectedContainer: ContainerData | null,
    changeJobPosition: any
  ) => {
    if (!selectedContainer) return;
    if (contNotAllowedToDaoChuyen(containerOnByBay, selectedContainer)) {
      showWarning(t("container_has_container_above"));
      return;
    }
    if (
      !isValidPlacement(
        tierIndex,
        rowIndex,
        containerOnByBay,
        selectedContainer.isoSztp
      ) ||
      !isContainerValidToPlace(
        tierIndex,
        rowIndex,
        containerOnByBay,
        selectedContainer
      )
    ) {
      const targetTier = tierIndex + 1;
      const targetRow = rowIndex + 1;
      let msg = t("container_invalid_position");
      if (targetTier > 1) {
        const below = containerOnByBay.find(
          (c: ContainerData) =>
            parseInt(c.cTier) === targetTier - 1 &&
            parseInt(c.cRow) === targetRow &&
            (selectedContainer == null ||
              c.cntrNo !== selectedContainer.cntrNo ||
              c.cntrDetailCD !== selectedContainer.cntrDetailCD)
        );
        if (!below) {
          msg = t("container_no_container_below");
        } else {
          const belowSize = getContainerSize(below.isoSztp);
          const newSize = getContainerSize(selectedContainer.isoSztp);
          if (belowSize === 40 && newSize === 20) {
            msg = t("container_invalid_position");
          }
        }
      }
      showWarning(msg);
      return;
    }
    const thisPosition = {
      cTier: (tierIndex + 1).toString(),
      cRow: (rowIndex + 1).toString(),
      cBay: bay,
    };

    if (pendingDrop) {
      try {
        // console.log("selectedContainer", selectedContainer);

        const payload: any = {
          cntrDetailCD: selectedContainer.cntrDetailCD,
          cntrNo: selectedContainer.cntrNo,
          equPre: equip,
          cYardJob: selectedContainer.cYardJob,
          cTractor: selectedContainer.ctractor || "",
          cBlock: block?.location,
          cBay: bay,
          cRow: thisPosition.cRow,
          cTier: thisPosition.cTier,
        };
        const payloadDaoChuyen: any = {
          cntrNo: selectedContainer.cntrNo,
          isoSztp: selectedContainer.isoSztp,
          cBlock: block?.location,
          cBay: bay,
          cRow: thisPosition.cRow,
          cTier: thisPosition.cTier,
          oldpos: `${selectedContainer.cRow}-${selectedContainer.cTier}`,
          oldBlock: selectedContainer.cBlock,
          oldBay: selectedContainer.cBay,
          equNo: equip,
          cTractor: selectedContainer.ctractor || "",
        };
        if (selectedArea) payload.cArea = selectedArea;
        if (actionType === "REPOSITION") {
          await changeJobPositionDaoChuyen(
            selectedContainer.id,
            payloadDaoChuyen
          );
          api.success({
            message: t("container_repositioned"),
            description: t("container_reposition_success"),
            placement: "topRight",
            duration: 2,
            className: "custom-notification",
          });
          setSelectedContainer(null);
          fetch();
        } else if (actionType === "REPOSITION_TO_BLOCK_BAY") {
          // Đảo chuyển từ vùng vào block/bay
          const payloadFromArea: any = {
            cntrNo: selectedContainer.cntrNo,
            isoSztp: selectedContainer.isoSztp,
            cBlock: block?.location,
            cBay: bay,
            cRow: thisPosition.cRow,
            cTier: thisPosition.cTier,
            oldpos: `${selectedContainer.cRow || ""}-${
              selectedContainer.cTier || ""
            }`,
            oldBlock: selectedContainer.cBlock || "",
            oldBay: selectedContainer.cBay || "",
            equNo: equip,
            cTractor: selectedContainer.ctractor || equip,
          };

          await changePos(selectedContainer.id, payloadFromArea);
          api.success({
            message: t("container_repositioned"),
            description: t("container_repositioned_to_block_bay_success"),
            placement: "topRight",
            duration: 3,
          });
          setSelectedContainer(null);
          setActionType(null);
          fetch();
        } else if (actionType === "DROP") {
          await changeJobPosition(payload);
          api.success({
            message: t("container_dropped"),
            description: t("container_position_updated"),
            placement: "topRight",
            duration: 3,
          });
        }

        // fetch();
        handleGetCongViec("", block ?? undefined, bay, selectedArea, equip);
        setPendingDrop(thisPosition);
      } catch (e: any) {
        api.error({
          message: t("error"),
          description:
            e?.response.data?.message || t("container_position_update_error"),
          placement: "topRight",
          duration: 3,
        });
      }
    } else {
      setPendingDrop(thisPosition);
    }
  };

  const getFullJobData = (container: any, jobList: any[]) => {
    const job =
      jobList.find(
        (j) =>
          (j.cntrNo && j.cntrNo === container.cntrNo) ||
          (j.cntrDetailCD && j.cntrDetailCD === container.cntrDetailCD)
      ) || {};

    return {
      id: job.id || container.id,
      cntrDetailCD: job.cntrDetailCD || container.cntrDetailCD || container.ID,
      cntrNo: job.cntrNo || container.cntrNo,
      cYardJob: job.cYardJob || container.cYardJob,
      equPre: equip,
      cBlock:
        job.cBlock || container.cBlock || (block ? block.location : undefined),
      cBay: job.cBay || container.cBay,
      cRow: job.cRow || container.cRow,
      cTier: job.cTier || container.cTier,
      cArea: job.cArea || container.cArea,
      cmdWeight: job.cmdWeight || container.cmdWeight,
      cTractor:
        job.cTractor ||
        job.ctractor ||
        container.cTractor ||
        container.ctractor,
    };
  };

  const renderBayMap = (tier: string, row: string, containerOnByBay: any[]) => {
    const tierNum = parseInt(tier, 10);
    const rowNum = parseInt(row, 10);

    return (
      <div style={{ display: "flex", flexDirection: "column" }}>
        {/* Bảng chính */}
        <div
          className="grid-container"
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "flex-end",
          }}
        >
          {/* Cột số bên trái (Tier) */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginRight: "15px",
            }}
          >
            {[...Array(tierNum)].map((_, tierIndex) => (
              <div
                key={tierIndex}
                style={{
                  height: "80px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                }}
              >
                {tierNum - tierIndex} {/* Đếm ngược từ trên xuống dưới */}
              </div>
            ))}
          </div>

          {/* Lưới chính */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            {[...Array(tierNum)]
              .map((_, tierIndex) => (
                <div key={tierIndex} style={{ display: "flex" }}>
                  {[...Array(rowNum)].map((_, rowIndex) => {
                    const isPendingDrop =
                      pendingDrop &&
                      parseInt(pendingDrop.cTier) === tierIndex + 1 &&
                      parseInt(pendingDrop.cRow) === rowIndex + 1 &&
                      pendingDrop.cBay === bay;
                    // Check if there's a real container here
                    const Data = containerOnByBay.find(
                      (container) =>
                        parseInt(container.cTier) === tierIndex + 1 &&
                        parseInt(container.cRow) === rowIndex + 1
                    );

                    let renderData: ContainerData | null = null;
                    if (Data) {
                      renderData = Data;
                    } else if (isPendingDrop && selectedContainer) {
                      renderData = {
                        ...selectedContainer,
                        cTier: (tierIndex + 1).toString(),
                        cRow: (rowIndex + 1).toString(),
                        cYardJob: selectedContainer.cYardJob,
                        isFromCard: true,
                      };
                    }

                    // Kiểm tra xem nếu cell này chứa container đã được chọn để đảo chuyển
                    const isSelectedForRepositioning =
                      selectedContainer &&
                      renderData &&
                      selectedContainer.cntrNo === renderData.cntrNo &&
                      selectedContainer.cntrDetailCD ===
                        renderData.cntrDetailCD &&
                      !renderData.isFromCard;

                    // Nếu có container thật thì phải xác định nó đến từ đâu
                    const handleCellClick = () => {
                      if (Data) {
                        // Kiểm tra xem container này thuộc containerData hay jobList
                        const isFromJobList = filteredJobs.jobList.some(
                          (job) =>
                            job.cntrNo === Data.cntrNo &&
                            (!job.cntrDetailCD ||
                              job.cntrDetailCD === Data.cntrDetailCD)
                        );

                        if (isFromJobList) {
                          // Đưa vào pendingDrop, chưa mở modal
                          const isSame =
                            selectedContainer?.cntrNo === Data.cntrNo &&
                            selectedContainer?.cntrDetailCD ===
                              Data.cntrDetailCD;
                          if (isSame) {
                            setSelectedContainer(null);
                            setActionType(null);
                            setPendingDrop(null);
                            if (isSame) {
                              setCompleteModal({
                                open: true,
                                job: getFullJobData(Data, filteredJobs.jobList),
                              });
                            }
                          } else {
                            setSelectedContainer(Data);
                            setPendingDrop({
                              cTier: Data.cTier,
                              cRow: Data.cRow,
                              cBay: bay,
                            });
                            setActionType("DROP");

                            // Thông báo để di chuyển vị trí hạ cont
                            api.info({
                              message: t("notification"),
                              description: t("job_select_drop_position"),
                              placement: "topRight",
                              duration: 3,
                            });
                          }
                        } else {
                          // Nếu là container từ containerData, thì set làm selectedContainer để đảo chuyển
                          const isSame =
                            selectedContainer?.cntrNo === Data.cntrNo &&
                            selectedContainer?.cntrDetailCD ===
                              Data.cntrDetailCD;

                          if (isSame) {
                            setSelectedContainer(null);
                            setPendingDrop(null);
                            setActionType(null);
                          } else {
                            if (
                              contNotAllowedToDaoChuyen(containerOnByBay, Data)
                            ) {
                              showWarning(t("container_has_container_above"));
                              return;
                            }
                            setSelectedContainer(Data);
                            setPendingDrop({
                              cTier: Data.cTier,
                              cRow: Data.cRow,
                              cBay: bay,
                            });
                            setActionType("REPOSITION");
                            // Hiệu ứng thông báo khi chọn container để đảo chuyển
                            api.info({
                              message: t("notification"),
                              description: t(
                                "container_selected_for_reposition"
                              ),
                              placement: "topRight",
                              duration: 3,
                            });
                          }
                        }
                      } else {
                        // Vẫn giữ nguyên logic cho cell trống
                        handleBayCellClick(
                          tierIndex,
                          rowIndex,
                          selectedContainer,
                          changeJobPosition
                        );
                      }
                    };

                    return (
                      <div
                        key={rowIndex}
                        className={`grid-cell ${
                          isSelectedForRepositioning
                            ? "container-repositioning-selected"
                            : ""
                        }`}
                        onClick={
                          renderData?.isTail ? undefined : handleCellClick
                        }
                        style={{
                          width: "180px",
                          height: "80px",
                          border: isSelectedForRepositioning
                            ? "3px solid #ff9800"
                            : "1px solid #3eb5e0",
                          display: "flex",
                          flexDirection: "column",
                          fontFamily: "Arial, sans-serif",
                          fontSize: "16px",
                          position: "relative",
                          justifyContent: "space-between",
                          overflow: "hidden",
                          boxShadow: isSelectedForRepositioning
                            ? "0 0 15px rgba(255, 152, 0, 0.7)"
                            : "none",
                          transform: isSelectedForRepositioning
                            ? "translateY(-5px) scale(1.03)"
                            : "none",
                          transition: "all 0.3s ease-in-out",
                          zIndex: isSelectedForRepositioning ? 10 : 1,
                          backgroundColor: isSelectedForRepositioning
                            ? "rgba(255, 248, 225, 0.9)"
                            : renderData &&
                              selectedContainer?.cntrNo ===
                                renderData?.cntrNo &&
                              selectedContainer?.cntrDetailCD ===
                                renderData?.cntrDetailCD &&
                              actionType === "DROP"
                            ? "rgba(0, 128, 0, 0.2)"
                            : "transparent",
                        }}
                      >
                        {renderData ? (
                          renderData.isTail ? (
                            <div
                              style={{
                                backgroundColor: "rgb(220, 220, 220)",
                                position: "relative",
                                width: "100%",
                                height: "100%",
                                overflow: "hidden",
                              }}
                            >
                              {/* Đường chéo 1 */}
                              <div
                                className="diagonal-line diagonal-line-1"
                                style={{
                                  position: "absolute",
                                  width: "215px",
                                  height: "2px",
                                  backgroundColor: "gray",
                                  transform: "rotate(23deg)",
                                  top: "0",
                                  left: "0",
                                  transformOrigin: "left center",
                                }}
                              ></div>
                              {/* Đường chéo 2 */}
                              <div
                                className="diagonal-line diagonal-line-2"
                                style={{
                                  position: "absolute",
                                  width: "215px",
                                  height: "2px",
                                  backgroundColor: "gray",
                                  transform: "rotate(-23deg)",
                                  bottom: "0",
                                  left: "0",
                                  transformOrigin: "left center",
                                }}
                              ></div>
                            </div>
                          ) : (
                            <>
                              {/* Container Number */}
                              <div
                                style={{
                                  backgroundColor: isSelectedForRepositioning
                                    ? "#ffb74d"
                                    : "#d4e9ff",
                                  width: "90%",
                                  position: "relative",
                                  left: "-1vw",
                                  top: "0",
                                  borderRight: isSelectedForRepositioning
                                    ? "1px solid #e65100"
                                    : "1px solid #0056b3",
                                  borderBottom: isSelectedForRepositioning
                                    ? "1px solid #e65100"
                                    : "1px solid #0056b3",
                                  padding: "0.2em 0.1em",
                                  display: "inline-block",
                                  transform: "skew(-30deg)",
                                  fontSize: "20px",
                                  fontWeight: "bold",
                                  paddingLeft: "1vw",
                                  zIndex: 1,
                                }}
                              >
                                <strong
                                  style={{
                                    fontSize: "20px",
                                    fontWeight: "bold",
                                    alignSelf: "flex-start",
                                    transform: "skew(30deg)",
                                    display: "inline-block",
                                    color: isSelectedForRepositioning
                                      ? "#7f0000"
                                      : "black",
                                  }}
                                >
                                  {renderData.cntrNo}
                                </strong>
                              </div>

                              {renderData?.isFromCard ? (
                                <div
                                  style={{
                                    backgroundColor: containerOnByBay.some(
                                      (c) =>
                                        parseInt(c.cTier) === tierIndex + 2 &&
                                        parseInt(c.cRow) === rowIndex + 1 &&
                                        c.isoSztp !== renderData?.isoSztp
                                    )
                                      ? "rgba(255, 0, 0, 0.5)"
                                      : "rgba(0, 128, 0, 0.5)",
                                  }}
                                  className="che-icon"
                                >
                                  {["LO", "GO", "YO"].includes(
                                    renderData.cYardJob as string
                                  ) ? (
                                    <FaChevronUp color="white" size={50} />
                                  ) : (
                                    <FaChevronDown color="white" size={50} />
                                  )}
                                </div>
                              ) : null}

                              {/* Operator & ISO Code */}
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  width: "100%",
                                }}
                              >
                                <span style={{ fontWeight: "bold" }}>
                                  {renderData.oprCD}
                                </span>
                                <span>{renderData.isoSztp}</span>
                                <span>
                                  {renderData.status}
                                  <span style={{ fontWeight: "bold" }}>
                                    ({renderData.contCondition ?? "-"})
                                  </span>
                                </span>
                              </div>

                              {/* Status & Condition */}
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  width: "100%",
                                  alignContent: "center",
                                }}
                              >
                                <span
                                  style={{ fontWeight: "bold", width: "40%" }}
                                >
                                  {renderData.pod ?? ""}
                                </span>
                                <span style={{ width: "25%" }}>
                                  {renderData.cmdWeight}
                                </span>
                                <span style={{ width: "20%" }}>
                                  {renderData.cntrClassCD === "1"
                                    ? "IM"
                                    : renderData.cntrClassCD === "2"
                                    ? "EX"
                                    : ""}
                                </span>
                                <div
                                  style={{
                                    fontWeight: "bold",
                                    backgroundColor: isSelectedForRepositioning
                                      ? "#ffb74d"
                                      : "#d4e9ff",
                                    width: "33px",
                                    textAlign: "end",
                                    position: "relative",
                                    right: "-0.5em",
                                    bottom: "0px",
                                    borderTop: isSelectedForRepositioning
                                      ? "1px solid #e65100"
                                      : "1px solid #0056b3",
                                    borderLeft: isSelectedForRepositioning
                                      ? "1px solid #e65100"
                                      : "1px solid #0056b3",
                                    padding: "0.2em 0.5em",
                                    transform: "skew(-30deg)",
                                    display: "inline-block",
                                  }}
                                >
                                  <strong
                                    style={{
                                      fontSize: "20px",
                                      fontWeight: "bold",
                                      alignSelf: "flex-start",
                                      transform: "skew(30deg)",
                                      display: "inline-block",
                                      color: isSelectedForRepositioning
                                        ? "#7f0000"
                                        : "inherit",
                                    }}
                                  >
                                    {renderData.contCode ?? ""}
                                  </strong>
                                </div>
                              </div>
                            </>
                          )
                        ) : (
                          <div className=""></div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))
              .reverse()}
          </div>
        </div>

        {/* Dòng số bên dưới (Row) */}
        <div
          style={{
            display: "flex",
            marginTop: "5px",
            marginLeft: "23px",
          }}
        >
          {[...Array(rowNum)].map((_, rowIndex) => (
            <div
              key={rowIndex}
              style={{
                width: "180px",
                flexShrink: 0,
                textAlign: "center",
                fontWeight: "bold",
              }}
            >
              {rowIndex + 1 < 10 ? `0${rowIndex + 1}` : rowIndex + 1}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Bấm vào YardJob để chọn container
  const handleClickYardJob = (job: any) => {
    if (!job.cArea) {
      let bayDisplay = job.cBay || "Bay";
      if (job.cBay) {
        const bayNumber = parseInt(job.cBay, 10);
        if (!isNaN(bayNumber)) {
          const mainBay = bayNumber % 2 === 0 ? bayNumber - 1 : bayNumber;
          const pairBay = bayNumber % 2 === 0 ? bayNumber : bayNumber + 1;
          const mainBayStr = mainBay.toString().padStart(2, "0");
          const pairBayStr = pairBay.toString().padStart(2, "0");
          bayDisplay = `${mainBayStr}(${pairBayStr})`;
        }
      }

      form.setFieldsValue({
        area: job.cArea || "Area",
        block: job.cBlock || "Block",
        bay: bayDisplay,
      });
      setBlock({
        location: job.cBlock || "",
        type: "Block",
      });
      setBay(bayDisplay || "");
    }
    const isSame =
      selectedContainer?.cntrNo === job.cntrNo &&
      selectedContainer?.cntrDetailCD === job.cntrDetailCD;

    if (isSame) {
      setSelectedContainer(null);
      setPendingDrop(null);
    } else {
      setSelectedContainer({
        ...job,
        isFromJobList: true,
      });
      setActionType("DROP");
      if (job.cTier && job.cRow) {
        setPendingDrop({
          cTier: job.cTier,
          cRow: job.cRow,
          cBay: job.cBay,
        });
      } else {
        setPendingDrop(null);
      }
    }
  };

  return (
    <>
      {contextHolder}
      <div className="cheArea">
        <LayoutContent
          layoutType={113}
          option={{
            floatButton: true,
          }}
          content1={
            <Form form={form}>
              <Row
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: "#0056b3",
                  padding: "10px",
                  borderRadius: "8px",
                }}
                className="che-content1-row"
                gutter={[12, 12]}
                align="middle"
              >
                {/* Chọn thiết bị */}
                <Col xs={24} sm={12} md={24} lg={6} xl={6}>
                  <Form.Item
                    name="equipment"
                    style={{ margin: 0, width: "100%" }}
                  >
                    <InputEquipment
                      onSelectEquip={handleSelectEquip}
                      onSelectBlock={handleSelectBlock}
                      onSelectBay={handleSelectBay}
                      onBayListChange={setBayList}
                      initialBay={bay}
                      initialBlock={block}
                    />
                  </Form.Item>
                </Col>

                {/* Thông tin thiết bị */}
                <Col xs={24} sm={12} md={24} lg={15} xl={15}>
                  <div
                    className="equipment-info-container"
                    style={{
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      minHeight: "36px",
                    }}
                  >
                    <Row gutter={12} className="equipment-info-row">
                      {/* Navigation buttons */}
                      <Col
                        xs={24}
                        sm={24}
                        md={2}
                        lg={2}
                        xl={1}
                        className="nav-buttons-col"
                      >
                        <button
                          className="nav-btn-prev"
                          onClick={() => {
                            const currentBayIndex = bayList.findIndex(
                              (b) => `${b}` === bay
                            );
                            const prevIndex =
                              (currentBayIndex - 1 + bayList.length) %
                              bayList.length;
                            const newBay = `${bayList[prevIndex]}`;
                            setBay(newBay);
                            form.setFieldsValue({ bay: newBay });
                          }}
                        >
                          {"<"}
                        </button>
                      </Col>

                      {/* Input fields */}
                      <Col
                        xs={24}
                        sm={24}
                        md={18}
                        lg={18}
                        xl={18}
                        className="input-fields-col"
                      >
                        <Row gutter={12} className="input-fields-row">
                          <Col xs={8} sm={8} md={6} lg={6} xl={6}>
                            <Form.Item
                              name="block"
                              className="equipment-form-item"
                            >
                              <Input
                                defaultValue="Block"
                                className="equipment-input"
                              />
                            </Form.Item>
                          </Col>
                          <Col xs={8} sm={8} md={6} lg={6} xl={6}>
                            <Form.Item
                              name="bay"
                              className="equipment-form-item"
                            >
                              <Input
                                defaultValue="Bay"
                                className="equipment-input"
                              />
                            </Form.Item>
                          </Col>
                          <Col xs={8} sm={8} md={6} lg={6} xl={6}>
                            <Form.Item
                              name="area"
                              className="equipment-form-item"
                            >
                              <Input
                                defaultValue="Area"
                                className="equipment-input"
                              />
                            </Form.Item>
                          </Col>

                          <Col xs={24} sm={24} md={6} lg={6} xl={6}>
                            <Form.Item
                              name="cntrNo"
                              className="equipment-form-item"
                            >
                              <SearchContKeyboard onSearch={onSearch} />
                            </Form.Item>
                          </Col>
                        </Row>
                      </Col>

                      {/* Navigation buttons */}
                      <Col
                        xs={24}
                        sm={24}
                        md={2}
                        lg={2}
                        xl={1}
                        className="nav-buttons-col"
                      >
                        <button
                          className="nav-btn-next"
                          onClick={() => {
                            const currentBayIndex = bayList.findIndex(
                              (b) => `${b}` === bay
                            );
                            const nextIndex =
                              (currentBayIndex + 1) % bayList.length;
                            const newBay = `${bayList[nextIndex]}`;
                            setBay(newBay);
                            form.setFieldsValue({ bay: newBay });
                          }}
                        >
                          {">"}
                        </button>
                      </Col>
                    </Row>
                  </div>
                </Col>
                {/* Nút bộ lọc */}
                <Col xs={24} sm={24} md={24} lg={2} xl={2}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      alignItems: "center",
                      height: "100%",
                      width: "100%",
                    }}
                  >
                    <Button
                      onClick={() => setFilterModalOpen(true)}
                      style={{
                        background: "#0056b3",
                        border: "1px solid #fff",
                        borderRadius: "6px",
                        padding: "4px 12px",
                        color: "#fff",
                        height: "36px",
                        fontSize: "12px",
                        fontWeight: "500",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        whiteSpace: "nowrap",
                        width: "100%",
                      }}
                      icon={<IoFilter size={16} />}
                    >
                      <span>
                        {selectedFilter === t("all")
                          ? "Bộ lọc"
                          : selectedFilter}
                      </span>
                    </Button>
                  </div>
                </Col>
              </Row>
            </Form>
          }
          content2={
            <Form form={form}>
              <Row gutter={[12, 12]}>
                {/* Ô tìm kiếm */}
                <Col span={24}>
                  <InputNumKeyboard
                    key={1}
                    onSearch={(value) => {
                      handleGetCongViec(
                        value,
                        block ?? undefined,
                        bay,
                        selectedArea,
                        equip
                      );
                    }}
                  />
                </Col>
                <Col span={24}>
                  <div className="job-toggle-section">
                    <div className="title-main">{t("get_job")}</div>
                    <div className="radio-container">
                      <Radio
                        checked={isAutoGetJob}
                        onClick={() => setAutoGetJob(!isAutoGetJob)}
                        className="job-toggle-radio"
                      ></Radio>
                    </div>
                  </div>
                </Col>

                {/* Danh sách công việc */}
                {filteredJobs ? (
                  <Col span={24}>
                    <Form.Item name="operationCode" style={{ margin: 0 }}>
                      {filteredJobs?.jobList.map((job: any, index: any) => (
                        <Card
                          key={index}
                          className="tally-container-card"
                          onClick={() => handleClickYardJob(job)}
                          style={{
                            boxShadow:
                              selectedContainer?.cntrNo === job.cntrNo
                                ? "0 0 10px #0056b3"
                                : "",
                          }}
                          bordered={true}
                          hoverable
                        >
                          <Tooltip
                            title="Job Type"
                            placement="bottom"
                            overlayClassName="container-tooltip"
                          >
                            <div
                              className="job-type-badge badge"
                              style={{
                                backgroundColor:
                                  selectedContainer?.cntrNo === job.cntrNo
                                    ? "#0056b3"
                                    : "",
                              }}
                            >
                              {job.cYardJob}
                            </div>
                          </Tooltip>

                          <div className="container-card-content">
                            {/* Container number (split display) */}
                            <div className="container-number">
                              {job.cntrNo ? (
                                <>
                                  <span className="prefix">
                                    {job.cntrNo.substring(0, 4)}
                                  </span>
                                  <span className="suffix">
                                    {job.cntrNo.substring(4)}
                                  </span>
                                </>
                              ) : (
                                "N/A"
                              )}
                            </div>

                            {/* Condensed details in just 2 rows */}
                            <div className="container-details">
                              {/* Row 1: Size, Type, Operator, Weight */}
                              <div className="detail-row">
                                <div className="detail-item">
                                  <Tooltip
                                    title={t("operator")}
                                    placement="top"
                                    overlayClassName="container-tooltip"
                                  >
                                    <span className="detail-value">
                                      {job.oprCD || "N/A"}
                                    </span>
                                  </Tooltip>

                                  <Tooltip
                                    title={t("iso_size")}
                                    placement="top"
                                    overlayClassName="container-tooltip"
                                  >
                                    <span className="detail-value">
                                      {job.isoSztp || "N/A"}
                                    </span>
                                  </Tooltip>

                                  <Tooltip
                                    title="Full/Empty"
                                    placement="top"
                                    overlayClassName="container-tooltip"
                                  >
                                    <span className="detail-value">
                                      {job.cFE || "N/A"}
                                    </span>
                                  </Tooltip>
                                  <Tooltip
                                    title={t("solution")}
                                    placement="top"
                                    overlayClassName="container-tooltip"
                                  >
                                    <span className="detail-value">
                                      {job.cjModeCD || "N/A"}
                                    </span>
                                  </Tooltip>
                                </div>
                              </div>

                              {/* Row 2: PODs, Position, Seal, etc. */}
                              <div className="detail-row">
                                <div className="detail-item">
                                  <Tooltip
                                    title={t("port")}
                                    placement="top"
                                    overlayClassName="container-tooltip"
                                  >
                                    <span className="detail-value">
                                      {job.cPOD || "N/A"}
                                    </span>
                                  </Tooltip>
                                  <Tooltip
                                    title={t("weight")}
                                    placement="top"
                                    overlayClassName="container-tooltip"
                                  >
                                    <span className="detail-value">
                                      {job.cmdWeight || "N/A"}
                                    </span>
                                  </Tooltip>

                                  <Tooltip
                                    title={t("tractor")}
                                    placement="bottom"
                                    overlayClassName="container-tooltip"
                                  >
                                    <span className="detail-value">
                                      {job.ctractor || "..."}
                                    </span>
                                  </Tooltip>

                                  <Tooltip
                                    title={t("container_condition")}
                                    placement="bottom"
                                    overlayClassName="container-tooltip"
                                  >
                                    <span className="detail-value">
                                      {job.contCondition || "..."}
                                    </span>
                                  </Tooltip>
                                  <Tooltip
                                    title={t("position")}
                                    placement="bottom"
                                    overlayClassName="container-tooltip"
                                  >
                                    <span className="detail-value emphasized">
                                      {job.cBlock &&
                                      job.cBay &&
                                      job.cRow &&
                                      job.cTier
                                        ? `${job.cBlock}-${job.cBay}-${job.cRow}-${job.cTier}`
                                        : "..."}
                                    </span>
                                  </Tooltip>
                                </div>
                              </div>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </Form.Item>
                  </Col>
                ) : (
                  <></>
                )}
              </Row>
            </Form>
          }
          content3={
            <div className="baydetail-scale-container" ref={containerRef}>
              <div
                className="baydetail-scale-content"
                ref={contentRef}
                style={{
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                  width: contentSize.width ? `${contentSize.width}px` : "auto",
                  height: contentSize.height
                    ? `${contentSize.height}px`
                    : "auto",
                  minWidth: "100px",
                  minHeight: "100px",
                }}
              >
                {equip && block && bay && bayMapData ? (
                  // render baymap khi có block và bay
                  renderBayMap(
                    bayMapData.tier,
                    bayMapData.row,
                    containerOnByBay
                  )
                ) : equip && selectedArea ? (
                  // render vùng
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                      width: "max-content",
                      minWidth: "100%",
                    }}
                  >
                    <div
                      style={{
                        width: "max-content",
                        minWidth: "800px",
                        height: 60,
                        backgroundColor: "rgb(35, 85, 173)",
                        borderRadius: 8,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-evenly",
                        padding: "0 20px",
                      }}
                    >
                      {/* Sức chứa */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          color: "white",
                          fontWeight: "600",
                        }}
                      >
                        <div
                          style={{
                            width: "12px",
                            height: "12px",
                            backgroundColor: "#4CAF50",
                            borderRadius: "50%",
                          }}
                        />
                        <span>
                          {t("capacity")}: {containerAreaData?.capacity}
                        </span>
                      </div>

                      <div
                        style={{
                          width: "1px",
                          height: "40px",
                          backgroundColor: "rgba(255, 255, 255, 0.3)",
                        }}
                      />

                      {/* Thông tin đã sử dụng */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          color: "white",
                          fontWeight: "600",
                        }}
                      >
                        <div
                          style={{
                            width: "12px",
                            height: "12px",
                            backgroundColor: "#FF9800",
                            borderRadius: "50%",
                          }}
                        />
                        <span>
                          {t("used")}: {containerAreaData?.capacityUsed}
                        </span>
                      </div>

                      <div
                        style={{
                          width: "1px",
                          height: "40px",
                          backgroundColor: "rgba(255, 255, 255, 0.3)",
                        }}
                      />

                      {/* Thông tin còn lại */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          color: "white",
                          fontWeight: "600",
                        }}
                      >
                        <div
                          style={{
                            width: "12px",
                            height: "12px",
                            backgroundColor: "#2196F3",
                            borderRadius: "50%",
                          }}
                        />
                        <span>
                          {t("remaining")}: {containerAreaData?.capacityLeft}
                        </span>
                      </div>

                      <div
                        style={{
                          width: "1px",
                          height: "40px",
                          backgroundColor: "rgba(255, 255, 255, 0.3)",
                        }}
                      />

                      <div
                        style={{
                          display: "flex",
                          gap: "50px",
                          alignItems: "center",
                        }}
                      >
                        <Button
                          style={{
                            backgroundColor: "rgba(0, 180, 255, 0.8)",
                            color: "white",
                            border: "1px solid rgba(255, 255, 255, 0.2)",
                            height: "36px",
                            fontSize: "16px",
                            borderRadius: "6px",
                          }}
                          onClick={handleRepositionToArea}
                          disabled={!selectedContainer}
                        >
                          {t("reposition_to_area")}
                        </Button>
                        <Button
                          style={{
                            backgroundColor: "rgba(0, 180, 255, 0.8)",
                            color: "white",
                            border: "1px solid rgba(255, 255, 255, 0.2)",
                            height: "36px",
                            fontSize: "16px",
                            borderRadius: "6px",
                          }}
                          onClick={handleDropJobToArea}
                          disabled={!selectedContainer}
                        >
                          {t("drop_job_to_area")}
                        </Button>
                      </div>
                    </div>

                    {/* Render danh sách container trong area */}
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "12px",
                        padding: "15px",
                        width: "max-content",
                        minWidth: "100%",
                        justifyContent: "flex-start",
                      }}
                    >
                      {containerData && containerData.length > 0 ? (
                        containerData.map((container, index) => (
                          <div
                            key={index}
                            onClick={() => {
                              const isSame =
                                selectedContainer?.cntrNo ===
                                  container.cntrNo &&
                                selectedContainer?.cntrDetailCD ===
                                  container.cntrDetailCD;

                              if (isSame) {
                                setSelectedContainer(null);
                                setPendingDrop(null);
                                setActionType(null);
                              } else {
                                setSelectedContainer(container);
                                setPendingDrop({
                                  cTier: container.cTier,
                                  cRow: container.cRow,
                                  cBay: container.cBay,
                                });
                                // Nếu đang ở vùng và có block/bay được chọn, set actionType cho đảo chuyển vào block/bay
                                if (selectedArea && block?.location && bay) {
                                  setActionType("REPOSITION_TO_BLOCK_BAY");
                                  api.info({
                                    message: t("notification"),
                                    description: t(
                                      "container_selected_for_block_bay_reposition"
                                    ),
                                    placement: "topRight",
                                    duration: 3,
                                  });
                                } else {
                                  setActionType("REPOSITION");
                                  api.info({
                                    message: t("notification"),
                                    description: t(
                                      "container_selected_for_reposition"
                                    ),
                                    placement: "topRight",
                                    duration: 3,
                                  });
                                }
                              }
                            }}
                            style={{
                              width: "160px",
                              height: "100px",
                              border:
                                selectedContainer?.cntrNo ===
                                  container.cntrNo &&
                                selectedContainer?.cntrDetailCD ===
                                  container.cntrDetailCD
                                  ? "3px solid #ff9800"
                                  : "1px solid #3eb5e0",
                              display: "flex",
                              flexDirection: "column",
                              fontFamily: "Arial, sans-serif",
                              fontSize: "12px",
                              position: "relative",
                              overflow: "hidden",
                              boxShadow:
                                selectedContainer?.cntrNo ===
                                  container.cntrNo &&
                                selectedContainer?.cntrDetailCD ===
                                  container.cntrDetailCD
                                  ? "0 0 15px rgba(255, 152, 0, 0.7)"
                                  : "2px 2px 5px rgba(0,0,0,0.1)",
                              transform:
                                selectedContainer?.cntrNo ===
                                  container.cntrNo &&
                                selectedContainer?.cntrDetailCD ===
                                  container.cntrDetailCD
                                  ? "scale(1.02)"
                                  : "none",
                              transition: "all 0.3s ease-in-out",
                              backgroundColor:
                                selectedContainer?.cntrNo ===
                                  container.cntrNo &&
                                selectedContainer?.cntrDetailCD ===
                                  container.cntrDetailCD
                                  ? "rgba(255, 248, 225, 0.9)"
                                  : "white",
                              cursor: "pointer",
                              borderRadius: "4px",
                            }}
                          >
                            {/* Container Number */}
                            <div
                              style={{
                                backgroundColor:
                                  selectedContainer?.cntrNo ===
                                    container.cntrNo &&
                                  selectedContainer?.cntrDetailCD ===
                                    container.cntrDetailCD
                                    ? "#ffb74d"
                                    : "#d4e9ff",
                                width: "90%",
                                position: "relative",
                                left: "-1vw",
                                top: "0",
                                borderRight:
                                  selectedContainer?.cntrNo ===
                                    container.cntrNo &&
                                  selectedContainer?.cntrDetailCD ===
                                    container.cntrDetailCD
                                    ? "1px solid #e65100"
                                    : "1px solid #0056b3",
                                borderBottom:
                                  selectedContainer?.cntrNo ===
                                    container.cntrNo &&
                                  selectedContainer?.cntrDetailCD ===
                                    container.cntrDetailCD
                                    ? "1px solid #e65100"
                                    : "1px solid #0056b3",
                                padding: "0.2em 0.1em",
                                display: "inline-block",
                                transform: "skew(-30deg)",
                                fontSize: "14px",
                                fontWeight: "bold",
                                paddingLeft: "1vw",
                                zIndex: 1,
                              }}
                            >
                              <strong
                                style={{
                                  fontSize: "19px",
                                  fontWeight: "bold",
                                  alignSelf: "flex-start",
                                  transform: "skew(30deg)",
                                  display: "inline-block",
                                  color:
                                    selectedContainer?.cntrNo ===
                                      container.cntrNo &&
                                    selectedContainer?.cntrDetailCD ===
                                      container.cntrDetailCD
                                      ? "#7f0000"
                                      : "inherit",
                                }}
                              >
                                {container.cntrNo}
                              </strong>
                            </div>

                            {/* oprCD & iso & status */}
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                width: "100%",
                                padding: "10px 8px",
                              }}
                            >
                              <span
                                style={{ fontWeight: "bold", fontSize: "17px" }}
                              >
                                {container.oprCD}
                              </span>
                              <span style={{ fontSize: "17px" }}>
                                {container.isoSztp}
                              </span>
                              <span style={{ fontSize: "17px" }}>
                                {container.status}
                              </span>
                            </div>

                            {/* Status & Condition */}
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                width: "100%",
                                padding: "1px 8px",
                              }}
                            >
                              <span
                                style={{ fontWeight: "bold", fontSize: "17px" }}
                              >
                                {container.pod}
                              </span>
                              <span style={{ fontSize: "17px" }}>
                                {container.cmdWeight}
                              </span>
                              <span style={{ fontSize: "17px" }}>
                                {container.contCondition}
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div
                          style={{
                            width: "100%",
                            textAlign: "center",
                            color: "#666",
                            fontSize: "16px",
                            padding: "20px",
                          }}
                        >
                          {t("no_containers_in_area")}
                        </div>
                      )}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          }
        />
        {/* Modal xác nhận hoàn tất công việc */}
        <Modal
          open={completeModal.open}
          onCancel={() => setCompleteModal({ open: false, job: null })}
          centered
          onOk={async () => {
            if (!completeModal.job) return;
            const job = completeModal.job;
            console.log({ job });

            try {
              const payload: any = {
                cntrDetailCD: job.cntrDetailCD,
                cntrNo: job.cntrNo,
                cYardJob: job.cYardJob,
                equPre: equip,
                cBlock: block?.location,
                cBay: job.cBay,
                cRow: job.cRow,
                cTier: job.cTier,
              };
              if (job.cArea) payload.cArea = job.cArea;
              if (job.cmdWeight) payload.cmdWeight = job.cmdWeight;
              if (job.ctractor) payload.cTractor = job.ctractor;
              console.log(
                "Complete job payload with optional fields:",
                payload
              );

              await completeJobChe(job.id, payload);
              api.success({
                message: t("success"),
                description: t("job_complete_success"),
                placement: "topRight",
                duration: 3,
              });
              await fetch();
              setCompleteModal({ open: false, job: null });
              // Reload job list
              const jobRes = await getAllJobList(
                block?.location,
                bay,
                selectedArea,
                equip
              );
              if (jobRes.data.jobList && jobRes.data.jobList.length > 0) {
                setFilteredJobs(jobRes.data);
              } else {
                setFilteredJobs({ jobList: [] });
              }
            } catch (e: any) {
              api.error({
                message: t("error"),
                description:
                  e?.response.data?.message || t("job_complete_error"),
                placement: "topRight",
                duration: 3,
              });
              setCompleteModal({ open: false, job: null });
            }
          }}
          okText={t("confirm")}
          cancelText={t("cancel")}
          title={t("job_confirm_complete")}
        >
          <div>{t("job_confirm_complete_description")}</div>
        </Modal>

        {/* Modal bộ lọc */}
        <Modal
          title="Chọn bộ lọc"
          open={filterModalOpen}
          onCancel={() => setFilterModalOpen(false)}
          footer={null}
          width={320}
          centered
        >
          <div style={{ padding: "5px 0" }}>
            {[
              { key: "all", label: t("all") },
              { key: "enter_ship", label: t("enter_ship") },
              { key: "exit_ship", label: t("exit_ship") },
              { key: "drop_bay", label: t("drop_bay") },
              { key: "exit_bay", label: t("exit_bay") },
              { key: "reposition", label: t("reposition") },
            ].map((option) => (
              <div
                key={option.key}
                onClick={() => {
                  setSelectedFilter(option.label);
                  form.setFieldsValue({ selection: option.label });
                  setFilterModalOpen(false);
                }}
                style={{
                  padding: "10px 16px",
                  margin: "4px 0",
                  borderRadius: "6px",
                  cursor: "pointer",
                  backgroundColor:
                    selectedFilter === option.label ? "#e6f3ff" : "transparent",
                  border:
                    selectedFilter === option.label
                      ? "1px solid #0056b3"
                      : "1px solid transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  transition: "all 0.2s ease",
                  fontSize: "14px",
                  fontWeight: selectedFilter === option.label ? "500" : "400",
                  color: selectedFilter === option.label ? "#0056b3" : "#333",
                }}
                onMouseEnter={(e) => {
                  if (selectedFilter !== option.label) {
                    e.currentTarget.style.backgroundColor = "#f5f5f5";
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedFilter !== option.label) {
                    e.currentTarget.style.backgroundColor = "transparent";
                  }
                }}
              >
                <span>{option.label}</span>
                {selectedFilter === option.label && (
                  <span style={{ color: "#0056b3", fontSize: "12px" }}>✓</span>
                )}
              </div>
            ))}
          </div>
        </Modal>

        {/* Panel hiển thị thông tin container được chọn */}
        {selectedContainer && (
          <div
            style={{
              position: "fixed",
              bottom: "20px",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 9999,
              background: "linear-gradient(90deg, #fff3e0, #ffe0bf)",
              color: "#3d2a12",
              padding: "8px 12px 8px 10px",
              borderRadius: "8px",
              fontSize: "12px",
              fontFamily: "Arial, sans-serif",
              boxShadow: "0 6px 16px rgba(255, 152, 0, 0.35)",
              border: "1px solid #ffc78a",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
            }}
          >
            <div
              style={{
                width: "4px",
                height: "22px",
                backgroundColor: "#ff9800",
                borderRadius: "2px",
              }}
            />

            <span
              style={{
                fontWeight: "bold",
                fontSize: "14px",
                color: "#e67c00",
                letterSpacing: "0.2px",
              }}
            >
              {selectedContainer.cntrNo}
            </span>

            <div style={{ color: "#cc8a3a", fontSize: "14px" }}>•</div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                flexWrap: "nowrap",
                overflow: "hidden",
                fontWeight: 600,
              }}
            >
              <span>{selectedContainer.oprCD}</span>
              <span style={{ color: "#cc8a3a" }}>•</span>
              <span>{selectedContainer.isoSztp}</span>
              <span style={{ color: "#cc8a3a" }}>•</span>
              <span>{selectedContainer.cmdWeight}</span>
              {selectedContainer.pod && (
                <>
                  <span style={{ color: "#cc8a3a" }}>•</span>
                  <span>{selectedContainer.pod}</span>
                </>
              )}
              <span style={{ color: "#cc8a3a" }}>•</span>
              <span
                style={{
                  whiteSpace: "nowrap",
                }}
              >
                {selectedContainer.cBlock}-{selectedContainer.cBay}-
                {selectedContainer.cRow}-{selectedContainer.cTier}
              </span>
              {selectedContainer.cYardJob && (
                <>
                  <span style={{ color: "#cc8a3a" }}>•</span>
                  <span style={{ fontWeight: 600 }}>
                    {selectedContainer.cYardJob}
                  </span>
                </>
              )}
            </div>

            <button
              onClick={() => setSelectedContainer(null)}
              style={{
                background: "none",
                border: "none",
                color: "#e67c00",
                cursor: "pointer",
                padding: 0,
                marginTop: 2,
              }}
              aria-label="Close selected container panel"
              title="Close"
            >
              <IoMdCloseCircle size={18} />
            </button>
          </div>
        )}
      </div>
    </>
  );
}

export default CHE;
