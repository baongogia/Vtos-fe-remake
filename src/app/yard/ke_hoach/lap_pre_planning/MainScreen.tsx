/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import {
  createPrePlanning,
  deletePrePlanning,
  // getBlNo,
  getBlockName,
  getBlockPreplan,
  getColorBlock,
  getDistinctFpod,
  getDistinctLaneCode,
  getDistinctOpr,
  getDistinctPod,
  getLayoutPrePlanning,
  getLockField,
  getPreBlockSetupSeq,
  getPreBlockVessel,
  getSoundGrade,
  getStatistic,
  getVesselCode,
  updatePrePlanning,
} from "@/services/yard/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
  Button,
  Col,
  Form,
  Modal,
  Row,
  Segmented,
  Spin,
  Switch,
  Tooltip,
} from "antd";
import ColorPicker, { Color } from "antd/lib/color-picker";
import { useTranslations } from "next-intl";
import Image from "next/image";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLineChart } from "react-icons/ai";
import { FaSortAmountDown } from "react-icons/fa";
import { GrView } from "react-icons/gr";
import { RiArrowGoBackFill } from "react-icons/ri";
import { SelectBarge } from "./chooseBarge";
import "./index.scss";
import TooltipDetail from "./components/TooltipDetail";
import BlockRenderer from "./components/BlockRender";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

export interface BlockPreplanView {
  seq: number;
  block: string;
  cBay: string;
  cRow: string;
  color: string;
  size: string;
  hcCHK: string;
  type: string;
  fullEmpty: string;
  shipID: string;
  cargoType: string;
  blNo: string;
  ctnCondition: string;
  ptnrCode: string;
  slotStacking: string;
  planed: string;
}

export interface LayoutData {
  idHno: string;
  idVno: string;
  block: string;
  bno2: string;
  bno4: string;
  ndx: string;
  rno: string;
}

export interface Sequence {
  cBay: string;
  seq: number;
}

interface FormValues {
  shipCD: string;
  status: string;
  size: string;
}

const MainScreen: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("MainScreen");
  const [form] = Form.useForm();
  const [formBlockPre] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const gridRefSequence = useRef<AgGridReact>(null);
  const gridRefBlockPreplan = useRef<AgGridReact>(null);
  const [color, setColor] = useState<Color>();
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [isProfileMode, setIsProfileMode] = useState(false);
  const [isOverallLoading, setIsOverallLoading] = useState(false);
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [tooltipData, setTooltipData] = useState<any>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{
    x: number;
    y: number;
  }>({ x: 0, y: 0 });
  const [isModalVisibleSetupSEQ, setIsModalVisibleSetupSEQ] = useState(false);
  const [size, setSize] = useState<"20" | "40" | "45" | "48">("20");
  const [isOverlayVisible, setIsOverlayVisible] = useState(false);
  const [vesselCode, setVesselCode] = useState("");
  const [vessel, setVessel] = useState<any[]>([]);
  const [distinctPod, setDistinctPod] = useState<any[]>([]);
  const [distinctFpod, setDistinctFpod] = useState<any[]>([]);
  const [distinctOpr, setDistinctOpr] = useState<any[]>([]);
  const [distinctLaneCode, setDistinctLaneCode] = useState<any[]>([]);
  const [soundGrade, setSoundGrade] = useState<any[]>([]);
  const [rowDataBlockPreplan, setRowDataBlockPreplan] = useState<
    BlockPreplanView[]
  >([]);
  const [rowDataSequence, setRowDataSequence] = useState<Sequence[]>([]);
  const [vesselBlockPreplanSelect, setVesselBlockPreplanSelect] = useState<
    any[]
  >([]);
  const [vesselBlockPreplan, setVesselBlockPreplan] = useState("");
  const [classBlockPreplan, setClassBlockPreplan] = useState("");
  const [feStatus, setFeStatus] = useState<"F" | "E" | "*">("F");
  const [bargeCD, setBargeCD] = useState("");
  const [bargeYear, setBargeYear] = useState("");
  const [bargeVoy, setBargeVoy] = useState("");
  const [blNo, setBlNo] = useState<any[]>([]);
  const [lockField, setLockField] = useState<any>({});
  const [YP_HNO, setYpHno] = useState<LayoutData[]>([]);
  const [YP_VNO, setYpVno] = useState<LayoutData[]>([]);
  const [bno4, setBno4] = useState<LayoutData[]>([]);
  const [blockNameMain, setBlockNameMain] = useState<string[]>([]);
  const [YP_PREPLAN, setYP_PREPLAN] = useState<{ [key: string]: any[] }>();
  const [initialYP_PREPLAN, setInitialYP_PREPLAN] = useState<object>();
  const [loadedBlocks, setLoadedBlocks] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isPickingColor, setIsPickingColor] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [selectionArea, setSelectionArea] = useState<{
    blockName: string | null;
    startRow: string | null;
    endRow: string | null;
    startTier: string | null;
    endTier: string | null;
  }>({
    blockName: null,
    startRow: null,
    endRow: null,
    startTier: null,
    endTier: null,
  });
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);

  const toggleDeleteMode = () => {
    setIsDeleteMode((prev) => !prev);
    showInfo(isDeleteMode ? mes("switchToAddMode") : mes("switchToDeleteMode"));
  };

  const toggleProfileMode = () => {
    setIsProfileMode((prev) => !prev);
    showInfo(
      isProfileMode ? mes("switchToAddMode") : mes("switchToProfileMode")
    );
  };

  const bgColor = useMemo<string>(
    () =>
      typeof color === "string" ? color : color?.toHexString() || "#ffffff",
    [color]
  );

  const imgStyle: React.CSSProperties = {
    backgroundColor: bgColor,
    borderRadius: "4px",
  };

  const profileButtonStyle: React.CSSProperties = {
    cursor: "pointer",
    scale: "1.2",
    marginRight: 5,
    backgroundColor: "white",
    borderRadius: "50%",
    padding: 0,
  };

  const deleteButtonStyle: React.CSSProperties = {
    cursor: "pointer",
    scale: "1.2",
    marginRight: 5,
    backgroundColor: "white",
    borderRadius: "50%",
    padding: 0,
  };

  const fetBlockName = async () => {
    try {
      const response = await getBlockName();
      const blockData = response.data;
      setBlockNameMain(blockData);
      fetchLayout(blockData);
    } catch (error: any) {
      console.error("Lỗi khi tải dữ liệu cho block A3:", error);
    }
  };

  const fetchColorBlock = async () => {
    try {
      setIsOverallLoading(true);
      const response = await getColorBlock();
      const blockData = response.data;
      setYP_PREPLAN(blockData);
      setInitialYP_PREPLAN(blockData);
      fetchSelection(bargeCD, bargeYear, bargeVoy, vesselCode);
      fetBlockName();
    } catch (error: any) {
      console.error("Lỗi khi tải dữ liệu cho block :", error);
    }
  };

  const fetchLayout = async (blockNameMain: string[]) => {
    try {
      const initialLoadingState: { [key: string]: boolean } = {};
      blockNameMain.forEach((block) => {
        initialLoadingState[block] = true;
      });

      const processedBlocks = new Set<string>();

      for (let i = 0; i < blockNameMain.length; i++) {
        const blockName = blockNameMain[i];

        if (processedBlocks.has(blockName)) {
          console.log(`Block ${blockName} đã được xử lý trước đó, bỏ qua...`);
          continue;
        }

        processedBlocks.add(blockName);

        try {
          const response = await getLayoutPrePlanning(blockName);

          if (response && response.data) {
            const blockData = response.data;
            const hnoData = blockData.ypHnoBno2;
            const vnoData = blockData.ypVno;
            const bno4Data = blockData.ypHnoBno4;

            setYpHno((prevHno) => {
              const filteredData = prevHno.filter(
                (item) => item.block !== blockName
              );
              return [...filteredData, ...hnoData];
            });

            setYpVno((prevVno) => {
              const filteredData = prevVno.filter(
                (item) => item.block !== blockName
              );
              return [...filteredData, ...vnoData];
            });

            setBno4((prevBno4) => {
              const filteredData = prevBno4.filter(
                (item) => item.block !== blockName
              );
              return [...filteredData, ...bno4Data];
            });

            setLoadedBlocks((prev) => {
              if (prev.length >= 1) setIsOverallLoading(false);
              return [...prev, blockName];
            });
          } else {
            console.log(`Không có dữ liệu cho block ${blockName}`);
          }
        } catch (error: any) {
          console.error(`Lỗi khi tải dữ liệu cho block ${blockName}:`, error);
        }
      }
    } catch (error: any) {
      showError(error.response?.message || "Lỗi khi tải dữ liệu layout");
      console.error("Lỗi trong fetchLayout:", error);
    }
  };

  const fetchSelection = useCallback(
    async (
      bargeCD: string,
      bargeYear: string,
      bargeVoy: string,
      vesselCode?: string
    ) => {
      try {
        const resLock = await getLockField();
        setLockField(resLock.data);
        const resVessel = await getVesselCode();
        setVessel(resVessel.data);
        const resPod = await getDistinctPod(vesselCode);
        setDistinctPod(resPod.data);
        const resFpod = await getDistinctFpod(vesselCode);
        setDistinctFpod(resFpod.data);
        const resOpr = await getDistinctOpr(vesselCode);
        setDistinctOpr(resOpr.data);
        const resLaneCode = await getDistinctLaneCode();
        setDistinctLaneCode(resLaneCode.data);
        const resSoundGrade = await getSoundGrade();
        setSoundGrade(resSoundGrade.data);
        const resVesselBlockPreplan = await getPreBlockVessel();
        setVesselBlockPreplanSelect(resVesselBlockPreplan.data);
        // const resBlNo = await getBlNo(bargeCD, bargeYear, bargeVoy);
        // setBlNo(resBlNo.data);
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  const fetchDataBlockPreView = useCallback(
    async (shipCd?: string, cntrClass?: string) => {
      try {
        const resBlockPreplan = await getBlockPreplan(shipCd, cntrClass);
        setRowDataBlockPreplan(resBlockPreplan.data.data.data);
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      }
    },
    [feStatus]
  );

  const fetchDataStatistic = useCallback(
    async (shipCD: string, status: string, size: string) => {
      try {
        const resBlockPreplan = await getStatistic(shipCD, status, size);
        setRowDataBlockPreplan(resBlockPreplan.data);
        return resBlockPreplan.data;
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  useEffect(() => {
    fetchColorBlock();
  }, []);

  const onFinish = async (values: FormValues) => {
    if (isOverlayVisible) {
      fetchDataBlockPreView(vesselBlockPreplan, classBlockPreplan);
    } else {
      try {
        const result = await fetchDataStatistic(values.shipCD, feStatus, size);
        form.setFieldsValue({ qty: result });
      } catch (error) {
        console.error("Failed to fetch statistic:", error);
      }
    }
  };

  const onRowSelect = async () => {
    const selectedRows = gridRefBlockPreplan.current?.api.getSelectedRows();
    if (!selectedRows || selectedRows.length === 0) {
      showWarning(mes("warning.noRowsSelected"));
      return;
    }

    const rowData = selectedRows[0];
    const block = rowData.block;
    const cbay = rowData.cbay;
    const seq = rowData.seq;

    try {
      const responseShipSchedule = await getPreBlockSetupSeq(block, cbay, seq);
      setRowDataSequence(responseShipSchedule.data);
    } catch (error: any) {
      console.error("Error fetching ship schedule:", error);
      showError(t("errorFetchShip"));
    }
  };

  const handleMouseMove = (blockName: string, row: string, tier: string) => {
    if (!isDragging || selectionArea.blockName !== blockName) return;
    setSelectionArea((prev) => ({
      ...prev,
      endRow: row,
      endTier: tier,
    }));
  };

  const [columnDefsBlockPreplan] = useState<ColDef[]>([
    { field: "seq", headerName: t("seq"), editable: false },
    { field: "block", headerName: t("block"), editable: false },
    { field: "cbay", headerName: t("cBay"), editable: false },
    { field: "crow", headerName: t("cRow"), editable: false },
    { field: "ptnrCode", headerName: t("ptnrCode"), editable: false },
    {
      headerName: t("color"),
      field: "color",
      editable: false,
      cellRenderer: (params: { value: string }) => {
        const color = params.value;
        const validHex = /^([0-9A-Fa-f]{6})$/;
        if (!validHex.test(color)) return color;
        return (
          <div
            style={{
              backgroundColor: `#${color}`,
              color: "white",
              height: "100%",
              display: "flex",
              width: "100%",
              alignItems: "center",
              justifyContent: "center",
            }}
          ></div>
        );
      },
    },
    { field: "sz", headerName: t("size"), editable: false },
    { field: "ixCd", headerName: t("cntrClass"), editable: false },
    { field: "hcChk", headerName: t("hcCHK"), editable: false },
    { field: "tp", headerName: t("type"), editable: false },
    { field: "fe", headerName: t("fullEmpty"), editable: false },
    { field: "shipCd", headerName: t("shipID"), editable: false },
    { field: "cargoType", headerName: t("cargoType"), editable: false },
    { field: "blNo", headerName: t("blNo"), editable: false },
    { field: "cntrCond", headerName: t("ctnCondition"), editable: false },
    { field: "wgtGrp", headerName: t("wgtGrp"), editable: false },
    { field: "pod", headerName: t("pod"), editable: false },
    { field: "fpod", headerName: t("fpod"), editable: false },
    { field: "slotStacking", headerName: t("slotStacking"), editable: false },
    { field: "planed", headerName: t("planed"), editable: false },
  ]);

  const [columnDefsSequence] = useState<ColDef[]>([
    { field: "cbay", headerName: t("cBay"), editable: false },
    { field: "equSeq", headerName: t("seq"), editable: false },
  ]);

  const onChange = (checked: boolean) => {
    console.log(`switch to ${checked}`);
  };

  const showModalSetupSEQ = useCallback(() => {
    setIsModalVisibleSetupSEQ(true);
  }, []);

  const handleModalCancelSetupSEQ = useCallback(() => {
    setIsModalVisibleSetupSEQ(false);
  }, []);

  const handleSelectShip = (selectedShip: SelectBarge) => {
    if (selectedShip && selectedShip.shipCD) {
      setBargeCD(selectedShip.shipCD);
      setBargeYear(selectedShip.shipYear);
      setBargeVoy(selectedShip.shipVoy);
    } else {
      showWarning(mes("warning.selectShipFirst"));
    }
  };

  const handleClickViewProfile = (
    e: React.MouseEvent,
    blockInfo: { blockKey: string; cBay: string; cRow: string }
  ) => {
    if (!isProfileMode || !YP_PREPLAN) return;

    const blockList = YP_PREPLAN[blockInfo.blockKey] || [];
    const found = blockList.find(
      (item: any) =>
        item.cBay === blockInfo.cBay && item.cRow === blockInfo.cRow
    );
    console.log("Found item:", found);

    if (!found) return;

    if (
      tooltipVisible &&
      tooltipData?.cBay === blockInfo.cBay &&
      tooltipData?.cRow === blockInfo.cRow &&
      tooltipData?.blockKey === blockInfo.blockKey
    ) {
      setTooltipVisible(false);
      setTooltipData(null);
      return;
    }

    setTooltipData({ ...found, blockKey: blockInfo.blockKey });
    setTooltipPosition({ x: e.clientX, y: e.clientY });
    setTooltipVisible(true);
  };

  const handleSave = async () => {
    if (!initialYP_PREPLAN || !YP_PREPLAN) {
      showError("No data to save");
      return;
    }

    setIsSaving(true);

    try {
      const containersToAdd: any[] = [];
      const containersToUpdate: any[] = [];
      const containersToDelete: any[] = [];

      const allBlocks = new Set([
        ...Object.keys(initialYP_PREPLAN),
        ...Object.keys(YP_PREPLAN),
      ]);

      allBlocks.forEach((blockName) => {
        const initialBlockContainers =
          (initialYP_PREPLAN as any)[blockName] || [];
        const currentBlockContainers = YP_PREPLAN[blockName] || [];

        currentBlockContainers.forEach((currentContainer: any) => {
          const initialContainer = initialBlockContainers.find(
            (container: any) => container.id === currentContainer.id
          );

          if (!initialContainer) {
            containersToAdd.push({ ...currentContainer, blockName });
          } else if (
            JSON.stringify(initialContainer) !==
            JSON.stringify(currentContainer)
          ) {
            containersToUpdate.push({ ...currentContainer, blockName });
          }
        });

        initialBlockContainers.forEach((initialContainer: any) => {
          const stillExists = currentBlockContainers.some(
            (container: any) => container.id === initialContainer.id
          );

          if (!stillExists) {
            containersToDelete.push({ ...initialContainer, blockName });
          }
        });
      });

      console.log("Containers to Add:", containersToAdd);
      console.log("Containers to Update:", containersToUpdate);
      console.log("Containers to Delete:", containersToDelete);
      console.log("Form Values:", form.getFieldValue("hcChk"));

      const payloadAdd = containersToAdd.map((item) => ({
        block: item.blockName,
        bay: item.bayIndex.toString(),
        row: item.tierIndex.toString(),
        shipCD: form.getFieldValue("shipCD") || "*",
        ptnrCode: form.getFieldValue("oprCD") || "*",
        sz: item.sz,
        hcChk: form.getFieldValue("hcChk") ? "HC" : "NonHC",
        pod: form.getFieldValue("pod") || "*",
        laneCD: form.getFieldValue("laneCode") || "*",
        dmgCond: form.getFieldValue("dmgCond") || "*",
        dispatchMode: "*",
        fe: feStatus || "*",
        owner: "*",
        cntrCond: form.getFieldValue("soundGrade") || "*",
        tp: form.getFieldValue("type") || "*",
        ixCd: form.getFieldValue("classMode") || "*",
        cargoType: form.getFieldValue("cargo") || "*",
        fdest: "*",
        wgtGrp: form.getFieldValue("wgtGrp") || "*",
        fpod: form.getFieldValue("fpod") || "*",
        blNo: form.getFieldValue("blNo") || "*",
        cBay: item.cBay,
        cRow: item.cRow,
        color: item.color,
      }));

      const updatePayload = containersToUpdate.map((item) => ({
        ypPrePlanId: item.id,
        bay: item.bayIndex,
        row: item.tierIndex,
        shipCD: form.getFieldValue("shipCD") || "*",
        ptnrCode: form.getFieldValue("oprCD") || "*",
        sz: item.sz,
        hcChk: form.getFieldValue("hcChk") || "NonHC",
        pod: form.getFieldValue("pod") || "*",
        laneCD: form.getFieldValue("laneCode") || "*",
        dmgCond: form.getFieldValue("dmgCond") || "*",
        dispatchMode: "*",
        fe: feStatus || "*",
        owner: "*",
        cntrCond: form.getFieldValue("soundGrade") || "*",
        tp: form.getFieldValue("type") || "*",
        ixCd: form.getFieldValue("classMode") || "*",
        cargoType: form.getFieldValue("cargo") || "*",
        fdest: "*",
        wgtGrp: form.getFieldValue("wgtGrp") || "*",
        fpod: form.getFieldValue("fpod") || "*",
        blNo: form.getFieldValue("blNo") || "*",
        cBay: item.cBay,
        cRow: item.cRow,
        color: item.color,
      }));

      const deletePayload = containersToDelete.map((item) => ({
        ypPreplanId: Number(item.id),
      }));

      if (payloadAdd.length > 0) {
        try {
          const res = await createPrePlanning(payloadAdd);
          if (res.data) {
            showSuccess(
              t("addContainersSuccess", { count: payloadAdd.length })
            );
          }
        } catch (error: any) {
          showError(error?.response?.data?.message || "Lỗi khi thêm container");
        }
      }

      if (updatePayload.length > 0) {
        try {
          const res = await updatePrePlanning(updatePayload);
          if (res.data) {
            showSuccess(
              t("updateContainersSuccess", { count: updatePayload.length })
            );
          }
        } catch (error: any) {
          showError(
            error?.response?.data?.message || "Lỗi khi cập nhật container"
          );
        }
      }

      if (deletePayload.length > 0) {
        try {
          const res = await deletePrePlanning(deletePayload);
          if (res.status === 204) {
            showSuccess(
              t("deleteContainersSuccess", { count: deletePayload.length })
            );
          }
        } catch (error: any) {
          showError(error?.response?.data?.message || "Lỗi khi xóa container");
        }
      }

      setInitialYP_PREPLAN({ ...YP_PREPLAN });
      fetchColorBlock();
    } catch (error) {
      console.error("Error while saving:", error);
      showError(t("saveError"));
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    document.body.classList.add("no-overflow-x");
    return () => {
      document.body.classList.remove("no-overflow-x");
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = () => {
      if (tooltipVisible) {
        setTooltipVisible(false);
        setTooltipData(null);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [tooltipVisible]);

  if (!isClient) {
    return null;
  }

  return (
    <div
      className={`mainScreen-area${isDeleteMode ? " delete-mode" : ""}`}
      style={{ position: "relative" }}
    >
      <div
        style={{
          position: "fixed",
          top: "60%",
          left: `${isSidebarVisible ? "21%" : "1%"}`,
          transform: "translateY(-50%)",
          zIndex: 0,
          transition: "left 0.4s cubic-bezier(0.4,0,0.2,1)",
        }}
      >
        <div
          onClick={() => setIsSidebarVisible((prev) => !prev)}
          style={{
            width: 20,
            height: 200,
            borderRadius: 4,
            display: "flex",
            alignItems: "center",
            backgroundColor: "var(--background-color)",
            justifyContent: "center",
            cursor: "pointer",
            outline: "none",
            flexDirection: "column",
            position: "relative",
            border: "1.5px solid #cbd4e1",
            transition: "background 0.2s, box-shadow 0.2s",
          }}
          className="sidebar-toggle-bar"
          title={isSidebarVisible ? t("hideSidebar") : t("showSidebar")}
        >
          <span style={{ flex: 1 }}></span>
          {isSidebarVisible ? (
            <FiChevronLeft size={32} color="#045a73" />
          ) : (
            <FiChevronRight size={32} color="#045a73" />
          )}
          <span style={{ flex: 1 }}></span>
        </div>
      </div>
      {/* Side bar */}
      <div
        className={`sidebar-slide${isSidebarVisible ? "" : " sidebar-hidden"}`}
        style={{
          width: isSidebarVisible ? "20%" : 0,
          minWidth: isSidebarVisible ? 260 : 0,
          maxWidth: isSidebarVisible ? 400 : 0,
          gap: "12px",
          position: "sticky",
          top: 12,
          alignSelf: "flex-start",
          zIndex: 1,
          backgroundColor: "var(--background-color)",
          boxShadow: isSidebarVisible ? "0 2px 8px #eaf5fa33" : "none",
          transition: "all 0.4s cubic-bezier(0.4,0,0.2,1)",
        }}
      >
        {isSidebarVisible && (
          <Form form={form} layout="vertical" onFinish={onFinish}>
            <div className="filter-container">
              <div className="setting-form" style={{ padding: "10px 12px" }}>
                <div className="row-action">
                  <div className="design-area">
                    <div
                      style={{ padding: "0px", cursor: "pointer" }}
                      onClick={toggleProfileMode}
                    >
                      <Form.Item name="profile" style={{ height: 30 }}>
                        <Tooltip title="Xem chi tiết">
                          <Image
                            quality={100}
                            width={30}
                            height={30}
                            style={profileButtonStyle}
                            src="/assets/image/action/tsContextHelp.png"
                            alt="help-icon"
                            className={
                              isProfileMode ? "profile-mode-active" : ""
                            }
                            title={
                              isProfileMode
                                ? "Switch to Add Mode"
                                : "Switch to Profile Mode"
                            }
                          />
                        </Tooltip>
                      </Form.Item>
                    </div>
                    {tooltipVisible && tooltipData && (
                      <TooltipDetail
                        visible={tooltipVisible}
                        tooltipData={tooltipData}
                        tooltipPosition={tooltipPosition}
                        onClick={(e) => e.stopPropagation()}
                      />
                    )}
                    <div style={{ padding: "0px", cursor: "pointer" }}>
                      <Form.Item name="color" style={{ height: 30 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <ColorPicker
                            value={color}
                            onChange={setColor}
                            disabled={
                              isDeleteMode || isPickingColor || isProfileMode
                            }
                          >
                            <Image
                              quality={100}
                              width={30}
                              height={30}
                              src="/assets/image/action/tsColor.png"
                              alt="color-icon"
                              style={{
                                ...imgStyle,
                                opacity:
                                  isDeleteMode || isProfileMode ? 0.5 : 1,
                                scale: "1.2",
                                backgroundColor: "white",
                                padding: 0,
                                borderRadius: "50%",
                                marginRight: 12,
                              }}
                            />
                          </ColorPicker>
                          {color && (
                            <ColorPicker
                              value={color}
                              onChange={setColor}
                              disabled={
                                isDeleteMode || isPickingColor || isProfileMode
                              }
                            >
                              <span
                                style={{
                                  fontFamily: "monospace",
                                  color: "#222",
                                  fontWeight: 600,
                                  background: "#ffffff",
                                  border: `1.1px solid ${
                                    typeof color === "string"
                                      ? `${color}`
                                      : color.toHexString()
                                  }`,
                                  borderRadius: 4,
                                  padding: "2px 8px",
                                  fontSize: 15,
                                  display: "flex",
                                  alignItems: "center",
                                  textTransform: "uppercase",
                                  gap: 8,
                                  cursor:
                                    isDeleteMode ||
                                    isPickingColor ||
                                    isProfileMode
                                      ? "not-allowed"
                                      : "pointer",
                                }}
                              >
                                <div
                                  style={{
                                    width: 15,
                                    height: 15,
                                    borderRadius: "25%",
                                    display: "inline-block",
                                    backgroundColor:
                                      typeof color === "string"
                                        ? `${color}`
                                        : color?.toHexString(),
                                  }}
                                ></div>
                                {typeof color === "string"
                                  ? `${color}`
                                  : color.toHexString()}
                              </span>
                            </ColorPicker>
                          )}
                        </div>
                      </Form.Item>
                    </div>
                    <div
                      className={`${
                        isPickingColor ? "color-picker-animated" : ""
                      }`}
                      style={{ padding: "0px", cursor: "pointer" }}
                    >
                      <Form.Item name="pickColor" style={{ height: 30 }}>
                        <Image
                          quality={100}
                          width={30}
                          height={30}
                          src="/assets/image/action/tsPickColor.png"
                          alt="pick-color"
                          style={{
                            borderRadius: "50%",
                            border: isPickingColor
                              ? "2px solid #5dc9ef"
                              : "2px solid transparent",
                            backgroundColor: "white",
                            scale: "1.2",
                            opacity: isDeleteMode ? 0.4 : 1,
                            cursor: isDeleteMode ? "not-allowed" : "pointer",
                            padding: 0,
                          }}
                          onClick={() =>
                            !isDeleteMode && setIsPickingColor((prev) => !prev)
                          }
                          title="Lấy màu từ ô đã có màu"
                        />
                      </Form.Item>
                    </div>
                    <div
                      style={{ padding: "0px", cursor: "pointer" }}
                      onClick={toggleDeleteMode}
                    >
                      <Form.Item name="delete" style={{ height: 30 }}>
                        <Image
                          quality={100}
                          width={30}
                          height={30}
                          src="/assets/image/action/tsDelete.png"
                          alt="delete-icon"
                          style={deleteButtonStyle}
                          className={isDeleteMode ? "delete-mode-active" : ""}
                          title={
                            isDeleteMode
                              ? "Switch to Add Mode"
                              : "Switch to Delete Mode"
                          }
                        />
                      </Form.Item>
                    </div>
                  </div>
                </div>
                {/* <div>
                  <ChooseBarge onSelectShip={handleSelectShip} />
                </div> */}
                <div style={{ width: "100%" }}>
                  <Row gutter={12}>
                    <Col span={18}>
                      <Button
                        onClick={() => setIsOverlayVisible(true)}
                        className="btn-query"
                        htmlType="submit"
                        style={{
                          height: "36px",
                          border: "1px solid #b9e7f8",
                          borderRadius: "4px",
                          fontWeight: "bold",
                          backgroundColor: "#5dc9ef",
                          color: "black",
                          opacity: "1",
                          width: "100%",
                          fontSize: "0.92vw",
                        }}
                      >
                        <GrView size={20} />
                        {t("blockPreplanView")}
                      </Button>
                    </Col>
                    <Col span={6}>
                      <Button
                        onClick={handleSave}
                        loading={isSaving}
                        disabled={isSaving}
                        className="btn-save-pre"
                      >
                        {isSaving ? <Spin /> : t("Save")}
                      </Button>
                    </Col>
                  </Row>
                </div>
              </div>
              <div className="setting-form">
                <h4
                  style={{
                    color: "var(--text-color)",
                    backgroundColor: "var(--background-color)",
                  }}
                >
                  Setting
                </h4>
                <div className="row-group">
                  <Form.Item name="shipCD" style={{ width: "50%" }}>
                    <Cselect
                      label={t("vesselCode")}
                      style={{ height: "36px" }}
                      showSearch
                      allowClear
                      options={[
                        { key: "0", value: null, label: "*" },
                        ...vessel.map((vessel, index) => ({
                          key: `${vessel}-${index}`,
                          value: vessel,
                          label: vessel,
                        })),
                      ]}
                      onChange={(value) => setVesselCode(value)}
                      disabled={Boolean(lockField.isLockVessel)}
                    />
                  </Form.Item>
                  <Form.Item name="oprCD" style={{ width: "50%" }}>
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("operator")}`}
                      allowClear
                      options={[
                        { key: "0", value: null, label: "*" },
                        ...distinctOpr.map((opr, index) => ({
                          key: `${opr}-${index}`,
                          value: opr,
                          label: opr,
                        })),
                      ]}
                      disabled={Boolean(lockField.isLockOpr)}
                    />
                  </Form.Item>
                </div>
                <div className="row-group">
                  <Form.Item name="blNo" style={{ width: "50%" }}>
                    <CInputLabel
                      label={t("blNo")}
                      style={{ height: "36px" }}
                      allowClear
                      // options={[
                      //   { key: "0", value: null, label: "*" },
                      //   ...blNo.map((blNo, index) => ({
                      //     key: `${blNo}-${index}`,
                      //     value: blNo,
                      //     label: blNo,
                      //   })),
                      // ]}
                      disabled={Boolean(lockField.isLockBl)}
                    />
                  </Form.Item>
                  <Form.Item name="type" style={{ width: "50%" }}>
                    <Cselect
                      label={t("type")}
                      style={{ height: "36px" }}
                      showSearch
                      options={[
                        { value: "*", label: "*" },
                        { value: "dry", label: t("dry") },
                        { value: "reefer", label: t("reefer") },
                        { value: "openTop", label: t("openTop") },
                        { value: "tank", label: t("tank") },
                        { value: "flatRack", label: t("flatRack") },
                      ]}
                      disabled={Boolean(lockField.isLockType)}
                    />
                  </Form.Item>
                </div>
                <div className="row-group">
                  <Form.Item name="cargo" style={{ width: "50%" }}>
                    <Cselect
                      label={t("cargo")}
                      style={{ height: "36px" }}
                      showSearch
                      options={[{ value: "*", label: "*" }]}
                      disabled={Boolean(lockField.isLockCargo)}
                    />
                  </Form.Item>
                  <Form.Item name="classMode" style={{ width: "50%" }}>
                    <CntrClassSelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("enterdirection")}`}
                      disabled={Boolean(lockField.isLockClass)}
                    />
                  </Form.Item>
                </div>
                <div className="row-group">
                  <Form.Item name="status" style={{ width: "50%" }}>
                    <CFESelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("feType")}`}
                      defaultValue="F"
                      onChange={(value: any) => setFeStatus(value)}
                      disabled={Boolean(lockField.isLockFe)}
                    />
                  </Form.Item>
                  <Form.Item name="wgtGroup" style={{ width: "50%" }}>
                    <Cselect
                      label={t("weightGroup")}
                      style={{ height: "36px" }}
                      showSearch
                      options={[{ value: "*", label: "*" }]}
                      disabled={Boolean(lockField.isLockWgtGrp)}
                    />
                  </Form.Item>
                </div>
                <div className="row-group">
                  <Form.Item name="pod" style={{ width: "50%" }}>
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("portOfLoading")}`}
                      allowClear
                      options={[
                        { key: "0", value: null, label: "*" },
                        ...distinctPod.map((pod, index) => ({
                          key: `${pod}-${index}`,
                          value: pod,
                          label: pod,
                        })),
                      ]}
                      disabled={Boolean(lockField.isLockPod)}
                    />
                  </Form.Item>
                  <Form.Item name="fpod" style={{ width: "50%" }}>
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("destinationPort")}`}
                      allowClear
                      options={[
                        { key: "0", value: null, label: "*" },
                        ...distinctFpod.map((fpod, index) => ({
                          key: `${fpod}-${index}`,
                          value: fpod,
                          label: fpod,
                        })),
                      ]}
                      disabled={Boolean(lockField.isLockFpod)}
                    />
                  </Form.Item>
                </div>
                <div className="row-group">
                  <Form.Item name="laneCode" style={{ width: "50%" }}>
                    <Cselect
                      label={t("laneCode")}
                      style={{ height: "36px" }}
                      showSearch
                      allowClear
                      options={[
                        ...distinctLaneCode.map((laneCode, index) => ({
                          key: `${laneCode}-${index}`,
                          value: laneCode,
                          label: laneCode,
                        })),
                      ]}
                      disabled={Boolean(lockField.isLockLaneCode)}
                    />
                  </Form.Item>
                  <Form.Item name="soundGrade" style={{ width: "50%" }}>
                    <Cselect
                      label={t("soundGrade")}
                      style={{ height: "36px" }}
                      showSearch
                      allowClear
                      options={[
                        ...soundGrade.map((soundGrade, index) => ({
                          key: `${soundGrade}-${index}`,
                          value: soundGrade,
                          label: soundGrade,
                        })),
                      ]}
                      disabled={Boolean(lockField.isLockSoundGrade)}
                    />
                  </Form.Item>
                </div>
                <div style={{ width: "100%" }}>
                  <Button
                    className="btn-query"
                    htmlType="submit"
                    style={{
                      height: "36px",
                      border: "1px solid #b9e7f8",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "#5dc9ef",
                      opacity: "1",
                      width: "100%",
                    }}
                  >
                    <AiOutlineLineChart size={20} />
                    {t("statitic")}
                  </Button>
                </div>
                <div style={{ width: "100%" }} className="qty-note">
                  <Form.Item name="qty">
                    <CInputLabel label={t("qty")} disabled />
                  </Form.Item>
                  <span>(VESSEL CODE, FE, SIZE, CLASS)</span>
                </div>
              </div>
              <div className="setting-form">
                <h4
                  style={{
                    color: "var(--text-color)",
                    backgroundColor: "var(--background-color)",
                  }}
                >
                  {t("size")}
                </h4>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "22px",
                    justifyContent: "center",
                  }}
                >
                  <div style={{ width: "max-content" }}>
                    <Form.Item name="size">
                      <Segmented
                        options={[
                          { value: "20", label: "20'" },
                          { value: "40", label: "40'" },
                          { value: "45", label: "45'" },
                          { value: "48", label: "48'" },
                        ]}
                        className="segmented-grid"
                        defaultValue="20"
                        onChange={(size: any) => setSize(size)}
                        disabled={Boolean(lockField.isLockSize)}
                      />
                    </Form.Item>
                  </div>
                  <div className="hc-switch">
                    <span>HC</span>
                    <Form.Item name="hcChk">
                      <Switch
                        onChange={onChange}
                        disabled={Boolean(lockField.isLockHcChk)}
                      />
                    </Form.Item>
                  </div>
                </div>
              </div>
            </div>
          </Form>
        )}
      </div>
      {/* Block */}
      <div
        className={`block-area-slide${
          isSidebarVisible ? "" : " block-area-full"
        }`}
        style={{
          width: isSidebarVisible ? "80%" : "100%",
          paddingLeft: isSidebarVisible ? "100px" : 0,
          marginLeft: isSidebarVisible ? 0 : 12,
          transition: "all 0.4s cubic-bezier(0.4,0,0.2,1)",
        }}
      >
        {blockNameMain.map((blockName) => (
          <BlockRenderer
            key={blockName}
            blockName={blockName}
            loadedBlocks={loadedBlocks}
            YP_HNO={YP_HNO}
            YP_VNO={YP_VNO}
            bno4={bno4}
            YP_PREPLAN={YP_PREPLAN}
            size={size}
            bgColor={bgColor}
            isDeleteMode={isDeleteMode}
            isProfileMode={isProfileMode}
            isDragging={isDragging}
            setIsDragging={setIsDragging}
            selectionArea={selectionArea}
            setSelectionArea={setSelectionArea}
            setYP_PREPLAN={setYP_PREPLAN}
            handleClickViewProfile={handleClickViewProfile}
            handleMouseMove={handleMouseMove}
            isPickingColor={isPickingColor}
            setColor={setColor}
            setIsPickingColor={setIsPickingColor}
          />
        ))}
      </div>
      {/* Overlay & loading */}
      {isOverlayVisible && (
        <div className="mainScreen-area2">
          <Modal
            title={t("setupSEQ")}
            visible={isModalVisibleSetupSEQ}
            onCancel={handleModalCancelSetupSEQ}
          >
            <AgGridComponent
              rowData={rowDataSequence}
              columnDefs={columnDefsSequence}
              gridRef={gridRefSequence}
              maxRowsVisible={5}
              columnFlex={1}
            />
          </Modal>
          <div className="overlay-header">
            <Button
              onClick={() => setIsOverlayVisible(false)}
              className="btn-query"
              style={{
                height: "36px",
                border: "1px solid #5dc9ef",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                color: "#5dc9ef",
                opacity: "1",
              }}
            >
              <RiArrowGoBackFill size={20} />
              {t("back")}
            </Button>
            <Button
              onClick={showModalSetupSEQ}
              className="btn-query"
              htmlType="submit"
              style={{
                height: "36px",
                border: "1px solid #5dc9ef",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                color: "#5dc9ef",
                opacity: "1",
              }}
            >
              <FaSortAmountDown size={20} />
              {t("setupSEQ")}
            </Button>
          </div>
          <Form form={formBlockPre} layout="vertical" onFinish={onFinish}>
            <div className="filter2-container">
              <Form.Item name="vesselCode" style={{ width: "50%" }}>
                <Cselect
                  label={t("vesselCode")}
                  style={{ height: "36px" }}
                  showSearch
                  allowClear
                  options={[
                    { key: "0", value: null, label: "*" },
                    ...vesselBlockPreplanSelect.map((vessel, index) => ({
                      key: `${vessel}-${index}`,
                      value: vessel.shipCD,
                      label: vessel.shipCD,
                    })),
                  ]}
                  onChange={(value) => setVesselBlockPreplan(value)}
                />
              </Form.Item>
              <Form.Item name="classMode" style={{ width: "50%" }}>
                <CntrClassSelect
                  style={{ width: "100%", height: "36px" }}
                  label={`${t("enterdirection")}`}
                  onChange={(value) => setClassBlockPreplan(value)}
                />
              </Form.Item>
              <div>
                <Button
                  className="btn-query"
                  htmlType="submit"
                  style={{
                    height: "36px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                    opacity: "1",
                    width: "100%",
                  }}
                >
                  <AiOutlineLineChart size={20} />
                  {t("query")}
                </Button>
              </div>
            </div>
          </Form>
          <AgGridComponent
            rowData={rowDataBlockPreplan}
            columnDefs={columnDefsBlockPreplan}
            gridRef={gridRefBlockPreplan}
            maxRowsVisible={12}
            onSelectionChanged={onRowSelect}
          />
        </div>
      )}
      {isOverallLoading && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 150,
            width: "100vw",
            height: "100vh",
            zIndex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 24,
            fontWeight: "bold",
          }}
        >
          <div style={{ scale: 2.0 }} className="">
            <Spin size="large" />
          </div>
        </div>
      )}
      <style jsx global>{`
        .sidebar-toggle-bar:hover {
          background: #eaf5fa;
          box-shadow: 0 4px 16px #5dc9ef44;
        }
      `}</style>
    </div>
  );
};

export default MainScreen;
