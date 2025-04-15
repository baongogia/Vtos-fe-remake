/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
  Button,
  Card,
  Checkbox,
  Col,
  DatePicker,
  Divider,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Tooltip,
} from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useRef, useState } from "react";
import { GiOpenGate } from "react-icons/gi";
import { GoContainer } from "react-icons/go";
import { IoPrintSharp } from "react-icons/io5";
import { SiCcleaner } from "react-icons/si";
import { TbTruckOff } from "react-icons/tb";
import { toast } from "react-toastify";
import LayoutContent from "./../../../../components/layoutContent/index";
import "./style.scss";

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
  // const [openSelectionModal, setOpenSelectionModal] = useState(false);
  // const [selectedContainers, setSelectedContainers] = useState<ContainerInfo[]>([]);
  // const [selectedContainer, setSelectedContainer] = useState<ContainerInfo | null>(null);
  // const [selectedValue, setSelectedValue] = useState("");
  const handleChange = (value: string) => {
    console.log(`selected ${value}`);
    // setSelectedValue(value);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearch(value);

    if (value.trim() === "") {
      gridRef2.current?.api.setFilterModel(null);
    } else {
      gridRef2.current?.api.setFilterModel({
        CntrNo: {
          filterType: "text",
          type: "contains",
          filter: value,
        },
      });
    }
  };

  // const handleSearchDetail = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const value = e.target.value;
  //   setSearch(value);

  //   if (value.trim() === "") {
  //     gridRef2.current?.api.setFilterModel(null);
  //   } else {
  //     gridRef2.current?.api.setFilterModel({
  //       CntrNo: {
  //         filterType: "text",
  //         type: "contains",
  //         filter: value,
  //       },
  //     });
  //   }
  // };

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
  }, [openSearchModal]);

  const options = [
    { value: "Option 1" },
    { value: "Option 2" },
    { value: "Option 3" },
  ];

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
    { headerName: t("queryInfo.containerNumber"), field: "CntrNo", width: 160 },
    { headerName: t("containerList.in/out"), field: "IsInOut", width: 150 },
    { headerName: t("vehicleInfo.truckNo"), field: "TruckNo", width: 120 },
    {
      headerName: t("vehicleInfo.gatePassNumber"),
      field: "Gate_Plate",
      width: 150,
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
      headerName: "Số Lệnh",
      field: "containerNo",
      width: 150,
    },
    {
      headerName: "Số Pin",
      field: "createAt",
      width: 120,
    },
    { headerName: "Số Container", field: "containerNo", width: 160 },
    { headerName: "Hãng tàu", field: "endAt", width: 140 },
    { headerName: "Kích cỡ ISO", field: "isoSize", width: 150 },
    { headerName: "Hướng", field: "cargoType", width: 120 },
    { headerName: "Phương Án", field: "departurePort", width: 150 },
    { headerName: "Vị trí", field: "arrivalPort", width: 100 },
    { headerName: "Time In", field: "containerCount", width: 140 },
    { headerName: "Time Out", field: "containerCount", width: 140 },
  ];

  interface ContainerData {
    size?: string;
    status?: string;
    location?: string;
    direction?: string;
    type?: string;
    solution?: string;
    vessel?: string;
    voyage?: string;
    dateIn?: string;
    dateOut?: string;
    shippingLine?: string;
    weight?: string;
    temperature?: string;
    sealNumber?: string;
    oversize?: string;
    hazardous?: string;
    containerCondition?: string;
    podFpod?: string;
    billOfLading?: string;
    bookingNumber?: string;
    consignee?: string;
    notes?: string;
  }

  const [containerData] = useState<ContainerData>({});
  // const [showSelection, setShowSelection] = useState(false);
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
      toast.error("Vui lòng chọn dòng cần in phiếu vị trí!");
      return;
    }
    toast.success("In phiếu vị trí thành scông!");
  };

  const handlePrintCommand = () => {
    if (selectedRows.length === 0) {
      toast.error("Vui lòng chọn dòng cần in phiếu lệnh!");
      return;
    }
    toast.success("In phiếu EIR thành công!");
  };

  const handleSelectGate = (gate: string) => {
    console.log("gate", gate);
    setSelectedGate(gate);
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
                <Tooltip title="Làm mới">
                  <Button>
                    <SiCcleaner />
                  </Button>
                </Tooltip>
              </li>
              <li key="2">
                <Tooltip title="Mở cổng">
                  <Button>
                    <GiOpenGate />
                  </Button>
                </Tooltip>
              </li>
              <li key="3">
                <Tooltip title="In lại">
                  <Button onClick={() => setOpenPrintModal(true)}>
                    <IoPrintSharp />
                  </Button>
                </Tooltip>
              </li>
              <li key="4">
                <Tooltip title="Truy vấn thông tin container">
                  <Button onClick={() => setOpenContainerModal(true)}>
                    <GoContainer />
                  </Button>
                </Tooltip>
              </li>
              <li key="5">
                <Tooltip title="Thêm blacklist">
                  <Button onClick={() => setOpenBlacklist(true)}>
                    <TbTruckOff />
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
                <span>
                  <ul className="gate-list">
                    <li key="h3">
                      <h3>Chọn cổng</h3>
                    </li>
                    {[
                      "TTP-OUT3",
                      "TTP-OUT2",
                      "TTP-OUT1",
                      "TTP-IN1",
                      "TTP-IN2",
                      "TTP-IN3",
                    ].map((gate) => (
                      <li key={gate}>
                        <Button
                          className={selectedGate === gate ? "selected" : ""}
                          onClick={() => handleSelectGate(gate)}
                        >
                          {gate}
                        </Button>
                      </li>
                    ))}
                  </ul>
                </span>
              </div>
              {selectedGate ? (
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <div className="left">
                    <Card className="card" title={t("commandInfo.commandInfo")}>
                      <Row className="custom-row">
                        <Col span="24" className="custom-col">
                          <label>{t("commandInfo.shipName")}</label>
                          <Input
                            name="shipName"
                            value={containerDetailSelected?.ShipName ?? ""}
                            disabled
                          />
                        </Col>
                      </Row>
                      <Row className="custom-row">
                        <Col span="12" className="custom-col">
                          <label>{t("commandInfo.importExportTrip")}</label>
                          <Input
                            name="importExportTrip"
                            disabled
                            value={
                              containerDetailSelected?.ImVoy
                                ? `${containerDetailSelected?.ImVoy} / ${containerDetailSelected?.ExVoy}`
                                : ""
                            }
                          />
                        </Col>
                        <Col span="6" className="custom-col">
                          <label>{t("commandInfo.carrier")}</label>
                          <Input
                            name="OprID"
                            disabled
                            value={containerDetailSelected?.OprID ?? ""}
                          />
                        </Col>
                        <Col span="6" className="custom-col">
                          <label>{t("commandInfo.cargo")}</label>
                          <Input
                            name="cargo"
                            disabled
                            value={containerDetailSelected?.CARGO_TYPE ?? ""}
                          />
                        </Col>
                      </Row>
                      <Row className="custom-row">
                        <Col span="12" className="custom-col">
                          <label>{t("commandInfo.etb")}</label>
                          <Input
                            name="etb"
                            disabled
                            value={containerDetailSelected?.ETB ?? ""}
                          />
                        </Col>
                        <Col span="12" className="custom-col">
                          <label>{t("commandInfo.etd")}</label>
                          <Input
                            name="etd"
                            disabled
                            value={containerDetailSelected?.ETD ?? ""}
                          />
                        </Col>
                      </Row>
                      <Row className="custom-row">
                        <Col span="24" className="custom-col">
                          <label>{t("commandInfo.consignee")}</label>
                          <Input
                            name="shipperName"
                            disabled
                            value={containerDetailSelected?.SHIPPER_NAME ?? ""}
                          />
                        </Col>
                      </Row>
                      <Row className="custom-row">
                        <Col span="12" className="custom-col">
                          <label>{t("commandInfo.solution")}</label>
                          <Input
                            name="CJModeName"
                            disabled
                            value={containerDetailSelected?.CJModeName ?? ""}
                          />
                        </Col>
                        <Col span="12" className="custom-col">
                          <label>{t("commandInfo.method")}</label>
                          <Input
                            name="DMethod_CD"
                            disabled
                            value={containerDetailSelected?.DMethod_CD ?? ""}
                          />
                        </Col>
                      </Row>
                      <Row className="custom-row">
                        <Col span="12" className="custom-col">
                          <label>{t("commandInfo.orderCreationDate")}</label>
                          <Input name="IssueDate" disabled />
                        </Col>
                        <Col span="12" className="custom-col">
                          <label>{t("commandInfo.orderDeadlineDate")}</label>
                          <Input
                            name="orderDeadlineDate"
                            value={containerDetailSelected?.IssueDate ?? ""}
                            disabled
                          />
                        </Col>
                      </Row>
                      <Row className="custom-row">
                        <Col span="12" className="custom-col">
                          <label>
                            {t("commandInfo.billOfLadingBookingNo")}
                          </label>
                          <Input
                            name="billOfLadingBookingNo"
                            value={containerDetailSelected?.BookingNo ?? ""}
                            disabled
                          />
                        </Col>
                        <Col span="12" className="custom-col">
                          <label>
                            {t("commandInfo.electronicDeadlineDate")}
                          </label>
                          <Input
                            name="electronicDeadlineDate"
                            disabled
                            value={containerDetailSelected?.ExpDate ?? ""}
                          />
                        </Col>
                      </Row>
                      <Row className="custom-row">
                        <Col span="6" className="custom-col">
                          <label>{t("commandInfo.class")}</label>
                          <Input
                            name="class"
                            disabled
                            value={containerDetailSelected?.InvNo ?? ""}
                          />
                        </Col>
                        <Col span="6" className="custom-col">
                          <label>{t("commandInfo.unno")}</label>
                          <Input
                            name="unno"
                            disabled
                            value={containerDetailSelected?.Status ?? ""}
                          />
                        </Col>
                        <Col span="6" className="custom-col">
                          <label>{t("commandInfo.ventilation")}</label>
                          <Input
                            value={containerDetailSelected?.CLASS ?? ""}
                            name="ventilation"
                            disabled
                          />
                        </Col>
                        <Col span="6" className="custom-col">
                          <label>{t("commandInfo.unit")}</label>
                          <Input
                            value={containerDetailSelected?.UNNO ?? ""}
                            name="unit"
                            disabled
                          />
                        </Col>
                      </Row>
                      <Row className="custom-row">
                        <Col span="12" className="custom-col">
                          <label>{t("commandInfo.cargoType")}</label>
                          <Input
                            name="cargoType"
                            disabled
                            value={containerDetailSelected?.CARGO_TYPE ?? ""}
                          />
                        </Col>
                        <Col span="12" className="custom-col">
                          <label>{t("commandInfo.podFpod")}</label>
                          <Input
                            name="podFpod"
                            disabled
                            value={containerDetailSelected?.FPOD ?? ""}
                          />
                        </Col>
                      </Row>
                      <Row className="custom-row">
                        <Col span="12" className="custom-col">
                          <label>{t("commandInfo.transitMode")}</label>
                          <Input
                            name="transitMode"
                            disabled
                            value={containerDetailSelected?.Transist ?? ""}
                          />
                        </Col>
                        <Col span="12" className="custom-col">
                          <label>
                            {t("commandInfo.containerReturnLocation")}
                          </label>
                          <Input
                            name="containerReturnLocation"
                            value={containerDetailSelected?.Gate_Plate ?? ""}
                            disabled
                          />
                        </Col>
                      </Row>
                    </Card>
                  </div>
                  <div className="right">
                    <div className="wrapper">
                      <div className="left">
                        <Card className="card" title={t("queryInfo.queryInfo")}>
                          <Row className="custom-row">
                            <Col span="12" className="custom-col">
                              <label>{t("queryInfo.pinNumber")}</label>
                              <Input
                                name="pinNumber"
                                disabled
                                value={containerDetailSelected?.PinCode ?? ""}
                              />
                            </Col>
                            <Col span="12" className="custom-col">
                              <label>{t("queryInfo.orderNumber")}</label>
                              <Input
                                name="orderNumber"
                                value={containerDetailSelected?.EIRNo ?? ""}
                                disabled
                              />
                            </Col>
                          </Row>
                          <Row className="custom-row">
                            <Col span="12" className="custom-col">
                              <label>{t("queryInfo.containerNumber")}</label>
                              <Input
                                name="containerNumber"
                                value={containerDetailSelected?.CntrClass ?? ""}
                                disabled
                              />
                            </Col>
                            <Col span="6" className="custom-col">
                              <label>{t("queryInfo.size")}</label>
                              <Input
                                name="size"
                                disabled
                                value={containerDetailSelected?.LocalSZPT ?? ""}
                              />
                            </Col>
                            <Col span="6" className="custom-col">
                              <label>{t("queryInfo.isoSize")}</label>
                              <Input
                                name="isoSize"
                                disabled
                                value={containerDetailSelected?.ISO_SZTP ?? ""}
                              />
                            </Col>
                          </Row>
                          <Row className="custom-row">
                            <Col span="6" className="custom-col">
                              <label>{t("queryInfo.block")}</label>
                              <Select
                                onChange={(value) => handleChange(value)}
                                options={options}
                              />
                            </Col>
                            <Col span="6" className="custom-col">
                              <label>{t("queryInfo.bay")}</label>
                              <Select
                                onChange={(value) => handleChange(value)}
                                options={options}
                              />
                            </Col>
                            <Col span="6" className="custom-col">
                              <label>{t("queryInfo.row")}</label>
                              <Select
                                onChange={(value) => handleChange(value)}
                                options={options}
                              />
                            </Col>
                            <Col span="6" className="custom-col">
                              <label>{t("queryInfo.tier")}</label>
                              <Select
                                onChange={(value) => handleChange(value)}
                                options={options}
                              />
                            </Col>
                          </Row>
                          <Row className="custom-row">
                            <Col span="12" className="custom-col">
                              <label>{t("queryInfo.region")}</label>
                              <Select
                                onChange={(value) => handleChange(value)}
                                options={options}
                              />
                            </Col>
                            <Col span="12" className="custom-col">
                              <label>{t("queryInfo.equipment")}</label>
                              <Select
                                onChange={(value) => handleChange(value)}
                                options={options}
                              />
                            </Col>
                          </Row>
                        </Card>
                        <Card
                          className="card"
                          style={{ marginTop: "5px" }}
                          title={t("vehicleInfo.vehicleInformation")}
                        >
                          <Row className="custom-row">
                            <Col span="12" className="custom-col">
                              <label>{t("vehicleInfo.gatePassNumber")}</label>
                              <Input name={t("vehicleInfo.gatePassNumber")} />
                            </Col>
                            <Col span="12" className="custom-col">
                              <label>{t("vehicleInfo.chassisType")}</label>
                              <Select
                                onChange={(value) => handleChange(value)}
                                options={options}
                              />
                            </Col>
                          </Row>
                          <Row className="custom-row">
                            <Col span="12" className="custom-col">
                              <label>
                                {t("vehicleInfo.driverInformation")}
                              </label>
                              <Input name="driverInformation" />
                            </Col>
                            <Col span="12" className="custom-col">
                              <label>{t("vehicleInfo.phoneNumber")}</label>
                              <Input
                                name="phoneNumber"
                                value={
                                  containerDetailSelected?.Driver_PhoneNo ?? ""
                                }
                              />
                            </Col>
                          </Row>
                          <Row className="custom-row">
                            <Col span="12" className="custom-col">
                              <label>{t("vehicleInfo.truckNo")}</label>
                              <Input
                                name="truckNo"
                                value={containerDetailSelected?.TruckNo ?? ""}
                              />
                            </Col>
                            <Col span="6" className="custom-col">
                              <label>{t("vehicleInfo.tldk")}</label>
                              <Input
                                name="tldk"
                                value={
                                  containerDetailSelected?.trailer_weight ?? ""
                                }
                              />
                            </Col>
                            <Col span="6" className="custom-col">
                              <label>{t("vehicleInfo.ttcpDk")}</label>
                              <Input
                                name="ttcpDk"
                                value={
                                  containerDetailSelected?.allowed_trailer_weight ??
                                  ""
                                }
                              />
                            </Col>
                          </Row>
                          <Row className="custom-row">
                            <Col span="8" className="custom-col">
                              <label>{t("vehicleInfo.remoocNumber")}</label>
                              <Input
                                name="remoocNumber"
                                value={
                                  containerDetailSelected?.trailers_number ?? ""
                                }
                              />
                            </Col>
                            <Col span="8" className="custom-col">
                              <label>{t("vehicleInfo.remoocWeight")}</label>
                              <Input
                                name="remoocWeight"
                                value={
                                  containerDetailSelected?.romooc_weight ?? ""
                                }
                              />
                            </Col>
                            <Col span="8" className="custom-col">
                              <label>{t("vehicleInfo.ttcpRemooc")}</label>
                              <Input
                                name="ttcpRemooc"
                                value={
                                  containerDetailSelected?.allowed_romooc_weight ??
                                  ""
                                }
                              />
                            </Col>
                          </Row>
                          <Row className="custom-row">
                            <Col span="12" className="custom-col">
                              <label>
                                {t("vehicleInfo.tractorRegistrationDeadline")}
                              </label>
                              <Input
                                name="tractorRegistrationDeadline"
                                value={
                                  containerDetailSelected?.trailer_date ?? ""
                                }
                                disabled
                              />
                            </Col>
                            <Col span="12" className="custom-col">
                              <label>
                                {t("vehicleInfo.remoocRegistrationDeadline")}
                              </label>
                              <Input
                                name="remoocRegistrationDeadline"
                                value={
                                  containerDetailSelected?.romooc_date ?? ""
                                }
                                disabled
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
                            <Col span="24" className="custom-col">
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
                            <Col span="12" className="custom-col">
                              <label>{t("checkInfo.sealNumberHT")}</label>
                              <Input
                                name="checkInfo.sealNumberHT"
                                value={containerDetailSelected?.SealNo ?? ""}
                              />
                            </Col>
                            <Col span="12" className="custom-col">
                              <label>{t("checkInfo.sealNumberTT")}</label>
                              <Input
                                name="sealNumberTT"
                                disabled
                                value={containerDetailSelected?.SealNo1 ?? ""}
                              />
                            </Col>
                          </Row>
                          <Row className="custom-row">
                            <Col span="12" className="custom-col">
                              <label>{t("checkInfo.sealNumberKH")}</label>
                              <Input
                                name="sealNumberKH"
                                value={containerDetailSelected?.SealNo2 ?? ""}
                              />
                            </Col>
                            <Col span="12" className="custom-col">
                              <label>{t("checkInfo.containerWeight")}</label>
                              <Input
                                name="containerWeight"
                                value={containerDetailSelected?.CMDWeight ?? ""}
                                disabled
                              />
                            </Col>
                          </Row>
                          <Row className="custom-row">
                            <Col span="12" className="custom-col">
                              <label>{t("checkInfo.containerStatus")}</label>
                              <Input
                                name="containerStatus"
                                value={containerDetailSelected?.DG_CD ?? ""}
                              />
                            </Col>
                            <Col span="12" className="custom-col">
                              <label>{t("checkInfo.containerNotInYard")}</label>
                              <Input
                                name="containerWeight"
                                value={containerDetailSelected?.DG_CD ?? ""}
                                disabled
                              />
                            </Col>
                          </Row>
                          <Row className="custom-row">
                            <Col span={24} className="custom-col">
                              <label>{t("checkInfo.notes")}</label>
                            </Col>
                            <Col span={12} className="custom-col">
                              <Checkbox>{t("checkInfo.vgm")}</Checkbox>
                            </Col>
                            <Col span={12} className="custom-col">
                              <Checkbox>{t("checkInfo.inspection")}</Checkbox>
                            </Col>
                            <Col span={24} className="custom-col">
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
                width={1400}
                title={t("containerList.containerList")}
                open={openSearchModal}
                onCancel={() => setOpenSearchModal(false)}
                footer={null}
              >
                <Row>
                  <Col span={24}>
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
                      rowData={rowDataContainer || []}
                      columnDefs={columnDefsContainer}
                      gridRef={gridRef2 as React.RefObject<AgGridReact<any>>}
                      rowSelection="single"
                      onRowSelected={() => handleRowClick()}
                    />
                  </Col>
                </Row>
              </Modal>
            )}

            {/* {openSelectionModal && (
        <Modal
          title={t("containerList.chooseContainer")}
          open={openSelectionModal}
          onCancel={() => setOpenSelectionModal(false)}
          footer={null}
          width={1400}
        >
          <Row>
            <Col span={24} style={{marginTop: "10px"}}>
              <AgGridComponent
                rowData={rowDataContainerDetail || []}
                columnDefs={columnDefsContainerDetail}
                gridRef={gridRef3 as React.RefObject<AgGridReact<any>>}
                rowSelection="single"
                onRowDoubleClicked={handleRowClick}
              />
            </Col>
          </Row>
        </Modal>
      )} */}
            {openPrintModal && (
              <Modal
                width={1400}
                title={t("print")}
                open={openPrintModal}
                onCancel={() => setOpenPrintModal(false)}
                footer={null}
              >
                <Row
                  gutter={16}
                  style={{
                    marginBottom: 16,
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <Col
                    span={4}
                    style={{
                      marginRight: 15,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "flex-start",
                      flexDirection: "column",
                    }}
                  >
                    <label>Từ ngày</label>
                    <DatePicker style={{ width: 150 }} />
                  </Col>
                  <Col
                    span={4}
                    style={{
                      marginRight: 15,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "flex-start",
                      flexDirection: "column",
                    }}
                  >
                    <label>Đến ngày</label>
                    <DatePicker style={{ width: 150 }} />
                  </Col>
                  <Col
                    span={4}
                    style={{
                      marginRight: 15,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "flex-start",
                      flexDirection: "column",
                    }}
                  >
                    <label>Tìm theo số lệnh</label>
                    <Input placeholder="Nhập số lệnh" style={{ width: 150 }} />
                  </Col>
                  <Col
                    span={4}
                    style={{
                      marginRight: 15,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "flex-start",
                      flexDirection: "column",
                    }}
                  >
                    <label>Tìm theo Container</label>
                    <Input
                      placeholder="Nhập số container"
                      style={{ width: 150 }}
                    />
                  </Col>
                  <Col
                    span={2}
                    style={{ display: "flex", justifyContent: "center" }}
                  >
                    <Divider type="vertical" style={{ height: "27px" }} />
                  </Col>
                  <Col
                    span={4}
                    style={{
                      marginRight: 15,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "flex-start",
                      flexDirection: "column",
                    }}
                  >
                    <Button type="primary">Nạp dữ liệu</Button>
                  </Col>
                </Row>

                <Divider />

                <Row>
                  <Col span={24}>
                    <AgGridComponent
                      rowData={rowData || []}
                      columnDefs={columnDefs}
                      gridRef={gridRef as React.RefObject<AgGridReact<any>>}
                      maxRowsVisible={10}
                      onSelectionChanged={handleSelectionChanged}
                    />
                  </Col>
                </Row>

                <div
                  style={{
                    marginTop: 15,
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "8px",
                    alignItems: "center",
                  }}
                >
                  <Button type="primary" onClick={handlePrintLocation}>
                    Phiếu vị trí
                  </Button>
                  <Button type="primary" onClick={handlePrintCommand}>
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
                width={800}
              >
                <Row gutter={16}>
                  <Col span={24}>
                    <Input
                      placeholder={t("containerList.containerPlaceholder")}
                    />
                  </Col>

                  <Col span={24}>
                    <Card>
                      <Row gutter={16}>
                        <Col span={12}>
                          <label>Kích cỡ</label>
                          <Input value={containerData?.size} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Trạng thái</label>
                          <Input value={containerData?.status} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Vị trí bãi</label>
                          <Input value={containerData?.location} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Hướng</label>
                          <Input value={containerData?.direction} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Nội/ngoại</label>
                          <Input value={containerData?.type} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Hàng/rỗng</label>
                          <Input value={containerData?.solution} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Phương án vào</label>
                          <Input value={containerData?.solution} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Tàu chuyến</label>
                          <Input value={containerData?.vessel} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Chuyến nhập/xuất</label>
                          <Input value={containerData?.voyage} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Ngày vào bãi</label>
                          <Input value={containerData?.dateIn} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Ngày ra bãi</label>
                          <Input value={containerData?.dateOut} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Hãng tàu</label>
                          <Input value={containerData?.shippingLine} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Trọng lượng</label>
                          <Input value={containerData?.weight} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Nhiệt độ</label>
                          <Input value={containerData?.temperature} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Số niêm chì</label>
                          <Input value={containerData?.sealNumber} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Quá khổ</label>
                          <Input value={containerData?.oversize} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Nguy hiểm</label>
                          <Input value={containerData?.hazardous} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Tình trạng Cont</label>
                          <Input
                            value={containerData?.containerCondition}
                            disabled
                          />
                        </Col>
                        <Col span={12}>
                          <label>POD/FPOD</label>
                          <Input value={containerData?.podFpod} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Số vận đơn</label>
                          <Input value={containerData?.billOfLading} disabled />
                        </Col>
                        <Col span={12}>
                          <label>Số Booking</label>
                          <Input
                            value={containerData?.bookingNumber}
                            disabled
                          />
                        </Col>
                        <Col span={12}>
                          <label>Chủ hàng</label>
                          <Input value={containerData?.consignee} disabled />
                        </Col>
                        <Col span={24}>
                          <label>Ghi chú</label>
                          <Input.TextArea
                            value={containerData?.notes}
                            disabled
                          />
                        </Col>
                      </Row>
                    </Card>
                  </Col>
                </Row>
              </Modal>
            )}
            {openBlacklistModal && (
              <Modal
                title={t("blacklist.title")}
                open={openBlacklistModal}
                onCancel={() => setOpenBlacklist(false)}
                footer={null}
                width={800}
              >
                <Card>
                  <Form form={form} layout="vertical">
                    <Row gutter={16}>
                      <Col span={24}>
                        <Form.Item
                          label="Số xe"
                          name="containerNo"
                          rules={[
                            { required: true, message: "Vui lòng nhập số xe!" },
                          ]}
                        >
                          <Input placeholder="Nhập số xe..." />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          label="Lý do"
                          name="reason"
                          rules={[
                            { required: true, message: "Vui lòng nhập lý do!" },
                          ]}
                        >
                          <Input.TextArea placeholder="Nhập lý do..." />
                        </Form.Item>
                      </Col>
                    </Row>
                    <Divider />
                    <Button type="primary" onClick={handleSubmit}>
                      Thêm
                    </Button>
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
