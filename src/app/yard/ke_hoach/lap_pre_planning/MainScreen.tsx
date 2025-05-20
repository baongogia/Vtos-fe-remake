/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Form, Modal, Segmented, Switch } from "antd";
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
import "./index.scss";
import ColorPicker, { Color } from "antd/lib/color-picker";
import { toast } from "react-toastify";
import {
  getBlNo,
  getBlockPreplan,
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
} from "@/services/yard/api";
import ChooseBarge, { SelectBarge } from "./chooseBarge";

export interface BlockPreplanView {
  seq: number; // Thứ tự
  block: string; // Block
  cBay: string; // Bay
  cRow: string; // Row
  color: string; // Màu
  size: string; // Kích cỡ
  hcCHK: string;
  type: string;
  fullEmpty: string;
  shipID: string;
  cargoType: string;
  blNo: string; // Số vận đơn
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
  const [color, setColor] = useState<Color>(); // Màu mặc định
  // Tính toán màu nền từ giá trị của ColorPicker
  const bgColor = useMemo<string>(
    () =>
      typeof color === "string" ? color : color?.toHexString() || "#ffffff",
    [color]
  );

  // CSS cho nút
  const imgStyle: React.CSSProperties = {
    backgroundColor: bgColor,
    borderRadius: "4px",
    padding: "5px",
  };
  const [isModalVisibleSetupSEQ, setIsModalVisibleSetupSEQ] = useState(false); // Hiển thị Modal SetupSEQ
  useState(false); // Hiển thị Modal Chọn Sà lan
  const [size, setSize] = useState<"20" | "40" | "45" | "48">("20");
  const [isOverlayVisible, setIsOverlayVisible] = useState(false); // Trạng thái hiển thị overlay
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
  const [YpHno, setYpHno] = useState<LayoutData[]>([]);
  const [YpVno, setYpVno] = useState<LayoutData[]>([]);

  const fetchLayout = useCallback(async () => {
    try {
      const response = await getLayoutPrePlanning();
      const data = response.data.data;
      setYpHno(data);
      setYpVno(data);
    } catch (error: any) {
      toast.error(error.response.message || "Error fetching data");
    }
  }, []);

  // const YP_HNO = YpHno.filter((item) => item.bno2).map((item) => ({
  //   id: item.idHno,
  //   BLOCK: item.block,
  //   BNO2: item.bno2,
  // }));

  // const YP_VNO = YpVno.filter((item) => item.rno).map((item) => ({
  //   id: item.idVno,
  //   BLOCK: item.block,
  //   RNO: item.rno,
  // }));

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

        const resBlNo = await getBlNo(bargeCD, bargeYear, bargeVoy);
        setBlNo(resBlNo.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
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
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  const fetchDataStatistic = useCallback(
    async (shipCD: string, status: string, size: string) => {
      try {
        const resBlockPreplan = await getStatistic(shipCD, status, size);
        setRowDataBlockPreplan(resBlockPreplan.data);
        return resBlockPreplan.data;
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  useEffect(() => {
    fetchSelection(bargeCD, bargeYear, bargeVoy, vesselCode);
    fetchLayout();
  }, [
    fetchLayout,
    bargeCD,
    bargeYear,
    bargeVoy,
    vesselCode,
    fetchSelection,
    fetchDataBlockPreView,
  ]);

  const onFinish = async (values: FormValues) => {
    if (isOverlayVisible === true) {
      fetchDataBlockPreView(vesselBlockPreplan, classBlockPreplan);
    } else {
      try {
        const result = await fetchDataStatistic(values.shipCD, feStatus, size);
        form.setFieldsValue({ qty: result });
        console.log("Result:", result);
      } catch (error) {
        console.error("Failed to fetch statistic:", error);
      }
    }
  };

  const onRowSelect = async () => {
    const selectedRows = gridRefBlockPreplan.current?.api.getSelectedRows();
    if (!selectedRows || selectedRows.length === 0) {
      toast.warning("No row selected.");
      return;
    }

    const rowData = selectedRows[0];
    const block = rowData.block;
    const cbay = rowData.cbay;
    const seq = rowData.seq;

    try {
      const responseShipSchedule = await getPreBlockSetupSeq(block, cbay, seq);
      // const detailData = Array.isArray(responseShipSchedule.data.data) ? responseShipSchedule.data.data : [];
      setRowDataSequence(responseShipSchedule.data);
    } catch (error: any) {
      console.error("Error fetching ship schedule:", error);
      toast.error("Unable to fetch ship schedule data.");
    }
  };

  const [columnDefsBlockPreplan] = useState<ColDef[]>([
    { field: "seq", headerName: t("seq"), editable: false },
    { field: "block", headerName: t("block"), editable: false },
    { field: "cbay", headerName: t("cBay"), editable: false },
    { field: "crow", headerName: t("cRow"), editable: false },
    {
      headerName: t("color"),
      field: "color",
      cellStyle: (params: { value: string }) => ({
        backgroundColor: "#" + params.value,
        color: "#FFFFFF",
      }),
    },
    { field: "sz", headerName: t("size"), editable: false },
    { field: "hcChk", headerName: t("hcCHK"), editable: false },
    { field: "tp", headerName: t("type"), editable: false },
    { field: "fe", headerName: t("fullEmpty"), editable: false },
    { field: "shipID", headerName: t("shipID"), editable: false }, //
    { field: "cargoType", headerName: t("cargoType"), editable: false },
    { field: "blNo", headerName: t("blNo"), editable: false },
    { field: "cntrCond", headerName: t("ctnCondition"), editable: false },
    { field: "ptnrCode", headerName: t("ptnrCode"), editable: false },
    { field: "slotStacking", headerName: t("slotStacking"), editable: false },
    { field: "planed", headerName: t("planed"), editable: false },
  ]);

  const [columnDefsSequence] = useState<ColDef[]>([
    { field: "cbay", headerName: t("cBay"), editable: false },
    { field: "equSeq", headerName: t("seq"), editable: false },
  ]);

  // const onChangeRadio = (e: RadioChangeEvent) => {
  //     setValue(e.target.value);
  // };

  const onChange = (checked: boolean) => {
    console.log(`switch to ${checked}`);
  };

  // Modal Setup SEQ
  const showModalSetupSEQ = useCallback(() => {
    setIsModalVisibleSetupSEQ(true);
  }, []);

  const handleModalCancelSetupSEQ = useCallback(() => {
    // Xử lý khi nhấn Cancel trên Modal
    setIsModalVisibleSetupSEQ(false); // Đóng modal
  }, []);

  // Select Barge
  const handleSelectShip = (selectedShip: SelectBarge) => {
    if (selectedShip && selectedShip.shipCD) {
      // form.setFieldsValue({ shipKey: selectedShip.shipCD });
      setBargeCD(selectedShip.shipCD);
      setBargeYear(selectedShip.shipYear);
      setBargeVoy(selectedShip.shipVoy);
    } else {
      toast.warning(mes("warning.selectShipFirst"));
    }
  };
  //dòng
  const YP_HNO = [
    { id: "283A69F6-2467-40BC-B201-5A951511476F", BLOCK: "B2", BNO2: "01" },
    { id: "305DA644-A3B0-4D92-9C7B-05EA79598A4A", BLOCK: "B2", BNO2: "03" },
    { id: "2878DF46-EEB7-4D60-BC5B-AB332E675E3F", BLOCK: "B2", BNO2: "05" },
    { id: "3783ED12-1ED5-4976-AC6C-FEFB8DC668EB", BLOCK: "B2", BNO2: "07" },
    { id: "7EE4C6FB-D27D-4021-B0CB-3CE290BCBE62", BLOCK: "B2", BNO2: "09" },
    { id: "1437D2F0-6CE7-4BD4-8B3E-4C5A7A94C5CD", BLOCK: "B2", BNO2: "11" },
    { id: "2830262F-AC36-4F44-84DF-EE5CE5268AE3", BLOCK: "B2", BNO2: "13" },
    { id: "435455AD-FAF3-4DDD-91BF-F0E8C6E01F95", BLOCK: "B2", BNO2: "15" },
    { id: "F935A493-91DD-497D-B31E-329B506190D4", BLOCK: "B2", BNO2: "17" },
    { id: "863D4744-6A14-4D14-A5D2-77CFD29D6D4A", BLOCK: "B2", BNO2: "19" },
    { id: "3DBDE8B5-E2D7-4FF8-9F57-0534C390D521", BLOCK: "B2", BNO2: "21" },
    { id: "A73D5D13-CBC3-4A51-A476-2E8350A94FD1", BLOCK: "B2", BNO2: "23" },
    { id: "C9914E82-9C3F-4112-A321-C7C11588C70A", BLOCK: "B2", BNO2: "25" },
    { id: "2099AF22-63BE-44B2-8E3C-DBD4B234F192", BLOCK: "B2", BNO2: "27" },
    { id: "7F67475A-75AB-42F3-9BFD-8E2583D71BA0", BLOCK: "B2", BNO2: "29" },
    { id: "EB698E8C-5813-4B17-89C5-0D906E632124", BLOCK: "B2", BNO2: "31" },
    { id: "777F8A4A-EFB0-4454-BA5F-B23ABA7687FB", BLOCK: "B2", BNO2: "33" },
    { id: "0D7F4E7C-2349-4F11-BE54-3E4A86147B25", BLOCK: "B2", BNO2: "35" },
    { id: "A182E4E0-CD29-4D29-B164-737F87DAC0B1", BLOCK: "B2", BNO2: "37" },
    { id: "16C30DD9-6752-43A6-898B-FE5467E4D014", BLOCK: "B2", BNO2: "39" },
    // New items for BLOCK A3
    { id: "DDAA91C5-CA4B-4E20-8D9F-2E5E53BF2370", BLOCK: "A3", BNO2: "01" },
    { id: "292F89D0-F239-438E-AB1A-ABC04654A4F6", BLOCK: "A3", BNO2: "03" },
    { id: "06327A3C-19C3-447A-ACC8-0B9FCF2FB1F5", BLOCK: "A3", BNO2: "05" },
    { id: "E6458A3B-594D-42EB-9652-43BC1BBD40F3", BLOCK: "A3", BNO2: "07" },
    { id: "ECF52C11-E4A3-46C7-B741-58AE1F8EFF83", BLOCK: "A3", BNO2: "09" },
    { id: "5728F461-DF20-451C-B5EF-71D3F90E4140", BLOCK: "A3", BNO2: "11" },
    { id: "94ABD402-8B9C-417A-9312-A0E9A31D467B", BLOCK: "A3", BNO2: "13" },
    { id: "A12AC809-D349-4202-B71C-AEA0C8D9184F", BLOCK: "A3", BNO2: "15" },
    { id: "8C7CE9D4-6F5C-4135-8854-9AAA23EABFEB", BLOCK: "A3", BNO2: "17" },
    { id: "417A6E80-3C5B-48C4-A498-C1695324A8DE", BLOCK: "A3", BNO2: "19" },
    { id: "80142019-204A-48B4-ADE6-369E65F91CCB", BLOCK: "A3", BNO2: "21" },
    { id: "CE4270A2-E6D3-4895-B492-5779D3E97431", BLOCK: "A3", BNO2: "23" },
    { id: "5684D6AD-63A6-4D3D-A976-6F22FD09CD27", BLOCK: "A3", BNO2: "25" },
    { id: "8D972796-8F34-4D76-8F71-C359541C2BB8", BLOCK: "A3", BNO2: "27" },
    { id: "1A2B3C4D-5678-1234-89AB-CDEF45678901", BLOCK: "A3", BNO2: "29" },
    { id: "2B3C4D5E-6789-2345-90BC-DEF123450202", BLOCK: "A3", BNO2: "31" },
    { id: "3C4D5E6F-7890-3456-01CD-EF234560303", BLOCK: "A3", BNO2: "33" },
    { id: "4D5E6F7G-8901-4567-12DE-F34567040404", BLOCK: "A3", BNO2: "35" },
  ];

  //cột
  const YP_VNO = [
    { id: "5C7C96C8-E807-4BC0-ABE6-51511F6AA8BA", BLOCK: "B2", RNO: "01" },
    { id: "EF054E14-D98E-48E3-82DC-894CB96E16C5", BLOCK: "B2", RNO: "02" },
    { id: "D87103CF-A270-4124-9EBE-D8CB00F52BE0", BLOCK: "B2", RNO: "03" },
    { id: "B6F172F6-14F7-4BAF-AA91-58E5D0A4D206", BLOCK: "B2", RNO: "04" },
    { id: "BC6B4678-BCA2-424B-B2EC-3469C30422D1", BLOCK: "B2", RNO: "05" },
    // New items for BLOCK B3
    { id: "FCB80F6F-D6B3-400D-BD22-74A69ED4E438", BLOCK: "A3", RNO: "01" },
    { id: "35D0372D-713A-4C17-8749-EA54C818E368", BLOCK: "A3", RNO: "02" },
    { id: "9F85EC12-4F54-4BBC-83A4-38C6A44E9C03", BLOCK: "A3", RNO: "03" },
    { id: "1BBE5E55-098C-4400-A1AD-7C7439E5035A", BLOCK: "A3", RNO: "04" },
    { id: "0CB92A5E-483F-407F-9C38-6EF8948834C7", BLOCK: "A3", RNO: "05" },
  ];
  const [YP_PREPLAN, setYP_PREPLAN] = useState<any[]>([
    {
      id: "6D805E8E-69FA-4D1B-9143-1B098D14DBF4",
      BLOCK: "A3",
      CBAY: "01",
      CROW: "01",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "1EA21DF1-A4E3-4A7F-91DF-84CCAB92DF8B",
      BLOCK: "A3",
      CBAY: "01",
      CROW: "02",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "3DF7DA70-53D2-4010-9897-1B276E4850C0",
      BLOCK: "A3",
      CBAY: "01",
      CROW: "03",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "5203F098-0FD4-42D4-BD01-F738557A3116",
      BLOCK: "A3",
      CBAY: "01",
      CROW: "04",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "C86A73CE-3B95-44E7-8028-4CDDA1360D6B",
      BLOCK: "A3",
      CBAY: "01",
      CROW: "05",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "DCE25134-0443-482D-9E9F-F5B359C15282",
      BLOCK: "A3",
      CBAY: "03",
      CROW: "01",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "56F4DFA3-448C-4072-B974-B834AAC0EA8D",
      BLOCK: "A3",
      CBAY: "03",
      CROW: "02",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "8D91502E-B003-4DDF-A4C9-62EF3CF355A9",
      BLOCK: "A3",
      CBAY: "03",
      CROW: "03",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "0C7C00E9-B61A-4C28-A62D-B147F01A0449",
      BLOCK: "A3",
      CBAY: "03",
      CROW: "04",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "6D679154-DA2E-4268-BF5C-1B48739BEF53",
      BLOCK: "A3",
      CBAY: "03",
      CROW: "05",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "BDC4E928-0FEA-4A4F-B157-DE17731AC737",
      BLOCK: "A3",
      CBAY: "05",
      CROW: "01",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "7CF7BAC6-27CA-47C8-B399-144D387B6DEE",
      BLOCK: "A3",
      CBAY: "05",
      CROW: "02",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "7800BFD7-D464-4483-B612-FCB6769114BA",
      BLOCK: "A3",
      CBAY: "05",
      CROW: "03",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "43E658A3-6C73-4E4B-B1B4-F3A552B4DE7C",
      BLOCK: "A3",
      CBAY: "05",
      CROW: "04",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "D566387A-2AD4-4B51-97CF-E162AD2BE728",
      BLOCK: "A3",
      CBAY: "05",
      CROW: "05",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "17376EEF-95EC-4790-9D26-9F1485303AD5",
      BLOCK: "A3",
      CBAY: "07",
      CROW: "01",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "9314CF8A-32E0-491B-BBB5-6EE8AE88A64C",
      BLOCK: "A3",
      CBAY: "07",
      CROW: "02",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "C28B485F-6117-462F-8B80-168F88377988",
      BLOCK: "A3",
      CBAY: "07",
      CROW: "03",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "876A5E2A-6D0B-47B8-8625-61F134256F6E",
      BLOCK: "A3",
      CBAY: "07",
      CROW: "04",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "2E72E6A3-44FB-4A42-A785-01350A400AB8",
      BLOCK: "A3",
      CBAY: "07",
      CROW: "05",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
  ]);

  //   const blocks = [
  //     { name: "A0", rows: 5, tiers: 3 },
  //     { name: "A1", rows: 3, tiers: 3 },
  //     { name: "A2", rows: 4, tiers: 4 },
  //     { name: "A3", rows: 4, tiers: 5 },
  //   ];
  const blockNames = Array.from(new Set(YP_HNO.map((item) => item.BLOCK)));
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
  const renderBlock = (blockName: any) => {
    // Lấy dữ liệu liên quan đến block từ YP_HNO và YP_VNO
    const rows = YP_HNO.filter((item) => item.BLOCK === blockName);
    const tiers = YP_VNO.filter((item) => item.BLOCK === blockName);
    const preplanData = YP_PREPLAN.filter((item) => item.BLOCK === blockName);
    const handleMouseDown = (blockName: string, row: string, tier: string) => {
      setIsDragging(true);
      setSelectionArea({
        blockName,
        startRow: row,
        endRow: row,
        startTier: tier,
        endTier: tier,
      });
    };

    const handleMouseMove = (blockName: string, row: string, tier: string) => {
      if (!isDragging || selectionArea.blockName !== blockName) return;

      setSelectionArea((prev) => ({
        ...prev,
        endRow: row,
        endTier: tier,
      }));
    };

    const handleMouseUp = () => {
      if (!isDragging) return;

      const { blockName, startRow, endRow, startTier, endTier } = selectionArea;

      if (blockName && startRow && endRow && startTier && endTier) {
        const selectedRows = rows
          .filter(
            (row) =>
              row.BLOCK === blockName &&
              parseInt(row.BNO2) >= parseInt(startRow) &&
              parseInt(row.BNO2) <= parseInt(endRow)
          )
          .map((row) => row.BNO2);

        const selectedTiers = tiers
          .filter(
            (tier) =>
              tier.BLOCK === blockName &&
              parseInt(tier.RNO) >= parseInt(startTier) &&
              parseInt(tier.RNO) <= parseInt(endTier)
          )
          .map((tier) => tier.RNO);

        // Cập nhật YP_PREPLAN
        const updatedPreplan = [...YP_PREPLAN];

        selectedRows.forEach((row) => {
          selectedTiers.forEach((tier) => {
            updatedPreplan.push({
              BLOCK: blockName,
              CBAY: row,
              CROW: tier,
              COLOR: bgColor.startsWith("#") ? bgColor : `#${bgColor}`,
              SZ: "20", // Kích thước mặc định hoặc theo logic của bạn
            });
          });
        });

        setYP_PREPLAN(updatedPreplan);
      }

      // Reset trạng thái kéo
      setIsDragging(false);
      setSelectionArea({
        blockName: null,
        startRow: null,
        endRow: null,
        startTier: null,
        endTier: null,
      });
    };

    return (
      <div
        key={blockName}
        style={{ margin: "20px 0", display: "flex", gap: "12px" }}
        onMouseUp={handleMouseUp} // Gắn sự kiện thả chuột
      >
        {/* Tên Block */}
        <div
          style={{
            fontWeight: "bold",
            textAlign: "center",
            marginBottom: "10px",
          }}
        >
          <h1>{blockName}</h1>
        </div>

        {/* Container tổng */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          {/* Lưới chính và Trục Y */}
          <div style={{ display: "flex" }}>
            {/* Trục Y (Tier) */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginRight: "5px",
                gap: "2px",
              }}
            >
              {tiers.map((tier, tierIndex) => (
                <div
                  key={`tier-${tierIndex}`}
                  style={{
                    height: "40px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "bold",
                  }}
                >
                  {tier.RNO} {/* Số thứ tự của Tier */}
                </div>
              ))}
            </div>

            {/* Lưới chính */}
            <div>
              {/* Lưới (rows x tiers) */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${rows.length}, 40px)`,
                  gridTemplateRows: `repeat(${tiers.length}, 40px)`,
                  gap: "2px",
                }}
              >
                {tiers.map((tier) =>
                  rows.map((row) => {
                    // Tìm dữ liệu COLOR từ YP_PREPLAN
                    const cellData = preplanData.find(
                      (item) => item.CBAY === row.BNO2 && item.CROW === tier.RNO
                    );
                    const isSelected =
                      selectionArea.blockName === blockName &&
                      selectionArea.startRow &&
                      selectionArea.endRow &&
                      selectionArea.startTier &&
                      selectionArea.endTier &&
                      parseInt(row.BNO2) >= parseInt(selectionArea.startRow) &&
                      parseInt(row.BNO2) <= parseInt(selectionArea.endRow) &&
                      parseInt(tier.RNO) >= parseInt(selectionArea.startTier) &&
                      parseInt(tier.RNO) <= parseInt(selectionArea.endTier);

                    return (
                      <div
                        key={`cell-${row.BNO2}-${tier.RNO}`}
                        className={`grid-cell ${
                          isSelected ? "selected-cell" : ""
                        }`}
                        style={{
                          width: "40px",
                          height: "40px",
                          border: "1px solid black",
                          backgroundColor: cellData
                            ? cellData.COLOR
                            : isSelected
                            ? "rgba(0, 123, 255, 0.3)" // Màu vùng quét
                            : "#FFF",
                        }}
                        onMouseDown={() =>
                          handleMouseDown(blockName, row.BNO2, tier.RNO)
                        } // Bắt đầu kéo
                        onMouseMove={() =>
                          handleMouseMove(blockName, row.BNO2, tier.RNO)
                        } // Kéo qua ô
                      >
                        {cellData && cellData.SZ !== "20" ? cellData.SZ : ""}{" "}
                        {/* Hiển thị SZ nếu không phải "20" */}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Trục X (Row) nằm dưới */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${rows.length}, 42px)`,
                  marginTop: "5px",
                }}
              >
                {rows.map((row, rowIndex) => (
                  <div
                    key={`row-label-${rowIndex}`}
                    style={{
                      width: "40px",
                      height: "20px",
                      textAlign: "center",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: "bold",
                    }}
                  >
                    {row.BNO2} {/* Hiển thị giá trị BNO2 */}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <>
      <div className="mainScreen-area">
        <div style={{ width: "20%", gap: "12px" }}>
          <Form form={form} layout="vertical" onFinish={onFinish}>
            <div className="filter-container">
              <div className="setting-form" style={{ padding: "10px 12px" }}>
                <div className="row-action">
                  <div className="design-area">
                    <div style={{ padding: "0px" }}>
                      <Form.Item name="profile">
                        <Image
                          quality={100}
                          width={20}
                          height={20}
                          src="/assets/image/action/tsContextHelp.png"
                          alt="qq"
                        />
                      </Form.Item>
                    </div>
                    <div style={{ padding: "0px" }}>
                      <Form.Item name="color">
                        <ColorPicker value={color} onChange={setColor}>
                          <Image
                            quality={100}
                            width={30}
                            height={30}
                            src="/assets/image/action/tsColor.png"
                            alt="color-icon"
                            style={imgStyle} // Thay đổi màu nền của nút
                          />
                        </ColorPicker>
                      </Form.Item>
                    </div>
                  </div>

                  <div>
                    <ChooseBarge onSelectShip={handleSelectShip} />
                  </div>
                </div>
              </div>

              <div className="setting-form">
                <h4>Setting</h4>
                <div className="row-group">
                  <Form.Item name="shipCD" style={{ width: "50%" }}>
                    <Cselect
                      label={t("vesselCode")}
                      style={{ height: "36px" }}
                      showSearch
                      allowClear
                      options={[
                        { key: "0", value: null, label: "*" },
                        ...vessel.map((vessel, index) => {
                          return {
                            key: `${vessel}-${index}`,
                            value: vessel,
                            label: vessel,
                          };
                        }),
                      ]}
                      onChange={(value) => {
                        setVesselCode(value);
                      }}
                      disabled={lockField.isLockVessel === true ? false : true}
                    />
                  </Form.Item>
                  <Form.Item name="oprCD" style={{ width: "50%" }}>
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("operator")}`}
                      allowClear
                      options={[
                        { key: "0", value: null, label: "*" },
                        ...distinctOpr.map((opr, index) => {
                          return {
                            key: `${opr}-${index}`,
                            value: opr,
                            label: opr,
                          };
                        }),
                      ]}
                      disabled={lockField.isLockOpr === true ? false : true}
                    />
                  </Form.Item>
                </div>
                <div className="row-group">
                  <Form.Item name="blNo" style={{ width: "50%" }}>
                    <Cselect
                      label={t("blNo")}
                      style={{ height: "36px" }}
                      showSearch
                      allowClear
                      options={[
                        { key: "0", value: null, label: "*" },
                        ...blNo.map((blNo, index) => {
                          return {
                            key: `${blNo}-${index}`,
                            value: blNo,
                            label: blNo,
                          };
                        }),
                      ]}
                      disabled={lockField.isLockBl === true ? false : true}
                    />
                  </Form.Item>
                  <Form.Item name="type" style={{ width: "50%" }}>
                    <Cselect
                      label={t("type")}
                      style={{ height: "36px" }}
                      showSearch
                      options={[
                        { value: "all", label: "*" },
                        { value: "dry", label: t("dry") },
                        { value: "reefer", label: t("reefer") },
                        { value: "openTop", label: t("openTop") },
                        { value: "tank", label: t("tank") },
                        { value: "flatRack", label: t("flatRack") },
                      ]}
                      disabled={lockField.isLockType === true ? false : true}
                    />
                  </Form.Item>
                </div>
                <div className="row-group">
                  <Form.Item name="cargo" style={{ width: "50%" }}>
                    <Cselect
                      label={t("cargo")}
                      style={{ height: "36px" }}
                      showSearch
                      options={[{ value: "all", label: "*" }]}
                      disabled={lockField.isLockCargo === true ? false : true}
                    />
                  </Form.Item>
                  <Form.Item name="classMode" style={{ width: "50%" }}>
                    <CntrClassSelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("enterdirection")}`}
                      disabled={lockField.isLockClass === true ? false : true}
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
                      disabled={lockField.isLockFe === true ? false : true}
                    />
                  </Form.Item>
                  <Form.Item name="wgtGroup" style={{ width: "50%" }}>
                    <Cselect
                      label={t("weightGroup")}
                      style={{ height: "36px" }}
                      showSearch
                      options={[{ value: "all", label: "*" }]}
                      disabled={lockField.isLockWgtGrp === true ? false : true}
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
                        ...distinctPod.map((pod, index) => {
                          return {
                            key: `${pod}-${index}`,
                            value: pod,
                            label: pod,
                          };
                        }),
                      ]}
                      disabled={lockField.isLockPod === true ? false : true}
                    />
                  </Form.Item>
                  <Form.Item name="fpod" style={{ width: "50%" }}>
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("destinationPort")}`}
                      allowClear
                      options={[
                        { key: "0", value: null, label: "*" },
                        ...distinctFpod.map((fpod, index) => {
                          return {
                            key: `${fpod}-${index}`,
                            value: fpod,
                            label: fpod,
                          };
                        }),
                      ]}
                      disabled={lockField.isLockFpod === true ? false : true}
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
                        ...distinctLaneCode.map((laneCode, index) => {
                          return {
                            key: `${laneCode}-${index}`,
                            value: laneCode,
                            label: laneCode,
                          };
                        }),
                      ]}
                      disabled={
                        lockField.isLockLaneCode === true ? false : true
                      }
                    />
                  </Form.Item>
                  <Form.Item name="soundGrade" style={{ width: "50%" }}>
                    <Cselect
                      label={t("soundGrade")}
                      style={{ height: "36px" }}
                      showSearch
                      allowClear
                      options={[
                        ...soundGrade.map((soundGrade, index) => {
                          return {
                            key: `${soundGrade}-${index}`,
                            value: soundGrade,
                            label: soundGrade,
                          };
                        }),
                      ]}
                      disabled={
                        lockField.isLockSoundGrade === true ? false : true
                      }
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
                      backgroundColor: "#b9e7f8",
                      color: "black",
                      opacity: "1",
                      width: "100%",
                    }}
                  >
                    <AiOutlineLineChart size={20} />
                    {t("statitic")} {/* Statistics */}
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
                <h4>{t("size")}</h4>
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
                        disabled={lockField.isLockSize === true ? false : true}
                      />
                    </Form.Item>
                  </div>

                  <div className="hc-switch">
                    <span>HC</span>
                    <Form.Item name="hc">
                      <Switch
                        defaultChecked
                        onChange={onChange}
                        disabled={lockField.isLockHcChk === true ? false : true}
                      />
                    </Form.Item>
                  </div>
                </div>
                <div style={{ width: "100%" }}>
                  <Button
                    onClick={() => setIsOverlayVisible(true)}
                    className="btn-query"
                    htmlType="submit"
                    style={{
                      height: "36px",
                      border: "1px solid #b9e7f8",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "#b9e7f8",
                      color: "black",
                      opacity: "1",
                      width: "100%",
                    }}
                  >
                    <GrView size={20} />
                    {t("blockPreplanView")}
                  </Button>
                </div>
              </div>
            </div>
          </Form>
        </div>

        <div style={{ width: "80%", paddingLeft: "100px" }}>
          {/* <Image quality={100} width={1000} height={700} src="/assets/image/block.png" alt="qq" /> */}
          {blockNames.map((blockName) => renderBlock(blockName))}
        </div>

        {isOverlayVisible && (
          <div className="mainScreen-area2">
            <Modal
              title={t("setupSEQ")}
              visible={isModalVisibleSetupSEQ}
              // onOk={handleModalOk}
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
                  // width: "100%"
                }}
              >
                <RiArrowGoBackFill size={20} />
                {t("back")} {/* Nút Đóng */}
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
                  // width: "100%"
                }}
              >
                <FaSortAmountDown size={20} />
                {t("setupSEQ")} {/* Statistics */}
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
                      ...vesselBlockPreplanSelect.map((vessel, index) => {
                        return {
                          key: `${vessel}-${index}`,
                          value: vessel.shipCD,
                          label: vessel.shipCD,
                        };
                      }),
                    ]}
                    onChange={(value) => {
                      setVesselBlockPreplan(value);
                    }}
                  />
                </Form.Item>

                <Form.Item name="classMode" style={{ width: "50%" }}>
                  <CntrClassSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("enterdirection")}`}
                    onChange={(value) => {
                      setClassBlockPreplan(value);
                    }}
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
                    {t("query")} {/* Statistics */}
                  </Button>
                </div>
              </div>
            </Form>

            <AgGridComponent
              rowData={rowDataBlockPreplan}
              columnDefs={columnDefsBlockPreplan}
              gridRef={gridRefBlockPreplan}
              maxRowsVisible={12}
              onSelectionChanged={() => {
                onRowSelect();
              }}
            />
          </div>
        )}
      </div>
    </>
  );
};

export default MainScreen;
