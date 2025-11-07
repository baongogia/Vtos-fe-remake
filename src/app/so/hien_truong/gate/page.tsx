/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { RootState } from "@/lib/store";
import { ContainerInfoDetail } from "@/model/so/gate/containerInfo";
import {
  getALlGateList,
  getEquPosition,
  getEquipmentByBlock,
  getGateInOutInformation,
  getGateWeightTraffic,
  getListContainerByGate,
  saveGateIn,
  saveGateInContSao,
  saveGateOut,
  getArea,
} from "@/services/so/api";
import {
  getBayByBlock,
  getRowByBlock,
  getTierByBlock,
} from "@/services/selectTableApi";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Card, Col, Modal, Row, Tabs, Tooltip } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { AiOutlineReload } from "react-icons/ai";
import ReprintModal from "./components/ReprintModal";
import ContainerInfoModal from "./components/ContainerInfoModal";
import BlacklistModal from "./components/BlacklistModal";
import { EyeOutlined, EyeInvisibleOutlined } from "@ant-design/icons";
import { CgArrowRightR } from "react-icons/cg";
import { useSelector } from "react-redux";
import { printLocationSlip } from "./locationSlipUtils";
import { checkGatePos } from "@/services/so/api";
import { useReactToPrint } from "react-to-print";
import "./style.scss";
import { PrintAllTemplates } from "./components/printEirTemplate";
import useSocket from "@/hooks/useSocket";
import CommandInfoCard from "./components/CommandInfoCard";
import VehicleInfoCard from "./components/VehicleInfoCard";
import CheckInfoCard from "./components/CheckInfoCard";

type ContainerInOutInfo = {
  id: string;
  cntrNo: string;
  eirNo: string;
  gatePlate: string | null;
  isInOut: "I" | "O" | "S";
  truckNo: string;
};

interface EirData {
  eirNo: string;
  issueDate: string;
  bKbL: string;
  expDate: string;
  invoiceNo: string;
  bookingNo?: string;
  fpod: string;
  transist: string;
  shipCD: string;
  imVoy: string;
  exVoy: string;
  cBlock: string;
  cBay: string;
  cRow: string;
  cTier: string;
  cjModeCd: string;
  shipperName: string;
  expPluginDate: string;
  cntrNo: string;
  isoSztp: string;
  oprCd: string;
  sealNo: string;
  sealNo1: string;
  status: string;
  cmdWeight: string;
  dgCd: string;
  unno: string;
  temp: string;
  truckNo: string;
  trailersNumber: string;
  timeIn: string;
  timeOut: string;
  note: string;
  retLocation: string;
  oogTop: string;
  oogLeft: string;
  oogRight: string;
  driverPhoneNo?: string;
  signaturePersonName: string;
}

export default function Page() {
  dayjs.extend(utc);
  dayjs.extend(timezone);
  const t = useTranslations("Gate");
  const mes = useTranslations("HandleNotion");
  const socket = useSocket();
  const formatDateTime = (iso?: string | null) => {
    if (!iso) return "";
    return dayjs(iso).tz("Asia/Ho_Chi_Minh").format("DD/MM/YYYY HH:mm:ss");
  };
  const [selectedGate, setSelectedGate] = useState("");
  const [search, setSearch] = useState("");
  const gridRef2 = useRef<AgGridReact>(null);
  const gridRef3 = useRef<AgGridReact>(null);

  // Ref cho in phiếu EIR
  const eirPrintRef = useRef<HTMLDivElement>(null);
  const [eirData, setEirData] = useState<EirData | null>(null);
  const [gateList, setGateList] = useState<string[]>([]);
  const [rowDataContainerInOutInfo, setRowDataContainerInOutInfo] = useState<
    ContainerInOutInfo[]
  >([]);
  const [containerNo, setContainerNo] = useState<string>("");
  const [eirNo, setEirNo] = useState<string>("");
  const [pinCode, setPinCode] = useState<string>("");
  const [containerDetailSelected, setContainerDetailSelected] =
    useState<ContainerInfoDetail>();
  const [eirSelectModal, setEirSelectModal] = useState(false);
  const [containerDetailToEir, setContainerDetailToEir] = useState<
    ContainerInfoDetail[]
  >([]);

  const { userProfile } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    const handleSuccess = (data: any) => {
      if (data && selectedGate.includes("OUT")) {
        handleFetchGate();
      }
    };
    socket.on("GATE_IN_SUCCESS", handleSuccess);

    return () => {
      socket.off("GATE_IN_SUCCESS", handleSuccess);
    };
  }, [socket.connect, selectedGate]);
  // Add responsive state
  const [isMobile, setIsMobile] = useState(false);

  // States for block, bay, row, tier data
  const [blockOptions, setBlockOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [bayOptions, setBayOptions] = useState<string[]>([]);
  const [rowOptions, setRowOptions] = useState<string[]>([]);
  const [tierOptions, setTierOptions] = useState<string[]>([]);
  const [selectedBlock, setSelectedBlock] = useState<string>("");
  const [selectedBay, setSelectedBay] = useState<string>("");
  const [selectedRow, setSelectedRow] = useState<string>("");
  const [selectedTier, setSelectedTier] = useState<string>("");
  const [regionValue, setRegionValue] = useState<string>("");
  const [equipmentValue, setEquipmentValue] = useState<string>("");
  const [areaOptions, setAreaOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [equipmentOptions, setEquipmentOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [contStatusKey, setContStatusKey] = useState<number>(0);
  const [openModal, setOpenModal] = useState(true);
  const [lastProcessedContainer, setLastProcessedContainer] =
    useState<string>("");
  const [showContainerList, setShowContainerList] = useState(true);

  const updateInputFieldsFromContainer = (
    containerDetail: ContainerInfoDetail,
    searchType?: "cntr" | "eir" | "pin"
  ) => {
    // Chỉ cập nhật các trường không phải là trường đang được sử dụng để tìm kiếm
    if (searchType !== "cntr") {
      setContainerNo(containerDetail.cntrNo || "");
    }
    if (searchType !== "eir") {
      setEirNo(containerDetail.eirNo || "");
    }
    if (searchType !== "pin") {
      setPinCode(containerDetail.pinCd || "");
    }

    // Nếu không có searchType (như khi chọn từ modal), cập nhật tất cả
    if (!searchType) {
      setContainerNo(containerDetail.cntrNo || "");
      setEirNo(containerDetail.eirNo || "");
      setPinCode(containerDetail.pinCd || "");
    }

    setSelectedBlock(containerDetail.cBlock || "");
    setSelectedBay(containerDetail.cBay || "");
    setSelectedRow(containerDetail.cRow || "");
    setSelectedTier(containerDetail.cTier || "");
    setEquipmentValue(containerDetail.equNo || "");
  };

  // Handle window resize for responsive design
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Logic in phiếu EIR với useReactToPrint
  const handleAfterPrint = useCallback(() => {
    document.body.style.overflow = "";
    setEirData(null);
    clearGateForm();
  }, []);

  const handleBeforePrint = useCallback(() => {
    document.body.style.overflow = "visible";
    return Promise.resolve();
  }, []);

  const printEirFn = useReactToPrint({
    contentRef: eirPrintRef,
    onBeforePrint: handleBeforePrint,
    onAfterPrint: handleAfterPrint,
    pageStyle: `
      @media print {
        body {
          zoom: 100%;
        }
        @page {
          size: A4;
          margin: 15mm;
        }
      }
    `,
  });

  // Load block data
  const offsetRef = useRef<number>(0);

  useEffect(() => {
    const fetchFiter = async () => {
      try {
        const res = await getEquipmentByBlock(selectedBlock);
        setEquipmentOptions(res.data?.data);
      } catch (error) {
        console.log("Error fetching filter data:", error);
      }
    };
    fetchFiter();
  }, [selectedBlock]);

  useEffect(() => {
    const fetchFiter = async () => {
      try {
        const res = await getArea();
        setAreaOptions(res.data?.data);
      } catch (error) {
        console.log("Error fetching filter data:", error);
      }
    };
    fetchFiter();
  }, []);

  const fetchAllOptions = useCallback(async () => {
    try {
      await fetchAllDropdownOptions(
        {
          setBlockOptions,
        },
        offsetRef,
        {
          block: true,
        }
      );
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  const loadBayRowTierData = useCallback(
    async (block: string) => {
      if (!block) {
        setBayOptions([]);
        setRowOptions([]);
        setTierOptions([]);
        return;
      }
      try {
        const sztp = containerDetailSelected?.isoSztp || "";
        const [bayResponse, rowResponse, tierResponse] = await Promise.all([
          getBayByBlock(block, sztp),
          getRowByBlock(block),
          getTierByBlock(block),
        ]);
        setBayOptions(bayResponse.data);
        setRowOptions(rowResponse.data);
        const tier = tierResponse.data;
        setTierOptions(
          tier.length === 1 && !isNaN(+tier[0])
            ? Array.from({ length: +tier[0] }, (_, i) => String(i + 1))
            : tier
        );
      } catch (error) {
        console.error("Error loading bay, row, tier data:", error);
        setBayOptions([]);
        setRowOptions([]);
        setTierOptions([]);
      }
    },
    [containerDetailSelected?.isoSztp]
  );

  const handleFetchGate = useCallback(async () => {
    try {
      const response = await getALlGateList();
      const data = response.data.map((item: { value: string }) => item.value);
      setGateList(data);
      const searchFilters: any = search
        ? [{ key: "cntrNo", type: "=", value: search }]
        : [];
      const responseListContByGate = await getListContainerByGate(
        searchFilters,
        search
      );
      const listContData = responseListContByGate.data.data;
      setRowDataContainerInOutInfo(listContData);
    } catch (error) {
      console.error("Error fetching gate data:", error);
      showError(t("errorFetchingGateData"));
    }
  }, [t, search]);

  // Danh sách container thuộc về 1 số eir
  const columnDefsContainerToEir: ColDef[] = [
    {
      headerName: t("queryInfo.containerNumber"),
      field: "cntrNo",
      editable: false,
    },
    {
      headerName: t("commandInfo.carrier"),
      field: "oprCd",
      editable: false,
    },
    {
      headerName: t("queryInfo.isoSize"),
      field: "isoSztp",
      editable: false,
    },
    {
      headerName: t("queryInfo.block"),
      field: "cBlock",
      editable: false,
    },
    {
      headerName: t("queryInfo.bay"),
      field: "cBay",
      editable: false,
    },
    {
      headerName: t("queryInfo.row"),
      field: "cRow",
      editable: false,
    },
    {
      headerName: t("queryInfo.tier"),
      field: "cTier",
      editable: false,
    },
    {
      headerName: t("queryInfo.region"),
      field: "cArea",
      editable: false,
    },
  ];

  // Danh sách container in/out/survey
  const columnDefsContainerInOut: ColDef[] = [
    {
      headerName: "I/O",
      field: "isInOut",
      editable: false,
      cellStyle: { display: "flex", justifyContent: "center" },
      flex: 0.8,
    },
    {
      headerName: t("queryInfo.containerNumber"),
      field: "cntrNo",
      editable: false,
      flex: 1.4,
    },
    { headerName: t("vehicleInfo.truckNo"), field: "truckNo", editable: false },
    // {
    //   headerName: t("vehicleInfo.gatePassNumber"),
    //   field: "gatePlate",
    //   editable: false,
    // },
    // {
    //   headerName: "EIR",
    //   field: "eirNo",
    //   editable: false,
    // },
  ];

  useEffect(() => {
    handleFetchGate();
    fetchAllOptions();
  }, [handleFetchGate, fetchAllOptions]);

  useEffect(() => {
    if (selectedBlock) {
      loadBayRowTierData(selectedBlock);
    } else {
      setBayOptions([]);
      setRowOptions([]);
      setTierOptions([]);
    }
  }, [selectedBlock, loadBayRowTierData]);

  const handleRowClick = (event?: any) => {
    console.log("event", event);
    let selectedData: any[] = [];
    if (event && event.node && event.node.data) {
      // Chọn từ modal: chỉ set data ra, không gọi lại API
      const selectedRow = event.node.data;
      setContainerDetailSelected({
        ...selectedRow,
        contCondition:
          containerDetailSelected?.contCondition || selectedRow.contCondition,
      });
      setSelectedBlock("");
      setSelectedBay("");
      setSelectedRow("");
      setSelectedTier("");
      setEquipmentValue("");
      updateInputFieldsFromContainer(selectedRow);
      setEirSelectModal(false);
      return;
    } else {
      const selectedNodes1 = gridRef2.current?.api.getSelectedNodes();
      if (selectedNodes1 && selectedNodes1.length > 0) {
        selectedData = selectedNodes1.map((node) => node.data);
      }
    }

    if (selectedData && selectedData.length > 0) {
      const selectedRow = selectedData[0];
      if (selectedRow.cntrNo) {
        if (lastProcessedContainer === selectedRow.cntrNo) {
          return;
        }

        setLastProcessedContainer(selectedRow.cntrNo);
        const typeGate = selectedGate.includes("IN") ? "I" : "O";
        getGateInOutInformation(typeGate, selectedRow.cntrNo).then(
          async (response) => {
            if (response.data.data && response.data.data.length > 0) {
              const containerDetail = response.data.data[0];

              if (
                selectedGate.includes("IN") &&
                containerDetail.isInOut === "I"
              ) {
                showWarning(t("passedGate"));
                return;
              }

              const currentContCondition =
                containerDetailSelected?.contCondition;
              setContainerDetailSelected({
                ...containerDetail,
                contCondition:
                  currentContCondition || containerDetail.contCondition,
              });
              setSelectedBlock("");
              setSelectedBay("");
              setSelectedRow("");
              setSelectedTier("");
              setEquipmentValue("");
              updateInputFieldsFromContainer(selectedRow);
              try {
                await getEPosition(containerDetail);
              } catch (error) {
                console.error("Position fetch error:", error);
                showWarning(t("containerInfoLoadedButPositionFailed"));
              }
              // modal removed
            } else {
              showWarning(t("noData"));
            }
          }
        );
      } else {
        showWarning(t("noData"));
      }
    } else {
      showWarning(t("pleaseSelectRow"));
    }
    setEirSelectModal(false);
  };

  const handleSelectGate = (gate: string) => {
    setContainerDetailSelected(undefined);
    setContainerNo("");
    setEirNo("");
    setPinCode("");
    setSearch("");
    setSelectedBlock("");
    setSelectedBay("");
    setSelectedRow("");
    setSelectedTier("");
    setEquipmentValue("");
    setRegionValue("");
    setBayOptions([]);
    setRowOptions([]);
    setTierOptions([]);
    setContStatusKey((k) => k + 1);
    setLastProcessedContainer("");
    setSelectedGate(gate);
  };

  const getEPosition = async (containerDetail: any) => {
    try {
      if (selectedGate.includes("OUT")) {
        showSuccess(t("success.containerInfoLoaded"));
        return;
      }

      const cjModeCd = containerDetail.cjModeCd;

      if (cjModeCd === "HBAI") {
      } else if (cjModeCd === "TRAR") {
        const containerStatus =
          containerDetailSelected?.contCondition ||
          containerDetail.contCondition;
        if (!containerStatus) {
          showWarning(t("checkInfo.pleaseSelectContainerStatus"));
          return;
        }
      } else {
        // Tạm thời chưa tới các case còn lại
        console.log(`Không cần lấy vị trí thiết bị cho cjModeCd: ${cjModeCd}`);
        return;
      }
      const res = await getEquPosition(
        containerDetail.shipCd,
        containerDetail.shipYear,
        containerDetail.shipVoy,
        containerDetail.oprCd,
        containerDetail.cntrClass,
        containerDetail.status,
        containerDetail.isoSztp,
        containerDetail.hcChk,
        containerDetail.portCd,
        containerDetail.pod,
        containerDetail.fpod,
        containerDetail.cmdWeight,
        containerDetail.cjModeCd,
        containerDetail.gway,
        containerDetail.cargoType,
        containerDetail.blNo,
        containerDetail.equNo,
        containerDetail.equSeq,
        containerDetail.transType,
        containerDetail.fpod,
        containerDetail.laneCd,
        containerDetail.contCondition,
        containerDetail.cntrNo
      );
      const allData = res.data;
      if (allData) {
        setContainerDetailSelected((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            cBlock: allData.block ?? "",
            cBay: allData.bay ?? "",
            cRow: allData.row ?? "",
            cTier: allData.tier ?? "",
            equNo: allData.equNo ?? "",
            bayIdx: allData.bayIdx ?? "",
            rowIdx: allData.rowIdx ?? "",
            area: allData.area ?? "",
          };
        });

        setSelectedBlock(allData.block);
        setSelectedBay(allData.bay);
        setSelectedRow(allData.row);
        setSelectedTier(allData.tier);
        setEquipmentValue(allData.equNo);
        showSuccess(t("success.containerInfoLoaded"));
      }
    } catch (error) {
      console.error("Error fetching equipment position:", error);
      showError(t("errorFetchingEquipmentPosition"));
    }
  };

  const handleKeyDown = async (searchType?: "cntr" | "eir" | "pin") => {
    try {
      let searchValue = "";

      if (searchType === "cntr" && containerNo.trim()) {
        searchValue = containerNo.trim();
      } else if (searchType === "eir" && eirNo.trim()) {
        searchValue = eirNo.trim();
      } else if (searchType === "pin" && pinCode.trim()) {
        searchValue = pinCode.trim();
      } else {
        if (containerNo.trim()) {
          searchValue = containerNo.trim();
        } else if (eirNo.trim()) {
          searchValue = eirNo.trim();
        } else if (pinCode.trim()) {
          searchValue = pinCode.trim();
        }
      }

      if (searchValue) {
        const typeGate = selectedGate.includes("IN") ? "I" : "O";

        let res;
        if (searchType === "cntr") {
          res = await getGateInOutInformation(typeGate, searchValue);
        } else if (searchType === "pin") {
          res = await getGateInOutInformation(typeGate, "", searchValue);
        } else if (searchType === "eir") {
          res = await getGateInOutInformation(
            typeGate,
            "",
            undefined,
            searchValue
          );
        } else {
          // Fallback cho trường hợp không có searchType
          res = await getGateInOutInformation(typeGate, searchValue);
        }

        if (res.data.data && Array.isArray(res.data.data)) {
          const arr = res.data.data;
          if (arr.length === 1) {
            // Chỉ có 1 kết quả thì hiện luôn
            const containerDetail = arr[0];

            const containerInListForCheck = rowDataContainerInOutInfo.find(
              (item) => item.cntrNo === containerDetail.cntrNo
            );
            const isContainerGatedIn = containerInListForCheck?.isInOut === "I";
            if (selectedGate.includes("IN") && isContainerGatedIn) {
              showWarning(t("passedGate"));
              return;
            }

            const currentContCondition = containerDetailSelected?.contCondition;
            setContainerDetailSelected({
              ...containerDetail,
              contCondition:
                currentContCondition || containerDetail.contCondition,
            });
            setSelectedBlock("");
            setSelectedBay("");
            setSelectedRow("");
            setSelectedTier("");
            setEquipmentValue("");
            updateInputFieldsFromContainer(containerDetail, searchType);
            try {
              await getEPosition(containerDetail);
            } catch (error) {
              console.error("Position fetch error:", error);
              showWarning(t("containerInfoLoadedButPositionFailed"));
            }
          } else if (arr.length > 1 && searchType === "eir") {
            // Có nhiều kết quả, mở modal chọn container
            setEirSelectModal(true);
            setContainerDetailToEir(arr);
          } else if (arr.length > 1) {
            const containerDetail = arr[0];

            const containerInListForCheck2 = rowDataContainerInOutInfo.find(
              (item) => item.cntrNo === containerDetail.cntrNo
            );
            const isContainerGatedIn2 =
              containerInListForCheck2?.isInOut === "I";
            if (selectedGate.includes("IN") && isContainerGatedIn2) {
              showWarning(t("passedGate"));
              return;
            }

            const currentContCondition = containerDetailSelected?.contCondition;
            setContainerDetailSelected({
              ...containerDetail,
              contCondition:
                currentContCondition || containerDetail.contCondition,
            });
            setSelectedBlock("");
            setSelectedBay("");
            setSelectedRow("");
            setSelectedTier("");
            setEquipmentValue("");
            updateInputFieldsFromContainer(containerDetail, searchType);
            try {
              await getEPosition(containerDetail);
            } catch (error) {
              console.error("Position fetch error:", error);
              showWarning(t("containerInfoLoadedButPositionFailed"));
            }
          } else {
            showWarning(t("noData"));
          }
        } else {
          showWarning(t("noData"));
        }
      } else {
        showWarning(t("checkInfo.pleaseEnterAtLeastOneOfTheFields"));
      }
    } catch (error: any) {
      showError(t("errorFetchingGateData"));
      console.error("Error fetching gate data:", error);
    }
  };

  function isEmpty(val: any) {
    return (
      val === undefined ||
      val === null ||
      (typeof val === "string" && val.trim() === "")
    );
  }
  const handleOpenGate = async (containerDetail: any) => {
    if (!containerDetail) {
      showWarning(t("checkInfo.pleaseSelectContainer"));
      return;
    }
    const currentDetail = containerDetailSelected || containerDetail;

    // Bỏ qua yêu cầu chọn thiết bị nếu cntrNo là "*"
    if (
      selectedGate.includes("IN") &&
      isEmpty(equipmentValue) &&
      currentDetail.cntrNo !== "*"
    ) {
      showWarning(t("pleaseSelectEquipment"));
      return;
    }

    if (selectedGate.includes("IN") && containerDetail.cjModeCd === "TRAR") {
      if (
        isEmpty(selectedBlock) ||
        isEmpty(selectedBay) ||
        isEmpty(selectedRow) ||
        isEmpty(selectedTier) ||
        isEmpty(equipmentValue)
      ) {
        showError(t("pleaseEnterFullInformation"));
      }
    }

    if (
      isEmpty(currentDetail.truckNo) ||
      isEmpty(currentDetail.trailersNumber) ||
      isEmpty(currentDetail.trailerWeight) ||
      isEmpty(currentDetail.allowedTrailerWeight) ||
      isEmpty(currentDetail.romoocWeight) ||
      isEmpty(currentDetail.allowedRomoocWeight)
    ) {
      showError(t("pleaseEnterTruckInfo"));
      return;
    }

    const data = {
      ...currentDetail,
      pinCode: currentDetail.pinCd,
      cntrClassCd: currentDetail.cntrClass,
      gateName: selectedGate,
      equNo: equipmentValue || currentDetail.equNo,
      trailerDate: currentDetail.trailerDate
        ? dayjs(currentDetail.trailerDate).toISOString()
        : dayjs().toISOString(),
      romoocDate: currentDetail.romoocDate
        ? dayjs(currentDetail.romoocDate).toISOString()
        : dayjs().toISOString(),
      driverPhoneNo: containerDetailSelected?.driverPhoneNo,
      vgm: currentDetail.vgm === "1" ? true : false,
    };

    try {
      // Check if the selected gate contains "IN" or "OUT" to determine which API to call
      if (selectedGate.includes("IN")) {
        // Sử dụng API saveGateInContSao nếu cntrNo là "*", ngược lại dùng saveGateIn
        if (currentDetail.cntrNo === "*") {
          await saveGateInContSao(data);
        } else {
          await saveGateIn(data);
        }
        const locationData = containerDetailSelected || currentDetail;
        printLocationSlip(locationData, userProfile);
        await handleFetchGate();
        clearGateForm();
      } else if (selectedGate.includes("OUT")) {
        await saveGateOut(currentDetail.id, data);
        console.log("currentDetail", currentDetail);

        const newEirData: EirData = {
          eirNo: currentDetail.eirNo || "",
          issueDate: currentDetail.issueDate || new Date().toISOString(),
          expDate: currentDetail.expDate || "",
          invoiceNo: currentDetail.invoiceNo || "",
          bKbL: currentDetail.bookingNo
            ? currentDetail.bookingNo
            : currentDetail.blNo || "",
          fpod: currentDetail.fpod || "",
          transist: currentDetail.transist || "",
          shipCD: currentDetail.shipCd || "",
          imVoy: currentDetail.imVoy || "",
          exVoy: currentDetail.exVoy || "",
          cBlock: currentDetail.cBlock || "",
          cBay: currentDetail.cBay || "",
          cRow: currentDetail.cRow || "",
          cTier: currentDetail.cTier || "",
          cjModeCd:
            currentDetail.cjModeCd === "HBAI"
              ? "Hạ bãi"
              : currentDetail.cjModeCd === "TRAR"
              ? "Trả rỗng"
              : currentDetail.cjModeCd === "LAYN"
              ? "Lấy nguyên"
              : currentDetail.cjModeCd === "CAPR"
              ? "Cấp rỗng"
              : currentDetail.cjModeCd === "XGTH"
              ? "Xuất giao thẳng"
              : currentDetail.cjModeName || "",
          shipperName: currentDetail.shipperName || "",
          expPluginDate: currentDetail.expPluginDate || "",
          cntrNo: currentDetail.cntrNo || "",
          isoSztp: currentDetail.isoSztp || "",
          oprCd: currentDetail.oprCd || "",
          sealNo: currentDetail.sealNo || "",
          sealNo1: currentDetail.sealNo1 || "",
          status: currentDetail.status || "",
          cmdWeight: currentDetail.cmdWeight || "",
          dgCd: currentDetail.dgCd || "",
          unno: currentDetail.unno || "",
          temp: currentDetail.temp || "",
          truckNo: currentDetail.truckNo || "",
          trailersNumber: currentDetail.trailersNumber || "",
          timeIn: currentDetail.timeIn || "",
          timeOut: currentDetail.timeOut || new Date().toISOString(),
          note: currentDetail.note || "",
          retLocation: currentDetail.retLocation || "",
          oogTop: currentDetail.oogTop || "",
          oogLeft: currentDetail.oogLeft || "",
          oogRight: currentDetail.oogRight || "",
          driverPhoneNo: currentDetail.driverPhoneNo || "",
          signaturePersonName: userProfile?.fullName || "",
        };

        setEirData(newEirData);
        setTimeout(() => {
          printEirFn();
        }, 100);
        clearGateForm();
      } else {
        // Sử dụng API saveGateInContSao nếu cntrNo là "*", ngược lại dùng saveGateIn
        if (currentDetail.cntrNo === "*") {
          await saveGateInContSao(data);
        } else {
          await saveGateIn(data);
        }
        const locationData = containerDetailSelected || currentDetail;
        printLocationSlip(locationData, userProfile);
        await handleFetchGate();
        clearGateForm();
      }

      showSuccess(t("printLocationSuccess"));
    } catch (error: any) {
      console.error("Error in handleOpenGate:", error);
      showError(error.response.data.message);
    }
  };

  const clearGateForm = () => {
    setContainerDetailSelected(undefined);
    setContainerNo("");
    setEirNo("");
    setPinCode("");
    setSelectedBlock("");
    setSelectedBay("");
    setSelectedRow("");
    setSelectedTier("");
    setEquipmentValue("");
    setRegionValue("");
    setBayOptions([]);
    setRowOptions([]);
    setTierOptions([]);
    setContStatusKey((k) => k + 1);
    setLastProcessedContainer("");
  };

  const fetchWeightData = async (truckNo?: string, romoocNo?: string) => {
    try {
      // Only call API if one of the parameters is provided
      if (!truckNo && !romoocNo) {
        return;
      }

      // Call API with only the provided parameter
      const response = await getGateWeightTraffic(truckNo, romoocNo);
      const weightData = response.data;

      if (weightData) {
        setContainerDetailSelected((prev) => {
          if (!prev) return prev;
          const updates: any = { ...prev };

          if (truckNo) {
            updates.trailerWeight = weightData.trailerWeight || "";
            updates.allowedTrailerWeight =
              weightData.allowedTrailerWeight || "";
            updates.trailersNumber = weightData.rmNo || "";
            updates.romoocWeight = weightData.romoocWeight || "";
            updates.allowedRomoocWeight = weightData.allowedRoomocWeight || "";
            updates.trailerDate = dayjs(weightData.trailerDate) || "";
            updates.romoocDate = dayjs(weightData.romoocDate) || "";
          }
          // Update remooc weight fields if remooc number is provided
          if (romoocNo) {
            updates.romoocWeight = weightData.romoocWeight || "";
            updates.allowedRomoocWeight = weightData.allowedRoomocWeight || "";
          }
          return updates;
        });
      }
    } catch (error) {
      console.error("Error fetching weight data:", error);
    }
  };

  const tabBarRef = useRef<HTMLDivElement | null>(null);
  const onFilterTextBoxChanged = useCallback(() => {
    if (gridRef2.current?.api) {
      gridRef2.current.api.setGridOption(
        "quickFilterText",
        (document.getElementById("filter-text-box") as HTMLInputElement).value
      );
    }
  }, []);

  useEffect(() => {
    const checkPos = async () => {
      if (!selectedBlock || !selectedBay || !selectedRow || !selectedTier)
        return;
      const checkCjModeCd = containerDetailSelected?.cjModeCd || "";
      if (checkCjModeCd === "LAYN" || checkCjModeCd === "CAPR") return;
      if (selectedGate.includes("IN")) {
        try {
          const res = await checkGatePos(
            selectedBlock,
            selectedBay,
            selectedRow,
            selectedTier
          );
          if (res.status !== 204) {
            showWarning(t("invalidPosition"));
            setSelectedBlock("");
            setSelectedBay("");
            setSelectedRow("");
            setSelectedTier("");
            setEquipmentValue("");
          }
        } catch (error: any) {
          console.error("Error checking gate position:", error);
          showWarning(error?.response?.data?.message);
        }
      }
    };
    checkPos();
  }, [selectedBlock, selectedBay, selectedRow, selectedTier, selectedGate, t]);

  const renderTabBar = () => {
    if (isMobile) {
      return (
        <div
          ref={tabBarRef}
          style={{
            position: "relative",
            background: "#e3f2fd",
            borderRadius: 8,
            padding: 4,
            display: "flex",
            gap: 4,
            minHeight: 44,
            alignItems: "center",
            overflowX: "auto",
            WebkitOverflowScrolling: "touch",
          }}
        >
          <div
            style={{
              fontWeight: 700,
              fontSize: "0.9rem",
              color: "#fff",
              background: "linear-gradient(135deg, #015c92, #00c4ff)",
              marginRight: 8,
              letterSpacing: 0.5,
              padding: "0 16px 0 12px",
              opacity: 0.95,
              userSelect: "none",
              display: "flex",
              alignItems: "center",
              height: 36,
              position: "relative",
              borderTopLeftRadius: 8,
              borderBottomLeftRadius: 8,
              clipPath:
                "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%)",
              zIndex: 3,
              boxShadow: "0 2px 8px rgba(25, 118, 210, 0.10)",
              flexShrink: 0,
              cursor: "pointer",
            }}
            onClick={() => setOpenModal(true)}
          >
            {t("selectGate")}
          </div>
          {selectedGate && (
            <div
              className="custom-tab active"
              style={{
                position: "relative",
                zIndex: 2,
                padding: "6px 12px",
                borderRadius: 8,
                fontWeight: 600,
                fontSize: "0.8rem",
                color: "#fff",
                background: "linear-gradient(135deg, #015c92, #00c4ff)",
                textTransform: "uppercase",
                minWidth: 70,
                textAlign: "center",
                border: "none",
                outline: "none",
                marginRight: 4,
                flexShrink: 0,
                whiteSpace: "nowrap",
              }}
            >
              {selectedGate}
            </div>
          )}
        </div>
      );
    }

    return (
      <div
        ref={tabBarRef}
        style={{
          position: "relative",
          background: "#e3f2fd",
          borderRadius: 5,
          padding: 4,
          display: "flex",
          gap: 6,
          minHeight: 36,
          alignItems: "center",
        }}
      >
        <div
          className="select-gate-button"
          style={{
            fontWeight: 600,
            fontSize: "0.9rem",
            color: "#fff",
            background: "linear-gradient(135deg, #e74c3c, #c0392b)",
            marginRight: 12,
            letterSpacing: 0.5,
            padding: "0 16px 0 12px",
            opacity: 0.95,
            userSelect: "none",
            display: "flex",
            alignItems: "center",
            height: 32,
            position: "relative",
            borderTopLeftRadius: 8,
            borderBottomLeftRadius: 8,
            clipPath:
              "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%)",
            zIndex: 3,
            boxShadow: "0 2px 8px rgba(231, 76, 60, 0.25)",
            cursor: "pointer",
          }}
          onClick={() => setOpenModal(true)}
        >
          {t("selectGate")}
        </div>
        
        <Modal
          title={
            <div
              style={{
                textAlign: "center",
                fontSize: "1.5rem",
                fontWeight: "bold",
                color: "#015c92",
                padding: "16px 0",
                borderBottom: "2px solid #e8f4fd",
                background: "linear-gradient(135deg, #f8fbff, #e3f2fd)",
                borderRadius: "8px 8px 0 0",
              }}
            >
              {t("selectGate")}
            </div>
          }
          open={openModal}
          onCancel={() => setOpenModal(false)}
          footer={null}
          width={900}
          style={{
            top: 20,
          }}
          bodyStyle={{
            padding: "24px",
            background: "#fafbfc",
          }}
        >
          {/* Gate IN Section */}
          <div
            style={{
              background: "linear-gradient(135deg, #e3f2fd, #f8fbff)",
              borderRadius: "8px",
              padding: "20px",
              marginBottom: "20px",
              border: "1px solid #e8f4fd",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                marginBottom: "16px",
                paddingBottom: "12px",
                borderBottom: "2px solid #015c92",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  // background: "linear-gradient(135deg, #015c92, #00c4ff)",
                  background: '#015c92',
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: "16px",
                  color: "white",
                  fontSize: "16px",
                  fontWeight: "bold",
                }}
              >
                IN
              </div>
              <h3
                style={{
                  margin: 0,
                  color: "#015c92",
                  fontSize: "1.4rem",
                  fontWeight: "bold",
                }}
              >
                Cổng Nhập (Gate IN)
              </h3>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "16px",
                justifyContent: "center",
              }}
            >
              {gateList
                .filter((g) => g.includes("IN"))
                .map((gate) => (
                  <div
                    key={gate}
                    className="gate-item gate-item-in"
                    style={{
                      // background: "linear-gradient(135deg, #015c92, #00c4ff)",
                      background:  '#015c92',
                      color: "#fff",
                      padding: "16px 20px",
                      borderRadius: "8px",
                      fontWeight: "600",
                      fontSize: "1rem",
                      cursor: "pointer",
                      boxShadow: "0 4px 12px rgba(25, 118, 210, 0.2)",
                      transition: "all 0.3s ease",
                      textAlign: "center",
                      border: "2px solid transparent",
                      position: "relative",
                      overflow: "hidden",
                    }}
                    onClick={() => {
                      handleSelectGate(gate);
                      setOpenModal(false);
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        top: "0",
                        left: "0",
                        right: "0",
                        height: "3px",
                        // background: "linear-gradient(90deg, #fff, #e3f2fd)",
                      }}
                    />
                    {gate}
                  </div>
                ))}
            </div>
          </div>
          <div
            style={{
              background: "linear-gradient(135deg, #fff3e0, #fff8e1)",
              borderRadius: "8px",
              padding: "20px",
              border: "1px solid #ffe0b2",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                marginBottom: "16px",
                paddingBottom: "12px",
                borderBottom: "2px solid #ff9800",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  // background: "linear-gradient(135deg, #ff9800, #ffb74d)",
                  background: '#ff9800',
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: "16px",
                  color: "white",
                  fontSize: "16px",
                  fontWeight: "bold",
                }}
              >
                OUT
              </div>
              <h3
                style={{
                  margin: 0,
                  color: "#ff9800",
                  fontSize: "1.4rem",
                  fontWeight: "bold",
                }}
              >
                Cổng Xuất (Gate OUT)
              </h3>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "16px",
                justifyContent: "center",
              }}
            >
              {gateList
                .filter((g) => g.includes("OUT"))
                .map((gate) => (
                  <div
                    key={gate}
                    className="gate-item gate-item-out"
                    style={{
                      // background: "linear-gradient(135deg, #ff9800, #ffb74d)",
                      background: '#ff9800',
                      color: "#fff",
                      padding: "16px 20px",
                      borderRadius: "8px",
                      fontWeight: "600",
                      fontSize: "1rem",
                      cursor: "pointer",
                      boxShadow: "0 4px 12px rgba(255, 152, 0, 0.2)",
                      transition: "all 0.3s ease",
                      textAlign: "center",
                      border: "2px solid transparent",
                      position: "relative",
                      overflow: "hidden",
                    }}
                    onClick={() => {
                      handleSelectGate(gate);
                      setOpenModal(false);
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        top: "0",
                        left: "0",
                        right: "0",
                        height: "3px",
                        // background: "linear-gradient(90deg, #fff, #fff3e0)",
                      }}
                    />
                    {gate}
                  </div>
                ))}
            </div>
          </div>
        </Modal>
        {selectedGate && (
          <div
            className="custom-tab active"
            style={{
              position: "relative",
              zIndex: 2,
              padding: "5px 12px",
              borderRadius: 8,
              fontWeight: 600,
              fontSize: "0.85rem",
              color: "#fff",
              background: selectedGate.includes("OUT")
                ? "linear-gradient(135deg, #ff9800, #ffb74d)"
                : "linear-gradient(135deg, #015c92, #00c4ff)",
              textTransform: "uppercase",
              minWidth: 80,
              textAlign: "center",
              border: "none",
              outline: "none",
              marginRight: 8,
            }}
          >
            {selectedGate}
          </div>
        )}
        <div
          className="gate-actions"
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <Tooltip placement="bottom" title={t("refresh")}>
            <Button
              size="small"
              onClick={() => {
                clearGateForm();
                setSearch("");
                showSuccess(t("refreshSuccess"));
              }}
              style={{
                height: 28,
                padding: "0 8px",
                fontSize: "0.75rem",
                display: "flex",
                alignItems: "center",
                gap: 4,
                background: "linear-gradient(135deg, #e3f2fd, #bbdefb)",
                border: "1px solid #2196f3",
                color: "#1565c0",
              }}
            >
              <AiOutlineReload
                style={{ width: 14, height: 14, color: "#1565c0" }}
              />
              {/* {t("refresh")} */}
            </Button>
          </Tooltip>
          <ReprintModal />
          <ContainerInfoModal />
          <BlacklistModal />
        </div>
      </div>
    );
  };

  return (
    <div className="container-gate">
      <div className="gate__content content1">
        {selectedGate ? (
          <div className="gate-content-wrapper">
            <Card className="card" title={t("queryInfo.queryInfo")}>
              <Row gutter={[12, 12]} className="custom-row">
                <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
                  <CInputLabel
                    label={t("queryInfo.pinNumber")}
                    name="pinNumber"
                    value={pinCode}
                    onChange={(e) => {
                      setPinCode(e.target.value);
                      if (e.target.value && (containerNo || eirNo)) {
                        setContainerNo("");
                        setEirNo("");
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleKeyDown("pin");
                      }
                    }}
                  />
                </Col>
                <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
                  <CInputLabel
                    label={t("queryInfo.orderNumber")}
                    name="orderNumber"
                    value={eirNo}
                    onChange={(e) => {
                      setEirNo(e.target.value);
                      if (e.target.value && (containerNo || pinCode)) {
                        setContainerNo("");
                        setPinCode("");
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleKeyDown("eir");
                      }
                    }}
                  />
                </Col>
              </Row>
              <Row gutter={[12, 12]} className="custom-row">
                <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
                  <CInputLabel
                    label={t("queryInfo.containerNumber")}
                    name="containerNumber"
                    value={containerNo}
                    onChange={(e) => {
                      setContainerNo(e.target.value);

                      if (e.target.value && (eirNo || pinCode)) {
                        setEirNo("");
                        setPinCode("");
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleKeyDown("cntr");
                      }
                    }}
                  />
                </Col>
                <Col xs={24} sm={6} md={6} lg={6} className="custom-col">
                  <CInputLabel
                    label={t("queryInfo.size")}
                    name="size"
                    disabled
                    value={containerDetailSelected?.localSztp || ""}
                  />
                </Col>
                <Col xs={24} sm={6} md={6} lg={6} className="custom-col">
                  <CInputLabel
                    label={t("queryInfo.isoSize")}
                    disabled
                    name="isoSize"
                    value={containerDetailSelected?.isoSztp || ""}
                  />
                </Col>
              </Row>
              <Row gutter={[12, 12]} className="custom-row">
                <Col xs={24} sm={6} md={6} lg={6} className="custom-col">
                  <Cselect
                    showSearch
                    label={t("queryInfo.block")}
                    options={blockOptions}
                    value={selectedBlock}
                    onChange={(value) => {
                      setSelectedBlock(value);
                      setSelectedBay("");
                      setSelectedRow("");
                      setSelectedTier("");
                      setEquipmentValue("");
                      setContainerDetailSelected((prev) => ({
                        ...prev,
                        cBlock: value,
                        cBay: "",
                        cRow: "",
                        cTier: "",
                        equNo: "",
                      }));
                    }}
                    allowClear
                  />
                </Col>
                <Col xs={24} sm={6} md={6} lg={6} className="custom-col">
                  <Cselect
                    showSearch
                    label={t("queryInfo.bay")}
                    options={bayOptions.map((item) => ({
                      value: item,
                      label: item,
                    }))}
                    value={selectedBay}
                    onChange={(value) => {
                      setSelectedBay(value);
                      setContainerDetailSelected((prev) => ({
                        ...prev,
                        cBay: value,
                      }));
                    }}
                    allowClear
                  />
                </Col>
                <Col xs={24} sm={6} md={6} lg={6} className="custom-col">
                  <Cselect
                    showSearch
                    label={t("queryInfo.row")}
                    options={rowOptions.map((item) => ({
                      value: item,
                      label: item,
                    }))}
                    value={selectedRow}
                    onChange={(value) => {
                      setSelectedRow(value);

                      setContainerDetailSelected((prev) => ({
                        ...prev,
                        cRow: value,
                      }));
                    }}
                    allowClear
                  />
                </Col>
                <Col xs={24} sm={6} md={6} lg={6} className="custom-col">
                  <Cselect
                    showSearch
                    label={t("queryInfo.tier")}
                    options={tierOptions.map((item) => ({
                      value: item,
                      label: item,
                    }))}
                    value={selectedTier}
                    onChange={(value) => {
                      setSelectedTier(value);
                      setContainerDetailSelected((prev) => ({
                        ...prev,
                        cTier: value,
                      }));
                    }}
                    allowClear
                  />
                </Col>
              </Row>
              <Row gutter={[12, 12]} className="custom-row">
                <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
                  <Cselect
                    showSearch
                    label={t("queryInfo.region")}
                    value={regionValue}
                    onChange={(value) => setRegionValue(value)}
                    options={areaOptions}
                    allowClear
                  />
                </Col>
                <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
                  <Cselect
                    showSearch
                    label={t("queryInfo.equipment")}
                    value={equipmentValue}
                    // onChange={(value) => setEquipmentValue(value)}
                    onChange={(value) => {
                      setEquipmentValue(value);
                      setContainerDetailSelected((prev) => ({
                        ...prev,
                        equNo: value,
                      }));
                    }}
                    options={equipmentOptions.map((item) => ({
                      value: item.value,
                      label: item.label,
                    }))}
                    allowClear
                  />
                </Col>
              </Row>
            </Card>
            <Card className="card container-list-card">
              <Row>
                <Col span={24}>
                  {/* <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      alignItems: "center",
                    }}
                  >
                    <Button
                      type="primary"
                      onClick={() => setShowContainerList(!showContainerList)}
                      icon={
                        showContainerList ? (
                          <EyeInvisibleOutlined />
                        ) : (
                          <EyeOutlined />
                        )
                      }
                    >
                      {showContainerList
                        ? t("hideContainerList")
                        : t("showContainerList")}
                    </Button>
                  </div> */}
                  {showContainerList && (
                    <AgGridComponent
                      rowData={rowDataContainerInOutInfo}
                      columnDefs={columnDefsContainerInOut}
                      showExportExcel={false}
                      showSearch={true}
                      maxRowsVisible={3.3}
                      inputSearchProps={{
                        id: "filter-text-box",
                        placeholder: mes("search"),
                        onInput: onFilterTextBoxChanged,
                      }}
                      gridRef={gridRef2 as React.RefObject<AgGridReact<any>>}
                      rowSelection="single"
                      columnFlex={1}
                      onRowSelected={(event) => handleRowClick(event)}
                    />
                  )}
                </Col>
              </Row>
            </Card>
          </div>
        ) : null}
      </div>
      <div className="content2">
        <Col span={24} className="gate__content">
          <div className="choose-gate">
            <Tabs
              activeKey={selectedGate}
              onChange={handleSelectGate}
              items={gateList.map((gate) => ({ key: gate, label: gate }))}
              renderTabBar={renderTabBar}
              tabBarGutter={24}
              animated
            />
          </div>
          {selectedGate ? (
            <div className="gate-content-wrapper">
              <div className="right">
                <div className="wrapper">
                  <div className="left">
                    <CommandInfoCard
                      containerDetailSelected={containerDetailSelected}
                      formatDateTime={formatDateTime}
                    />
                  </div>
                  <div className="right">
                    <VehicleInfoCard
                      contStatusKey={contStatusKey}
                      containerDetailSelected={containerDetailSelected}
                      setContainerDetailSelected={setContainerDetailSelected}
                      fetchWeightData={fetchWeightData}
                    />
                    <CheckInfoCard
                      containerDetailSelected={containerDetailSelected}
                      setContainerDetailSelected={
                        setContainerDetailSelected as any
                      }
                      contStatusKey={contStatusKey}
                      getEPosition={getEPosition}
                    />

                    <div style={{ textAlign: "center", width: "100%" }}>
                      <Tooltip placement="bottom" title={t("openGate")}>
                        <Button
                          size="large"
                          onClick={() =>
                            handleOpenGate(containerDetailSelected)
                          }
                          style={{
                            height: 30,
                            padding: "5px",
                            width: "100%",
                            fontSize: "1rem",
                            fontWeight: "600",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 8,
                            background:
                              "linear-gradient(135deg, #28a745, #20c997)",
                            border: "2px solid #28a745",
                            color: "white",
                            boxShadow: "0 4px 12px rgba(40, 167, 69, 0.3)",
                            transition: "all 0.3s ease",
                            cursor: "pointer",
                          }}
                          className="gate-pass-button"
                        >
                          <CgArrowRightR
                            style={{
                              width: 18,
                              height: 18,
                              color: "white",
                            }}
                          />
                          {t("openGate")}
                        </Button>
                      </Tooltip>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <></>
          )}
        </Col>
        {eirSelectModal && (
          <Modal
            open={eirSelectModal}
            onCancel={() => setEirSelectModal(false)}
            footer={null}
            centered
            width={isMobile ? "95vw" : 600}
          >
            <Row gutter={[8, 8]}>
              <Col span={24}>
                <AgGridComponent
                  rowData={containerDetailToEir}
                  columnDefs={columnDefsContainerToEir}
                  showSearch={true}
                  maxRowsVisible={20}
                  inputSearchProps={{
                    id: "filter-text-box",
                    placeholder: mes("search"),
                    onInput: onFilterTextBoxChanged,
                  }}
                  gridRef={gridRef3 as React.RefObject<AgGridReact<any>>}
                  rowSelection="single"
                  columnFlex={0}
                  onRowSelected={(event) => handleRowClick(event)}
                />
              </Col>
            </Row>
          </Modal>
        )}
      </div>
      <div style={{ display: "none" }}>
        {eirData && <PrintAllTemplates ref={eirPrintRef} eirData={eirData} />}
      </div>
    </div>
  );
}
