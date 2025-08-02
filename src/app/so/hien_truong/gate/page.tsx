/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess } from "@/hooks/useNotification";
import {
  getALlGateList,
  getContInforGate,
  getListContainerByGate,
} from "@/services/so/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
  Button,
  Card,
  Checkbox,
  Col,
  Divider,
  Form,
  Image,
  Input,
  Modal,
  Row,
  Tabs,
  Tooltip,
} from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { IoAddCircleOutline } from "react-icons/io5";
import LayoutContent from "./../../../../components/layoutContent/index";
import "./style.scss";

type ContainerInOutInfo = {
  cntrNo: string;
  eirNo: string;
  gatePlate: string | null;
  isInOut: "I" | "O" | "S";
  TruckNo: string;
  rowguid: string | null;
};

type ContainerInfoDetail = {
  BARGE_CALL_SEQ: string | null;
  BARGE_CODE: string | null;
  BARGE_YEAR: string | null;
  BAY_IDX: string | null;
  BLNo: string | null;
  BerthDate: string | null;
  BookingNo: string | null;
  CARGO_TYPE: string | null;
  CHZ_GROUP: string | null;
  CJModeName: string | null;
  CJMode_CD: string | null;
  CLASS: string | null;
  CMDWeight: string | null;
  CMStatus: string | null;
  CmdID: string | null;
  CntrClass: string | null;
  CntrNo: string | null;
  CntrNo2: string | null;
  ContCondition: string | null;
  CusID: string | null;
  DG_CD: string | null;
  DG_CHK: string | null;
  DMethod_CD: string | null;
  Driver_PhoneNo: string | null;
  EIRNo: string | null;
  EIR_SEQ: string | null;
  EQU_NO: string | null;
  ETB: string | null;
  ETD: string | null;
  ExVoy: string | null;
  ExpDate: string | null;
  ExpPluginDate: string | null;
  FPOD: string | null;
  Gate_Plate: string | null;
  ISO_SZTP: string | null;
  ImVoy: string | null;
  InvNo: string | null;
  IsLocal: string | null;
  IsTruckBarge: string | null;
  IssueDate: string | null;
  LocalSZPT: string | null;
  Note: string | null;
  OOG_BACK: string | null;
  OOG_FRONT: string | null;
  OOG_LEFT: string | null;
  OOG_RIGHT: string | null;
  OOG_TOP: string | null;
  OprExpDate: string | null;
  OprID: string | null;
  PAYMENT_TYPE: string | null;
  POD: string | null;
  PayerType: string | null;
  PinCode: string | null;
  Port_CD: string | null;
  ROW_IDX: string | null;
  RetLocation: string | null;
  SHIPPER_NAME: string | null;
  SealNo: string | null;
  SealNo1: string | null;
  SealNo2: string | null;
  ShipID: string | null;
  ShipKey: string | null;
  ShipName: string | null;
  ShipVoy: string | null;
  ShipYear: string | null;
  Status: string | null;
  Survey_CHK: string | null;
  TERMINAL_CD: string | null;
  Temperature: string | null;
  Transist: string | null;
  TruckNo: string | null;
  UNNO: string | null;
  VGM: string | null;
  Vent: string | null;
  Vent_Unit: string | null;
  YARD_ID: string | null;
  allowed_romooc_weight: string | null;
  allowed_trailer_weight: string | null;
  cArea: string | null;
  cBay: string | null;
  cBlock: string | null;
  cRow: string | null;
  cTier: string | null;
  romooc_date: string | null;
  romooc_weight: string | null;
  rowguid: string | null;
  trailer_date: string | null;
  trailer_weight: string | null;
  trailers_number: string | null;
};

export default function Page() {
  const [form] = Form.useForm();
  const t = useTranslations("Gate");
  const [selectedGate, setSelectedGate] = useState("");
  const [search, setSearch] = useState("");
  // const [searchDetail, setSearchDetail] = useState("");
  const gridRef = useRef<AgGridReact>(null);
  const gridRef2 = useRef<AgGridReact>(null);
  // const gridRef3 = useRef<AgGridReact>(null);
  const [openBlacklistModal, setOpenBlacklist] = useState(false);
  const [openPrintModal, setOpenPrintModal] = useState(false);
  const [openContainerModal, setOpenContainerModal] = useState(false);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [openSearchModal, setOpenSearchModal] = useState(false);
  const [gateList, setGateList] = useState<string[]>([]);
  const [rowDataContainerInOutInfo, setRowDataContainerInOutInfo] = useState<
    ContainerInOutInfo[]
  >([]);
  // const [openSelectionModal, setOpenSelectionModal] = useState(false);
  // const [selectedContainers, setSelectedContainers] = useState<ContainerInfo[]>([]);
  // const [selectedContainer, setSelectedContainer] = useState<ContainerInfo | null>(null);
  // const [selectedValue, setSelectedValue] = useState("");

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

  // Danh sách container in/out/survey
  const columnDefsContainerInOut: ColDef[] = [
    {
      headerName: t("queryInfo.containerNumber"),
      field: "cntrNo",
      editable: false,
    },
    {
      headerName: "I/O",
      field: "isInOut",
      editable: false,
    },
    { headerName: t("vehicleInfo.truckNo"), field: "truckNo", editable: false },
    {
      headerName: t("vehicleInfo.gatePassNumber"),
      field: "gatePlate",
      editable: false,
    },
    {
      headerName: t("eirNo"),
      field: "eirNo",
      editable: false,
    },
  ];

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearch(value);
  };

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

  const rowDataContainerDetail: ContainerInfoDetail[] = [
    {
      ShipName: null,
      ETB: null,
      ETD: null,
      CMStatus: "S",
      SHIPPER_NAME: "DFDF",
      CJModeName: "Hạ bãi",
      ShipKey: "NIN20230609100214",
      CntrClass: "3",
      CntrNo: "KMTC4444444",
      EIRNo: "240524011014",
      ShipID: "NIN",
      BerthDate: null,
      ImVoy: "199X",
      ExVoy: "199N",
      IssueDate: "2024-05-24 16:22:22.000",
      ExpDate: null,
      InvNo: null,
      BLNo: null,
      BookingNo: "23123",
      OprID: "COS",
      CusID: "ESL",
      CJMode_CD: "HBAI",
      Status: "F",
      Temperature: null,
      SealNo: "234234",
      SealNo1: null,
      SealNo2: null,
      cBlock: "K",
      cBay: "01",
      cRow: "03",
      cTier: "3",
      cArea: null,
      BAY_IDX: "1",
      ROW_IDX: "3",
      LocalSZPT: "20GP",
      ISO_SZTP: "22G0",
      DG_CD: null,
      CMDWeight: "18.00",
      DMethod_CD: "BAI-XE",
      CmdID: "234234",
      RetLocation: null,
      Note: " ",
      FPOD: "CNSHK",
      POD: "SGSIN",
      Port_CD: "VNTTS",
      CARGO_TYPE: "GP",
      PAYMENT_TYPE: "C",
      UNNO: null,
      CLASS: null,
      DG_CHK: null,
      BARGE_CODE: null,
      BARGE_YEAR: null,
      BARGE_CALL_SEQ: null,
      OOG_TOP: null,
      OOG_LEFT: null,
      OOG_RIGHT: null,
      OOG_BACK: null,
      OOG_FRONT: null,
      IsLocal: "F",
      EIR_SEQ: "1",
      rowguid: "223AE360-B92F-432F-A260-225E75DEC9EC",
      EQU_NO: "KM04",
      Vent: null,
      Vent_Unit: null,
      Transist: null,
      ExpPluginDate: null,
      TERMINAL_CD: null,
      ShipYear: null,
      ShipVoy: null,
      IsTruckBarge: "T",
      trailers_number: "51R94722",
      Gate_Plate: null,
      Driver_PhoneNo: null,
      TruckNo: "5144H51",
      PayerType: null,
      CHZ_GROUP: null,
      ContCondition: null,
      trailer_weight: "5000.00",
      allowed_trailer_weight: "32000.00",
      romooc_weight: "4000.00",
      allowed_romooc_weight: "32000.00",
      PinCode: "TTP24052436755-001",
      YARD_ID: "TTS",
      VGM: "1",
      CntrNo2: null,
      Survey_CHK: null,
      OprExpDate: null,
      trailer_date: null,
      romooc_date: null,
    },
    {
      ShipName: "STORAGE",
      ETB: "2022-11-08 16:27:23.230",
      ETD: "2022-11-08 16:27:23.230",
      CMStatus: "S",
      SHIPPER_NAME: "A",
      CJModeName: "Trả rỗng",
      ShipKey: "STORE",
      CntrClass: "2",
      CntrNo: "CAIU2837493",
      EIRNo: "2410150006",
      ShipID: "STORAGE",
      BerthDate: null,
      ImVoy: null,
      ExVoy: null,
      IssueDate: "2024-10-15 11:24:38.000",
      ExpDate: "2024-10-15 23:59:59.000",
      InvNo: null,
      BLNo: null,
      BookingNo: null,
      OprID: "MSC",
      CusID: "0301484227",
      CJMode_CD: "TRAR",
      Status: "E",
      Temperature: null,
      SealNo: null,
      SealNo1: null,
      SealNo2: null,
      cBlock: "A",
      cBay: "02",
      cRow: "06",
      cTier: "1",
      cArea: null,
      BAY_IDX: "1",
      ROW_IDX: "6",
      LocalSZPT: "40HC",
      ISO_SZTP: "45G0",
      DG_CD: null,
      CMDWeight: "4.00",
      DMethod_CD: "BAI-XE",
      CmdID: null,
      RetLocation: null,
      Note: " ",
      FPOD: null,
      POD: null,
      Port_CD: null,
      CARGO_TYPE: "MT",
      PAYMENT_TYPE: "C",
      UNNO: null,
      CLASS: null,
      DG_CHK: null,
      BARGE_CODE: null,
      BARGE_YEAR: null,
      BARGE_CALL_SEQ: null,
      OOG_TOP: null,
      OOG_LEFT: null,
      OOG_RIGHT: null,
      OOG_BACK: null,
      OOG_FRONT: null,
      IsLocal: "L",
      EIR_SEQ: "1",
      rowguid: "65BE14D7-5A35-4404-8E6F-54872CD56315",
      EQU_NO: "KM02",
      Vent: null,
      Vent_Unit: null,
      Transist: null,
      ExpPluginDate: null,
      TERMINAL_CD: null,
      ShipYear: "0000",
      ShipVoy: "0000",
      IsTruckBarge: "T",
      trailers_number: "51R88299",
      Gate_Plate: null,
      Driver_PhoneNo: null,
      TruckNo: "51A88887",
      PayerType: "CNS",
      CHZ_GROUP: "40-40",
      ContCondition: "B",
      trailer_weight: "1000.00",
      allowed_trailer_weight: "1000.00",
      romooc_weight: "1000.00",
      allowed_romooc_weight: "1000.00",
      PinCode: "TOS24101587402-001",
      YARD_ID: "TTS",
      VGM: null,
      CntrNo2: null,
      Survey_CHK: null,
      OprExpDate: null,
      trailer_date: null,
      romooc_date: null,
    },
  ];

  // const columnDefsContainerDetail: ColDef[] = [
  //   {
  //     headerName: "Số Container", field: "CntrNo", width: 160
  //   },
  //   {
  //     headerName: "Hãng tàu", field: "OprID", width: 160
  //   },
  //   {
  //     headerName: "Kích cỡ ISO", field: "LocalSZPT", width: 140
  //   },
  //   {
  //     headerName: "Block", field: "cBlock", width: 110
  //   },
  //   {
  //     headerName: "Bay", field: "cBay", width: 110
  //   },
  //   {
  //     headerName: "Row", field: "cRow", width: 110
  //   },
  //   {
  //     headerName: "Row", field: "cTier", width: 110
  //   },
  //   {
  //     headerName: "Vùng", field: "RetLocation", width: 110
  //   }
  // ]

  useEffect(() => {
    if (openSearchModal && gridRef2.current) {
      setTimeout(() => {
        gridRef2.current!.api.refreshCells();
      }, 100);
    }
    handleFetchGate();
  }, [openSearchModal, handleFetchGate]);

  const rowDataContainer: ContainerInfo[] = [
    {
      IsInOut: "I",
      CntrNo: "ALQU7005611",
      TruckNo: "50H12121",
      Gate_Plate: null,
      EIRNo: "2405220002",
      rowguid: "951F6DF1-36FE-4DDA-920F-D71358F5D816",
    },
    {
      IsInOut: "I",
      CntrNo: "BEAU6393256",
      TruckNo: "51D4567",
      Gate_Plate: null,
      EIRNo: "2312200001",
      rowguid: "483E0EB3-4233-4815-8484-7CD56D026E6F",
    },
    {
      IsInOut: "I",
      CntrNo: "CAIU2837493",
      TruckNo: "51A88887",
      Gate_Plate: null,
      EIRNo: "2410150006",
      rowguid: "BF077347-DC5F-410E-8515-6C098975F42F",
    },
    {
      IsInOut: "O",
      CntrNo: "VOSU1805967",
      TruckNo: "51H7482463",
      Gate_Plate: null,
      EIRNo: "2501090002",
      rowguid: "7A808E2E-0C70-471B-B002-1CD8672B735C",
    },
    {
      IsInOut: "I",
      CntrNo: "GMDU8187380",
      TruckNo: "50H12121",
      Gate_Plate: null,
      EIRNo: "2405220002",
      rowguid: "7726DE8F-508F-49EC-B473-664C5A8F6E8C",
    },
    {
      IsInOut: "I",
      CntrNo: "GMDU8187246",
      TruckNo: "50H12121",
      Gate_Plate: null,
      EIRNo: "2405220002",
      rowguid: "F09E5E06-4B48-4BF6-B149-C43D9DD69BF6",
    },
    {
      IsInOut: "I",
      CntrNo: "GMDU8152954",
      TruckNo: "50H12121",
      Gate_Plate: null,
      EIRNo: "2405220002",
      rowguid: "22362788-748B-4C04-927E-32D13BC245C1",
    },
  ];

  const columnDefsContainer: ColDef[] = [
    {
      headerName: t("queryInfo.containerNumber"),
      field: "CntrNo",
      width: 160,
      minWidth: 120,
      flex: 1,
    },
    {
      headerName: t("containerList.in/out"),
      field: "IsInOut",
      width: 150,
      minWidth: 100,
      flex: 1,
    },
    {
      headerName: t("vehicleInfo.truckNo"),
      field: "TruckNo",
      width: 120,
      minWidth: 100,
      flex: 1,
    },
    {
      headerName: t("vehicleInfo.gatePassNumber"),
      field: "Gate_Plate",
      width: 150,
      minWidth: 120,
      flex: 1,
    },
  ];

  type ContainerInfo = {
    CntrNo: string;
    EIRNo: string;
    Gate_Plate: string | null;
    IsInOut: "I" | "O" | "S";
    TruckNo: string;
    rowguid: string | null;
  };

  interface RowData {
    containerNo?: string;
    createAt?: string;
    endAt?: string;
    isoSize?: string;
    cargoType?: string;
    departurePort?: string;
    arrivalPort?: string;
    containerCount?: string;
  }

  const rowData: RowData[] = [];

  const columnDefs: ColDef[] = [
    {
      headerName: t("orderNumber"),
      field: "containerNo",
      width: 150,
      minWidth: 100,
      flex: 1,
    },
    {
      headerName: t("pinNumber"),
      field: "createAt",
      width: 120,
      minWidth: 80,
      flex: 1,
    },
    {
      headerName: t("containerNumber"),
      field: "containerNo",
      width: 160,
      minWidth: 120,
      flex: 1,
    },
    {
      headerName: t("carrier"),
      field: "endAt",
      width: 140,
      minWidth: 100,
      flex: 1,
    },
    {
      headerName: t("isoSize"),
      field: "isoSize",
      width: 150,
      minWidth: 100,
      flex: 1,
    },
    {
      headerName: t("direction"),
      field: "cargoType",
      width: 120,
      minWidth: 80,
      flex: 1,
    },
    {
      headerName: t("solution"),
      field: "departurePort",
      width: 150,
      minWidth: 100,
      flex: 1,
    },
    {
      headerName: t("position"),
      field: "arrivalPort",
      width: 100,
      minWidth: 80,
      flex: 1,
    },
    {
      headerName: t("timeIn"),
      field: "containerCount",
      width: 140,
      minWidth: 100,
      flex: 1,
    },
    {
      headerName: t("timeOut"),
      field: "containerCount",
      width: 140,
      minWidth: 100,
      flex: 1,
    },
  ];

  const [formContainer] = Form.useForm();
  const [containerNo, setContainerNo] = useState<string>("");
  const [containerDetailSelected, setContainerDetailSelected] =
    useState<ContainerInfoDetail>();

  const handleSelectionChanged = () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    const selectedData = selectedNodes?.map((node) => node.data);
    setSelectedRows(selectedData || []);
  };

  const handleRowClick = () => {
    // const selectedRow = event.data;
    // const truckNo = selectedRow.TruckNo;
    // setSelectedContainer(selectedRow);
    setContainerDetailSelected(rowDataContainerDetail[0]);
    setOpenSearchModal(false);

    // const filteredContainers = rowDataContainer.filter((item) => item.TruckNo === truckNo);

    // if (filteredContainers.length > 1) {
    //   setSelectedContainers(filteredContainers);
    //   setOpenSelectionModal(true);
    // } else {
    //   setSelectedContainer(selectedRow);
    //   setOpenSelectionModal(false);
    // }
  };

  // const handleRowClickDetail = () => {
  //   setSelectedContainer(selectedRow);
  // }

  const handlePrintLocation = () => {
    if (selectedRows.length === 0) {
      showError(t("pleaseSelectRow"));
      return;
    }
    showSuccess(t("printLocationSuccess"));
  };

  const handlePrintCommand = () => {
    if (selectedRows.length === 0) {
      showError(t("pleaseSelectRow"));
      return;
    }
    showSuccess(t("printCommandSuccess"));
  };

  const handleSelectGate = (gate: string) => {
    console.log("gate", gate);
    setSelectedGate(gate);
  };

  const [tabRects, setTabRects] = useState<
    Array<{ left: number; width: number; height: number }>
  >([]);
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
          sealNumber: allInfor.blNo,
          oversize: allInfor.oog,
          hazardous: allInfor.dangerous,
          containerCondition: allInfor.contCondition,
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

  // Đổi useEffect thành useLayoutEffect cho slider tab
  useLayoutEffect(() => {
    if (tabBarRef.current) {
      const tabNodes = tabBarRef.current.querySelectorAll(".custom-tab");
      const rects = Array.from(tabNodes).map((node) =>
        (node as HTMLDivElement).getBoundingClientRect()
      );
      setTabRects(rects);
    }
  }, [selectedGate]);

  const renderTabBar = () => {
    return (
      <div
        ref={tabBarRef}
        style={{
          position: "relative",
          background: "#e3f2fd",
          borderRadius: 12,
          padding: 4,
          display: "flex",
          gap: 8,
          minHeight: 48,
          alignItems: "center",
        }}
      >
        <div
          style={{
            fontWeight: 700,
            fontSize: "1.08rem",
            color: "#fff",
            background: " linear-gradient(135deg, #015c92, #00c4ff)",
            marginRight: 18,
            letterSpacing: 1,
            padding: "0 32px 0 18px",
            opacity: 0.95,
            userSelect: "none",
            display: "flex",
            alignItems: "center",
            height: 40,
            position: "relative",
            borderTopLeftRadius: 12,
            borderBottomLeftRadius: 12,
            clipPath:
              "polygon(0 0, calc(100% - 18px) 0, 100% 50%, calc(100% - 18px) 100%, 0 100%)",
            zIndex: 3,
            boxShadow: "0 2px 8px rgba(25, 118, 210, 0.10)",
          }}
        >
          Chọn cổng
        </div>
        {gateList.map((gate) => (
          <div
            key={gate}
            className={`custom-tab${selectedGate === gate ? " active" : ""}`}
            style={{
              position: "relative",
              zIndex: 2,
              padding: "8px 32px",
              borderRadius: 999,
              fontWeight: 700,
              fontSize: "1.08rem",
              color: selectedGate === gate ? "#fff" : "#1976d2",
              background: "transparent",
              cursor: "pointer",
              transition: "color 0.2s",
              textTransform: "uppercase",
              minWidth: 100,
              textAlign: "center",
              boxShadow: "none",
              border: "none",
              outline: "none",
              marginRight: 8,
            }}
            onClick={() => handleSelectGate(gate)}
          >
            {gate}
          </div>
        ))}
        {/* Slider background */}
        {tabRects.length > 0 &&
          gateList.includes(selectedGate) &&
          tabBarRef.current && (
            <div
              className="tab-slider-bg"
              style={{
                position: "absolute",
                zIndex: 1,
                top: 4,
                left:
                  tabRects[gateList.indexOf(selectedGate)]?.left -
                  tabBarRef.current.getBoundingClientRect().left,
                width: tabRects[gateList.indexOf(selectedGate)]?.width,
                height: tabRects[gateList.indexOf(selectedGate)]?.height,
                background: "linear-gradient(135deg, #015c92, #00c4ff)",
                borderRadius: 12,
                transition:
                  "left 0.4s cubic-bezier(0.4,0,0.2,1), width 0.4s cubic-bezier(0.4,0,0.2,1)",
                boxShadow: "0 2px 8px rgba(33,150,243,0.10)",
              }}
            />
          )}
      </div>
    );
  };

  return (
    <LayoutContent
      layoutType={5}
      option={{ sizeAdjust: [1, 9], floatButton: true }}
      content1={
        <>
          <div className="gate__sider">
            <ul>
              <li key="1">
                <Tooltip placement="right" title={t("refresh")}>
                  <Button onClick={() => showSuccess(t("refreshSuccess"))}>
                    <Image
                      className="action-icon"
                      preview={false}
                      src="/assets/image/action/clean.png"
                      alt=""
                    />
                  </Button>
                </Tooltip>
              </li>
              <li key="2">
                <Tooltip placement="right" title={t("openGate")}>
                  <Button onClick={() => showSuccess(t("openGateSuccess"))}>
                    <Image
                      className="action-icon"
                      preview={false}
                      src="/assets/image/action/gatepass.png"
                      alt=""
                    />
                  </Button>
                </Tooltip>
              </li>
              <li key="3">
                <Tooltip placement="right" title={t("reprint")}>
                  <Button
                    onClick={() => setOpenPrintModal(true)}
                    style={{
                      background: openPrintModal
                        ? "linear-gradient(135deg, #45b7d1, #74b9ff)"
                        : undefined,
                      boxShadow: openPrintModal
                        ? "0 4px 15px rgba(78, 205, 196, 0.4)"
                        : undefined,
                      transform: openPrintModal ? "scale(1.05)" : undefined,
                      transition: "all 0.3s ease",
                    }}
                  >
                    <Image
                      className="action-icon"
                      preview={false}
                      src="/assets/image/action/query.png"
                      alt=""
                    />
                  </Button>
                </Tooltip>
              </li>
              <li key="4">
                <Tooltip placement="right" title={t("queryContainerInfo")}>
                  <Button
                    onClick={() => setOpenContainerModal(true)}
                    style={{
                      background: openContainerModal
                        ? "linear-gradient(135deg, #45b7d1, #74b9ff)"
                        : undefined,
                      boxShadow: openContainerModal
                        ? "0 4px 15px rgba(69, 183, 209, 0.4)"
                        : undefined,
                      transform: openContainerModal ? "scale(1.05)" : undefined,
                      transition: "all 0.3s ease",
                    }}
                  >
                    <Image
                      className="action-icon"
                      preview={false}
                      src="/assets/image/action/query-cont.png"
                      alt=""
                    />
                  </Button>
                </Tooltip>
              </li>
              <li key="5">
                <Tooltip placement="right" title={t("addBlacklist")}>
                  <Button
                    onClick={() => setOpenBlacklist(true)}
                    style={{
                      background: openBlacklistModal
                        ? "linear-gradient(135deg, #45b7d1, #74b9ff)"
                        : undefined,
                      boxShadow: openBlacklistModal
                        ? "0 4px 15px rgba(150, 206, 180, 0.4)"
                        : undefined,
                      transform: openBlacklistModal ? "scale(1.05)" : undefined,
                      transition: "all 0.3s ease",
                    }}
                  >
                    <Image
                      className="action-icon"
                      preview={false}
                      src="/assets/image/action/block_truck.png"
                      alt=""
                    />
                  </Button>
                </Tooltip>
              </li>
            </ul>
          </div>
        </>
      }
      content2={
        <>
          <Row className="gate">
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
                            label={t("commandInfo.shipName")}
                            name="shipName"
                            value={containerDetailSelected?.ShipName ?? ""}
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
                            label={t("commandInfo.importExportTrip")}
                            name="importExportTrip"
                            value={
                              containerDetailSelected?.ImVoy
                                ? `${containerDetailSelected?.ImVoy} / ${containerDetailSelected?.ExVoy}`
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
                            label={t("commandInfo.carrier")}
                            name="OprID"
                            value={containerDetailSelected?.OprID ?? ""}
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
                            label={t("commandInfo.cargo")}
                            name="cargo"
                            value={containerDetailSelected?.CARGO_TYPE ?? ""}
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
                            label={t("commandInfo.etb")}
                            name="etb"
                            value={containerDetailSelected?.ETB ?? ""}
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
                            label={t("commandInfo.etd")}
                            name="etd"
                            value={containerDetailSelected?.ETD ?? ""}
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
                            label={t("commandInfo.consignee")}
                            name="shipperName"
                            value={containerDetailSelected?.SHIPPER_NAME ?? ""}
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
                            label={t("commandInfo.solution")}
                            name="CJModeName"
                            value={containerDetailSelected?.CJModeName ?? ""}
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
                            label={t("commandInfo.method")}
                            name="DMethod_CD"
                            value={containerDetailSelected?.DMethod_CD ?? ""}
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
                            label={t("commandInfo.orderCreationDate")}
                            name="IssueDate"
                            value={containerDetailSelected?.IssueDate ?? ""}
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
                            label={t("commandInfo.orderDeadlineDate")}
                            name="orderDeadlineDate"
                            value={containerDetailSelected?.IssueDate ?? ""}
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
                            label={t("commandInfo.billOfLadingBookingNo")}
                            name="billOfLadingBookingNo"
                            value={containerDetailSelected?.BookingNo ?? ""}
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
                            label={t("commandInfo.electronicDeadlineDate")}
                            name="electronicDeadlineDate"
                            value={containerDetailSelected?.ExpDate ?? ""}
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
                            label={t("commandInfo.class")}
                            name="class"
                            value={containerDetailSelected?.InvNo ?? ""}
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
                            label={t("commandInfo.unno")}
                            name="unno"
                            value={containerDetailSelected?.Status ?? ""}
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
                            label={t("commandInfo.ventilation")}
                            name="ventilation"
                            value={containerDetailSelected?.CLASS ?? ""}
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
                            label={t("commandInfo.unit")}
                            name="unit"
                            value={containerDetailSelected?.UNNO ?? ""}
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
                            label={t("commandInfo.cargoType")}
                            name="cargoType"
                            value={containerDetailSelected?.CARGO_TYPE ?? ""}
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
                            label={t("commandInfo.podFpod")}
                            name="podFpod"
                            value={containerDetailSelected?.FPOD ?? ""}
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
                            label={t("commandInfo.transitMode")}
                            name="transitMode"
                            value={containerDetailSelected?.Transist ?? ""}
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
                            label={t("vehicleInfo.containerReturnLocation")}
                            name="containerReturnLocation"
                            value={containerDetailSelected?.Gate_Plate ?? ""}
                          />
                        </Col>
                      </Row>
                    </Card>
                  </div>
                  <div className="right">
                    <div className="wrapper">
                      <div className="left">
                        <Card className="card" title={t("queryInfo.queryInfo")}>
                          <Row gutter={[12, 12]} className="custom-row">
                            <Col
                              xs={24}
                              sm={12}
                              md={12}
                              lg={12}
                              className="custom-col"
                            >
                              <CInputLabel
                                label={t("queryInfo.pinNumber")}
                                name="pinNumber"
                                value={containerDetailSelected?.PinCode ?? ""}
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
                                label={t("queryInfo.orderNumber")}
                                name="orderNumber"
                                value={containerDetailSelected?.EIRNo ?? ""}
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
                                label={t("queryInfo.containerNumber")}
                                name="containerNumber"
                                value={containerDetailSelected?.CntrClass ?? ""}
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
                                label={t("queryInfo.size")}
                                name="size"
                                value={containerDetailSelected?.LocalSZPT ?? ""}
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
                                label={t("queryInfo.isoSize")}
                                name="isoSize"
                                value={containerDetailSelected?.ISO_SZTP ?? ""}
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
                                label={t("queryInfo.block")}
                                name="block"
                                value={containerDetailSelected?.cBlock ?? ""}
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
                                label={t("queryInfo.bay")}
                                name="bay"
                                value={containerDetailSelected?.cBay ?? ""}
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
                                label={t("queryInfo.row")}
                                name="row"
                                value={containerDetailSelected?.cRow ?? ""}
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
                                label={t("queryInfo.tier")}
                                name="tier"
                                value={containerDetailSelected?.cTier ?? ""}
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
                                label={t("queryInfo.region")}
                                name="region"
                                value={
                                  containerDetailSelected?.RetLocation ?? ""
                                }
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
                                label={t("queryInfo.equipment")}
                                name="equipment"
                                value={containerDetailSelected?.EQU_NO ?? ""}
                              />
                            </Col>
                          </Row>
                        </Card>
                        <Card
                          className="card"
                          style={{ marginTop: "5px" }}
                          title={t("vehicleInfo.vehicleInformation")}
                        >
                          <Row gutter={[12, 12]} className="custom-row">
                            <Col
                              xs={24}
                              sm={12}
                              md={12}
                              lg={12}
                              className="custom-col"
                            >
                              <CInputLabel
                                label={t("vehicleInfo.gatePassNumber")}
                                name={t("vehicleInfo.gatePassNumber")}
                                value={
                                  containerDetailSelected?.Gate_Plate ?? ""
                                }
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
                                label={t("vehicleInfo.chassisType")}
                                name="chassisType"
                                value={containerDetailSelected?.EQU_NO ?? ""}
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
                                label={t("vehicleInfo.driverInformation")}
                                name="driverInformation"
                                value={
                                  containerDetailSelected?.Driver_PhoneNo ?? ""
                                }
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
                                name="phoneNumber"
                                value={
                                  containerDetailSelected?.Driver_PhoneNo ?? ""
                                }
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
                                label={t("vehicleInfo.truckNo")}
                                name="truckNo"
                                value={containerDetailSelected?.TruckNo ?? ""}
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
                                label={t("vehicleInfo.tldk")}
                                name="tldk"
                                value={
                                  containerDetailSelected?.trailer_weight ?? ""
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
                                label={t("vehicleInfo.ttcpDk")}
                                name="ttcpDk"
                                value={
                                  containerDetailSelected?.allowed_trailer_weight ??
                                  ""
                                }
                              />
                            </Col>
                          </Row>
                          <Row gutter={[12, 12]} className="custom-row">
                            <Col
                              xs={24}
                              sm={8}
                              md={8}
                              lg={8}
                              className="custom-col"
                            >
                              <CInputLabel
                                label={t("vehicleInfo.remoocNumber")}
                                name="remoocNumber"
                                value={
                                  containerDetailSelected?.trailers_number ?? ""
                                }
                              />
                            </Col>
                            <Col
                              xs={24}
                              sm={8}
                              md={8}
                              lg={8}
                              className="custom-col"
                            >
                              <CInputLabel
                                label={t("vehicleInfo.remoocWeight")}
                                name="remoocWeight"
                                value={
                                  containerDetailSelected?.romooc_weight ?? ""
                                }
                              />
                            </Col>
                            <Col
                              xs={24}
                              sm={8}
                              md={8}
                              lg={8}
                              className="custom-col"
                            >
                              <CInputLabel
                                label={t("vehicleInfo.ttcpRemooc")}
                                name="ttcpRemooc"
                                value={
                                  containerDetailSelected?.allowed_romooc_weight ??
                                  ""
                                }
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
                                label={t(
                                  "vehicleInfo.tractorRegistrationDeadline"
                                )}
                                name="tractorRegistrationDeadline"
                                value={
                                  containerDetailSelected?.trailer_date ?? ""
                                }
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
                                label={t(
                                  "vehicleInfo.remoocRegistrationDeadline"
                                )}
                                name="remoocRegistrationDeadline"
                                value={
                                  containerDetailSelected?.romooc_date ?? ""
                                }
                              />
                            </Col>
                          </Row>
                        </Card>
                      </div>
                      <div className="right">
                        <Card
                          style={{ height: 130 }}
                          className="card"
                          title={t("containerList.containerList")}
                        >
                          <Row className="custom-row">
                            <Col
                              xs={24}
                              sm={24}
                              md={24}
                              lg={24}
                              className="custom-col"
                            >
                              <Button
                                style={{
                                  width: "80%",
                                  padding: "25px",
                                  margin: "0 auto",
                                  fontWeight: "bold",
                                }}
                                type="primary"
                                onClick={() => setOpenSearchModal(true)}
                                name={t("containerList.label")}
                              >
                                {t("containerList.label")}
                              </Button>
                            </Col>
                          </Row>
                        </Card>
                        <Card className="card" title={t("checkInfo.checkInfo")}>
                          <Row className="custom-row">
                            <Col
                              xs={24}
                              sm={12}
                              md={12}
                              lg={12}
                              className="custom-col"
                            >
                              <CInputLabel
                                label={t("checkInfo.sealNumberHT")}
                                name="checkInfo.sealNumberHT"
                                value={containerDetailSelected?.SealNo ?? ""}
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
                                label={t("checkInfo.sealNumberTT")}
                                name="sealNumberTT"
                                value={containerDetailSelected?.SealNo1 ?? ""}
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
                              <CInputLabel
                                label={t("checkInfo.sealNumberKH")}
                                name="sealNumberKH"
                                value={containerDetailSelected?.SealNo2 ?? ""}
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
                                label={t("checkInfo.containerWeight")}
                                name="containerWeight"
                                value={containerDetailSelected?.CMDWeight ?? ""}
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
                              <CInputLabel
                                label={t("checkInfo.containerStatus")}
                                name="containerStatus"
                                value={containerDetailSelected?.DG_CD ?? ""}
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
                                label={t("checkInfo.containerNotInYard")}
                                name="containerWeight"
                                value={containerDetailSelected?.DG_CD ?? ""}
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
                              <CInputLabel
                                label={t("checkInfo.notes")}
                                name="notes"
                              />
                            </Col>
                            <Col
                              xs={24}
                              sm={12}
                              md={12}
                              lg={12}
                              className="custom-col"
                            >
                              <Checkbox>{t("checkInfo.vgm")}</Checkbox>
                            </Col>
                            <Col
                              xs={24}
                              sm={12}
                              md={12}
                              lg={12}
                              className="custom-col"
                            >
                              <Checkbox>{t("checkInfo.inspection")}</Checkbox>
                            </Col>
                            <Col
                              xs={24}
                              sm={24}
                              md={24}
                              lg={24}
                              className="custom-col"
                            >
                              <Input.TextArea
                                autoSize={{ minRows: 8, maxRows: 8 }}
                                placeholder=""
                              />
                            </Col>
                          </Row>
                        </Card>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <></>
              )}
            </Col>
            {openSearchModal && (
              <Modal
                width="95%"
                style={{ maxWidth: 1000 }}
                title={t("containerList.containerList")}
                open={openSearchModal}
                onCancel={() => setOpenSearchModal(false)}
                footer={null}
                centered
              >
                <Row gutter={[12, 12]}>
                  <Col xs={24} sm={24} md={24} lg={24}>
                    <Input
                      placeholder={t("containerList.placeholder")}
                      value={search}
                      onChange={handleSearch}
                      allowClear
                    />
                  </Col>
                </Row>
                <Row>
                  <Col span={24} style={{ marginTop: "10px" }}>
                    <AgGridComponent
                      rowData={rowDataContainerInOutInfo}
                      columnDefs={columnDefsContainerInOut}
                      gridRef={gridRef2 as React.RefObject<AgGridReact<any>>}
                      rowSelection="single"
                      columnFlex={1}
                      onRowSelected={() => handleRowClick()}
                    />
                    <div className="gate-grid-container">
                      <AgGridComponent
                        rowData={rowDataContainer || []}
                        columnDefs={columnDefsContainer}
                        gridRef={gridRef2 as React.RefObject<AgGridReact<any>>}
                        rowSelection="single"
                        columnFlex={1}
                        onRowSelected={() => handleRowClick()}
                      />
                    </div>
                  </Col>
                </Row>
              </Modal>
            )}
            {openPrintModal && (
              <Modal
                width="95%"
                style={{ maxWidth: 1000 }}
                title={t("print")}
                open={openPrintModal}
                onCancel={() => setOpenPrintModal(false)}
                footer={null}
                centered
              >
                <Row gutter={[12, 12]}>
                  <Col xs={24} sm={12} md={6} lg={4}>
                    <CdatePicker
                      label={t("fromDate")}
                      style={{ width: "100%", height: 36 }}
                    />
                  </Col>
                  <Col xs={24} sm={12} md={6} lg={4}>
                    <CdatePicker
                      label={t("toDate")}
                      style={{ width: "100%", height: 36 }}
                    />
                  </Col>
                  <Col xs={24} sm={12} md={6} lg={4}>
                    <CInputLabel
                      label={t("orderNumber")}
                      name="pinNumber"
                      value={containerDetailSelected?.PinCode ?? ""}
                    />
                  </Col>
                  <Col xs={24} sm={12} md={6} lg={4}>
                    <CInputLabel
                      label={t("containerNumber")}
                      name="orderNumber"
                      value={containerDetailSelected?.EIRNo ?? ""}
                    />
                  </Col>
                  <Col xs={24} sm={24} md={12} lg={8}>
                    <Button
                      className="btn-query"
                      htmlType="submit"
                      style={{
                        padding: "17px",
                        border: "1px solid #EFB008",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        textAlign: "center",
                        color: "#EFB008",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        width: "100%",
                      }}
                    >
                      <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                    </Button>
                  </Col>
                </Row>

                <Divider />

                <Row>
                  <Col span={24}>
                    <div className="gate-grid-container">
                      <AgGridComponent
                        rowData={rowData || []}
                        columnDefs={columnDefs}
                        gridRef={gridRef as React.RefObject<AgGridReact<any>>}
                        maxRowsVisible={10}
                        onSelectionChanged={handleSelectionChanged}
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
                  >
                    Phiếu EIR
                  </Button>
                </div>
              </Modal>
            )}
            {openContainerModal && (
              <Modal
                title={t("containerList.containerInfo")}
                open={openContainerModal}
                onCancel={() => setOpenContainerModal(false)}
                footer={null}
                width="95%"
                style={{ maxWidth: 800 }}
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
                          onClick={() => getDetailCont(containerNo)}
                          style={{
                            padding: "17px",
                            border: "1px solid #EFB008",
                            borderRadius: "4px",
                            fontWeight: "bold",
                            backgroundColor: "white",
                            textAlign: "center",
                            color: "#EFB008",
                            whiteSpace: "nowrap",
                            flexShrink: 0,
                            width: "100%",
                          }}
                        >
                          <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                        </Button>
                      </Col>
                    </Row>

                    <Col span={24}>
                      <Card
                        style={{
                          boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                        }}
                      >
                        <Row gutter={[16, 12]}>
                          <Col span={12}>
                            <Form.Item
                              name="localSztp"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("size")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="status"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("status")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="location"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("yardPosition")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="direction"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("direction")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item name="type" style={{ marginBottom: 0 }}>
                              <CInputLabel label={t("domesticForeign")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="solution"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("fullEmpty")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="solutionIn"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("entrySolution")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="vessel"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("vesselTrip")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="voyage"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("importExportTrip")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="dateIn"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("yardEntryDate")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="dateOut"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("yardExitDate")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="shippingLine"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("carrier")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="weight"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("weight")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="temperature"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("temperature")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="sealNumber"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("sealNumber")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="oversize"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("overSize")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="hazardous"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("dangerous")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="containerCondition"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("containerStatus")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="containerCondition2"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("containerStatus")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="podFpod"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label="POD/FPOD" />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="billOfLading"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("billOfLading")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="bookingNumber"
                              style={{ marginBottom: 0 }}
                            >
                              <CInputLabel label={t("bookingNumber")} />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              name="consignee"
                              style={{ marginBottom: 0 }}
                            >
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
                style={{ maxWidth: 800 }}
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
                          <CInputLabel label={t("truckNumber")} />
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
          </Row>
        </>
      }
    />
  );
}
