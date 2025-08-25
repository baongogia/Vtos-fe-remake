/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
// import { isValidISOContainerNo } from "@/utils/client/validateTable/validateCntrNoISO6346";
import CDmgCodeSelect from "@/components/basicUI/CapiSelect/DmgCodeSelect";
import { RootState } from "@/lib/store";
import { ContainerInfoDetail } from "@/model/so/gate/containerInfo";
import {
  getALlGateList,
  getContInforGate,
  getEquPosition,
  getGateInOutInformation,
  getGateWeightTraffic,
  getListContainerByGate,
  rePrintGateout,
  saveGateIn,
  saveGateOut,
  getArea,
  getEquipment,
  getReprintData,
} from "@/services/so/api";
import {
  getBayByBlock,
  getRowByBlock,
  getTierByBlock,
} from "@/services/selectTableApi";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
  Button,
  Card,
  Col,
  Divider,
  Form,
  Input,
  Modal,
  Row,
  Tabs,
  Tooltip,
} from "antd";
import CcheckBox from "@/components/basicUI/CcheckBox";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import dayjs from "dayjs";

import { AiOutlineLoading3Quarters, AiOutlineReload } from "react-icons/ai";
import { IoAddCircleOutline } from "react-icons/io5";
import { BsPrinter, BsSearch, BsShieldExclamation } from "react-icons/bs";
import { EyeOutlined, EyeInvisibleOutlined } from "@ant-design/icons";
import { CgArrowRightR } from "react-icons/cg";
import { useSelector } from "react-redux";
import { printLocationSlip } from "./locationSlipUtils";
import { checkGatePos } from "@/services/so/api";
import { useReactToPrint } from "react-to-print";
import "./style.scss";
import { PrintAllTemplates } from "./components/printEirTemplate";
import useSocket from "@/hooks/useSocket";
import { FilterOperationType } from "@chax-at/prisma-filter-common";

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
  expDate: string;
  invoiceNo: string;
  bookingNo: string;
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
  const [form] = Form.useForm();
  const [formModal] = Form.useForm();
  const t = useTranslations("Gate");
  const mes = useTranslations("HandleNotion");
  const socket = useSocket();
  const formatDateTime = (iso?: string | null) => {
    if (!iso) return "";
    const d = new Date(iso);
    const dd = d.getDate().toString().padStart(2, "0");
    const mm = (d.getMonth() + 1).toString().padStart(2, "0");
    const yyyy = d.getFullYear();
    const hh = d.getHours().toString().padStart(2, "0");
    const min = d.getMinutes().toString().padStart(2, "0");
    const ss = d.getSeconds().toString().padStart(2, "0");
    return `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss}`;
  };
  const [selectedGate, setSelectedGate] = useState("");
  const [search, setSearch] = useState("");
  const gridRef = useRef<AgGridReact>(null);
  const gridRef2 = useRef<AgGridReact>(null);
  const gridRef3 = useRef<AgGridReact>(null);

  // Ref cho in phiếu EIR
  const eirPrintRef = useRef<HTMLDivElement>(null);
  const [eirDataPrint, setEirDataPrint] = useState<EirData | null>(null);
  const [isPrint, setIsPrint] = useState(false);
  const [eirData, setEirData] = useState<EirData | null>(null);
  const [openBlacklistModal, setOpenBlacklist] = useState(false);
  const [openPrintModal, setOpenPrintModal] = useState(false);
  const [openContainerModal, setOpenContainerModal] = useState(false);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  // removed: openSearchModal (modal no longer used)
  const [gateList, setGateList] = useState<string[]>([]);
  const [rowDataContainerInOutInfo, setRowDataContainerInOutInfo] = useState<
    ContainerInOutInfo[]
  >([]);
  const [formContainer] = Form.useForm();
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

  const [vgmChecked, setVgmChecked] = useState<boolean>(false);
  const [inspectionChecked, setInspectionChecked] = useState<boolean>(false);
  // Helper function to update input fields from container detail
  const updateInputFieldsFromContainer = (
    containerDetail: ContainerInfoDetail,
    searchType?: "cntr" | "eir" | "pin",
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
    setVgmChecked(false);
    setInspectionChecked(false);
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
        const res = await getEquipment();
        setEquipmentOptions(res.data?.data);
      } catch (error) {
        console.log("Error fetching filter data:", error);
      }
    };
    fetchFiter();
  }, []);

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
        setTierOptions(tierResponse.data);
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
      const responseListContByGate = await getListContainerByGate(search);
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

  const handleSubmit = () => {
    form
      .validateFields()
      .then((values) => {
        console.log("Dữ liệu hợp lệ:", values);
      })
      .catch((error) => {
        console.log("Lỗi:", error);
      });
  };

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

  interface RowData {
    eirNo?: string;
    pinCd?: string;
    cntrNo?: string;
    shipName?: string;
    isoSztp?: string;
    cargoType?: string;
    dMethodCd?: string;
    status?: string;
    etb?: string;
    etd?: string;
  }

  const [printRowData, setPrintRowData] = useState<RowData[]>([]);

  useEffect(() => {
    if (!openPrintModal) {
      setEirDataPrint(null);
      setIsPrint(false);
    }
  }, [openPrintModal]);

  const fetchPrintData = useCallback(
    async () => {
      try {
        const searchFilter: any = [];
        
       
          searchFilter.push({
            key: "eirNo",
            type: FilterOperationType.Contains,
            value: formModal.getFieldValue("eirNo"),
          });

        
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.Contains,
            value: formModal.getFieldValue("cntrNo"),
          });

        const fromDate = formModal.getFieldValue("fromDate").toISOString();
        const toDate = formModal.getFieldValue("toDate").toISOString();

        const res = await getReprintData(searchFilter, fromDate, toDate);


        if (res?.data?.data.length > 0) {
          const formattedData = res.data.data.map((item: any) => ({
            eirNo: item.eirNo ?? "",
            pinCd: item.pinCd ?? "",
            cntrNo: item.cntrNo ?? "",
            oprCd: item.oprCd ?? "",
            isoSztp: item.isoSztp ?? "",
            cntrClass: item.cntrClass ?? "",
            cjModeName: item.cjModeName ?? "",
            viTriBai: item.viTriBai ?? "",
            timeIn: item.timeIn ? formatDateTime(item.timeIn) : "",
            timeOut: item.timeOut ? formatDateTime(item.timeOut) : "",
          }));
          setPrintRowData(formattedData);
          showSuccess(t("dataLoaded"));
        } else {
          setPrintRowData([]);
          showWarning(t("noData"));
        }
      } catch (error) {
        console.error("Error searching print data:", error);
        showError(t("errorFetchingGateData"));
        setPrintRowData([]);
      }
    },
    [t]
  );


  const columnDefs: ColDef[] = [
    {
      headerName: t("orderNumber"),
      field: "eirNo",
      width: 200,
      minWidth: 100,
      editable: false,
      flex: 1,
    },
    {
      headerName: t("pinNumber"),
      field: "pinCd",
      width: 200,
      minWidth: 80,
      editable: false,
      flex: 1,
    },
    {
      headerName: t("queryInfo.containerNumber"),
      field: "cntrNo",
      width: 160,
      minWidth: 120,
      editable: false,
      flex: 1,
    },
    {
      headerName: t("carrier"),
      field: "oprCd",
      width: 140,
      minWidth: 100,
      editable: false,
      flex: 1,
    },
    {
      headerName: t("isoSize"),
      field: "isoSztp",
      width: 150,
      minWidth: 100,
      editable: false,
      flex: 1,
    },
    {
      headerName: t("class"),
      field: "cntrClass",
      width: 120,
      minWidth: 80,
      editable: false,
      flex: 1,
    },
    {
      headerName: t("solution"),
      field: "cjModeName",
      width: 150,
      minWidth: 100,
      editable: false,
      flex: 1,
    },
    {
      headerName: t("position"),
      field: "viTriBai",
      width: 100,
      minWidth: 80,
      editable: false,
      flex: 1,
    },
    {
      headerName: t("timeIn"),
      field: "timeIn",
      width: 140,
      minWidth: 100,
      editable: false,
      flex: 1,
    },
    {
      headerName: t("timeOut"),
      field: "timeOut",
      width: 140,
      minWidth: 100,
      editable: false,
      flex: 1,
    },
  ];

  const handleRowClick = (event?: any) => {
    let selectedData: any[] = [];
    if (event && event.node && event.node.data) {
      selectedData = [event.node.data];
    } else {
      const selectedNodes1 = gridRef2.current?.api.getSelectedNodes();
      if (selectedNodes1 && selectedNodes1.length > 0) {
        selectedData = selectedNodes1.map((node) => node.data);
      }
    }

    if (selectedData && selectedData.length > 0) {
      const selectedRow = selectedData[0];
      setSelectedRows([selectedRow]);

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

              if (selectedGate.includes("IN") && containerDetail.isInOut === "I") {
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
              updateInputFieldsFromContainer(containerDetail);
              try {
                // Get equipment position after setting container details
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
  };

  const handlePrintLocation = async () => {
    if (selectedRows.length === 0) {
      showError(t("pleaseSelectRow"));
      return;
    }

    const selectedRow = selectedRows[0];
    const handlePrint = await rePrintGateout(selectedRow.cntrNo);
    const printData = handlePrint.data.data[0]
    const locationData = {
      cntrNo: printData.cntrNo,
      truckNo: printData.truckNo,
      trailersNumber: printData.trailersNumber,
      romoocNumber: printData.romoocNumber,
      cBlock: printData.cBlock,
      cBay: printData.cBay,
      cRow: printData.cRow,
      cTier: printData.cTier,
      pod: printData.pod,
      retLocation: printData.retLocation,
      cjModeCd: printData.cjModeCd,
      localSztp: printData.localSztp,
      isoSztp: printData.isoSztp,
      shipName: printData.shipName,
      imVoy: printData.imVoy,
      oprCd: printData.oprCd,
      sealNo: printData.sealNo,
      fpod: printData.fpod,
      equNo: printData.equNo,
      cargoType: printData.cargoType,
      driverName: printData.driverName,
      note: printData.note,
      shipVoy: printData.shipName + "/" + printData.shipVoy,


    };
    console.log("locationData", locationData);
    await printLocationSlip(locationData, userProfile);
  };

  const handlePrintCommand = async () => {
    if (selectedRows.length === 0) {
      showError(t("pleaseSelectRow"));
      return;
    }

    const selectedRow = selectedRows[0];
    try {
      const resp = await rePrintGateout(selectedRow.cntrNo);
      const apiData = resp?.data?.data[0];
      const eirData = {
        eirNo: apiData.eirNo,
        issueDate: apiData.issueDate,
        expDate: apiData.expDate,
        invoiceNo: apiData.invoiceNo,
        bookingNo: apiData.bookingNo,
        fpod: apiData.fpod,
        transist: apiData.transist,
        shipCD: apiData.shipCd,
        imVoy: apiData.imVoy,
        exVoy: apiData.exVoy,
        cBlock: apiData.cBlock,
        cBay: apiData.cBay,
        cRow: apiData.cRow,
        cTier: apiData.cTier,
        cjModeCd: apiData.cjModeCd,
        shipperName: apiData.shipperName,
        expPluginDate: apiData.expPluginDate,
        cntrNo: apiData.cntrNo,
        isoSztp: apiData.isoSztp,
        oprCd: apiData.oprCd,
        sealNo: apiData.sealNo,
        sealNo1: apiData.sealNo1,
        status: apiData.status,
        cmdWeight: apiData.cmdWeight,
        dgCd: apiData.dgCd,
        unno: apiData.unno,
        temp: apiData.temp,
        truckNo: apiData.truckNo,
        trailersNumber: apiData.trailersNumber,
        timeIn: apiData.timeIn,
        timeOut: apiData.timeOut,
        note: apiData.note,
        retLocation: apiData.retLocation,
        oogTop: apiData.oogTop,
        oogLeft: apiData.oogLeft,
        oogRight: apiData.oogRight,
        signaturePersonName: userProfile?.fullName || "",
        transit: apiData.transit,
      };

      setEirDataPrint(eirData);
      setIsPrint(true)

    } catch {
    }


    setTimeout(() => {
      printEirFn();
    }, 0);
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
    setVgmChecked(false);
    setInspectionChecked(false);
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
        // Nếu là HBAI thì gọi API lấy vị trí thiết bị
      } else if (cjModeCd === "TRAR") {
        const containerStatus =
          containerDetailSelected?.contCondition || containerDetail.contCondition;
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

            const containerInListForCheck = rowDataContainerInOutInfo.find(item => item.cntrNo === containerDetail.cntrNo);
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

            const containerInListForCheck2 = rowDataContainerInOutInfo.find(item => item.cntrNo === containerDetail.cntrNo);
            const isContainerGatedIn2 = containerInListForCheck2?.isInOut === "I";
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

    if (selectedGate.includes("IN") && isEmpty(equipmentValue)) {
      showWarning(t("pleaseSelectEquipment"));
      return;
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
      trailerDate: currentDetail.trailerDate ? dayjs(currentDetail.trailerDate).toISOString() : dayjs().toISOString(),
      romoocDate: currentDetail.romoocDate ? dayjs(currentDetail.romoocDate).toISOString() : dayjs().toISOString(),
      driverPhoneNo: containerDetailSelected?.driverPhoneNo,
    };

    try {
      // Check if the selected gate contains "IN" or "OUT" to determine which API to call
      if (selectedGate.includes("IN")) {
        await saveGateIn(data);
        console.log("currentDetail", currentDetail);

        const locationData = containerDetailSelected || currentDetail;
        printLocationSlip(locationData, userProfile);
        await handleFetchGate();
        clearGateForm();
      } else if (selectedGate.includes("OUT")) {
        await saveGateOut(currentDetail.id, data);
        const newEirData: EirData = {
          eirNo: currentDetail.eirNo || "",
          issueDate: currentDetail.issueDate || new Date().toISOString(),
          expDate: currentDetail.expDate || "",
          invoiceNo: currentDetail.invoiceNo || "",
          bookingNo: currentDetail.bookingNo || "",
          fpod: currentDetail.fpod || "",
          transist: currentDetail.transist || "",
          shipCD: currentDetail.shipCD || "",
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
        await saveGateIn(data);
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
    setVgmChecked(false);
    setInspectionChecked(false);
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
            updates.trailerDate = weightData.trailerDate || "";
            updates.romoocDate = weightData.romoocDate || "";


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

  // const [tabRects, setTabRects] = useState<
  //   Array<{ left: number; width: number; height: number }>
  // >([]);
  const tabBarRef = useRef<HTMLDivElement | null>(null);
  const getDetailCont = async (cntrNo: string) => {
    try {
      const response = await getContInforGate(cntrNo);
      const allInfor = response.data;
      if (!allInfor || Object.keys(allInfor).length === 0) {
        formContainer.resetFields();
      } else {
        const newData = {
          localSztp: allInfor.localSztp,
          status: allInfor.status,
          location: allInfor.yardPosition,
          direction: allInfor.cntrClass,
          type: allInfor.isLocal,
          solution: allInfor.cjModeCD,
          vessel: allInfor.shipValue,
          voyage: allInfor.voy,
          dateIn: allInfor.dateIn,
          dateOut: allInfor.dateOut,
          shippingLine: allInfor.oprCD,
          weight: allInfor.cmdWeight,
          temperature: allInfor.temperature,
          sealNumber: allInfor.sealNo,
          oversize: allInfor.oog,
          hazardous: allInfor.dangerous,
          contCondition: allInfor.contCondition,
          podFpod: allInfor.podFpod,
          billOfLading: allInfor.blNo,
          bookingNumber: allInfor.bookingNo,
          notes: allInfor.note || "",
        };
        formContainer.setFieldsValue(newData);
        showSuccess(t("containerInfoFetched"));
      }
    } catch (error) {
      formContainer.resetFields();
      showError(t("errorFetchingContainerInfo"));
      console.error("Error fetching container info:", error);
    }
  };
  const onFilterTextBoxChanged = useCallback(() => {
    if (gridRef2.current?.api) {
      gridRef2.current.api.setGridOption(
        "quickFilterText",
        (document.getElementById("filter-text-box") as HTMLInputElement).value
      );
    }
  }, []);

  // Đổi useEffect thành useLayoutEffect cho slider tab

  useEffect(() => {
    const run = async () => {
      if (!selectedBlock || !selectedBay || !selectedRow || !selectedTier)
        return;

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
    run();
  }, [selectedBlock, selectedBay, selectedRow, selectedTier, selectedGate, t]);

  // useLayoutEffect(() => {
  //   if (tabBarRef.current) {
  //     const tabNodes = tabBarRef.current.querySelectorAll(".custom-tab");
  //     const rects = Array.from(tabNodes).map((node) =>
  //       (node as HTMLDivElement).getBoundingClientRect()
  //     );
  //     setTabRects(rects);
  //   }
  // }, [selectedGate]);

  const renderTabBar = () => {
    if (isMobile) {
      // Simplified mobile tab bar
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

    // Desktop tab bar (original)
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
              CHỌN CỔNG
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
                  background: "linear-gradient(135deg, #015c92, #00c4ff)",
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
                    style={{
                      background: "linear-gradient(135deg, #015c92, #00c4ff)",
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
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow =
                        "0 6px 20px rgba(25, 118, 210, 0.3)";
                      e.currentTarget.style.borderColor = "#fff";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow =
                        "0 4px 12px rgba(25, 118, 210, 0.2)";
                      e.currentTarget.style.borderColor = "transparent";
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
                        background: "linear-gradient(90deg, #fff, #e3f2fd)",
                      }}
                    />
                    {gate}
                  </div>
                ))}
            </div>
          </div>

          {/* Gate OUT Section */}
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
                  background: "linear-gradient(135deg, #ff9800, #ffb74d)",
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
                    style={{
                      background: "linear-gradient(135deg, #ff9800, #ffb74d)",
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
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow =
                        "0 6px 20px rgba(255, 152, 0, 0.3)";
                      e.currentTarget.style.borderColor = "#fff";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow =
                        "0 4px 12px rgba(255, 152, 0, 0.2)";
                      e.currentTarget.style.borderColor = "transparent";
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
                        background: "linear-gradient(90deg, #fff, #fff3e0)",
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

        {/* Nhóm icon từ content1 đưa lên thanh chọn cổng */}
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
              {t("refresh")}
            </Button>
          </Tooltip>

          <Tooltip placement="bottom" title={t("reprint")}>
            <Button
              size="small"
              onClick={() => setOpenPrintModal(true)}
              style={{
                height: 28,
                padding: "0 8px",
                fontSize: "0.75rem",
                display: "flex",
                alignItems: "center",
                gap: 4,
                background: openPrintModal
                  ? "linear-gradient(135deg, #17a2b8, #20c997)"
                  : "linear-gradient(135deg, #fff3e0, #ffe0b2)",
                border: "1px solid #ff9800",
                color: openPrintModal ? "white" : "#e65100",
                boxShadow: openPrintModal
                  ? "0 2px 8px rgba(23, 162, 184, 0.3)"
                  : undefined,
                transform: openPrintModal ? "scale(1.02)" : undefined,
                transition: "all 0.3s ease",
              }}
            >
              <BsPrinter
                style={{
                  width: 14,
                  height: 14,
                  color: openPrintModal ? "white" : "#f57c00",
                }}
              />
              {t("reprint")}
            </Button>
          </Tooltip>

          <Tooltip placement="bottom" title={t("queryContainerInfo")}>
            <Button
              size="small"
              onClick={() => setOpenContainerModal(true)}
              style={{
                height: 28,
                padding: "0 8px",
                fontSize: "0.75rem",
                display: "flex",
                alignItems: "center",
                gap: 4,
                background: openContainerModal
                  ? "linear-gradient(135deg, #007bff, #0056b3)"
                  : "linear-gradient(135deg, #e8f5e8, #c8e6c9)",
                border: "1px solid #4caf50",
                color: openContainerModal ? "white" : "#2e7d32",
                boxShadow: openContainerModal
                  ? "0 2px 8px rgba(0, 123, 255, 0.3)"
                  : undefined,
                transform: openContainerModal ? "scale(1.02)" : undefined,
                transition: "all 0.3s ease",
              }}
            >
              <BsSearch
                style={{
                  width: 14,
                  height: 14,
                  color: openContainerModal ? "white" : "#388e3c",
                }}
              />
              {t("queryContainerInfo")}
            </Button>
          </Tooltip>

          <Tooltip placement="bottom" title={t("addBlacklist")}>
            <Button
              size="small"
              onClick={() => setOpenBlacklist(true)}
              style={{
                height: 28,
                padding: "0 8px",
                fontSize: "0.75rem",
                display: "flex",
                alignItems: "center",
                gap: 4,
                background: openBlacklistModal
                  ? "linear-gradient(135deg, #dc3545, #c82333)"
                  : "linear-gradient(135deg, #ffebee, #ffcdd2)",
                border: "1px solid #f44336",
                color: openBlacklistModal ? "white" : "#c62828",
                boxShadow: openBlacklistModal
                  ? "0 2px 8px rgba(220, 53, 69, 0.3)"
                  : undefined,
                transform: openBlacklistModal ? "scale(1.02)" : undefined,
                transition: "all 0.3s ease",
              }}
            >
              <BsShieldExclamation
                style={{
                  width: 14,
                  height: 14,
                  color: openBlacklistModal ? "white" : "#d32f2f",
                }}
              />
              {t("addBlacklist")}
            </Button>
          </Tooltip>
        </div>
        {/* Slider background */}
        {/* Bỏ slider nền khi chỉ hiển thị 1 cổng */}
      </div>
    );
  };

  return (
    <div className="container-gate">
      <div className="gate__content content1">
        {selectedGate ? (
          <div className="gate-content-wrapper">
            <Card className="card container-list-card">
              <Row>
                <Col span={24}>
                  <div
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
                      {showContainerList ? "Ẩn danh sách" : "Hiện danh sách"}
                    </Button>
                  </div>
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
                      // onSelectionChanged={() =>
                      //   handleSelectionChanged(gridRef2)
                      // }
                      onRowSelected={(event) => handleRowClick(event)}
                    />
                  )}
                </Col>
              </Row>
            </Card>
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
                      // Clear other fields when typing in this field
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
                      // Clear other fields when typing in this field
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
                    value={containerDetailSelected?.localSztp || ""}
                  />
                </Col>
                <Col xs={24} sm={6} md={6} lg={6} className="custom-col">
                  <CInputLabel
                    label={t("queryInfo.isoSize")}
                    name="isoSize"
                    value={containerDetailSelected?.isoSztp || ""}
                  />
                </Col>
              </Row>
              <Row gutter={[12, 12]} className="custom-row">
                <Col xs={24} sm={6} md={6} lg={6} className="custom-col">
                  <Cselect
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
                    label={t("queryInfo.row")}
                    options={rowOptions.map((item) => ({
                      value: item,
                      label: item,
                    }))}
                    value={selectedRow}
                    onChange={(value) => {
                      setSelectedRow(value);
                      // Cập nhật vị trí trong containerDetailSelected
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
                    label={t("queryInfo.region")}
                    value={regionValue}
                    onChange={(value) => setRegionValue(value)}
                    options={areaOptions}
                    allowClear
                  />
                </Col>
                <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
                  <Cselect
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
                    <Card className="card" title={t("commandInfo.commandInfo")}>
                      <Row gutter={[12, 12]} className="custom-row">
                        <Col
                          xs={24}
                          sm={24}
                          md={24}
                          lg={24}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.shipName")}
                            name="shipName"
                            value={containerDetailSelected?.shipName || ""}
                          />
                        </Col>
                      </Row>
                      <Row gutter={[12, 12]} className="custom-row">
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.importExportTrip")}
                            name="importExportTrip"
                            value={
                              containerDetailSelected?.imVoy
                                ? `${containerDetailSelected?.imVoy} / ${containerDetailSelected?.exVoy}`
                                : ""
                            }
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={6}
                          md={6}
                          lg={6}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.carrier")}
                            name="OprID"
                            value={containerDetailSelected?.oprCd || ""}
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={6}
                          md={6}
                          lg={6}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.cargo")}
                            name="status"
                            value={containerDetailSelected?.status || ""}
                          />
                        </Col>
                      </Row>
                      <Row gutter={[12, 12]} className="custom-row">
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.etb")}
                            name="etb"
                            value={formatDateTime(containerDetailSelected?.etb)}
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.etd")}
                            name="etd"
                            value={formatDateTime(containerDetailSelected?.etd)}
                          />
                        </Col>
                      </Row>
                      <Row gutter={[12, 12]} className="custom-row">
                        <Col
                          xs={24}
                          sm={24}
                          md={24}
                          lg={24}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.consignee")}
                            name="shipperName"
                            value={containerDetailSelected?.shipperName || ""}
                          />
                        </Col>
                      </Row>
                      <Row gutter={[12, 12]} className="custom-row">
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.solution")}
                            name="CJModeName"
                            value={containerDetailSelected?.cjModeName || ""}
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.method")}
                            name="DMethod_CD"
                            value={containerDetailSelected?.dMethodCd || ""}
                          />
                        </Col>
                      </Row>
                      <Row gutter={[12, 12]} className="custom-row">
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.orderCreationDate")}
                            name="IssueDate"
                            value={formatDateTime(
                              containerDetailSelected?.issueDate
                            )}
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.orderDeadlineDate")}
                            name="orderDeadlineDate"
                            value={formatDateTime(
                              containerDetailSelected?.expDate
                            )}
                          />
                        </Col>
                      </Row>
                      <Row gutter={[12, 12]} className="custom-row">
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.billOfLadingBookingNo")}
                            name="billOfLadingBookingNo"
                            value={containerDetailSelected?.bookingNo || ""}
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.electronicDeadlineDate")}
                            name="electronicDeadlineDate"
                            value={formatDateTime(
                              containerDetailSelected?.expPluginDate
                            )}
                          />
                        </Col>
                      </Row>
                      <Row gutter={[12, 12]} className="custom-row">
                        <Col
                          xs={24}
                          sm={6}
                          md={6}
                          lg={6}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.class")}
                            name="class"
                            type="number"
                            value={containerDetailSelected?.class || ""}
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={6}
                          md={6}
                          lg={6}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.unno")}
                            name="unno"
                            type="number"
                            value={containerDetailSelected?.unno || ""}
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={6}
                          md={6}
                          lg={6}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.ventilation")}
                            name="ventilation"
                            type="number"
                            value={containerDetailSelected?.vent || ""}
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={6}
                          md={6}
                          lg={6}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.unit")}
                            name="unit"
                            type="number"
                            value={containerDetailSelected?.ventUnit || ""}
                          />
                        </Col>
                      </Row>
                      <Row gutter={[12, 12]} className="custom-row">
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.cargoType")}
                            name="cargoType"
                            value={containerDetailSelected?.cargoType || ""}
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.podFpod")}
                            name="podFpod"
                            value={containerDetailSelected?.fpod || ""}
                          />
                        </Col>
                      </Row>
                      <Row gutter={[12, 12]} className="custom-row">
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("commandInfo.transitMode")}
                            name="transitMode"
                            value={containerDetailSelected?.transist || ""}
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            disabled
                            label={t("vehicleInfo.containerReturnLocation")}
                            name="containerReturnLocation"
                            value={containerDetailSelected?.gatePlate || ""}
                          />
                        </Col>
                      </Row>
                    </Card>
                  </div>
                  <div className="right">
                    <Card
                      className="card"
                      style={{ marginBottom: "5px" }}
                      title={t("vehicleInfo.vehicleInformation")}
                    >
                      <Row gutter={[8, 4]} className="custom-row">
                        <Col
                          xs={24}
                          sm={24}
                          md={24}
                          lg={24}
                          className="custom-col"
                        >
                          <CInputLabel
                            label={t("vehicleInfo.driverInformation")}
                            name="driverInformation"
                          />
                        </Col>
                      </Row>
                      <Row gutter={[12, 12]} className="custom-row">
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            label={t("vehicleInfo.chassisType")}
                            name="chassisType"
                            value={containerDetailSelected?.equNo || ""}
                          />
                        </Col>

                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            label={t("vehicleInfo.phoneNumber")}
                            name="driverPhoneNo"
                            type="number"
                            value={containerDetailSelected?.driverPhoneNo ?? ""}
                            onChange={(e) => {
                              const phoneNo = e.target.value;
                              setContainerDetailSelected((prev) => ({
                                ...prev,
                                driverPhoneNo: phoneNo,
                              }));
                            }}
                          />
                        </Col>
                      </Row>

                      <Row gutter={[12, 12]} className="custom-row">
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            label={
                              <>
                                {t("vehicleInfo.truckNo")}
                                <span
                                  style={{
                                    color: "red",
                                    marginLeft: "4px",
                                  }}
                                >
                                  *
                                </span>
                              </>
                            }
                            value={containerDetailSelected?.truckNo || ""}
                            onChange={(e) => {
                              const truckNo = e.target.value;
                              setContainerDetailSelected((prev) => ({
                                ...prev,
                                truckNo: truckNo,
                              }));
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === "Tab") {
                                const truckNo = e.currentTarget.value;
                                if (truckNo.trim()) {
                                  fetchWeightData(truckNo.trim(), undefined);
                                }
                              }
                            }}
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CdatePicker
                            style={{ width: "100%" }}
                            label={
                              <>
                                {t("vehicleInfo.tractorRegistrationDeadline")}
                                <span
                                  style={{
                                    color: "red",
                                    marginLeft: "4px",
                                  }}
                                >
                                  *
                                </span>
                              </>
                            }
                            format="YYYY-MM-DD HH:mm:ss"
                            showTime={true}
                            value={containerDetailSelected?.trailerDate ? dayjs(containerDetailSelected.trailerDate, "YYYY-MM-DD HH:mm:ss") : null}
                            onChange={(value) => {
                              setContainerDetailSelected((prev) => ({
                                ...prev,
                                trailerDate: value ? value.format("YYYY-MM-DD HH:mm:ss") : "",
                              }));
                            }}
                          />
                        </Col>
                      </Row>

                      <Row gutter={[12, 12]} className="custom-row">
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            label={
                              <>
                                {t("vehicleInfo.tldk")}
                                <span
                                  style={{
                                    color: "red",
                                    marginLeft: "4px",
                                  }}
                                >
                                  *
                                </span>
                              </>
                            }
                            name="tldk"
                            type="number"
                            value={containerDetailSelected?.trailerWeight ?? ""}
                            onChange={(e) => {
                              const value = e.target.value;
                              setContainerDetailSelected((prev) => ({
                                ...prev,
                                trailerWeight: value,
                              }));
                            }}
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            label={
                              <>
                                {t("vehicleInfo.ttcpDk")}
                                <span
                                  style={{
                                    color: "red",
                                    marginLeft: "4px",
                                  }}
                                >
                                  *
                                </span>
                              </>
                            }
                            name="ttcpDk"
                            type="number"
                            value={
                              containerDetailSelected?.allowedTrailerWeight ??
                              ""
                            }
                            onChange={(e) => {
                              const value = e.target.value;
                              setContainerDetailSelected((prev) => ({
                                ...prev,
                                allowedTrailerWeight: value,
                              }));
                            }}
                          />
                        </Col>
                      </Row>
                      <Row gutter={[12, 12]} className="custom-row">
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            label={
                              <>
                                {t("vehicleInfo.remoocNumber")}
                                <span
                                  style={{
                                    color: "red",
                                    marginLeft: "4px",
                                  }}
                                >
                                  *
                                </span>
                              </>
                            }
                            value={
                              containerDetailSelected?.trailersNumber ?? ""
                            }
                            onChange={(e) => {
                              const remoocNo = e.target.value;
                              setContainerDetailSelected((prev) => ({
                                ...prev,
                                trailersNumber: remoocNo,
                              }));
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === "Tab") {
                                const remoocNo = e.currentTarget.value;
                                if (remoocNo.trim()) {
                                  fetchWeightData(undefined, remoocNo.trim());
                                }
                              }
                            }}
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CdatePicker
                            style={{ width: "100%" }}
                            label={
                              <>
                                {t("vehicleInfo.remoocRegistrationDeadline")}
                                <span
                                  style={{
                                    color: "red",
                                    marginLeft: "4px",
                                  }}
                                >
                                  *
                                </span>
                              </>
                            }
                            format="YYYY-MM-DD HH:mm:ss"
                            showTime={true}
                            value={containerDetailSelected?.romoocDate ? dayjs(containerDetailSelected.romoocDate, "YYYY-MM-DD HH:mm:ss") : null}
                            onChange={(value) => {
                              setContainerDetailSelected((prev) => ({
                                ...prev,
                                romoocDate: value ? value.format("YYYY-MM-DD HH:mm:ss") : "",
                              }));
                            }}
                          />
                        </Col>
                      </Row>
                      <Row gutter={[12, 12]} className="custom-row">
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            label={
                              <>
                                {t("vehicleInfo.remoocWeight")}
                                <span
                                  style={{
                                    color: "red",
                                    marginLeft: "4px",
                                  }}
                                >
                                  *
                                </span>
                              </>
                            }
                            name="remoocWeight"
                            type="number"
                            value={containerDetailSelected?.romoocWeight ?? ""}
                            onChange={(e) => {
                              const value = e.target.value;
                              setContainerDetailSelected((prev) => ({
                                ...prev,
                                romoocWeight: value,
                              }));
                            }}
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            label={
                              <>
                                {t("vehicleInfo.ttcpRemooc")}
                                <span
                                  style={{
                                    color: "red",
                                    marginLeft: "4px",
                                  }}
                                >
                                  *
                                </span>
                              </>
                            }
                            name="ttcpRemooc"
                            type="number"
                            value={
                              containerDetailSelected?.allowedRomoocWeight ?? ""
                            }
                            onChange={(e) => {
                              const value = e.target.value;
                              setContainerDetailSelected((prev) => ({
                                ...prev,
                                allowedRomoocWeight: value,
                              }));
                            }}
                          />
                        </Col>
                      </Row>
                    </Card>
                    <Card className="card" title={t("checkInfo.checkInfo")}>
                      <Row className="custom-row">
                        <Col
                          xs={24}
                          sm={6}
                          md={6}
                          lg={6}
                          className="custom-col"
                        >
                          <CInputLabel
                            label={t("checkInfo.sealNumberHT")}
                            name="checkInfo.sealNumberHT"
                            type="number"
                            value={containerDetailSelected?.sealNo || ""}
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={6}
                          md={6}
                          lg={6}
                          className="custom-col"
                        >
                          <CInputLabel
                            label={t("checkInfo.sealNumberTT")}
                            name="sealNumberTT"
                            type="number"
                            value={containerDetailSelected?.sealNo1 || ""}
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={6}
                          md={6}
                          lg={6}
                          className="custom-col"
                        >
                          <CInputLabel
                            label={t("checkInfo.sealNumberKH")}
                            name="sealNumberKH"
                            type="number"
                            value={containerDetailSelected?.sealNo2 || ""}
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={6}
                          md={6}
                          lg={6}
                          className="custom-col"
                        >
                          <CInputLabel
                            label={t("checkInfo.containerWeight")}
                            name="containerWeight"
                            type="number"
                            value={containerDetailSelected?.cmdWeight || ""}
                          />
                        </Col>
                      </Row>
                      <Row className="custom-row">
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <Form.Item
                            name="contCondition"
                            style={{ marginBottom: 0, width: "100%" }}
                          >
                            <CDmgCodeSelect
                              key={contStatusKey}
                              style={{ width: "100%", height: 36 }}
                              valueMain={containerDetailSelected?.contCondition ?? ""}
                              onChange={async (value: string) => {
                                setContainerDetailSelected((prev) => ({
                                  ...prev,
                                  contCondition: value,
                                }));

                                if (
                                  containerDetailSelected?.cjModeCd ===
                                  "TRAR" &&
                                  value &&
                                  containerDetailSelected
                                ) {
                                  try {
                                    const updatedContainerDetail = {
                                      ...containerDetailSelected,
                                      contCondition: value,
                                    };
                                    await getEPosition(updatedContainerDetail);
                                  } catch (error) {
                                    console.error(
                                      "Error calling getEquPosition:",
                                      error
                                    );
                                    showError(
                                      t("errorFetchingEquipmentPosition")
                                    );
                                  }
                                }
                              }}
                              label={t("checkInfo.containerStatus")}
                            />
                          </Form.Item>
                        </Col>
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CInputLabel
                            label={t("checkInfo.containerNotInYard")}
                            name="containerNotInYard"
                          // value={containerDetailSelected?.note ?? ""}
                          // onChange={(e) => {
                          //   const value = e.target.value;
                          //   setContainerDetailSelected((prev) => ({
                          //     ...prev,
                          //     note: value,
                          //   }));
                          // }}
                          />
                        </Col>
                      </Row>
                      <Row className="custom-row">
                        <Col
                          xs={24}
                          sm={24}
                          md={24}
                          lg={24}
                          className="custom-col"
                        >
                          <Input.TextArea
                            placeholder={t("checkInfo.notes")}
                            autoSize={{ minRows: 1.5, maxRows: 1.5 }}
                            style={{ width: "100%" }}
                            value={containerDetailSelected?.note || ""}
                            onChange={(e) => {
                              const value = e.target.value;
                              setContainerDetailSelected((prev) => ({
                                ...prev,
                                note: value,
                              }));
                            }}
                          />
                        </Col>
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CcheckBox
                            checked={vgmChecked}
                            onChange={(e: any) =>
                              setVgmChecked(e.target.checked)
                            }
                          >
                            {t("checkInfo.vgm")}
                          </CcheckBox>
                        </Col>
                        <Col
                          xs={24}
                          sm={12}
                          md={12}
                          lg={12}
                          className="custom-col"
                        >
                          <CcheckBox
                            checked={inspectionChecked}
                            onChange={(e: any) =>
                              setInspectionChecked(e.target.checked)
                            }
                          >
                            {t("checkInfo.inspection")}
                          </CcheckBox>
                        </Col>
                      </Row>
                    </Card>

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
        {openPrintModal && (
          <Modal
            width="95%"
            style={{
              maxWidth: isMobile ? "95vw" : 1300,
              margin: isMobile ? "8px" : "auto",
            }}
            title={t("print")}
            open={openPrintModal}
            onCancel={() => setOpenPrintModal(false)}
            footer={null}
            centered
          >
            <Form form={formModal} onFinish={fetchPrintData} initialValues={{
              fromDate: dayjs().startOf('day'),
              toDate: dayjs().endOf('day'),
              cntrNo: "",
              eirNo: "",
            }}>
              <Row gutter={[isMobile ? 8 : 12, isMobile ? 8 : 12]}>
                <Col xs={24} sm={12} md={6} lg={4}>
                  <Form.Item name="fromDate">
                  <CdatePicker
                    label={t("fromDate")}
                    format="DD/MM/YYYY HH:mm:ss"
                    showTime
                    style={{
                      width: "100%",
                      height: isMobile ? 32 : 36,
                    }}
                  />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={6} lg={4}>
                <Form.Item name="toDate">
                  <CdatePicker
                    label={t("toDate")}
                    format="DD/MM/YYYY HH:mm:ss"
                    showTime
                    style={{
                      width: "100%",
                      height: isMobile ? 32 : 36,
                    }}
                  />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={6} lg={4}>
                <Form.Item name="cntrNo">
                  <CInputLabel
                    label={t("queryInfo.containerNumber")}
                  />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={6} lg={4}>
                <Form.Item name="eirNo">
                  <CInputLabel
                    label={t("orderNumber")}
                  />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={6} lg={4}>
                  <Button
                    className="btn-query"
                    onClick={() => formModal.submit()}
                    style={{
                      padding: isMobile ? "12px" : "17px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      textAlign: "center",
                      color: "#EFB008",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      width: "100%",
                      fontSize: isMobile ? "0.9rem" : "1rem",
                      height: "40px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                    }}
                  >
                    <AiOutlineLoading3Quarters size={isMobile ? 16 : 20} />{" "}
                    {t("truyvan")}
                  </Button>
                </Col>
              </Row>
              </Form>
              <Divider />

              <Row>
                <Col span={24}>
                  <div className="gate-grid-container">
                    <AgGridComponent
                      rowData={printRowData || []}
                      columnDefs={columnDefs}
                      gridRef={gridRef as React.RefObject<AgGridReact<any>>}
                      maxRowsVisible={10}
                      rowSelection="single"
                      onSelectionChanged={() => {
                        const selectedNodes =
                          gridRef.current?.api.getSelectedNodes();
                        const selectedData = selectedNodes?.map(
                          (node) => node.data
                        );
                        setSelectedRows(selectedData || []);
                      }}

                    />
                  </div>
                </Col>
              </Row>

              <div className="gate-print-buttons">
                <Button
                  style={{
                    padding: "10px 20px",
                    height: "36px",
                    fontWeight: "bold",
                    color: "#fff",
                  }}
                  type="primary"
                  onClick={handlePrintLocation}
                >
                  Phiếu vị trí
                </Button>
                <Button
                  style={{
                    padding: "10px 20px",
                    height: "36px",
                    fontWeight: "bold",
                    color: "#fff",
                  }}
                  type="primary"
                  onClick={handlePrintCommand}
                  disabled={!selectedRows?.[0]?.timeOut}
                >
                  Phiếu EIR
                </Button>
              </div>
          </Modal>
        )}
        {openContainerModal && (
          <Modal
            open={openContainerModal}
            onCancel={() => setOpenContainerModal(false)}
            footer={null}
            width="95%"
            style={{
              maxWidth: isMobile ? "95vw" : 800,
              margin: isMobile ? "8px" : 30,
            }}
            centered
          >
            <Form form={formContainer} layout="vertical">
              <Row gutter={[12, 12]}>
                <Row gutter={[12, 12]} className="gate-search-row">
                  {/* Search container */}
                  <Col xs={24} sm={16} md={16} lg={16}>
                    <CInputLabel
                      label={t("containerList.containerPlaceholder")}
                      onChange={(e) => setContainerNo(e.target.value)}
                    />
                  </Col>
                  <Col xs={24} sm={8} md={8} lg={8}>
                    <Button
                      className="btn-query"
                      onClick={() => {
                        getDetailCont(containerNo);
                      }}
                      style={{
                        padding: isMobile ? "12px" : "17px",
                        border: "1px solid #EFB008",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        textAlign: "center",
                        color: "#EFB008",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        width: "100%",
                        fontSize: isMobile ? "0.9rem" : "1rem",
                      }}
                    >
                      <AiOutlineLoading3Quarters size={isMobile ? 16 : 20} />{" "}
                      {t("truyvan")}
                    </Button>
                  </Col>
                </Row>

                <Col span={24}>
                  <Card
                    style={{
                      boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                    }}
                  >
                    <Row gutter={[isMobile ? 8 : 16, isMobile ? 8 : 12]}>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item name="localSztp" style={{ marginBottom: 0 }}>
                          <CInputLabel label={t("size")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item name="status" style={{ marginBottom: 0 }}>
                          <CInputLabel
                            label={t("status")}
                            value={
                              containerDetailSelected?.status === "L"
                                ? "Hàng nội"
                                : containerDetailSelected?.status === "F"
                                  ? "Hàng ngoại"
                                  : containerDetailSelected?.status === "E"
                                    ? "Empty"
                                    : containerDetailSelected?.status || ""
                            }
                          />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item name="location" style={{ marginBottom: 0 }}>
                          <CInputLabel label={t("yardPosition")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item name="direction" style={{ marginBottom: 0 }}>
                          <CInputLabel label={t("direction")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item name="type" style={{ marginBottom: 0 }}>
                          <CInputLabel label={t("domesticForeign")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item name="solution" style={{ marginBottom: 0 }}>
                          <CInputLabel label={t("fullEmpty")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item
                          name="solutionIn"
                          style={{ marginBottom: 0 }}
                        >
                          <CInputLabel label={t("entrySolution")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item name="vessel" style={{ marginBottom: 0 }}>
                          <CInputLabel label={t("vesselTrip")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item name="voyage" style={{ marginBottom: 0 }}>
                          <CInputLabel label={t("importExportTrip")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item name="dateIn" style={{ marginBottom: 0 }}>
                          <CInputLabel label={t("yardEntryDate")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item name="dateOut" style={{ marginBottom: 0 }}>
                          <CInputLabel label={t("yardExitDate")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item
                          name="shippingLine"
                          style={{ marginBottom: 0 }}
                        >
                          <CInputLabel label={t("carrier")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item name="weight" style={{ marginBottom: 0 }}>
                          <CInputLabel label={t("weight")} type="number" />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item
                          name="temperature"
                          style={{ marginBottom: 0 }}
                        >
                          <CInputLabel label={t("temperature")} type="number" />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item
                          name="sealNumber"
                          style={{ marginBottom: 0 }}
                        >
                          <CInputLabel label={t("sealNumber")} type="number" />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item name="oversize" style={{ marginBottom: 0 }}>
                          <CInputLabel label={t("overSize")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item name="hazardous" style={{ marginBottom: 0 }}>
                          <CInputLabel label={t("dangerous")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item
                          name="contCondition"
                          style={{ marginBottom: 0 }}
                        >
                          <CInputLabel label={t("containerStatus")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item
                          name="contCondition"
                          style={{ marginBottom: 0 }}
                        >
                          <CInputLabel label={t("containerStatus")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item name="podFpod" style={{ marginBottom: 0 }}>
                          <CInputLabel label="POD/FPOD" />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item
                          name="billOfLading"
                          style={{ marginBottom: 0 }}
                        >
                          <CInputLabel label={t("billOfLading")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item
                          name="bookingNumber"
                          style={{ marginBottom: 0 }}
                        >
                          <CInputLabel label={t("bookingNumber")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={12} lg={12}>
                        <Form.Item name="consignee" style={{ marginBottom: 0 }}>
                          <CInputLabel label={t("shipper")} />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item name="notes" style={{ marginBottom: 0 }}>
                          <CInputLabel label={t("notes")} />
                        </Form.Item>
                      </Col>
                    </Row>
                  </Card>
                </Col>
              </Row>
            </Form>
          </Modal>
        )}
        {openBlacklistModal && (
          <Modal
            title={t("blacklist.title")}
            open={openBlacklistModal}
            onCancel={() => setOpenBlacklist(false)}
            footer={null}
            width="95%"
            style={{
              maxWidth: isMobile ? "95vw" : 800,
              margin: isMobile ? "8px" : "auto",
            }}
            centered
          >
            <Card
              style={{
                boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
              }}
            >
              <Form form={form} layout="vertical">
                <Row gutter={[12, 12]}>
                  <Col span={24}>
                    <Form.Item
                      name="containerNo"
                      style={{ marginBottom: 0 }}
                      rules={[
                        {
                          required: true,
                          message: t("pleaseEnterTruckNumber"),
                        },
                      ]}
                    >
                      <CInputLabel label={t("truckNumber")} type="number" />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item
                      style={{ marginBottom: 0 }}
                      name="reason"
                      rules={[
                        { required: true, message: t("pleaseEnterReason") },
                      ]}
                    >
                      <Input.TextArea
                        style={{ minHeight: "200px" }}
                        placeholder={t("reason")}
                      />
                    </Form.Item>
                  </Col>
                </Row>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                  }}
                >
                  <Button
                    className="btn-add"
                    type="primary"
                    onClick={handleSubmit}
                    style={{
                      padding: "18px",
                      border: "1px solid #265b8e",
                      borderRadius: "4px",
                      marginTop: "12px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#265b8e",
                    }}
                  >
                    <IoAddCircleOutline size={20} /> {t("addToBlacklist")}
                  </Button>
                </div>
              </Form>
            </Card>
          </Modal>
        )}
      </div>
      <div style={{ display: "none" }}>
        {(eirData || eirDataPrint) && <PrintAllTemplates ref={eirPrintRef} eirData={isPrint ? eirDataPrint : eirData} />}
      </div>
    </div>
  );
}
