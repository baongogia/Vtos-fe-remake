/* eslint-disable @typescript-eslint/no-explicit-any */
import { getBackgroundColor } from "@/app/ship/ke_hoach/ke_hoach_xep_container/getBackgroundColor";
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
  getBayByShipCD,
  getRowByShipCD,
  getTierByShipCD,
} from "@/services/selectTableApi";
import {
  getBayDesignByShipCD,
  getOutBound,
  getShipDesign,
} from "@/services/ship-planning/api";
import { completeJob, getTractor, updateAPRON } from "@/services/so/api";
import { enhanceBackgroundColor } from "@/utils/client/enhanceBackgroundColor";
import { getContrastColor } from "@/utils/client/getContrastColor";
import { getProcessedBayData } from "@/utils/client/om/processBayData";
import { emitTallyEvent, TallySocketEvent } from "@/utils/tallyWebSocket";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import {
  Button,
  Col,
  Form,
  Input,
  Modal,
  notification,
  Popconfirm,
  Row,
} from "antd";
import { useRef, useCallback, useEffect, useMemo, useState } from "react";
import { FaArrowDown, FaArrowUp } from "react-icons/fa";
import { IoReloadCircle } from "react-icons/io5";
import { useDispatch, useSelector } from "react-redux";
import CInputLabel from "../basicUI/CInputLabel";
import Cselect from "../basicUI/Cselect";
import "./index.scss";
import { useBroadcastChannel } from "@/hooks/useBroadcastChannel";
import { useTranslations } from "next-intl";
import { showError, showInfo, showSuccess } from "@/hooks/useNotification";

interface BlockData {
  portCD: string;
  backColor: string;
  foreColor?: string;
}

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
  cmdWeight?: string;
  contCondition?: string;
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
  jobTypeRF?: string | null;
  isStatus?: boolean;
  shipKey?: string;
  vesselType?: string;
  modifiedBy?: string;
  workerId?: string;
  deviceCode?: string;
  yardId?: string;
  positionOld?: string | null;
  positionNew?: string | null;
  rowguid: string;
}

interface BayDetailProps {
  selectedBayToDisplay?: string | null;
  jobData?: any;
  jobList?: any[];
  contData?: any[];
  equipment?: any;
  workerCD?: string;
  vesselType?: string;
  setSelectedJob?: (jobData: any) => void; // New prop to update job data
}

const data = { row: 24, tier: 17 };
const dataNap = { rowNap: 118, tierNap: 2 };
interface BoardCastChannelNew {
  isSubmit: boolean; // Define the type of your bookingAssignItems here
}

interface BargeContainerCardProps {
  container: any;
  onClick: () => void;
  isSelected: boolean;
}

const BargeContainerCard: React.FC<BargeContainerCardProps> = ({ container, onClick, isSelected }) => {
  return (
    <div
      onClick={onClick}
      style={{
        cursor: 'pointer',
        width: '200px',
        minHeight: '100px',
        border: isSelected ? '3px solid #ff9800' : '1px solid #3eb5e0',
        backgroundColor: isSelected ? 'rgba(255, 248, 225, 0.9)' : '#fff',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Arial, sans-serif',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: isSelected ? '0 0 15px rgba(255, 152, 0, 0.7)' : '0 1px 3px rgba(0,0,0,0.1)',
        transform: isSelected ? 'scale(1.03)' : 'none',
        transition: 'all 0.2s ease-in-out',
        zIndex: isSelected ? 10 : 1,
      }}
    >
      {/* Phần Header (Số Container) */}
      <div
        style={{
          backgroundColor: isSelected ? '#ffb74d' : '#d4e9ff',
          width: '90%',
          position: 'relative',
          left: '-15px',
          top: '0',
          borderRight: isSelected ? '1px solid #e65100' : '1px solid #0056b3',
          borderBottom: isSelected ? '1px solid #e65100' : '1px solid #0056b3',
          padding: '4px 0',
          display: 'inline-block',
          transform: 'skew(-30deg)',
          fontSize: '20px',
          fontWeight: 'bold',
          paddingLeft: '20px',
          zIndex: 1,
        }}
      >
        <strong
          style={{
            display: 'inline-block',
            transform: 'skew(30deg)',
            color: isSelected ? '#7f0000' : 'black',
            fontSize: '22px',
          }}
        >
          {container.cntrNo}
        </strong>
      </div>

      {/* Phần Body (Thông tin chi tiết) */}
      <div
        style={{
          padding: '5px 8px',
          display: 'grid',
          gridTemplateColumns: 'auto auto 1fr',
          gap: '4px 12px',
          fontSize: '16px',
          fontWeight: 'semibold',
          alignItems: 'center',
        }}
      >
        {/* --- Dòng 1 --- */}
        <span>{container.oprCD || "-"}</span>
        <span>{container.isoSztp || "-"}</span>
        <span>
          {container.status}
          <span style={{ fontWeight: 'normal', color: '#666', marginLeft: '4px' }}>
            ({container.contCondition ?? "-"})
          </span>
        </span>

        {/* --- Dòng 2 --- */}
        <span>{container.poDischarge || "-"}</span>
        <span>{container.cmdWeight || "-"}</span>
      </div>
      <div
        className="blink-container"
        style={{
          position: 'absolute',
          bottom: '6px',
          right: '6px',
          width: '35px',
          height: '35px',
          borderRadius: '50%',
          backgroundColor: 'green',
          display: isSelected ? 'flex' : 'none',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
          animation: 'pulse 1.5s infinite',
          zIndex: 11,
        }}
      >
        {container.jobTypeRF && (
          <>
            {['DS', 'SD', 'SS'].includes(container.jobTypeRF) ? (
              <FaArrowUp style={{ color: 'white' }} size={21} />
            ) : (
              <FaArrowDown style={{ color: 'white' }} size={21} />
            )}
          </>
        )}
      </div>
    </div>
  );
};

interface BargeAreaViewProps {
  containers: any[];
  jobData?: any;
  onContainerClick: (container: any) => void;
}

const BargeAreaView: React.FC<BargeAreaViewProps> = ({ containers, jobData, onContainerClick }) => {
  const t = useTranslations("BayDetail");

  if (!containers || containers.length === 0) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: '#888', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {t("noDSJobsForBarge")}
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        overflowY: 'auto',
        padding: '15px',
        height: '100%',
        alignItems: 'flex-start',
        gap: '10px',
      }}
    >
      {containers.map((container) => (
        <BargeContainerCard
          key={container.id || container.cntrNo}
          container={container}
          onClick={() => container.isJob && onContainerClick(container)}
          isSelected={jobData?.cntrNo === container.cntrNo}
        />
      ))}
    </div>
  );
};

function BayDetail({
  selectedBayToDisplay,
  jobData,
  jobList = [],
  contData = [],
  equipment,
  workerCD,
  vesselType,
  setSelectedJob, // Destructure the new prop
}: BayDetailProps) {
  const dispatch = useDispatch();
  const [form] = Form.useForm();
  const { DECK, COVER, HOLD } = BayDesign;
  const prevJobDataRef = useRef<any>();
  const { shipData } = useSelector(selectShipData);
  const [tractor, setTractor] = useState<any>([]);
  const [dataBay, setDataBay] = useState<BayData[]>([]);
  const [GC_WORK, setGC_WORK] = useState<dtoGCWORK[]>([]);
  const [isStatus, setIsStatus] = useState<boolean>(true);
  const [blockData, setBlockData] = useState<BlockData[]>([]);
  const [selectedBay, setSelectedBay] = useState<string[]>([]);
  const [isPositionModalVisible, setIsPositionModalVisible] = useState(false);
  const [formBayRowTier] = Form.useForm();
  const [isjobStatus, setIsJobStatus] = useState<string>();
  // console.log("isjobStatus", isjobStatus);

  // console.log("jobDataaaaa", jobData);

  const [isContainerModalVisible, setIsContainerModalVisible] = useState(false);
  const [selectedContainerDetail, setSelectedContainerDetail] =
    useState<SavedDataGC | null>(null);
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
  const [api, contextHolder] = notification.useNotification();
  // console.log("selectedBayToDisplay", selectedBayToDisplay);
  const t = useTranslations("BayDetail");

  const handleAPRON = async () => {
    if (!jobData) return;

    if (jobData?.jobStatus !== "A") {
      api.info({
        message: "Thông báo",
        description: `Job không ở trạng thái A!`,
        placement: "topRight",
        duration: 2,
      });
      return;
    }
    if (jobData?.jobTypeRF !== "DS") return;
    const values = form.getFieldsValue();
    const payload = {
      shipKey: shipData?.shipKey || "",
      cntrNo: jobData.cntrNo,
      jobTypeRF: jobData.jobTypeRF,
      sealNo: jobData.sealNo || "",
      sealNo1: values.sealNo1 || "",
      sealNo2: values.sealNo2 || "",
      isoSztp: jobData.isoSztp || "",
      vesselType: vesselType,
      remark: values.remark || "",
      contCondition: values.contCondition,
      workerCD: workerCD,
      cMaLoaiPT1: jobData.cMaLoaiPT1 || "",
      cMaLoaiPT2: values.cMaLoaiPT2 || "",
      isApron: true,
    };

    try {
      const res = await updateAPRON(jobData.id, payload);

      // Send the APRON response via WebSocket
      emitTallyEvent(TallySocketEvent.APRON, {
        response: res.data,
        jobId: jobData.id,
        container: jobData.cntrNo,
      });

      // Update job data in parent component using the setter
      if (res.status === 200 && setSelectedJob) {
        setSelectedJob({
          ...jobData,
          ...res.data,
          jobStatus: res.data.jobStatus,
        });
      }

      if (res.status === 200) {
        api.success({
          message: "Thông báo",
          description: "Cập nhật thành công!",
          placement: "topRight",
          duration: 2,
          className: "custom-notification",
        });
      }
    } catch (error: any) {
      showError(error?.response?.data?.message || "Có lỗi xảy ra!");
    }
  };

  const handleStart = async () => {
    if (!jobData) return;
    if (jobData.jobStatus === "A") {
      const jobType = jobData.jobTypeRF;
      const values = form.getFieldsValue();

      // Đảm bảo chọn xe đầu kéo
      if (!values.cMaLoaiPT2 || values.cMaLoaiPT2.length === 0) {
        showInfo(t("pleaseSelectTractor"));
        return;
      }

      switch (jobType) {
        case "DS": {
          const payload = {
            shipKey: shipData?.shipKey || "",
            cntrNo: jobData.cntrNo,
            jobTypeRF: jobData.jobTypeRF,
            sealNo: jobData.sealNo || "",
            sealNo1: values.sealNo1 || "",
            sealNo2: values.sealNo2 || "",
            isoSztp: jobData.isoSztp || "",
            vesselType: vesselType,
            remark: values.remark || "",
            contCondition: values.contCondition,
            workerCD: workerCD,
            cMaLoaiPT1: jobData.cMaLoaiPT1 || "",
            cMaLoaiPT2: values.cMaLoaiPT2.trim() || "",
            isApron: false,
          };
          try {
            const res = await updateAPRON(jobData.id, payload);
            if (res.data) {
              form.setFieldsValue({
                positionNew: res.data
                  ? `${res.data.cVBay}-${res.data.cVRow}-${res.data.cVTier}`
                  : "",
                oldPosition: "",
                positionYard: res.data
                  ? `${res.data.cBlock}-${res.data.cBay}-${res.data.cRow}-${res.data.cTier}`
                  : "",
                contCondition: res.data?.contCondition || undefined,
                seal: res.data?.sealNo || "",
              });
              setIsJobStatus(res.data?.jobStatus);

              // Update job data in parent component
              if (setSelectedJob) {
                setSelectedJob(res.data);
              }

              showSuccess(t("startSuccess"));
            }
          } catch (error: any) {
            showError(error?.response?.data?.message || "Có lỗi xảy ra!");
          }
          break;
        }
        case "LD":
        case "SL": {
          const payload = {
            shipKey: shipData?.shipKey || "",
            cntrNo: jobData.cntrNo,
            jobTypeRF: jobData.jobTypeRF,
            isoSztp: jobData.isoSztp || "",
            vesselType: vesselType,
            remark: values.remark || "",
            contCondition: values.contCondition,
            workerCD: workerCD,
            cMaLoaiPT1: jobData.cMaLoaiPT1 || "",
            cMaLoaiPT2: values.cMaLoaiPT2 || "",
            isApron: false,
          };
          try {
            const res = await updateAPRON(jobData.id, payload);
            if (res.status === 200) {
              form.setFieldsValue({
                positionNew: res.data
                  ? `${res.data.cVBay}-${res.data.cVRow}-${res.data.cVTier}`
                  : "",
                oldPosition: "",
                positionYard: res.data
                  ? `${res.data.cBlock}-${res.data.cBay}-${res.data.cRow}-${res.data.cTier}`
                  : "",
                contCondition: res.data?.contCondition || undefined,
                seal: res.data?.sealNo || "",
              });
              setIsJobStatus(res.data?.jobStatus);

              // Update job data in parent component
              if (setSelectedJob) {
                setSelectedJob(res.data);
              }

              showSuccess("startSuccess!");
            }
          } catch (error: any) {
            showError(error?.response?.data?.message || "Có lỗi xảy ra!");
          }
          break;
        }
        default:
          break;
      }
    } else {
      showInfo(t("jobNotInA"));
      return;
    }
  };
  const submitSuccessfully =
    useBroadcastChannel<BoardCastChannelNew>("isSubmit");
  const handleSendMessageBoardCastNew = useCallback(
    (isSubmit: BoardCastChannelNew) => {
      submitSuccessfully.sendMessage(isSubmit);
    },
    [submitSuccessfully]
  );
  // console.log("jobData", jobData);
  const handleComplete = async () => {
    if (!jobData) return;

    const jobType = jobData.jobTypeRF;
    const jobStatus = jobData.jobStatus;
    const values = form.getFieldsValue();
    const cMaLoaiPT2 = values.cMaLoaiPT2;
    const positionOld = values.oldPosition;
    const positionNew = values.positionNew;

    const payload = {
      shipKey: jobData.shipKey,
      cntrNo: jobData.cntrNo,
      jobTypeRF: jobType,
      positionOld: positionOld || "",
      positionNew: positionNew,
      workerCD: workerCD,
      vesselType: vesselType,
      cMaLoaiPT1: jobData?.cMaLoaiPT1 || "",
      cMaLoaiPT2: cMaLoaiPT2 || "",
      remark: values.remark,
    };
    // console.log("jobStatus", jobStatus);
    // console.log("jobType", jobType);

    if (jobStatus === "B") {
      if (
        typeof cMaLoaiPT2 !== "undefined" &&
        (!cMaLoaiPT2 || cMaLoaiPT2.length === 0)
      ) {
        showInfo(t("pleaseSelectTractor"));
        return;
      }

      switch (jobType) {
        case "DS":
        case "LD":
        case "SL": {
          try {
              const res = await completeJob(jobData.id || "", payload);
              if (res.status === 200) {
                  showSuccess(t("jobSuccess"));
              }
            } catch (error: any) {
                showError(error?.response?.data?.message || "Hoàn tất công việc thất bại!");
            }
            break;
        }
        default:
          break;
      }
    } else {
      switch (jobType) {
        case "SD":
          if (cMaLoaiPT2 && cMaLoaiPT2.length > 0) {
            const res = await completeJob(jobData.id || "", payload);
            if (res.status === 200) {
              showSuccess(t("jobSuccess"));
              setIsContainerModalVisible(false);
            }
          } else {
            showInfo(t("pleaseSelectTractor"));
            return;
          }
          break;
        case "SL":
          if (cMaLoaiPT2 && cMaLoaiPT2.length > 0) {
            const res = await completeJob(jobData.id || "", payload);
            if (res.status === 200) {
              showSuccess(t("success"));
              setIsContainerModalVisible(false);
            }
          } else {
            showInfo(t("pleaseSelectTractor"));
            return;
          }
          break;
        case "SS":
          const res = await completeJob(jobData.id || "", payload);
          if (res.status === 200) {
            showSuccess(t("success"));
            setIsContainerModalVisible(false);
          }
          break;
        case "DS":
        case "LD":
          showInfo(t("jobNotInB"));
          return;
        default:
          break;
      }
    }
    setIsContainerModalVisible(false);
    handleSendMessageBoardCastNew({ isSubmit: true });
  };

  const combinedBargeList = useMemo(() => {
    if (vesselType !== 'B') return [];
    const jobMap = new Map(jobList.map((job: any) => [job.cntrNo, job]));

    // Get all cont in contData
    const staticContainers = contData
      .filter((cont: any) => !jobMap.has(cont.cntrNo))
      .map((cont: any) => ({
        ...cont,
        isJob: false,
      }));

    // Get job from jobList
    const jobContainers = jobList.map((job: any) => ({
      ...job,
      isJob: true,
    }));

    return [...jobContainers, ...staticContainers];

  }, [jobList, contData, vesselType]);

  const handleBargeContainerClick = (container: any) => {
    if (jobData) {
      if (jobData.cntrNo === container.cntrNo) {
        setSelectedContainerDetail(container);
        setIsContainerModalVisible(true);
  
        if (setSelectedJob) {
          setSelectedJob(container);
        }
      } else {
        showInfo(t("pleaseSelectTheCorrectContainer"));
      }
    }
  };

  // Update the form values when the modal is opened
  useEffect(() => {
    if (isContainerModalVisible && jobData) {
      const isBarge = jobData?.bargeCode && jobData?.bargeYear;
      form.setFieldsValue({
        positionNew: !isBarge
          ? jobData
            ? `${jobData.cVBay}-${jobData.cVRow}-${jobData.cVTier}`
            : ""
          : "",
        oldPosition: "",
        positionYard:
          jobData.cBlock !== null
            ? `${jobData.cBlock}-${jobData.cBay}-${jobData.cRow}-${jobData.cTier}`
            : "",
        contCondition: jobData?.contCondition || undefined,
        cMaLoaiPT2: jobData?.cMaLoaiPT2 || "",
        seal: jobData?.sealNo || "",
      });
    }
  }, [isContainerModalVisible, jobData, form]);

  const fetchTractor = useCallback(async () => {
    try {
      const searchFilter: any = [];
      if (equipment)
        searchFilter.push({
          key: "craneNo",
          type: FilterOperationType.Ilike,
          value: equipment.equNo,
        });

      const response = await getTractor(searchFilter);
      const tractorData = response.data.data;
      const tractorList = tractorData.map((item: any) => ({
        tractorCD: item.truckNo,
        tractorName: item.truckNo,
      }));
      setTractor(tractorList);
    } catch (error) {
      console.error("Error fetching tractor data:", error);
    }
  }, [equipment]);

  const fetchDataFilter = useCallback(async () => {
    try {
      if (!shipData?.shipKey || !shipData?.laneCD) return;
      const responseBlock = await getOutBound(shipData.laneCD);
      setBlockData(responseBlock.data.data);
    } catch (error) {
      console.error("Error fetching destination pod:", error);
    }
  }, [shipData?.laneCD, shipData?.shipKey]);

  useEffect(() => {
    fetchDataFilter();
    fetchTractor();
  }, [shipData?.shipKey, fetchTractor, fetchDataFilter]);

  const findMaxLengths = () => {
    let maxCBayTierLength = 0;
    let maxCBayHamTierLength = 0;

    Object.keys(cBayTier).forEach((bay) => {
      const tierLength = Object.keys(cBayTier[bay]).length;
      if (tierLength > maxCBayTierLength) {
        maxCBayTierLength = tierLength;
      }
    });

    Object.keys(cBayHamTier).forEach((bay) => {
      const hamTierLength = Object.keys(cBayHamTier[bay]).length;
      if (hamTierLength > maxCBayHamTierLength) {
        maxCBayHamTierLength = hamTierLength;
      }
    });

    return { maxCBayTierLength, maxCBayHamTierLength };
  };

  const getRowHeightDifference = (currentBay: string) => {
    const maxHeight = findMaxLengths().maxCBayTierLength;
    const currentBayHeight = cBayTier[currentBay]
      ? Object.keys(cBayTier[currentBay]).length
      : 0;
    return maxHeight - currentBayHeight;
  };

  const [bayDesign, setBayDesign] = useState<any>([]);
  const [allBayDataGC, setAllBayDataGC] = useState<
    Omit<SavedDataGC, "poDischarge">[]
  >(
    bayDesign.map((item: SavedDataGC) => ({
      ...item,
      poDischarge: item.poDischarge ?? "",
    }))
  );

  const getBayDesign = useCallback(async () => {
    if (!shipData?.shipCD) return;
    const res = await getBayDesignByShipCD(shipData.shipCD);
    setBayDesign(res.data.data);
    const response = await getShipDesign(shipData?.shipCD || "");
    setDataBay(response.data);
    const searchFilter: any = [];
    if (shipData.shipCD)
      searchFilter.push({
        key: "shipCD",
        type: FilterOperationType.Contains,
        value: shipData.shipCD,
      });
    if (shipData.shipYear)
      searchFilter.push({
        key: "shipYear",
        type: FilterOperationType.Contains,
        value: shipData.shipYear,
      });
    if (shipData.shipVoy)
      searchFilter.push({
        key: "shipVoy",
        type: FilterOperationType.Contains,
        value: shipData.shipVoy,
      });
    setAllBayDataGC(
      res.data.data.map((item: SavedDataGC) => ({
        ...item,
        poDischarge: item.poDischarge ?? "",
      }))
    );
  }, [shipData]);

  useEffect(() => {
    setGC_WORK(contData);
  }, [contData]);

  useEffect(() => {
    getBayDesign();
  }, [shipData?.shipVoy, shipData?.shipYear, getBayDesign]);

  useEffect(() => {
    const cBay: SavedData[] = bayDesign;
    const processedData = getProcessedBayData(cBay);
    setCBayRow(processedData.tempCBayRow);
    setCBayTier(processedData.tempCBayTier);
    setCBayHamRow(processedData.tempCBayHamRow);
    setCBayHamTier(processedData.tempCBayHamTier);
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
    const bayOrderMap = dataBay.reduce((acc, { bayAmount }, index) => {
      acc[bayAmount] = index;
      return acc;
    }, {} as { [key: string]: number });

    const sortedOddBays = uniqueBays
      .filter((bay) => parseInt(bay) % 2 !== 0)
      .sort(
        (a, b) => (bayOrderMap[a] ?? Infinity) - (bayOrderMap[b] ?? Infinity)
      );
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

    setSelectedDivsMap(tempSelectedDivsMap);
    setBlockedDivsMap(tempBlockedDivsMap);
    setDangeredDivsMap(tempDangeredDivsMap);
    setHighedDivsMap(tempHighedDivsMap);
    setSnowedDivsMap(tempSnowedDivsMap);
  }, [dataBay, COVER, DECK, HOLD, bayDesign]);

  const bayToDisplay = useMemo(() => {
    if (selectedBayToDisplay) {
      return selectedBay.includes(selectedBayToDisplay)
        ? [selectedBayToDisplay]
        : [];
    }
    return selectedBay;
  }, [selectedBay, selectedBayToDisplay]);

  const [matchingItems, setMatchingItems] = useState<SavedDataGC[]>([]);
  const [container20, setContainer20] = useState<SavedDataGC[]>([]);
  const [container40, setContainer40] = useState<SavedDataGC[]>([]);

  useEffect(() => {
    const foundItems = GC_WORK.map(
      ({
        id,
        cVBay,
        cVRow,
        cVTier,
        poDischarge,
        cntrNo,
        cntrSeq,
        isoSztp,
        cargoType,
        status,
        oprCD,
        nTlCnt,
        cmdWeight,
        class: className,
        unno,
        contCondition,
      }) => {
        const matchedData = allBayDataGC.find(
          (item) =>
            item.cBay === cVBay && item.cRow === cVRow && item.cTier === cVTier
        );
        return matchedData
          ? ({
              ...matchedData,
              id: id ?? null,
              poDischarge: poDischarge ?? "",
              class: className ?? null,
              unno: unno ?? "",
              cmdWeight: cmdWeight ?? null,
              contCondition: contCondition ?? null,
              cntrNo: cntrNo ?? null,
              cntrSeq: cntrSeq ?? 0,
              isoSztp: isoSztp ?? null,
              cargoType: cargoType ?? null,
              status: status ?? null,
              oprCD: oprCD ?? "SVM",
              nTlCnt: nTlCnt ?? null,
            } as SavedDataGC)
          : null;
      }
    ).filter((item): item is SavedDataGC => item !== null);
    setMatchingItems(foundItems);
  }, [allBayDataGC, GC_WORK]);

  useEffect(() => {
    const container20Items = matchingItems.filter((item) =>
      selectedBay.includes(item.cBay)
    );
    const container40Items = matchingItems.filter(
      (item) => !selectedBay.includes(item.cBay)
    );
    setContainer20(container20Items);
    setContainer40(container40Items);
    setContainer20((prev) => [...prev]);
  }, [matchingItems, selectedBay]);

  const [container40IncrementedData, setContainer40IncrementedData] = useState<
    SavedDataGC[]
  >([]);
  const [container40DecrementedData, setContainer40DecrementedData] = useState<
    SavedDataGC[]
  >([]);

  useEffect(() => {
    const incrementedData: SavedDataGC[] = container40
      .map((item) => {
        const incrementedBay = (parseInt(item.cBay) + 1).toString();
        const matchedItem = allBayDataGC.find(
          (data) =>
            parseInt(data.cBay) === parseInt(incrementedBay) &&
            data.cRow === item.cRow &&
            data.cTier === item.cTier
        );
        return matchedItem
          ? {
              ...matchedItem,
              id: item.id,
              iCnt45: item.iCnt45,
              iCntDg: item.iCntDg,
              iCntHc: item.iCntHc,
              iCntRf: item.iCntRf,
              cmdWeight: item.cmdWeight,
              contCondition: item.contCondition,
              oprCD: item.oprCD,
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
      .filter((item) => item !== null) as SavedDataGC[];

    if (
      JSON.stringify(incrementedData) !==
      JSON.stringify(container40IncrementedData)
    ) {
      setContainer40IncrementedData(incrementedData);
    }
  }, [container40, allBayDataGC]);

  useEffect(() => {
    const decrementedData: SavedDataGC[] = container40
      .map((item) => {
        const decrementedBay = (parseInt(item.cBay) - 1).toString();
        const matchedItem = allBayDataGC.find(
          (data) =>
            parseInt(data.cBay) === parseInt(decrementedBay) &&
            data.cRow === item.cRow &&
            data.cTier === item.cTier
        );
        return matchedItem
          ? {
              ...matchedItem,
              id: item.id,
              iCnt45: item.iCnt45,
              iCntDg: item.iCntDg,
              iCntHc: item.iCntHc,
              iCntRf: item.iCntRf,
              cmdWeight: item.cmdWeight,
              contCondition: item.contCondition,
              oprCD: item.oprCD,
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
      .filter((item) => item !== null) as SavedDataGC[];

    if (
      JSON.stringify(decrementedData) !==
      JSON.stringify(container40DecrementedData)
    ) {
      setContainer40DecrementedData(decrementedData);
    }
  }, [container40, allBayDataGC, container40DecrementedData]);

  const updateReduxState = useCallback(() => {
    dispatch(saveContainer20(container20));
    dispatch(saveContainer40(container40));
    dispatch(saveContainer40IncrementedData(container40IncrementedData));
    dispatch(saveContainer40DecrementedData(container40DecrementedData));
  }, [
    container20,
    container40,
    container40DecrementedData,
    container40IncrementedData,
    dispatch,
  ]);

  useEffect(() => {
    const updatedContainer20: SavedDataGC[] = JSON.parse(
      JSON.stringify(container20)
    );
    const updatedContainer40IncrementedData: SavedDataGC[] = JSON.parse(
      JSON.stringify(container40IncrementedData)
    );

    setIsStatus(true);
    // Clear previous job data properties from all containers
    updatedContainer20.forEach((item) => {
      delete item.jobTypeRF;
    });

    updatedContainer40IncrementedData.forEach((item) => {
      delete item.jobTypeRF;
    });

    // If jobData exists, find matching container and add properties
    if (jobData) {
      const { cntrNo, cVBay, cVRow, cVTier, jobTypeRF } = jobData;
      setIsJobStatus(jobData.jobStatus);
      if (cntrNo && cVBay && cVRow && cVTier) {
        const bayNumber = parseInt(cVBay);
        const tierNumber = parseInt(cVTier);
        const isOdd = bayNumber % 2 !== 0;

        // Process container20 (for odd bay numbers)
        if (isOdd) {
          // console.log("cntrNo, cVBay, cVRow, cVTier, jobTypeRF", {
          //   cntrNo,
          //   cVBay,
          //   cVRow,
          //   cVTier,
          //   jobTypeRF,
          // });

          // First, find and mark the exact matching container
          const matchIndex = updatedContainer20.findIndex(
            (item) =>
              item.cntrNo === cntrNo &&
              item.cBay === cVBay &&
              item.cRow === cVRow &&
              item.cTier === cVTier
          );

          if (matchIndex !== -1) {
            // Add job properties to the matched container
            setIsStatus(false);
            updatedContainer20[matchIndex].jobTypeRF = jobTypeRF;
          }
          // Check if there are any containers with higher tier numbers
          const hasHigherTiers = updatedContainer20.some(
            (container) =>
              container.cBay === cVBay &&
              container.cRow === cVRow &&
              parseInt(container.cTier) > tierNumber
          );
          const hasHigherTiers40 = updatedContainer40IncrementedData.some(
            (container) =>
              container.cBay === cVBay &&
              container.cRow === cVRow &&
              parseInt(container.cTier) > tierNumber
          );

          // Check if there are any containers at tierNumber - 2 with ISO size type not starting with "2"
          const hasTierMinusTwoNonStandard =
            updatedContainer40IncrementedData.some((container) => {
              // First find containers at position tierNumber - 2
              if (
                container.cBay === cVBay &&
                container.cRow === cVRow &&
                parseInt(container.cTier) === tierNumber - 2
              ) {
                // Then check if ISO size type exists and doesn't start with "2"
                return container.isoSztp && !container.isoSztp.startsWith("2");
              }
              return false;
            });

          // Set status based on conditions
          if (hasTierMinusTwoNonStandard) {
            setIsStatus(true);
          } else if (hasHigherTiers || hasHigherTiers40) {
            setIsStatus(true);
          } else if (!hasHigherTiers || !hasHigherTiers40) {
            setIsStatus(false);
          } else {
            setIsStatus(false);
          }
        } else {
          // Process container40 (for even bay numbers)
          const matchIndex = updatedContainer40IncrementedData.findIndex(
            (item) =>
              item.cntrNo === cntrNo &&
              Number(item.cBay) - 1 === bayNumber &&
              item.cRow === cVRow &&
              item.cTier === cVTier
          );
          // console.log("matchIndex", matchIndex);

          if (matchIndex !== -1) {
            // Add job properties to the matched container
            // console.log("jobTypeRF", jobTypeRF);

            setIsStatus(false);
            updatedContainer40IncrementedData[matchIndex].jobTypeRF = jobTypeRF;
          }
          // console.log(
          //   "updatedContainer40IncrementedData",
          //   updatedContainer40IncrementedData
          // );

          // Check if there are any containers with higher tier numbers
          const hasHigherTiers20 = updatedContainer20.some(
            (container) =>
              parseInt(container.cBay) - 1 === bayNumber &&
              container.cRow === cVRow &&
              parseInt(container.cTier) > tierNumber
          );
          // Check if there are any containers with higher tier numbers
          const hasHigherTiers = updatedContainer40IncrementedData.some(
            (container) =>
              parseInt(container.cBay) - 1 === bayNumber &&
              container.cRow === cVRow &&
              parseInt(container.cTier) > tierNumber
          );

          // Also check if there's no container at tierNumber - 2
          const hasTierMinusTwo = updatedContainer40IncrementedData.some(
            (container) =>
              parseInt(container.cBay) - 1 === bayNumber &&
              container.cRow === cVRow &&
              parseInt(container.cTier) === tierNumber - 2
          );
          // Check if there are any containers at tierNumber - 2 with ISO size type not starting with "2"
          const hasTierMinusTwoNonStandard = updatedContainer20.some(
            (container) => {
              // First find containers at position tierNumber - 2
              if (
                container.cBay === cVBay + 1 &&
                container.cRow === cVRow &&
                parseInt(container.cTier) === tierNumber - 2
              ) {
                // Then check if ISO size type exists and doesn't start with "2"
                return container.isoSztp && container.isoSztp.startsWith("2");
              }
              return false;
            }
          );

          if (hasHigherTiers || hasHigherTiers20) {
            setIsStatus(true);
          } else if (!hasHigherTiers || !hasHigherTiers20) {
            setIsStatus(false);
          } else if (tierNumber >= 2 && !hasTierMinusTwo) {
            setIsStatus(true);
          } else if (hasTierMinusTwoNonStandard) {
            setIsStatus(true);
          } else {
            setIsStatus(false);
          }
        }
      }
    }

    // // Update state with the modified arrays
    const hasChanged20 =
      JSON.stringify(updatedContainer20) !== JSON.stringify(container20);
    const hasChanged40 =
      JSON.stringify(updatedContainer40IncrementedData) !==
      JSON.stringify(container40IncrementedData);

    if (hasChanged20) setContainer20(updatedContainer20);
    if (hasChanged40)
      setContainer40IncrementedData(updatedContainer40IncrementedData);
  }, [jobData, container20, container40IncrementedData, dispatch]);

  useEffect(() => {
    updateReduxState();
  }, [updateReduxState]);

  const handleSavePosition = () => {
    const { cBay, cRow, cTier } = formBayRowTier.getFieldsValue();
    const { positionNew } = form.getFieldsValue();
    form.setFieldsValue({
      positionNew: `${cBay}-${cRow}-${cTier}`,
      oldPosition: positionNew,
    });
    setIsPositionModalVisible(false);
  };

  const [cBay, setCBay] = useState<{ lable: string; value: string }[]>([]);
  const [cRow, setCRow] = useState<{ lable: string; value: string }[]>([]);
  const [cTier, setCTier] = useState<{ lable: string; value: string }[]>([]);

  const getBay = async () => {
    if (!shipData?.shipCD) return;
    const searchFilter: any = [];
    searchFilter.push({
      key: "shipCD",
      type: FilterOperationType.Contains,
      value: shipData.shipCD,
    });
    const res = await getBayByShipCD(searchFilter);
    const bayData = res.data.data;
    const bayLableValue = bayData.map((item: any) => ({
      label: item.cBay,
      value: item.cBay,
    }));
    setCBay(bayLableValue);
  };
  const getRowTier = async (value?: string, selectChange?: string) => {
    if (!shipData?.shipCD) return;
    // console.log("Fetching bay row tier data for shipCD:", shipData.shipCD);
    // console.log("Value:", value, "Select Change:", selectChange);
    const searchFilter: any = [];
    searchFilter.push({
      key: "shipCD",
      type: FilterOperationType.Contains,
      value: shipData.shipCD,
    });
    if (selectChange === "cBay" && value) {
      searchFilter.push({
        key: "cBay",
        type: FilterOperationType.Contains,
        value: value,
      });
    }
    if (selectChange === "cRow" && value) {
      searchFilter.push({
        key: "cRow",
        type: FilterOperationType.Contains,
        value: value,
      });
    }
    if (selectChange === "cBay" && value) {
      const res = await getRowByShipCD(searchFilter);
      const rowData = res.data.data;
      const rowLableValue = rowData.map((item: any) => ({
        label: item.cRow,
        value: item.cRow,
      }));
      setCRow(rowLableValue);
    } else if (selectChange === "cRow" && value) {
      const res = await getTierByShipCD(searchFilter);
      const tierData = res.data.data;
      const tierLableValue = tierData.map((item: any) => ({
        label: item.cTier,
        value: item.cTier,
      }));
      setCTier(tierLableValue);
    }
  };
  useEffect(() => {
    getBay();
  }, [shipData?.shipCD]);

  useEffect(() => {
    // Danh sách các loại job xuất cần mở modal ngay
    const exportJobTypes = ['LO', 'GO', 'XO', 'CO'];

    // Kiểm tra xem job hiện tại có phải là job xuất sà lan đặc biệt không
    const isSpecialBargeExportJob =
      jobData &&
      jobData.bargeCode && // Có mã sà lan
      jobData.bargeYear && // Có năm sà lan
      exportJobTypes.includes(jobData.jobTypeRF); // Là loại job xuất

    // Điều kiện mở modal tự động:
    const shouldAutoOpenModal =
      vesselType === 'B' &&              // 1. Phải là sà lan
      jobData &&                         // 2. Phải có jobData
      jobData.id !== prevJobDataRef.current?.id && // 3. Phải là job MỚI chọn
      (
        jobData.jobTypeRF === 'LD' ||    // 4a. Là job LD
        isSpecialBargeExportJob          // 4b. HOẶC là job xuất sà lan đặc biệt
      );

    if (shouldAutoOpenModal) {
      console.log("Tự động mở modal cho công việc sà lan:", jobData.jobTypeRF);
      setSelectedContainerDetail(jobData);
      setIsContainerModalVisible(true);
    }

    prevJobDataRef.current = jobData;

  }, [jobData, vesselType]);

  // Kiểm tra nếu không có bay nào được chọn để hiển thị
  if (vesselType !== 'B' && !selectedBayToDisplay) {
    return (
      <div className="print-container empty-state">
        <p>No data available</p>
      </div>
    );
  }
  // console.log("container20:", container20);
  // console.log("container40IncrementedData", container40IncrementedData);

  // Trả về giao diện bay chi tiết khi có dữ liệu
  return (
    <div className="print-container">
      {/* Hiển thị thông báo từ Notification component */}
      {contextHolder}
      {vesselType === 'B' ? (
        // Chế độ Sà Lan (Area View)
        <BargeAreaView
          containers={combinedBargeList}
          jobData={jobData}
          onContainerClick={handleBargeContainerClick}
        />
      ) : (
      <div className="print-container-bay">
        {/* Lặp qua tất cả các bay được chọn để hiển thị */}
        {bayToDisplay.map((currBay) => (
          <div key={currBay} className="section__bay">
            <div className="modal-content-container no-copy">
              <div className="boogn-mainn">
                <div className="row-boong-main">
                  {/* Phần hiển thị các chỉ số hàng (row) của boong tàu */}
                  <div
                    className="row-boong"
                    style={{
                      // Tính toán khoảng cách dựa trên chiều cao của các hàng
                      marginBottom: `${
                        28 * 1.5 * getRowHeightDifference(currBay)
                      }px`,
                    }}
                  >
                    {/* Hiển thị các số hàng trên boong tàu */}
                    {cBayRow[currBay] &&
                      Object.entries(cBayRow[currBay]).map(
                        ([rowIndex, value]) => (
                          <div key={rowIndex} className="row-item">
                            {value}
                          </div>
                        )
                      )}
                  </div>
                  <div className="tier-boong-main">
                    {/* Khởi tạo lưới ngang cho phần boong tàu */}
                    <div className="modal-grid-horizontal">
                      {/* Tạo các hàng dựa trên số lượng hàng được định nghĩa */}
                      {Array.from({ length: data.row }).map((_, rowIndex) => {
                        // Kiểm tra xem hàng có ô được chọn hoặc bị chặn hay không
                        const tierHasSelectedOrBlockedCells = Array.from({
                          length: data.tier,
                        }).some((_, tierIndex) => {
                          const key = `${DECK}-${tierIndex}-${rowIndex}`;
                          return (
                            selectedDivsMap[currBay]?.has(key) ||
                            blockedDivsMap[currBay]?.has(key) ||
                            dangeredDivsMap[currBay]?.has(key) ||
                            highedDivsMap[currBay]?.has(key) ||
                            snowedDivsMap[currBay]?.has(key)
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
                                  selectedDivsMap[currBay]?.has(key);
                                const isBlocked =
                                  blockedDivsMap[currBay]?.has(key);
                                const isDanger =
                                  dangeredDivsMap[currBay]?.has(key);
                                const isHigh = highedDivsMap[currBay]?.has(key);
                                const isSnow = snowedDivsMap[currBay]?.has(key);

                                let displayText = null;
                                if (isBlocked) displayText = "";
                                else if (isDanger) displayText = "";
                                else if (isHigh) displayText = "";
                                else if (isSnow) displayText = "";
                                else if (isSelected) displayText = "";

                                const rowHasSelectedOrBlockedOrOtherCells =
                                  Array.from({
                                    length: data.row,
                                  }).some((_, rowIndex) => {
                                    const key = `${DECK}-${tierIndex}-${rowIndex}`;
                                    return (
                                      selectedDivsMap[currBay]?.has(key) ||
                                      blockedDivsMap[currBay]?.has(key) ||
                                      dangeredDivsMap[currBay]?.has(key) ||
                                      highedDivsMap[currBay]?.has(key) ||
                                      snowedDivsMap[currBay]?.has(key)
                                    );
                                  });

                                if (!rowHasSelectedOrBlockedOrOtherCells)
                                  return null;

                                return (
                                  <div
                                    key={key}
                                    style={{
                                      backgroundColor: getBackgroundColor(
                                        currBay,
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
                                        overflow: "hidden",
                                        height: "100%",
                                      }}
                                    >
                                      {container20.some(
                                        (item) =>
                                          item.cBay === currBay &&
                                          item.position === key
                                      ) ? (
                                        container20.map(
                                          (item) =>
                                            item.cBay === currBay &&
                                            item.position === key && (
                                              <div
                                                key={`${
                                                  item.id || item.cntrNo
                                                }-${key}`}
                                                onClick={() => {
                                                  if (
                                                    jobData &&
                                                    item.cntrNo ===
                                                      jobData.cntrNo
                                                  ) {
                                                    setSelectedContainerDetail(
                                                      item
                                                    );
                                                    setIsContainerModalVisible(
                                                      true
                                                    );
                                                  }
                                                }}
                                                style={{
                                                  cursor:
                                                    jobData &&
                                                    item.cntrNo ===
                                                      jobData.cntrNo
                                                      ? "pointer"
                                                      : "default",
                                                }}
                                              >
                                                <div
                                                  style={{
                                                    position: "absolute",
                                                    left: "-8px",
                                                    top: "0",
                                                    borderRight:
                                                      "1px solid #4c6c8b",
                                                    borderBottom:
                                                      "1px solid #4c6c8b",
                                                    backgroundColor:
                                                      enhanceBackgroundColor(
                                                        getBackgroundColor(
                                                          currBay,
                                                          key,
                                                          container20,
                                                          container40IncrementedData,
                                                          container40DecrementedData,
                                                          blockData
                                                        )
                                                      ),
                                                    WebkitPrintColorAdjust:
                                                      "exact",
                                                    printColorAdjust: "exact",
                                                    colorAdjust: "exact",
                                                    width: "99%",
                                                    padding: "0.2em 0.1em",
                                                    display: "inline-block",
                                                    transform: "skew(-30deg)",
                                                    fontSize: "20px",
                                                    fontWeight: "bold",
                                                    paddingLeft: "12px",
                                                    zIndex: 1,
                                                    boxShadow:
                                                      "0 2px 4px rgba(0,0,0,0.2)", // Adding box shadow for depth
                                                  }}
                                                >
                                                  <span
                                                    style={{
                                                      display: "inline-block",
                                                      transform:
                                                        "skew(30deg)" /* Counter-skew to make text straight */,
                                                      transformOrigin:
                                                        "left center",
                                                      color: getContrastColor(
                                                        enhanceBackgroundColor(
                                                          getBackgroundColor(
                                                            currBay,
                                                            key,
                                                            container20,
                                                            container40IncrementedData,
                                                            container40DecrementedData,
                                                            blockData
                                                          )
                                                        )
                                                      ),
                                                    }}
                                                  >
                                                    {item.cntrNo}
                                                  </span>
                                                </div>
                                                <div
                                                  style={{
                                                    color: getContrastColor(
                                                      enhanceBackgroundColor(
                                                        getBackgroundColor(
                                                          currBay,
                                                          key,
                                                          container20,
                                                          container40IncrementedData,
                                                          container40DecrementedData,
                                                          blockData
                                                        )
                                                      )
                                                    ),
                                                    position: "absolute",
                                                    bottom: "40px",
                                                    right: "40px",
                                                    fontSize: "20px",
                                                    fontWeight: "bold",
                                                    zIndex: 1,
                                                    transformOrigin:
                                                      "left center",
                                                  }}
                                                >
                                                  {item.status}
                                                </div>
                                                <div
                                                  className="blink-container"
                                                  style={{
                                                    position: "absolute",
                                                    bottom: "10px",
                                                    right: "40px",
                                                    fontSize: "24px", // Increased font size
                                                    fontWeight: "bold",
                                                    transformOrigin:
                                                      "left center",
                                                    padding: "8px 12px", // Increased padding for larger icon
                                                    borderRadius: "50%", // Make it a circle
                                                    backgroundColor: isStatus
                                                      ? "red"
                                                      : "green",
                                                    color: isStatus
                                                      ? "white"
                                                      : "black",
                                                    opacity: 0.7,
                                                    display: item.jobTypeRF
                                                      ? "flex"
                                                      : "none",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    boxShadow:
                                                      "0 2px 4px rgba(0,0,0,0.3)", // Adding shadow for depth
                                                    animation:
                                                      "pulse 1.5s infinite", // Add pulsing animation
                                                  }}
                                                >
                                                  {item.jobTypeRF ? (
                                                    <>
                                                      <div className="arrow-container">
                                                        {[
                                                          "DS",
                                                          "SD",
                                                          "SS",
                                                        ].includes(
                                                          item.jobTypeRF
                                                        ) ? (
                                                          <FaArrowUp
                                                            style={{
                                                              color: "white",
                                                            }}
                                                            className="arrow-up"
                                                            size={80}
                                                          /> // White arrow for contrast
                                                        ) : (
                                                          <FaArrowDown
                                                            style={{
                                                              color: "white",
                                                            }}
                                                            className="arrow-down"
                                                            size={80}
                                                          /> // White arrow for contrast
                                                        )}
                                                      </div>
                                                    </>
                                                  ) : null}
                                                </div>
                                                <div
                                                  style={{
                                                    color: getContrastColor(
                                                      enhanceBackgroundColor(
                                                        getBackgroundColor(
                                                          currBay,
                                                          key,
                                                          container20,
                                                          container40IncrementedData,
                                                          container40DecrementedData,
                                                          blockData
                                                        )
                                                      )
                                                    ),
                                                    position: "absolute",
                                                    bottom: "40px",
                                                    right: "16px",
                                                    fontSize: "20px",
                                                    fontWeight: "bold",
                                                    zIndex: 1,
                                                    transformOrigin:
                                                      "left center",
                                                  }}
                                                >
                                                  {item.contCondition
                                                    ? `(${item.contCondition})`
                                                    : "(-)"}
                                                </div>
                                                <div
                                                  style={{
                                                    color: getContrastColor(
                                                      enhanceBackgroundColor(
                                                        getBackgroundColor(
                                                          currBay,
                                                          key,
                                                          container20,
                                                          container40IncrementedData,
                                                          container40DecrementedData,
                                                          blockData
                                                        )
                                                      )
                                                    ),
                                                    position: "absolute",
                                                    bottom: "40px",
                                                    left: "2px",
                                                    fontSize: "20px",
                                                    fontWeight: "bold",
                                                    transformOrigin:
                                                      "left center",
                                                  }}
                                                >
                                                  {item.oprCD}
                                                </div>

                                                <div
                                                  style={{
                                                    color: getContrastColor(
                                                      enhanceBackgroundColor(
                                                        getBackgroundColor(
                                                          currBay,
                                                          key,
                                                          container20,
                                                          container40IncrementedData,
                                                          container40DecrementedData,
                                                          blockData
                                                        )
                                                      )
                                                    ),
                                                    position: "absolute",
                                                    bottom: "15px",
                                                    left: "85px",
                                                    fontSize: "20px",
                                                    zIndex: 1,
                                                    transformOrigin:
                                                      "left center",
                                                  }}
                                                >
                                                  {item.cmdWeight}
                                                </div>

                                                <div
                                                  style={{
                                                    color: getContrastColor(
                                                      enhanceBackgroundColor(
                                                        getBackgroundColor(
                                                          currBay,
                                                          key,
                                                          container20,
                                                          container40IncrementedData,
                                                          container40DecrementedData,
                                                          blockData
                                                        )
                                                      )
                                                    ),
                                                    position: "absolute",
                                                    top: "70px",
                                                    left: "2px",
                                                    fontSize: "20px",
                                                    fontWeight: "bold",
                                                    transformOrigin:
                                                      "left center",
                                                  }}
                                                >
                                                  {item.poDischarge}
                                                </div>
                                                <div
                                                  style={{
                                                    color: getContrastColor(
                                                      enhanceBackgroundColor(
                                                        getBackgroundColor(
                                                          currBay,
                                                          key,
                                                          container20,
                                                          container40IncrementedData,
                                                          container40DecrementedData,
                                                          blockData
                                                        )
                                                      )
                                                    ),
                                                    position: "absolute",
                                                    bottom: "40px",
                                                    left: "80px",
                                                    fontSize: "20px",
                                                    transformOrigin:
                                                      "left center",
                                                  }}
                                                >
                                                  {item.isoSztp}
                                                </div>
                                              </div>
                                            )
                                        )
                                      ) : container40IncrementedData.some(
                                          (item) =>
                                            item.cBay === currBay &&
                                            item.position === key
                                        ) ? (
                                        container40IncrementedData.map(
                                          (item) =>
                                            item.cBay === currBay &&
                                            item.position === key && (
                                              <div
                                                onClick={() => {
                                                  if (
                                                    jobData &&
                                                    item.cntrNo ===
                                                      jobData.cntrNo
                                                  ) {
                                                    setSelectedContainerDetail(
                                                      item
                                                    );
                                                    setIsContainerModalVisible(
                                                      true
                                                    );
                                                  }
                                                }}
                                                style={{
                                                  cursor:
                                                    jobData &&
                                                    item.cntrNo ===
                                                      jobData.cntrNo
                                                      ? "pointer"
                                                      : "default",
                                                }}
                                                key={`${
                                                  item.id || item.cntrNo
                                                }-${key}-inc`}
                                              >
                                                <div
                                                  style={{
                                                    position: "absolute",
                                                    left: "-8px",
                                                    top: "0",
                                                    borderRight:
                                                      "1px solid #4c6c8b",
                                                    borderBottom:
                                                      "1px solid #4c6c8b",
                                                    backgroundColor:
                                                      enhanceBackgroundColor(
                                                        getBackgroundColor(
                                                          currBay,
                                                          key,
                                                          container20,
                                                          container40IncrementedData,
                                                          container40DecrementedData,
                                                          blockData
                                                        )
                                                      ),
                                                    WebkitPrintColorAdjust:
                                                      "exact",
                                                    printColorAdjust: "exact",
                                                    colorAdjust: "exact",
                                                    width: "99%",
                                                    padding: "0.2em 0.1em",
                                                    display: "inline-block",
                                                    transform: "skew(-30deg)",
                                                    fontSize: "20px",
                                                    fontWeight: "bold",
                                                    paddingLeft: "12px",
                                                    zIndex: 1,
                                                    boxShadow:
                                                      "0 2px 4px rgba(0,0,0,0.2)", // Adding box shadow for depth
                                                  }}
                                                >
                                                  <span
                                                    style={{
                                                      display: "inline-block",
                                                      transform:
                                                        "skew(30deg)" /* Counter-skew to make text straight */,
                                                      transformOrigin:
                                                        "left center",
                                                      color: getContrastColor(
                                                        enhanceBackgroundColor(
                                                          getBackgroundColor(
                                                            currBay,
                                                            key,
                                                            container20,
                                                            container40IncrementedData,
                                                            container40DecrementedData,
                                                            blockData
                                                          )
                                                        )
                                                      ),
                                                    }}
                                                  >
                                                    {item.cntrNo}
                                                  </span>
                                                </div>
                                                <div
                                                  style={{
                                                    color: getContrastColor(
                                                      enhanceBackgroundColor(
                                                        getBackgroundColor(
                                                          currBay,
                                                          key,
                                                          container20,
                                                          container40IncrementedData,
                                                          container40DecrementedData,
                                                          blockData
                                                        )
                                                      )
                                                    ),
                                                    position: "absolute",
                                                    bottom: "40px",
                                                    right: "40px",
                                                    fontSize: "20px",
                                                    fontWeight: "bold",
                                                    zIndex: 1,
                                                    transformOrigin:
                                                      "left center",
                                                  }}
                                                >
                                                  {item.status}
                                                </div>
                                                <div
                                                  className="blink-container"
                                                  style={{
                                                    position: "absolute",
                                                    bottom: "10px",
                                                    right: "40px",
                                                    fontSize: "24px", // Increased font size
                                                    fontWeight: "bold",
                                                    transformOrigin:
                                                      "left center",
                                                    padding: "8px 12px", // Increased padding for larger icon
                                                    borderRadius: "50%", // Make it a circle
                                                    backgroundColor: isStatus
                                                      ? "red"
                                                      : "green",
                                                    opacity: 0.7,
                                                    display: item.jobTypeRF
                                                      ? "flex"
                                                      : "none",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    boxShadow:
                                                      "0 2px 4px rgba(0,0,0,0.3)", // Adding shadow for depth
                                                    animation:
                                                      "pulse 1.5s infinite", // Add pulsing animation
                                                  }}
                                                >
                                                  {item.jobTypeRF ? (
                                                    <>
                                                      <div className="arrow-container">
                                                        {[
                                                          "DS",
                                                          "SD",
                                                          "SS",
                                                        ].includes(
                                                          item.jobTypeRF
                                                        ) ? (
                                                          <FaArrowUp
                                                            style={{
                                                              color: "white",
                                                            }}
                                                            size={80}
                                                          /> // White arrow for contrast
                                                        ) : (
                                                          <FaArrowDown
                                                            style={{
                                                              color: "white",
                                                            }}
                                                            size={80}
                                                          /> // White arrow for contrast
                                                        )}
                                                      </div>
                                                    </>
                                                  ) : null}
                                                </div>
                                                <div
                                                  style={{
                                                    color: getContrastColor(
                                                      enhanceBackgroundColor(
                                                        getBackgroundColor(
                                                          currBay,
                                                          key,
                                                          container20,
                                                          container40IncrementedData,
                                                          container40DecrementedData,
                                                          blockData
                                                        )
                                                      )
                                                    ),
                                                    position: "absolute",
                                                    bottom: "40px",
                                                    right: "16px",
                                                    fontSize: "20px",
                                                    fontWeight: "bold",
                                                    zIndex: 1,
                                                    transformOrigin:
                                                      "left center",
                                                  }}
                                                >
                                                  {item.contCondition
                                                    ? `(${item.contCondition})`
                                                    : "(-)"}
                                                </div>
                                                <div
                                                  style={{
                                                    color: getContrastColor(
                                                      enhanceBackgroundColor(
                                                        getBackgroundColor(
                                                          currBay,
                                                          key,
                                                          container20,
                                                          container40IncrementedData,
                                                          container40DecrementedData,
                                                          blockData
                                                        )
                                                      )
                                                    ),
                                                    position: "absolute",
                                                    bottom: "40px",
                                                    left: "2px",
                                                    fontSize: "20px",
                                                    fontWeight: "bold",
                                                    transformOrigin:
                                                      "left center",
                                                  }}
                                                >
                                                  {item.oprCD}
                                                </div>

                                                <div
                                                  style={{
                                                    color: getContrastColor(
                                                      enhanceBackgroundColor(
                                                        getBackgroundColor(
                                                          currBay,
                                                          key,
                                                          container20,
                                                          container40IncrementedData,
                                                          container40DecrementedData,
                                                          blockData
                                                        )
                                                      )
                                                    ),
                                                    position: "absolute",
                                                    bottom: "15px",
                                                    left: "85px",
                                                    fontSize: "20px",
                                                    zIndex: 1,
                                                    transformOrigin:
                                                      "left center",
                                                  }}
                                                >
                                                  {item.cmdWeight}
                                                </div>

                                                <div
                                                  style={{
                                                    color: getContrastColor(
                                                      enhanceBackgroundColor(
                                                        getBackgroundColor(
                                                          currBay,
                                                          key,
                                                          container20,
                                                          container40IncrementedData,
                                                          container40DecrementedData,
                                                          blockData
                                                        )
                                                      )
                                                    ),
                                                    position: "absolute",
                                                    top: "70px",
                                                    left: "2px",
                                                    fontSize: "20px",
                                                    fontWeight: "bold",
                                                    transformOrigin:
                                                      "left center",
                                                  }}
                                                >
                                                  {item.poDischarge}
                                                </div>
                                                <div
                                                  style={{
                                                    color: getContrastColor(
                                                      enhanceBackgroundColor(
                                                        getBackgroundColor(
                                                          currBay,
                                                          key,
                                                          container20,
                                                          container40IncrementedData,
                                                          container40DecrementedData,
                                                          blockData
                                                        )
                                                      )
                                                    ),
                                                    position: "absolute",
                                                    bottom: "40px",
                                                    left: "80px",
                                                    fontSize: "20px",
                                                    transformOrigin:
                                                      "left center",
                                                  }}
                                                >
                                                  {item.isoSztp}
                                                </div>
                                              </div>
                                            )
                                        )
                                      ) : container40DecrementedData.some(
                                          (item) =>
                                            item.cBay === currBay &&
                                            item.position === key
                                        ) ? (
                                        <div
                                          style={{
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
                                              transform: "rotate(29deg)",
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
                                              transform: "rotate(-29deg)",
                                              bottom: "0",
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
                      {cBayTier[currBay] &&
                        Object.entries(cBayTier[currBay]).map(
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

              <div className="modal-grid-horizontal nap">
                {Array.from({ length: dataNap.tierNap }).map((_, tierIndex) => {
                  const selectedInTier = Array.from({
                    length: dataNap.rowNap,
                  })
                    .map((_, rowIndex) => {
                      const key = `${COVER}-${tierIndex}-${rowIndex}`;
                      return selectedDivsMap[currBay]?.has(key) ? rowIndex : -1;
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
                          const isSelected = selectedDivsMap[currBay]?.has(key);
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
                })}
              </div>

              <div className="tier-ham-main">
                <div className="row-ham-main">
                  <div className="modal-grid-horizontal">
                    {Array.from({ length: data.row }).map((_, rowIndex) => {
                      const rowHasSelectedOrBlockedCells = Array.from({
                        length: data.tier,
                      }).some((_, tierIndex) => {
                        const key = `${DECK}-${tierIndex}-${rowIndex}`;
                        return (
                          selectedDivsMap[currBay]?.has(key) ||
                          blockedDivsMap[currBay]?.has(key) ||
                          dangeredDivsMap[currBay]?.has(key) ||
                          highedDivsMap[currBay]?.has(key) ||
                          snowedDivsMap[currBay]?.has(key)
                        );
                      });

                      return rowHasSelectedOrBlockedCells ? (
                        <div
                          className="modal-column"
                          key={`ham-row-${rowIndex}`}
                        >
                          {Array.from({
                            length:
                              dataBay.find((b) => b.bayAmount === currBay)
                                ?.maxHoldTier || 0,
                          }).map((_, tierIndex) => {
                            const key = `${HOLD}-${tierIndex}-${rowIndex}`;
                            const isSelected =
                              selectedDivsMap[currBay]?.has(key);
                            const isBlocked = blockedDivsMap[currBay]?.has(key);
                            const isDanger = dangeredDivsMap[currBay]?.has(key);
                            const isHigh = highedDivsMap[currBay]?.has(key);
                            const isSnow = snowedDivsMap[currBay]?.has(key);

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
                                    currBay,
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
                                    overflow: "hidden",
                                  }}
                                >
                                  {container20.some(
                                    (item) =>
                                      item.cBay === currBay &&
                                      item.position === key
                                  ) ? (
                                    container20.map(
                                      (item) =>
                                        item.cBay === currBay &&
                                        item.position === key && (
                                          <div
                                            onClick={() => {
                                              if (
                                                jobData &&
                                                item.cntrNo === jobData.cntrNo
                                              ) {
                                                setSelectedContainerDetail(
                                                  item
                                                );
                                                setIsContainerModalVisible(
                                                  true
                                                );
                                              }
                                            }}
                                            style={{
                                              cursor:
                                                jobData &&
                                                item.cntrNo === jobData.cntrNo
                                                  ? "pointer"
                                                  : "default",
                                            }}
                                            key={`${
                                              item.id || item.cntrNo
                                            }-${key}`}
                                          >
                                            <div
                                              style={{
                                                position: "absolute",
                                                left: "-8px",
                                                top: "0",
                                                borderRight:
                                                  "1px solid #4c6c8b",
                                                borderBottom:
                                                  "1px solid #4c6c8b",
                                                backgroundColor:
                                                  enhanceBackgroundColor(
                                                    getBackgroundColor(
                                                      currBay,
                                                      key,
                                                      container20,
                                                      container40IncrementedData,
                                                      container40DecrementedData,
                                                      blockData
                                                    )
                                                  ),
                                                WebkitPrintColorAdjust: "exact",
                                                printColorAdjust: "exact",
                                                colorAdjust: "exact",
                                                width: "99%",
                                                padding: "0.2em 0.1em",
                                                display: "inline-block",
                                                transform: "skew(-30deg)",
                                                fontSize: "20px",
                                                fontWeight: "bold",
                                                paddingLeft: "12px",
                                                zIndex: 1,
                                                boxShadow:
                                                  "0 2px 4px rgba(0,0,0,0.2)", // Adding box shadow for depth
                                              }}
                                            >
                                              <span
                                                style={{
                                                  display: "inline-block",
                                                  transform:
                                                    "skew(30deg)" /* Counter-skew to make text straight */,
                                                  transformOrigin:
                                                    "left center",
                                                  color: getContrastColor(
                                                    enhanceBackgroundColor(
                                                      getBackgroundColor(
                                                        currBay,
                                                        key,
                                                        container20,
                                                        container40IncrementedData,
                                                        container40DecrementedData,
                                                        blockData
                                                      )
                                                    )
                                                  ),
                                                }}
                                              >
                                                {item.cntrNo}
                                              </span>
                                            </div>
                                            <div
                                              style={{
                                                color: getContrastColor(
                                                  enhanceBackgroundColor(
                                                    getBackgroundColor(
                                                      currBay,
                                                      key,
                                                      container20,
                                                      container40IncrementedData,
                                                      container40DecrementedData,
                                                      blockData
                                                    )
                                                  )
                                                ),
                                                position: "absolute",
                                                bottom: "40px",
                                                right: "40px",
                                                fontSize: "20px",
                                                fontWeight: "bold",
                                                zIndex: 1,
                                                transformOrigin: "left center",
                                              }}
                                            >
                                              {item.status}
                                            </div>
                                            <div
                                              className="blink-container"
                                              style={{
                                                position: "absolute",
                                                bottom: "10px",
                                                right: "40px",
                                                fontSize: "24px", // Increased font size
                                                fontWeight: "bold",
                                                transformOrigin: "left center",
                                                padding: "8px 12px", // Increased padding for larger icon
                                                borderRadius: "50%", // Make it a circle
                                                backgroundColor: isStatus
                                                  ? "red"
                                                  : "green",
                                                opacity: 0.7,
                                                display: item.jobTypeRF
                                                  ? "flex"
                                                  : "none",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                boxShadow:
                                                  "0 2px 4px rgba(0,0,0,0.3)", // Adding shadow for depth
                                                animation:
                                                  "pulse 1.5s infinite", // Add pulsing animation
                                              }}
                                            >
                                              {item.jobTypeRF ? (
                                                <>
                                                  <div className="arrow-container">
                                                    {[
                                                      "DS",
                                                      "SD",
                                                      "SS",
                                                    ].includes(
                                                      item.jobTypeRF
                                                    ) ? (
                                                      <FaArrowUp
                                                        style={{
                                                          color: "white",
                                                        }}
                                                        size={80}
                                                      /> // White arrow for contrast
                                                    ) : (
                                                      <FaArrowDown
                                                        style={{
                                                          color: "white",
                                                        }}
                                                        size={80}
                                                      /> // White arrow for contrast
                                                    )}
                                                  </div>
                                                </>
                                              ) : null}
                                            </div>
                                            <div
                                              style={{
                                                color: getContrastColor(
                                                  enhanceBackgroundColor(
                                                    getBackgroundColor(
                                                      currBay,
                                                      key,
                                                      container20,
                                                      container40IncrementedData,
                                                      container40DecrementedData,
                                                      blockData
                                                    )
                                                  )
                                                ),
                                                position: "absolute",
                                                bottom: "40px",
                                                right: "16px",
                                                fontSize: "20px",
                                                fontWeight: "bold",
                                                zIndex: 1,
                                                transformOrigin: "left center",
                                              }}
                                            >
                                              {item.contCondition
                                                ? `(${item.contCondition})`
                                                : "(-)"}
                                            </div>
                                            <div
                                              style={{
                                                color: getContrastColor(
                                                  enhanceBackgroundColor(
                                                    getBackgroundColor(
                                                      currBay,
                                                      key,
                                                      container20,
                                                      container40IncrementedData,
                                                      container40DecrementedData,
                                                      blockData
                                                    )
                                                  )
                                                ),
                                                position: "absolute",
                                                bottom: "40px",
                                                left: "2px",
                                                fontSize: "20px",
                                                fontWeight: "bold",
                                                transformOrigin: "left center",
                                              }}
                                            >
                                              {item.oprCD}
                                            </div>

                                            <div
                                              style={{
                                                color: getContrastColor(
                                                  enhanceBackgroundColor(
                                                    getBackgroundColor(
                                                      currBay,
                                                      key,
                                                      container20,
                                                      container40IncrementedData,
                                                      container40DecrementedData,
                                                      blockData
                                                    )
                                                  )
                                                ),
                                                position: "absolute",
                                                bottom: "15px",
                                                left: "85px",
                                                fontSize: "20px",
                                                zIndex: 1,
                                                transformOrigin: "left center",
                                              }}
                                            >
                                              {item.cmdWeight}
                                            </div>

                                            <div
                                              style={{
                                                color: getContrastColor(
                                                  enhanceBackgroundColor(
                                                    getBackgroundColor(
                                                      currBay,
                                                      key,
                                                      container20,
                                                      container40IncrementedData,
                                                      container40DecrementedData,
                                                      blockData
                                                    )
                                                  )
                                                ),
                                                position: "absolute",
                                                top: "70px",
                                                left: "2px",
                                                fontSize: "20px",
                                                fontWeight: "bold",
                                                transformOrigin: "left center",
                                              }}
                                            >
                                              {item.poDischarge}
                                            </div>
                                            <div
                                              style={{
                                                color: getContrastColor(
                                                  enhanceBackgroundColor(
                                                    getBackgroundColor(
                                                      currBay,
                                                      key,
                                                      container20,
                                                      container40IncrementedData,
                                                      container40DecrementedData,
                                                      blockData
                                                    )
                                                  )
                                                ),
                                                position: "absolute",
                                                bottom: "40px",
                                                left: "80px",
                                                fontSize: "20px",
                                                transformOrigin: "left center",
                                              }}
                                            >
                                              {item.isoSztp}
                                            </div>
                                          </div>
                                        )
                                    )
                                  ) : container40IncrementedData.some(
                                      (item) =>
                                        item.cBay === currBay &&
                                        item.position === key
                                    ) ? (
                                    container40IncrementedData.map(
                                      (item) =>
                                        item.cBay === currBay &&
                                        item.position === key && (
                                          <div
                                            onClick={() => {
                                              if (
                                                jobData &&
                                                item.cntrNo === jobData.cntrNo
                                              ) {
                                                setSelectedContainerDetail(
                                                  item
                                                );
                                                setIsContainerModalVisible(
                                                  true
                                                );
                                              }
                                            }}
                                            style={{
                                              cursor:
                                                jobData &&
                                                item.cntrNo === jobData.cntrNo
                                                  ? "pointer"
                                                  : "default",
                                            }}
                                            key={`${
                                              item.id || item.cntrNo
                                            }-${key}-inc`}
                                          >
                                            <div
                                              style={{
                                                position: "absolute",
                                                left: "-8px",
                                                top: "0",
                                                borderRight:
                                                  "1px solid #4c6c8b",
                                                borderBottom:
                                                  "1px solid #4c6c8b",
                                                backgroundColor:
                                                  enhanceBackgroundColor(
                                                    getBackgroundColor(
                                                      currBay,
                                                      key,
                                                      container20,
                                                      container40IncrementedData,
                                                      container40DecrementedData,
                                                      blockData
                                                    )
                                                  ),
                                                WebkitPrintColorAdjust: "exact",
                                                printColorAdjust: "exact",
                                                colorAdjust: "exact",
                                                width: "99%",
                                                padding: "0.2em 0.1em",
                                                display: "inline-block",
                                                transform: "skew(-30deg)",
                                                fontSize: "20px",
                                                fontWeight: "bold",
                                                paddingLeft: "12px",
                                                zIndex: 1,
                                                boxShadow:
                                                  "0 2px 4px rgba(0,0,0,0.2)", // Adding box shadow for depth
                                              }}
                                            >
                                              <span
                                                style={{
                                                  display: "inline-block",
                                                  transform:
                                                    "skew(30deg)" /* Counter-skew to make text straight */,
                                                  transformOrigin:
                                                    "left center",
                                                  color: getContrastColor(
                                                    enhanceBackgroundColor(
                                                      getBackgroundColor(
                                                        currBay,
                                                        key,
                                                        container20,
                                                        container40IncrementedData,
                                                        container40DecrementedData,
                                                        blockData
                                                      )
                                                    )
                                                  ),
                                                }}
                                              >
                                                {item.cntrNo}
                                              </span>
                                            </div>
                                            <div
                                              style={{
                                                color: getContrastColor(
                                                  enhanceBackgroundColor(
                                                    getBackgroundColor(
                                                      currBay,
                                                      key,
                                                      container20,
                                                      container40IncrementedData,
                                                      container40DecrementedData,
                                                      blockData
                                                    )
                                                  )
                                                ),
                                                position: "absolute",
                                                bottom: "40px",
                                                right: "40px",
                                                fontSize: "20px",
                                                fontWeight: "bold",
                                                zIndex: 1,
                                                transformOrigin: "left center",
                                              }}
                                            >
                                              {item.status}
                                            </div>
                                            <div
                                              className="blink-container"
                                              style={{
                                                position: "absolute",
                                                bottom: "10px",
                                                right: "40px",
                                                fontSize: "24px", // Increased font size
                                                fontWeight: "bold",
                                                transformOrigin: "left center",
                                                padding: "8px 12px", // Increased padding for larger icon
                                                borderRadius: "50%", // Make it a circle
                                                backgroundColor: isStatus
                                                  ? "red"
                                                  : "green",
                                                opacity: 0.3,
                                                display: item.jobTypeRF
                                                  ? "flex"
                                                  : "none",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                boxShadow:
                                                  "0 2px 4px rgba(0,0,0,0.3)", // Adding shadow for depth
                                                animation:
                                                  "pulse 1.5s infinite", // Add pulsing animation
                                              }}
                                            >
                                              {item.jobTypeRF ? (
                                                <>
                                                  <div className="arrow-container">
                                                    {[
                                                      "DS",
                                                      "SD",
                                                      "SS",
                                                    ].includes(
                                                      item.jobTypeRF
                                                    ) ? (
                                                      <FaArrowUp
                                                        style={{
                                                          color: "white",
                                                        }}
                                                        size={80}
                                                      /> // White arrow for contrast
                                                    ) : (
                                                      <FaArrowDown
                                                        style={{
                                                          color: "white",
                                                        }}
                                                        size={80}
                                                      /> // White arrow for contrast
                                                    )}
                                                  </div>
                                                </>
                                              ) : null}
                                            </div>
                                            <div
                                              style={{
                                                color: getContrastColor(
                                                  enhanceBackgroundColor(
                                                    getBackgroundColor(
                                                      currBay,
                                                      key,
                                                      container20,
                                                      container40IncrementedData,
                                                      container40DecrementedData,
                                                      blockData
                                                    )
                                                  )
                                                ),
                                                position: "absolute",
                                                bottom: "40px",
                                                right: "16px",
                                                fontSize: "20px",
                                                fontWeight: "bold",
                                                zIndex: 1,
                                                transformOrigin: "left center",
                                              }}
                                            >
                                              {item.contCondition
                                                ? `(${item.contCondition})`
                                                : "(-)"}
                                            </div>
                                            <div
                                              style={{
                                                color: getContrastColor(
                                                  enhanceBackgroundColor(
                                                    getBackgroundColor(
                                                      currBay,
                                                      key,
                                                      container20,
                                                      container40IncrementedData,
                                                      container40DecrementedData,
                                                      blockData
                                                    )
                                                  )
                                                ),
                                                position: "absolute",
                                                bottom: "40px",
                                                left: "2px",
                                                fontSize: "20px",
                                                fontWeight: "bold",
                                                transformOrigin: "left center",
                                              }}
                                            >
                                              {item.oprCD}
                                            </div>

                                            <div
                                              style={{
                                                color: getContrastColor(
                                                  enhanceBackgroundColor(
                                                    getBackgroundColor(
                                                      currBay,
                                                      key,
                                                      container20,
                                                      container40IncrementedData,
                                                      container40DecrementedData,
                                                      blockData
                                                    )
                                                  )
                                                ),
                                                position: "absolute",
                                                bottom: "15px",
                                                left: "85px",
                                                fontSize: "20px",
                                                zIndex: 1,
                                                transformOrigin: "left center",
                                              }}
                                            >
                                              {item.cmdWeight}
                                            </div>

                                            <div
                                              style={{
                                                color: getContrastColor(
                                                  enhanceBackgroundColor(
                                                    getBackgroundColor(
                                                      currBay,
                                                      key,
                                                      container20,
                                                      container40IncrementedData,
                                                      container40DecrementedData,
                                                      blockData
                                                    )
                                                  )
                                                ),
                                                position: "absolute",
                                                top: "70px",
                                                left: "2px",
                                                fontSize: "20px",
                                                fontWeight: "bold",
                                                transformOrigin: "left center",
                                              }}
                                            >
                                              {item.poDischarge}
                                            </div>
                                            <div
                                              style={{
                                                color: getContrastColor(
                                                  enhanceBackgroundColor(
                                                    getBackgroundColor(
                                                      currBay,
                                                      key,
                                                      container20,
                                                      container40IncrementedData,
                                                      container40DecrementedData,
                                                      blockData
                                                    )
                                                  )
                                                ),
                                                position: "absolute",
                                                bottom: "40px",
                                                left: "80px",
                                                fontSize: "20px",
                                                transformOrigin: "left center",
                                              }}
                                            >
                                              {item.isoSztp}
                                            </div>
                                          </div>
                                        )
                                    )
                                  ) : container40DecrementedData.some(
                                      (item) =>
                                        item.cBay === currBay &&
                                        item.position === key
                                    ) ? (
                                    <div
                                      style={{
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
                                          transform: "rotate(29deg)",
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
                                          transform: "rotate(-29deg)",
                                          bottom: "0",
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
                    {cBayHamRow[currBay] &&
                      Object.entries(cBayHamRow[currBay]).map(
                        ([rowIndex, value]) => (
                          <div key={rowIndex} className="row-item">
                            {value}
                          </div>
                        )
                      )}
                  </div>
                </div>

                <div className="tier-ham">
                  {cBayHamTier[currBay] &&
                    Object.entries(cBayHamTier[currBay]).map(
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
        ))}
      </div>
      )}

      <Modal
        open={isContainerModalVisible}
        onCancel={() => setIsContainerModalVisible(false)}
        footer={null}
        centered
        width={800}
        bodyStyle={{ borderRadius: 8 }}
      >
        {selectedContainerDetail && (
          <div style={{ padding: 16 }}>
            <div
              style={{
                marginBottom: 12,
                fontWeight: "bold",
                fontSize: 20,
                backgroundColor: "rgba(68, 142, 247, 0.4)",
                padding: 8,
                textAlign: "center",
                borderRadius: 6,
              }}
            >
              {selectedContainerDetail?.cntrNo}
            </div>

            <Form layout="vertical" form={form}>
              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Form.Item name="positionNew" style={{ margin: 0 }}>
                    <CInputLabel
                      label={t("shipPosition")}
                      style={{
                        height: 36,
                        borderRadius: 6,
                        borderColor: "#448ef7",
                      }}
                      activeLabelBgColor="var(--label-color)"
                      suffix={<IoReloadCircle size={20} />}
                      onClick={() => setIsPositionModalVisible(true)}
                    />
                  </Form.Item>
                </Col>

                <Col span={12}>
                  <Form.Item name="oldPosition" style={{ margin: 0 }}>
                    <CInputLabel
                      label={t("oldShipPosition")}
                      style={{
                        fontWeight: "bold",
                        textAlign: "center",
                        height: 36,
                        borderRadius: 6,
                        borderColor: "#448ef7",
                      }}
                    />
                  </Form.Item>
                </Col>

                <Col span={8}>
                  <Form.Item name="positionYard" style={{ margin: 0 }}>
                    <CInputLabel
                      label={t("yardPosition")}
                      readOnly
                      style={{
                        fontWeight: "bold",
                        textAlign: "center",
                        height: 36,
                        borderRadius: 6,
                        borderColor: "#448ef7",
                      }}
                    />
                  </Form.Item>
                </Col>

                <Col span={8}>
                  <Form.Item name="cMaLoaiPT2" style={{ margin: 0 }}>
                    <Cselect
                      label={t("tractor")}
                      style={{ width: "100%", height: 36 }}
                      options={tractor.map((t: any) => ({
                        label: t.tractorName,
                        value: t.tractorCD,
                      }))}
                    />
                  </Form.Item>
                </Col>

                <Col span={8}>
                  <Form.Item name="contCondition" style={{ margin: 0 }}>
                    <Cselect
                      allowClear
                      label={t("containerStatus")}
                      style={{ width: "100%", height: 36 }}
                      options={[
                        {
                          label: "A",
                          value: "A",
                        },
                        {
                          label: "B",
                          value: "B",
                        },
                        {
                          label: "C",
                          value: "C",
                        },
                        {
                          label: "D",
                          value: "D",
                        },
                      ]}
                    />
                  </Form.Item>
                </Col>

                <Col span={8}>
                  <Form.Item name="seal" style={{ margin: 0 }}>
                    <CInputLabel
                      label={t("sealNumber")}
                      style={{
                        borderRadius: 6,
                        borderColor: "#448ef7",
                        height: 36,
                      }}
                      activeLabelBgColor="linear-gradient(180deg, #f0f9ff 0%, white 100%)"
                    />
                  </Form.Item>
                </Col>

                <Col span={8}>
                  <Form.Item name="sealNo1" style={{ margin: 0 }}>
                    <CInputLabel
                      label={t("sealNumber1")}
                      style={{
                        borderRadius: 6,
                        borderColor: "#448ef7",
                        height: 36,
                      }}
                      activeLabelBgColor="linear-gradient(180deg, #f0f9ff 0%, white 100%)"
                    />
                  </Form.Item>
                </Col>

                <Col span={8}>
                  <Form.Item name="sealNo2" style={{ margin: 0 }}>
                    <CInputLabel
                      label={t("sealNumber2")}
                      style={{
                        borderRadius: 6,
                        borderColor: "#448ef7",
                        height: 36,
                      }}
                      activeLabelBgColor="linear-gradient(180deg, #f0f9ff 0%, white 100%)"
                    />
                  </Form.Item>
                </Col>

                <Col span={24}>
                  <Form.Item name="remark" style={{ margin: 0 }}>
                    <Input.TextArea
                      placeholder={t("note")}
                      style={{
                        borderRadius: 6,
                        width: "100%",
                        borderColor: "#448ef7",
                        minHeight: 72,
                      }}
                    />
                  </Form.Item>
                </Col>

                <Col span={24}>
                  <Row justify="end" gutter={[12, 12]}>
                    <Col>
                      <Popconfirm
                        title={t("confirm")}
                        description={t("areYouSureYouWantToAPRON")}
                        onConfirm={handleAPRON}
                        okText={t("confirm")}
                        cancelText={t("cancel")}
                      >
                        <Button
                          style={{
                            backgroundColor: "#f0f6ff",
                            borderColor: "#448ef7",
                            color: "#448ef7",
                            fontWeight: "bold",
                            height: 36,
                          }}
                          disabled={isjobStatus !== "A" ? true : false}
                        >
                          APRON
                        </Button>
                      </Popconfirm>
                    </Col>
                    <Col>
                      <Popconfirm
                        title={t("confirm")}
                        description={t("areYouSureYouWantToStart")}
                        onConfirm={handleStart}
                        okText={t("confirm")}
                        cancelText="Hủy"
                      >
                        <Button
                          style={{
                            backgroundColor: "#f0f6ff",
                            borderColor: "#448ef7",
                            color: "#448ef7",
                            height: 36,
                          }}
                          disabled={isjobStatus !== "A" ? true : false}
                        >
                          Bắt đầu
                        </Button>
                      </Popconfirm>
                    </Col>
                    <Col>
                      <Popconfirm
                        title={t("confirm")}
                        description={t("areYouSureYouWantToComplete")}
                        onConfirm={handleComplete}
                        okText={t("confirm")}
                        cancelText={t("cancel")}
                      >
                        <Button
                          type="primary"
                          style={{ backgroundColor: "#448ef7", height: 36 }}
                          disabled={isjobStatus === "A" ? true : false}
                        >
                          Hoàn tất
                        </Button>
                      </Popconfirm>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Form>
          </div>
        )}
      </Modal>

      <Modal
        title={t("chooseShipPosition")}
        open={isPositionModalVisible}
        centered
        onCancel={() => setIsPositionModalVisible(false)}
        onOk={() => handleSavePosition()}
      >
        <Form form={formBayRowTier} layout="horizontal">
          <Form.Item name="cBay">
            <Cselect
              label="Bay"
              options={cBay}
              onChange={(value: any) => {
                getRowTier(value, "cBay");
              }}
            />
          </Form.Item>
          <Form.Item name="cRow">
            <Cselect
              label="cRow"
              options={cRow}
              onChange={(value: any) => {
                getRowTier(value, "cRow");
              }}
            />
          </Form.Item>
          <Form.Item name="cTier">
            <Cselect label="cTier" options={cTier} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default BayDetail;
