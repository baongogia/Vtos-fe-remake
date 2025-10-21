/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CPortSelect from "@/components/basicUI/CapiSelect/CangXepSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import InputNumKeyboard from "@/components/basicUI/CapiSelect/SiteSearchCont";
import BayDetail from "@/components/BayDetail";
import ContainerCard from "@/components/ContainerCard";
import LayoutContent from "@/components/layoutContent";
import { AppDispatch } from "@/lib/store";
import {
  clearShipData,
  updateShipData,
} from "@/lib/store/slices/shipDataSlice";
import { dtoShipSchedule } from "@/model/ship/ship-schedule/shipSchedule";
import {
  getBay,
  getCongViec,
  getContByBay,
  getTauChuyen,
  getThietBi,
  getToDoiCongNhan,
} from "@/services/so/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import {
  Button,
  Card,
  Col,
  Form,
  Modal,
  notification,
  Radio,
  Row,
  Table,
  Grid,
  Badge,
  Input,
} from "antd";
import {
  SettingOutlined,
  TeamOutlined,
  ToolOutlined,
  GlobalOutlined,
  EnvironmentOutlined,
  CompassOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useLayoutEffect,
  useMemo,
} from "react";
import { useDispatch } from "react-redux";
import "./index.scss";
import { useBroadcastChannel } from "@/hooks/useBroadcastChannel";
import { showError, showSuccess } from "@/hooks/useNotification";
import { useTranslations } from "next-intl";
import { GiCargoShip } from "react-icons/gi";

const { useBreakpoint } = Grid;

interface BoardCastChannelNew {
  isSubmit: boolean; // Define the type of your bookingAssignItems here
}

// Interface Barge's Info
interface BargeInfo {
  capacity?: number;
  used?: number;
  cont20?: number;
  cont40?: number;
  remaining?: number;
}

// Helper: Calculation TEU
const calculateTEUUsage = (containers: any[]) => {
  let cont20 = 0;
  let cont40 = 0;

  for (const cont of containers) {
    if (cont.isoSztp?.startsWith("2")) {
      cont20 += 1;
    } else if (cont.isoSztp?.startsWith("4")) {
      cont40 += 1;
    }
  }
  const usedTEU = cont20 + cont40 * 2;
  return { used: usedTEU, cont20, cont40 };
};

export default function Tally() {
  const t = useTranslations("Tally");
  const screens = useBreakpoint();

  // Initialize form
  const [form] = Form.useForm();
  const dispatch = useDispatch<AppDispatch>();
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [isBayModalOpen, setIsBayModalOpen] = useState(false);
  const [isAdditionalInfoModalOpen, setIsAdditionalInfoModalOpen] =
    useState(false);
  const [isBargeJobModalOpen, setIsBargeJobModalOpen] = useState(false);
  const [selectedBay, setSelectedBay] = useState<any>(null);
  const [loadingJobIndex, setLoadingJobIndex] = useState<number | null>(null);
  const [selectedJobIndex, setSelectedJobIndex] = useState<number | null>(null);
  const [selectedJob, setSelectedJob] = useState<any>();
  // State for selected items
  const [selectedShip, setSelectedShip] = useState<dtoShipSchedule>();
  const [selectedWorkerTeam, setSelectedWorkerTeam] = useState<any>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<any>(null);

  // Add this near your other state declarations
  const [isAutoGetJob, setAutoGetJob] = useState<boolean>(false);
  const [api, contextHolder] = notification.useNotification();
  const [bargeCapacityInfo, setBargeCapacityInfo] = useState<BargeInfo | null>(
    null
  );
  const [jobData, setJobData] = useState<any>([]);
  const [ships, setShips] = useState<dtoShipSchedule[]>([]);
  const [workerTeams, setWorkerTeams] = useState<any[]>([]);
  const [equipments, setEquipments] = useState<any[]>([]);
  const [bays, setBays] = useState<any[]>([]);
  const [contByBay, setContByBay] = useState<any[]>([]);
  const submitSuccessfully =
    useBroadcastChannel<BoardCastChannelNew>("isSubmit");

  const lastSubmitTimeRef = useRef<number>(0);

  // Reflow-scaling for BayDetail inside content3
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

    // Add a larger buffer (10%) to ensure content fits completely
    const scaleX = (containerWidth * 1) / contentWidth;
    const scaleY = (containerHeight * 1) / contentHeight;
    const nextScale = Math.min(scaleX, scaleY, 1);

    // Prevent extreme scaling (too small or too large)
    const clampedScale = Math.max(0.2, Math.min(nextScale, 1.5));

    setContentSize({ width: contentWidth, height: contentHeight });
    setScale(clampedScale);
  }, []);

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

  // Recalculate when BayDetail-relevant inputs change
  useEffect(() => {
    const raf = requestAnimationFrame(updateScale);
    return () => cancelAnimationFrame(raf);
  }, [
    updateScale,
    selectedJob,
    selectedBay,
    contByBay,
    selectedEquipment,
    selectedWorkerTeam,
    selectedShip,
  ]);

  // Force scale update when BayDetail data changes
  useEffect(() => {
    if (selectedBay?.bayAmount && contByBay.length > 0) {
      // Wait for BayDetail to render, then update scale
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
  }, [selectedBay?.bayAmount, contByBay, updateScale]);

  const getModalWidth = () => {
    if (screens.xl) return 1000;
    if (screens.lg) return 900;
    if (screens.md) return 800;
    if (screens.sm) return "95vw";
    return "95vw";
  };

  useEffect(() => {
    if (submitSuccessfully?.message?.isSubmit) {
      const currentTime = Date.now();
      if (currentTime - lastSubmitTimeRef.current > 1000) {
        lastSubmitTimeRef.current = currentTime;
        if (selectedBay) {
          handleBaySelection(selectedBay);
        }
      }
    }
  }, [submitSuccessfully?.message]); // Only depend on the message property

  const fetchAllData = useCallback(async () => {
    try {
      const [TauChuyen, ToDoiCongNhan, ThietBi] = await Promise.all([
        getTauChuyen(),
        getToDoiCongNhan(),
        getThietBi(),
      ]);
      setShips(TauChuyen.data.data);
      setWorkerTeams(ToDoiCongNhan.data.data);
      setEquipments(ThietBi.data.data);
    } catch (error: any) {
      showError(error.message);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // Disable scrolling on component mount and re-enable on unmount
  useEffect(() => {
    // Disable scrolling
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    // Re-enable scrolling on component unmount
    return () => {
      document.body.style.overflow = "auto";
      document.documentElement.style.overflow = "auto";
    };
  }, []);

  // Table columns
  const shipColumns = [
    { title: t("shipName"), dataIndex: "shipName", key: "shipName" },
    { title: t("shipCode"), dataIndex: "shipCD", key: "shipCD" },
    { title: t("voyage"), dataIndex: "imExVoy", key: "imExVoy" },
  ];

  // Open modal to show all lists
  const openModal = () => {
    setIsOpenModal(true);
  };

  // Open Bay modal
  const openBayModal = () => {
    setIsBayModalOpen(true);
  };

  // Open additional info modal
  const openAdditionalInfoModal = () => {
    setIsAdditionalInfoModalOpen(true);
  };

  // Enhanced handleShipSelection to check for auto-close
  const handleShipSelection = (record: any) => {
    dispatch(updateShipData(record));
    setSelectedShip(record);
  };

  // Enhanced handleWorkerTeamSelection to check for auto-close
  const handleWorkerTeamSelection = (record: any) => {
    setSelectedWorkerTeam(record);
    // checkAutoClose();
  };

  // Enhanced handleEquipmentSelection to check for auto-close
  const handleEquipmentSelection = (record: any) => {
    setSelectedEquipment(record);
  };

  // Reorganize bays by hatch (khoang)
  const getBaysByHatch = () => {
    // Group bays by hatchAmount
    const hatchGroups: Record<number, any[]> = {};

    // First, group all bays by their hatchAmount
    bays?.forEach((bay) => {
      const hatchAmount = bay.hatchAmount;
      if (!hatchGroups[hatchAmount]) {
        hatchGroups[hatchAmount] = [];
      }

      // Only add odd-numbered bays to the display
      const bayNum = parseInt(bay.bayAmount);
      if (bayNum % 2 === 1) {
        hatchGroups[hatchAmount].push(bay);
      }
    });

    // Convert to array of objects sorted by hatch number
    return Object.entries(hatchGroups)
      .map(([hatch, baysInHatch]) => {
        // Sort bays by bayAmount within each hatch
        const sortedBays = [...(baysInHatch as any[])].sort(
          (a, b) => parseInt(a.bayAmount) - parseInt(b.bayAmount)
        );

        return {
          hatch: parseInt(hatch),
          bays: sortedBays,
        };
      })
      .sort((a, b) => a.hatch - b.hatch);
  };

  // Get the paired bay for any bay (used for displaying 03[02], etc.)
  const getPairedBay = useCallback(
    (bay: any): any => {
      const bayNum = parseInt(bay.bayAmount);
      // Only odd-numbered bays in second group have pairs
      if (bayNum % 2 === 1) {
        // Find the paired bay with number = current bay - 1
        return bays.find((b) => parseInt(b.bayAmount) === bayNum - 1) || null;
      }
      return null;
    },
    [bays]
  );

  // Display format for paired bays
  const formatBayWithPair = useCallback(
    (bay: any): string => {
      const pairedBay = getPairedBay(bay);
      if (pairedBay) {
        return `${bay.bayAmount}[${pairedBay.bayAmount}]`;
      }
      return bay.bayAmount;
    },
    [getPairedBay]
  );

  // Get container by bay
  const getContainerByBay = useCallback(
    async (shipKey: string, cVBay: string) => {
      if (cVBay === "NaN") {
        showError(t("noneBay"));
        return;
      } else if (shipKey && cVBay) {
        try {
          const res = await getContByBay(shipKey, cVBay);
          const gcWork = res.data.gcWork || [];
          const quayJob = res.data.quayJob || [];
          const allData = [...gcWork, ...quayJob];

          if (res.status === 200) {
            setContByBay(allData);
          } else {
            showError(t("noContainerData"));
          }
        } catch (error: any) {
          showError(error.message);
        }
      }
    },
    [] // Add selectedShip as dependency to recreate the callback when ship changes
  );

  // New useEffect to call getContainerByBay when the ship changes
  useEffect(() => {
    if (selectedShip?.shipKey && selectedBay?.bayAmount) {
      getContainerByBay(selectedShip.shipKey, selectedBay.bayAmount);
    } else {
      // Reset container data if ship changes and no bay is selected
      setContByBay([]);
    }
  }, [selectedShip]);

  // Enhanced Bay Selection handling
  const handleBaySelection = (bay: any) => {
    if (bay !== null || bay !== undefined || bay !== "NaN") {
      setSelectedBay(bay);
      form.setFieldsValue({
        bay: formatBayWithPair(bay),
      });
      getContainerByBay(selectedShip?.shipKey || "", bay.bayAmount || "");

      setIsBayModalOpen(false);
      handleGetCongViec("", bay.bayAmount, selectedEquipment?.equNo || "");
      // Show success notification for bay selection
      api.success({
        message: t("baySelected"),
        description: `${t("baySelectedMessage")} ${formatBayWithPair(bay)}`,
        placement: "topRight",
        duration: 2,
        className: "custom-notification",
      });
    }
  };

  // Clean state Barge Capacity
  useEffect(() => {
    // If ship selected is not barge
    if (selectedShip?.vesselType !== "B") {
      setBargeCapacityInfo(null);
    }
  }, [selectedShip]);

  // Enhanced save and close with animation timing
  const handleSave = async () => {
    form.setFieldsValue({
      ship: selectedShip
        ? `${selectedShip.shipName} - ${selectedShip.shipCD}/${selectedShip.imExVoy}`
        : "",
      shipVoy: selectedShip ? selectedShip.imExVoy : "",
      workerTeam: selectedWorkerTeam ? selectedWorkerTeam.wGroupName : "",
      equipment: selectedEquipment ? selectedEquipment.equNo : "",
    });

    // Only fetch Bay and Job when all required selections are made
    if (selectedShip && selectedWorkerTeam && selectedEquipment) {
      const shipKey = selectedShip?.shipKey || "";

      // If ship is Barge, step on choose Bay
      if (selectedShip.vesselType === "B") {
        try {
          console.log(">>> BẮT ĐẦU VÀO LUỒNG SÀ LAN");

          handleGetCongViec("", undefined, selectedEquipment?.equNo || "");

          const containersRes = await getContByBay(shipKey, "");
          const allContainersOnBarge = (
            containersRes.data?.gcWork || []
          ).concat(containersRes.data?.quayJob || []);

          if (containersRes.status === 200) {
            setContByBay(allContainersOnBarge);
          } else {
            setContByBay([]);
          }

          // Calculaion TEU
          const usageData = calculateTEUUsage(containersRes.data?.gcWork);
          const capacity = selectedShip.iMaxTEU || 0;
          const remaining = capacity - usageData.used;

          const bargeInfoObject: BargeInfo = {
            capacity,
            used: usageData.used,
            cont20: usageData.cont20,
            cont40: usageData.cont40,
            remaining,
          };
          setBargeCapacityInfo(bargeInfoObject);

          // Hiển thị thông báo thành công
          api.success({
            message: t("completeSelection"),
            description: t("jobListUpdatedForBarge"),
            placement: "topRight",
            duration: 3,
            className: "custom-notification",
          });

          // Xóa dữ liệu bay cũ nếu có
          setSelectedBay(null);
          setBays([]);
        } catch (error: any) {
          showError(error.message);
          setContByBay([]);
          setBargeCapacityInfo(null);
        }
      } else {
        // Logic cũ cho tàu container thông thường
        const shipCD = selectedShip?.shipCD;

        const searchFilterBay = shipCD
          ? [{ key: "shipCD", type: FilterOperationType.Ilike, value: shipCD }]
          : [];

        try {
          const [Bay] = await Promise.all([getBay(searchFilterBay)]);
          setBays(Bay.data.data);
          handleGetCongViec(
            "",
            selectedBay?.bayAmount,
            selectedEquipment?.equNo || ""
          );

          // Giữ nguyên thông báo cũ
          if (!selectedBay) {
            api.success({
              message: t("completeSelection"),
              description: t("pleaseSelectBay"),
              placement: "topRight",
              duration: 3,
              className: "custom-notification",
            });
          } else {
            api.success({
              message: t("completeSelection"),
              description: t("completeSelectionDescription"),
              placement: "topRight",
              duration: 3,
              className: "custom-notification",
            });
          }
        } catch (error: any) {
          showError(error.message);
        }
      }
    }

    // Add a small delay for animation to complete
    setTimeout(() => {
      setIsOpenModal(false);
    }, 100);
  };

  const handleGetCongViec = async (
    value?: string,
    cBay?: string,
    equNo?: string
  ) => {
    try {
      const shipKey = selectedShip?.shipKey;
      if(!shipKey) {
        return;
      }
      const searchFilterJob: any = [];
      searchFilterJob.push({
        key: "shipKey",
        type: FilterOperationType.Ilike,
        value: shipKey,
      });
      if (value) {
        searchFilterJob.push({
          key: "cntrNo",
          type: FilterOperationType.IContains,
          value: value,
        });
      }
      if (!isAutoGetJob) {
        if (!cBay && selectedShip?.vesselType !== "B") {
          api.warning({
            message: t("bayNotSelected"),
            description: t("pleaseSelectBayForJob"),
            placement: "topRight",
            duration: 3,
          });
          return;
        }

        if (selectedShip?.vesselType !== "B") {
          searchFilterJob.push({
            key: "cMaLoaiPT1",
            type: FilterOperationType.IContains,
            value: equNo,
          });
        }
        
        if (cBay) {
          searchFilterJob.push({
            key: "cVBay",
            type: FilterOperationType.IContains,
            value: cBay,
          });
        }
      }
      console.log("Đang gọi API công việc với filter:", searchFilterJob);
      const res = await getCongViec(searchFilterJob);
      setJobData(res.data.data);
    } catch (error) {
      api.error({
        message: t("errorGettingJob"),
        description:
          error instanceof Error ? error.message : t("errorOccurred"),
        placement: "topRight",
        duration: 3,
      });
    }
  };

  // Handle container card click with loading state
  const handleContainerCardClick = (index: number) => {
    setLoadingJobIndex(index);
    const job = jobData[index];
    const exportJobTypes = ["LD"];

    // Kiểm tra xem có phải công việc xuất của sà lan không
    if (
      job.bargeCode &&
      job.bargeYear &&
      exportJobTypes.includes(job.jobTypeRF)
    ) {
      // Nếu đúng, đây là luồng xử lý đặc biệt
      console.log("Phát hiện công việc xuất sà lan. Mở modal tượng trưng.");
      setSelectedJobIndex(index); // Vẫn chọn job để highlight trên UI
      setSelectedJob(job);
      setIsBargeJobModalOpen(true); // Mở modal mới
      setLoadingJobIndex(null); // Tắt loading ngay lập tức
    } else {
      // If this container was already selected, you can toggle the selection off
      if (selectedJobIndex === index) {
        setSelectedJobIndex(null);
        setSelectedJob(null);
      } else {
        // Chỉ thực hiện chọn Bay nếu không phải là Sà Lan
        if (selectedShip?.vesselType !== "B") {
          const bay =
            parseInt(jobData[index].cVBay) % 2
              ? jobData[index].cVBay
              : String(parseInt(jobData[index].cVBay) + 1).padStart(2, "0");
          handleBaySelection({
            id: jobData[index].bayId,
            bayAmount: bay,
            hatchAmount: jobData[index].hatchAmount,
          });
        }
        setSelectedJobIndex(index);
        setSelectedJob({
          id: jobData[index].id,
          shipKey: jobData[index].shipKey,
          cntrNo: jobData[index].cntrNo,
          jobTypeRF: jobData[index].jobTypeRF,
          sealNo: jobData[index].sealNo,
          sealNo1: jobData[index].sealNo1,
          sealNo2: jobData[index].sealNo2,
          isoSztp: jobData[index].isoSztp,
          remark: jobData[index].remark,
          workerCD: jobData[index].workerCD,
          cMaLoaiPT1: jobData[index].cMaLoaiPT1,
          cMaLoaiPT2: jobData[index].cMaLoaiPT2,
          contCondition: jobData[index].contCondition,
          cVBay: jobData[index].cVBay,
          cVRow: jobData[index].cVRow,
          cVTier: jobData[index].cVTier,
          cBlock: jobData[index].cBlock,
          cBay: jobData[index].cBay,
          cRow: jobData[index].cRow,
          cTier: jobData[index].cTier,
          jobStatus: jobData[index].jobStatus,
        });
      }

      // Simulate loading process
      setTimeout(() => {
        // Here you would normally do something with the selected container
        api.info({
          message: t("containerSelected"),
          description: `${t("containerSelectedMessage")} ${
            jobData[index].cntrNo
          }`,
          placement: "topRight",
          duration: 2,
        });

        setLoadingJobIndex(null);
      }, 2000);
    }
  };

  // Set initial form values
  useEffect(() => {
    form.setFieldsValue({
      ship: selectedShip
        ? `${selectedShip.shipName} - ${selectedShip.shipCD}/${selectedShip.imExVoy}`
        : "",
      bay: selectedBay ? formatBayWithPair(selectedBay) : "",
    });
    if (!selectedShip) {
      dispatch(clearShipData());
    }
  }, [
    form,
    selectedShip,
    selectedWorkerTeam,
    dispatch,
    formatBayWithPair,
    selectedEquipment,
    selectedBay,
  ]);

  // Set default values for radio buttons when modal opens
  useEffect(() => {
    if (isAdditionalInfoModalOpen) {
      // Restore saved filter values or set defaults
      const currentValues = form.getFieldsValue();
      const valuesToSet = {
        containerSize: currentValues.containerSize || "all",
        containerStatus: currentValues.containerStatus || "all",
        workType: currentValues.workType || "all",
        operator: currentValues.operator || null,
        port: currentValues.port || null,
        pod: currentValues.pod || null,
        fpod: currentValues.fpod || null,
      };
      form.setFieldsValue(valuesToSet);
    }
  }, [isAdditionalInfoModalOpen, form]);

  // State to track if filters are applied
  const [hasFilters, setHasFilters] = useState(false);

  // Check if any filter is applied
  const hasActiveFilters = () => {
    const containerSize = form.getFieldValue("containerSize");
    const containerStatus = form.getFieldValue("containerStatus");
    const workType = form.getFieldValue("workType");
    const operator = form.getFieldValue("operator");
    const port = form.getFieldValue("port");
    const pod = form.getFieldValue("pod");
    const fpod = form.getFieldValue("fpod");

    const hasFilter =
      (containerSize && containerSize !== "all") ||
      (containerStatus && containerStatus !== "all") ||
      (workType && workType !== "all") ||
      (operator && operator !== null && operator !== "") ||
      (port && port !== null && port !== "") ||
      (pod && pod !== null && pod !== "") ||
      (fpod && fpod !== null && fpod !== "");

    setHasFilters(hasFilter);
    return hasFilter;
  };

  // Handle form field changes
  const handleFormChange = () => {
    setTimeout(() => {
      hasActiveFilters();
    }, 100);
  };

  const [searchShip, setSearchShip] = useState("");

  const handleSearchShip = (value: string) => {
    setSearchShip(value);
  };

  const filteredShips = useMemo(() => {
    const query = (searchShip || "").toLowerCase();
    if (!query) return ships;
    return ships.filter((ship: any) => {
      const name = ship.shipName?.toLowerCase() || "";
      const code = ship.shipCD?.toLowerCase() || "";
      const voy = ship.imExVoy?.toLowerCase() || "";
      return (
        name.includes(query) || code.includes(query) || voy.includes(query)
      );
    });
  }, [ships, searchShip]);

  // Update filter status when form values change
  useEffect(() => {
    const timer = setTimeout(() => {
      hasActiveFilters();
    }, 100);
    return () => clearTimeout(timer);
  }, [form.getFieldsValue()]);

  // Listen to form value changes and update filter status
  useEffect(() => {
    const checkFilters = () => {
      hasActiveFilters();
    };

    // Check filters when modal opens
    if (isAdditionalInfoModalOpen) {
      setTimeout(checkFilters, 200);
    }
  }, [isAdditionalInfoModalOpen]);

  return (
    <>
      {contextHolder}
      <LayoutContent
        layoutType={113}
        option={{
          floatButton: true,
        }}
        content1={
          <div className="tally-header-section">
            <Row gutter={[12, 12]} align="middle">
              {/* Ship Selection */}
              <Col span={8}>
                <div
                  className={`tally-info-card ${
                    selectedShip ? "tally-info-selected" : "tally-info-empty"
                  }`}
                  onClick={openModal}
                >
                  {selectedShip ? (
                    <div className="tally-info-content">
                      <GiCargoShip
                        style={{
                          color: "#ff8c00",
                          fontSize: "14px",
                          marginRight: "6px",
                        }}
                      />
                      <span className="tally-info-text">
                        {selectedShip.shipName} - {selectedShip.shipCD}/
                        {selectedShip.imExVoy}
                      </span>
                    </div>
                  ) : (
                    <div className="tally-info-placeholder">
                      <GiCargoShip
                        style={{
                          color: "#ff8c00",
                          fontSize: "14px",
                          marginRight: "6px",
                        }}
                      />
                      <span>{t("shipName")}</span>
                    </div>
                  )}
                </div>
              </Col>

              {/* Worker Team */}
              <Col span={4}>
                <div
                  className={`tally-info-card ${
                    selectedWorkerTeam
                      ? "tally-info-selected"
                      : "tally-info-empty"
                  }`}
                  onClick={openModal}
                >
                  {selectedWorkerTeam ? (
                    <div className="tally-info-content">
                      <TeamOutlined
                        style={{
                          color: "#52c41a",
                          fontSize: "14px",
                          marginRight: "6px",
                        }}
                      />
                      <span className="tally-info-text">
                        {selectedWorkerTeam.wGroupName}
                      </span>
                    </div>
                  ) : (
                    <div className="tally-info-placeholder">
                      <TeamOutlined
                        style={{
                          color: "#52c41a",
                          fontSize: "14px",
                          marginRight: "6px",
                        }}
                      />
                      <span>{t("workerTeamName")}</span>
                    </div>
                  )}
                </div>
              </Col>

              {/* Equipment */}
              <Col span={4}>
                <div
                  className={`tally-info-card ${
                    selectedEquipment
                      ? "tally-info-selected"
                      : "tally-info-empty"
                  }`}
                  onClick={openModal}
                >
                  {selectedEquipment ? (
                    <div className="tally-info-content">
                      <ToolOutlined
                        style={{
                          color: "#1890ff",
                          fontSize: "14px",
                          marginRight: "6px",
                        }}
                      />
                      <span className="tally-info-text">
                        {selectedEquipment.equNo}
                      </span>
                    </div>
                  ) : (
                    <div className="tally-info-placeholder">
                      <ToolOutlined
                        style={{
                          color: "#1890ff",
                          fontSize: "14px",
                          marginRight: "6px",
                        }}
                      />
                      <span>{t("equipmentName")}</span>
                    </div>
                  )}
                </div>
              </Col>

              {/* Filter Button */}
              <Col span={2}>
                <Badge
                  dot={hasFilters}
                  className="tally-filter-badge"
                  color="#ff4d4f"
                >
                  <Button
                    className="tally-filter-btn"
                    onClick={openAdditionalInfoModal}
                    icon={<SettingOutlined />}
                  >
                    {t("filterButton")}
                  </Button>
                </Badge>
              </Col>

              {/* Bay Selection */}
              <Col span={6}>
                <div
                  className={`tally-bay-card ${
                    selectedBay ? "tally-bay-selected" : "tally-bay-empty"
                  } ${
                    selectedShip?.vesselType === "B" ? "tally-bay-disabled" : ""
                  }`}
                  onClick={
                    selectedShip?.vesselType !== "B" ? openBayModal : undefined
                  }
                >
                  {selectedBay ? (
                    <div className="tally-bay-content">
                      <span
                        className="tally-bay-text"
                        style={{
                          fontSize: "25px",
                        }}
                      >
                        {formatBayWithPair(selectedBay)}
                      </span>
                    </div>
                  ) : (
                    <div className="tally-bay-placeholder">
                      <span>{t("bay")}</span>
                    </div>
                  )}
                </div>
              </Col>
            </Row>
          </div>
        }
        content2={
          <>
            <Row gutter={[5, 12]}>
              <Col span={24}>
                <InputNumKeyboard
                  key={1}
                  onSearch={(value) => {
                    handleGetCongViec(
                      value,
                      selectedBay?.bayAmount,
                      selectedEquipment.equNo
                    );
                  }}
                />
              </Col>
              <Col span={24}>
                <div className="job-toggle-section">
                  <div className="title-main">{t("getJob")}</div>
                  <div className="radio-container">
                    <Radio
                      checked={isAutoGetJob}
                      onClick={() => setAutoGetJob(!isAutoGetJob)}
                      className="job-toggle-radio"
                    ></Radio>
                  </div>
                </div>
              </Col>
              <Col span={24} className="tally-container-list">
                {jobData.length > 0 ? (
                  jobData.map((job: any, index: any) => (
                    <ContainerCard
                      key={index}
                      job={job}
                      onClick={() => handleContainerCardClick(index)}
                      loading={loadingJobIndex === index}
                      selected={selectedJobIndex === index}
                    />
                  ))
                ) : (
                  <div
                    style={{ marginTop: 12, textAlign: "center" }}
                    className="tally-no-data"
                  >
                    {t("noContainerData")}
                  </div>
                )}
              </Col>
            </Row>
          </>
        }
        content3={
          <>
            {/* Chỉ hiển thị panel này khi tàu được chọn là Sà lan */}
            {selectedShip?.vesselType === "B" && bargeCapacityInfo && (
              <div className="barge-info-panel">
                <div>
                  <strong>{t("capacity")}:</strong> {bargeCapacityInfo.capacity}
                </div>
                <div>
                  <strong>{t("usage")}:</strong> {bargeCapacityInfo.used} ( cont 20:{" "}
                  <strong>{bargeCapacityInfo.cont20}</strong> - cont 40:{" "}
                  <strong>{bargeCapacityInfo.cont40}</strong> )
                </div>
                <div>
                  <strong>{t("remaining")}:</strong> {bargeCapacityInfo.remaining}
                </div>
              </div>
            )}

            {selectedShip?.vesselType === 'B' ? (
              <div style={{ width: '100%', height: '100%', overflow: 'hidden' }}>
                <BayDetail
                  jobData={selectedJob}
                  selectedBayToDisplay={selectedBay?.bayAmount}
                  contData={jobData}
                  equipment={selectedEquipment}
                  workerCD={selectedWorkerTeam?.wGroupName}
                  vesselType={selectedShip?.vesselType}
                  setSelectedJob={setSelectedJob}
                />
              </div>
            ) : (
              <div className="baydetail-scale-container" ref={containerRef}>
                <div
                  className="baydetail-scale-content"
                  ref={contentRef}
                  style={{
                    transform: `scale(${scale})`,
                    transformOrigin: "top left",
                    width: contentSize.width ? `${contentSize.width}px` : "auto",
                    height: contentSize.height ? `${contentSize.height}px` : "auto",
                    minWidth: "100px",
                    minHeight: "100px",
                  }}
                >
                  <BayDetail
                    jobData={selectedJob}
                    selectedBayToDisplay={selectedBay?.bayAmount}
                    contData={contByBay}
                    equipment={selectedEquipment}
                    workerCD={selectedWorkerTeam?.wGroupName}
                    vesselType={selectedShip?.vesselType}
                    setSelectedJob={setSelectedJob}
                  />
                </div>
              </div>
            )}
          </>
        }
        key={1}
      />

      {/* Modal choose ship and other options */}
      <Modal
        open={isOpenModal}
        onCancel={() => setIsOpenModal(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsOpenModal(false)}>
            {t("cancel")}
          </Button>,
          <Button
            key="save"
            type="primary"
            onClick={handleSave}
            className="tally-save-btn"
            disabled={
              !(selectedShip && selectedWorkerTeam && selectedEquipment)
            }
          >
            {t("save")}
          </Button>,
        ]}
        width={getModalWidth()}
        className="tally-modal fade-in-modal"
        destroyOnClose={true}
        maskClosable={false}
        centered
      >
        <Row gutter={[16, 16]}>
          {/* Ship selection */}
          <Col span={24}>
            <div className="tally-table-section">
              <h3 className="tally-section-title">{t("selectShip")}</h3>
              <div className="tally-search-section">
                <Input
                  placeholder="Tìm kiếm"
                  className="tally-search-input"
                  onChange={(e) => handleSearchShip(e.target.value)}
                />
              </div>
              <Table
                dataSource={filteredShips}
                columns={shipColumns}
                rowKey="id"
                pagination={false}
                size="small"
                scroll={{ y: 200 }}
                className="tally-table"
                rowClassName={(record) =>
                  selectedShip && record.id === selectedShip.id
                    ? "tally-row-selected"
                    : ""
                }
                onRow={(record) => ({
                  onClick: () => handleShipSelection(record),
                })}
              />
            </div>
          </Col>

          {/* Worker team and equipment selection */}
          <Col xs={24} sm={24} md={12} lg={12} xl={12}>
            <div className="tally-worker-section">
              <h3 className="tally-section-title">{t("selectWorkerTeam")}</h3>
              <div className="tally-card-container">
                <Row gutter={[8, 8]}>
                  {workerTeams.map((team) => (
                    <Col span={24} key={team.id}>
                      <Card
                        hoverable
                        size="small"
                        onClick={() => handleWorkerTeamSelection(team)}
                        className={`tally-card ${
                          selectedWorkerTeam &&
                          selectedWorkerTeam.id === team.id
                            ? "tally-card-selected"
                            : ""
                        }`}
                      >
                        <div className="tally-card-title">{team.name}</div>
                        <div className="tally-card-subtitle">
                          {t("code")}: {team.wGroupName}
                        </div>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </div>
            </div>
          </Col>

          <Col xs={24} sm={24} md={12} lg={12} xl={12}>
            <div className="tally-equipment-section">
              <h3 className="tally-section-title">{t("selectEquipment")}</h3>
              <div className="tally-card-container">
                <Row gutter={[8, 8]}>
                  {equipments.map((equipment) => (
                    <Col xs={12} sm={8} md={8} lg={8} xl={8} key={equipment.id}>
                      <Card
                        hoverable
                        size="small"
                        onClick={() => handleEquipmentSelection(equipment)}
                        className={`tally-card ${
                          selectedEquipment &&
                          selectedEquipment.id === equipment.id
                            ? "tally-card-selected"
                            : ""
                        }`}
                      >
                        <div className="tally-card-title">{equipment.name}</div>
                        <div className="tally-card-subtitle">
                          {t("code")}: {equipment.equNo}
                        </div>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </div>
            </div>
          </Col>
        </Row>
      </Modal>
      {/* Modal select bay */}
      <Modal
        title={<div className="tally-modal-title">{t("selectBay")}</div>}
        open={isBayModalOpen}
        onCancel={() => setIsBayModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsBayModalOpen(false)}>
            {t("cancel")}
          </Button>,
        ]}
        width={450}
        className="tally-modal bay-select-modal slide-up-modal"
        destroyOnClose={true}
        centered
        maskClosable={false}
      >
        <div className="tally-bay-container">
          <Row gutter={[16, 16]}>
            {getBaysByHatch().map((hatchGroup) => (
              <Col span={24} key={hatchGroup.hatch}>
                <div className="tally-hatch-row">
                  <div className="tally-hatch-label">
                    {t("hatch")} {hatchGroup.hatch}
                  </div>
                  <div className="tally-hatch-bays">
                    {hatchGroup.bays?.map((bay: any) => (
                      <Card
                        key={bay.id}
                        hoverable
                        size="small"
                        onClick={() => handleBaySelection(bay)}
                        className={`tally-bay-card ${
                          selectedBay && selectedBay.id === bay.id
                            ? "tally-bay-card-selected"
                            : ""
                        }`}
                      >
                        {parseInt(bay.bayAmount) % 4 === 3 ||
                        parseInt(bay.bayAmount) % 10 === 7
                          ? formatBayWithPair(bay)
                          : bay.bayAmount}
                      </Card>
                    ))}
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        </div>
      </Modal>
      {/* Modal for additional information */}
      <Modal
        title={<div className="tally-modal-title">{t("additionalInfo")}</div>}
        open={isAdditionalInfoModalOpen}
        onCancel={() => setIsAdditionalInfoModalOpen(false)}
        footer={[
          <Button
            key="cancel"
            onClick={() => {
              // Clear all form values when canceling
              form.setFieldsValue({
                containerSize: "all",
                containerStatus: "all",
                workType: "all",
                operator: null,
                port: null,
                pod: null,
                fpod: null,
              });
              setHasFilters(false);
              setIsAdditionalInfoModalOpen(false);
              showSuccess(t("filterCleared"));
            }}
            className="tally-clear-filter-btn"
            icon={<DeleteOutlined />}
          >
            {t("clearFilter")}
          </Button>,
          <Button
            key="save"
            type="primary"
            onClick={() => {
              // Update filter status
              hasActiveFilters();
              setIsAdditionalInfoModalOpen(false);
              showSuccess(t("filterApplied"));
            }}
            className="tally-save-btn"
          >
            {t("confirm")}
          </Button>,
        ]}
        width={800}
        className="tally-modal fade-in-modal"
        destroyOnClose={false}
        maskClosable={false}
        centered
      >
        <Form form={form} preserve={true} onValuesChange={handleFormChange}>
          <div className="tally-form-section">
            {/* Operator and Ports */}
            <Row gutter={[12, 12]}>
              <Col span={24}>
                <Form.Item
                  style={{
                    marginTop: "8px",
                  }}
                  name="operator"
                  className="tally-form-item"
                >
                  <div style={{ position: "relative" }}>
                    <CoperatorSelect
                      label={t("operator")}
                      isOpr
                      className="full-input"
                      activeLabelBgColor="var(--label-color)"
                    />
                    <TeamOutlined
                      style={{
                        position: "absolute",
                        right: "8px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "#ff8c00",
                        fontSize: "16px",
                        pointerEvents: "none",
                        zIndex: 1,
                      }}
                    />
                  </div>
                </Form.Item>
              </Col>

              {/* Ports */}
              <Col span={8}>
                <Form.Item name="port" className="tally-form-item">
                  <div style={{ position: "relative" }}>
                    <CPortSelect
                      label={t("loadingPort")}
                      className="full-input"
                      activeLabelBgColor="var(--label-color)"
                    />
                    <GlobalOutlined
                      style={{
                        position: "absolute",
                        right: "8px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "#ff8c00",
                        fontSize: "16px",
                        pointerEvents: "none",
                        zIndex: 1,
                      }}
                    />
                  </div>
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="pod" className="tally-form-item">
                  <div style={{ position: "relative" }}>
                    <CPodSelect
                      label={t("dischargePort")}
                      className="full-input"
                      activeLabelBgColor="var(--label-color)"
                    />
                    <EnvironmentOutlined
                      style={{
                        position: "absolute",
                        right: "8px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "#ff8c00",
                        fontSize: "16px",
                        pointerEvents: "none",
                        zIndex: 1,
                      }}
                    />
                  </div>
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="fpod" className="tally-form-item">
                  <div style={{ position: "relative" }}>
                    <CportFpodSelect
                      label={t("destinationPort")}
                      className="full-input"
                      activeLabelBgColor="var(--label-color)"
                    />
                    <CompassOutlined
                      style={{
                        position: "absolute",
                        right: "8px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "#ff8c00",
                        fontSize: "16px",
                        pointerEvents: "none",
                        zIndex: 1,
                      }}
                    />
                  </div>
                </Form.Item>
              </Col>
            </Row>
            {/* Title Direction */}
            <Row>
              <Col span={24}>
                <div className="tally-direction-title">
                  <h3 className="tally-direction-title-text">
                    {t("direction")}
                  </h3>
                  <div className="tally-direction-divider"></div>
                </div>
              </Col>
            </Row>
            {/* 3 columns for radio buttons */}
            <Row gutter={[16, 24]} style={{ marginTop: "16px" }}>
              {/* Size */}
              <Col span={8}>
                <div className="tally-radio-column">
                  <h4 className="tally-radio-column-title">{t("size")}</h4>
                  <Form.Item name="containerSize" className="tally-radio-item">
                    <Radio.Group className="tally-radio-group-vertical">
                      <Radio value="all" className="tally-radio">
                        {t("all")}
                      </Radio>
                      <Radio value="20" className="tally-radio">
                        20
                      </Radio>
                      <Radio value="40" className="tally-radio">
                        40
                      </Radio>
                    </Radio.Group>
                  </Form.Item>
                </div>
              </Col>

              {/* Cargo/Empty */}
              <Col span={8}>
                <div className="tally-radio-column">
                  <h4 className="tally-radio-column-title">
                    {t("cargoEmpty")}
                  </h4>
                  <Form.Item
                    name="containerStatus"
                    className="tally-radio-item"
                  >
                    <Radio.Group className="tally-radio-group-vertical">
                      <Radio value="all" className="tally-radio">
                        {t("all")}
                      </Radio>
                      <Radio value="L" className="tally-radio">
                        {t("cargo")}
                      </Radio>
                      <Radio value="F" className="tally-radio">
                        {t("empty")}
                      </Radio>
                    </Radio.Group>
                  </Form.Item>
                </div>
              </Col>

              {/* Job Type */}
              <Col span={8}>
                <div className="tally-radio-column">
                  <h4 className="tally-radio-column-title">{t("jobType")}</h4>
                  <Form.Item name="workType" className="tally-radio-item">
                    <Radio.Group className="tally-radio-group-vertical">
                      <Radio value="all" className="tally-radio">
                        {t("all")}
                      </Radio>
                      <Radio value="L" className="tally-radio">
                        {t("import")}
                      </Radio>
                      <Radio value="F" className="tally-radio">
                        {t("export")}
                      </Radio>
                    </Radio.Group>
                  </Form.Item>
                </div>
              </Col>
            </Row>
          </div>
        </Form>
      </Modal>

      <Modal
        title="Xác nhận Công việc Xuất Sà lan"
        open={isBargeJobModalOpen}
        onOk={() => setIsBargeJobModalOpen(false)}
        onCancel={() => setIsBargeJobModalOpen(false)}
        footer={[
          <Button
            key="ok"
            type="primary"
            onClick={() => setIsBargeJobModalOpen(false)}
          >
            {t("confirm")}
          </Button>,
        ]}
        centered
      >
        <p>Đây là modal tượng trưng cho công việc xuất của sà lan.</p>
        <p>
          Thông tin công việc:
          <ul>
            <li>
              Container: <strong>{selectedJob?.cntrNo}</strong>
            </li>
            <li>
              Mã sà lan: <strong>{selectedJob?.bargeCode}</strong>
            </li>
            <li>
              Năm sà lan: <strong>{selectedJob?.bargeYear}</strong>
            </li>
          </ul>
        </p>
        <p>Các logic xử lý nghiệp vụ chuyên sâu sẽ được triển khai tại đây.</p>
      </Modal>
    </>
  );
}
