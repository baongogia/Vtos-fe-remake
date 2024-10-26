/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { Modal, InputNumber, message, Form, Button } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import Cselect from "@/components/basicUI/Cselect";
import Cinput from "@/components/basicUI/Cinput";
import CcheckBox from "@/components/basicUI/CcheckBox";
import InputShip from "@/components/chooseShip";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

// Định nghĩa interface CustomsDeclarationUpdate
export interface CustomsDeclarationUpdate {
  Masid: number;
  hqDeclaration: string;
  containerNumber: string;
  operator: string;
  direction: string;
  feType: string;
  size: string;
  isoSize: string;
  containerStatus: string;
  block: string;
  bay: string;
  row: string;
  tier: string;
  region: string;
  portOfLoading: string;
  dischargePort: string;
  destinationPort: string;
  entryDate: string;
  exitDate: string;
  cargoWeight: number;
  vgm: number;
  bookingNumber: string;
  billOfLading: string;
  sealNumber: string;
  secondarySealNumber: string;
  planCode: string;
  owner: string;
  cargoType: string;
  goodsDescription: string;
  class: string;
  temperature: number;
  vent: number;
  ventUnit: string;
  domesticOrForeign: string;
  notes: string;
  transitPort: string;
  deliveryPort: string;
}

const CustomsDeclarationUpdate: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<CustomsDeclarationUpdate[]>([]); // Track các dòng đã được chỉnh sửa

  const [rowData, setRowData] = useState<CustomsDeclarationUpdate[]>([
    {
      Masid: 1,
      hqDeclaration: "HQ001",
      containerNumber: "C001",
      operator: "Operator A",
      direction: "North",
      feType: "F",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus: "Full",
      block: "B1",
      bay: "Bay1",
      row: "R1",
      tier: "T1",
      region: "Region A",
      portOfLoading: "Port A",
      dischargePort: "Port B",
      destinationPort: "Port C",
      entryDate: "2024-10-01",
      exitDate: "2024-10-10",
      cargoWeight: 20000,
      vgm: 22000,
      bookingNumber: "B001",
      billOfLading: "BL001",
      sealNumber: "SN001",
      secondarySealNumber: "SN002",
      planCode: "PC001",
      owner: "Owner A",
      cargoType: "General Cargo",
      goodsDescription: "Furniture",
      class: "Class A",
      temperature: 15,
      vent: 5,
      ventUnit: "CFM",
      domesticOrForeign: "Domestic",
      notes: "Handle with care",
      transitPort: "Port D",
      deliveryPort: "Port E",
    },
    {
      Masid: 2,
      hqDeclaration: "HQ002",
      containerNumber: "C002",
      operator: "Operator B",
      direction: "East",
      feType: "E",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus: "Empty",
      block: "B2",
      bay: "Bay2",
      row: "R2",
      tier: "T2",
      region: "Region B",
      portOfLoading: "Port F",
      dischargePort: "Port G",
      destinationPort: "Port H",
      entryDate: "2024-09-25",
      exitDate: "2024-10-02",
      cargoWeight: 10000,
      vgm: 11000,
      bookingNumber: "B002",
      billOfLading: "BL002",
      sealNumber: "SN003",
      secondarySealNumber: "SN004",
      planCode: "PC002",
      owner: "Owner B",
      cargoType: "Perishable Goods",
      goodsDescription: "Vegetables",
      class: "Class B",
      temperature: 4,
      vent: 10,
      ventUnit: "CFM",
      domesticOrForeign: "Foreign",
      notes: "Keep refrigerated",
      transitPort: "Port I",
      deliveryPort: "Port J",
    },
    {
      Masid: 3,
      hqDeclaration: "HQ003",
      containerNumber: "C003",
      operator: "Operator C",
      direction: "South",
      feType: "F",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus: "Full",
      block: "B3",
      bay: "Bay3",
      row: "R3",
      tier: "T3",
      region: "Region C",
      portOfLoading: "Port K",
      dischargePort: "Port L",
      destinationPort: "Port M",
      entryDate: "2024-10-05",
      exitDate: "2024-10-15",
      cargoWeight: 25000,
      vgm: 26000,
      bookingNumber: "B003",
      billOfLading: "BL003",
      sealNumber: "SN005",
      secondarySealNumber: "SN006",
      planCode: "PC003",
      owner: "Owner C",
      cargoType: "Electronics",
      goodsDescription: "Laptops",
      class: "Class C",
      temperature: 20,
      vent: 7,
      ventUnit: "CFM",
      domesticOrForeign: "Foreign",
      notes: "Fragile",
      transitPort: "Port N",
      deliveryPort: "Port O",
    },
    {
      Masid: 4,
      hqDeclaration: "HQ004",
      containerNumber: "C004",
      operator: "Operator D",
      direction: "West",
      feType: "E",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus: "Empty",
      block: "B4",
      bay: "Bay4",
      row: "R4",
      tier: "T4",
      region: "Region D",
      portOfLoading: "Port P",
      dischargePort: "Port Q",
      destinationPort: "Port R",
      entryDate: "2024-09-20",
      exitDate: "2024-09-30",
      cargoWeight: 15000,
      vgm: 17000,
      bookingNumber: "B004",
      billOfLading: "BL004",
      sealNumber: "SN007",
      secondarySealNumber: "SN008",
      planCode: "PC004",
      owner: "Owner D",
      cargoType: "Automotive Parts",
      goodsDescription: "Engine Components",
      class: "Class D",
      temperature: 18,
      vent: 12,
      ventUnit: "CFM",
      domesticOrForeign: "Domestic",
      notes: "Handle carefully",
      transitPort: "Port S",
      deliveryPort: "Port T",
    },
    {
      Masid: 5,
      hqDeclaration: "HQ005",
      containerNumber: "C005",
      operator: "Operator E",
      direction: "North",
      feType: "F",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus: "Full",
      block: "B5",
      bay: "Bay5",
      row: "R5",
      tier: "T5",
      region: "Region E",
      portOfLoading: "Port U",
      dischargePort: "Port V",
      destinationPort: "Port W",
      entryDate: "2024-10-10",
      exitDate: "2024-10-20",
      cargoWeight: 22000,
      vgm: 24000,
      bookingNumber: "B005",
      billOfLading: "BL005",
      sealNumber: "SN009",
      secondarySealNumber: "SN010",
      planCode: "PC005",
      owner: "Owner E",
      cargoType: "Furniture",
      goodsDescription: "Sofas",
      class: "Class E",
      temperature: 16,
      vent: 8,
      ventUnit: "CFM",
      domesticOrForeign: "Foreign",
      notes: "Avoid moisture",
      transitPort: "Port X",
      deliveryPort: "Port Y",
    },
    {
      Masid: 6,
      hqDeclaration: "HQ006",
      containerNumber: "C006",
      operator: "Operator F",
      direction: "East",
      feType: "E",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus: "Empty",
      block: "B6",
      bay: "Bay6",
      row: "R6",
      tier: "T6",
      region: "Region F",
      portOfLoading: "Port Z",
      dischargePort: "Port AA",
      destinationPort: "Port AB",
      entryDate: "2024-10-15",
      exitDate: "2024-10-25",
      cargoWeight: 18000,
      vgm: 19000,
      bookingNumber: "B006",
      billOfLading: "BL006",
      sealNumber: "SN011",
      secondarySealNumber: "SN012",
      planCode: "PC006",
      owner: "Owner F",
      cargoType: "Clothing",
      goodsDescription: "Shirts and Pants",
      class: "Class F",
      temperature: 22,
      vent: 10,
      ventUnit: "CFM",
      domesticOrForeign: "Domestic",
      notes: "Standard handling",
      transitPort: "Port AC",
      deliveryPort: "Port AD",
    },
    {
      Masid: 7,
      hqDeclaration: "HQ007",
      containerNumber: "C007",
      operator: "Operator G",
      direction: "South",
      feType: "F",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus: "Full",
      block: "B7",
      bay: "Bay7",
      row: "R7",
      tier: "T7",
      region: "Region G",
      portOfLoading: "Port AE",
      dischargePort: "Port AF",
      destinationPort: "Port AG",
      entryDate: "2024-10-08",
      exitDate: "2024-10-18",
      cargoWeight: 30000,
      vgm: 31000,
      bookingNumber: "B007",
      billOfLading: "BL007",
      sealNumber: "SN013",
      secondarySealNumber: "SN014",
      planCode: "PC007",
      owner: "Owner G",
      cargoType: "Chemicals",
      goodsDescription: "Liquid Chemicals",
      class: "Class G",
      temperature: 5,
      vent: 15,
      ventUnit: "CFM",
      domesticOrForeign: "Foreign",
      notes: "Hazardous materials",
      transitPort: "Port AH",
      deliveryPort: "Port AI",
    },
    {
      Masid: 8,
      hqDeclaration: "HQ008",
      containerNumber: "C008",
      operator: "Operator H",
      direction: "West",
      feType: "E",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus: "Empty",
      block: "B8",
      bay: "Bay8",
      row: "R8",
      tier: "T8",
      region: "Region H",
      portOfLoading: "Port AJ",
      dischargePort: "Port AK",
      destinationPort: "Port AL",
      entryDate: "2024-09-28",
      exitDate: "2024-10-07",
      cargoWeight: 16000,
      vgm: 17000,
      bookingNumber: "B008",
      billOfLading: "BL008",
      sealNumber: "SN015",
      secondarySealNumber: "SN016",
      planCode: "PC008",
      owner: "Owner H",
      cargoType: "Machinery",
      goodsDescription: "Heavy Equipment",
      class: "Class H",
      temperature: 25,
      vent: 12,
      ventUnit: "CFM",
      domesticOrForeign: "Domestic",
      notes: "Handle carefully",
      transitPort: "Port AM",
      deliveryPort: "Port AN",
    },
    {
      Masid: 9,
      hqDeclaration: "HQ009",
      containerNumber: "C009",
      operator: "Operator I",
      direction: "North",
      feType: "F",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus: "Full",
      block: "B9",
      bay: "Bay9",
      row: "R9",
      tier: "T9",
      region: "Region I",
      portOfLoading: "Port AO",
      dischargePort: "Port AP",
      destinationPort: "Port AQ",
      entryDate: "2024-10-12",
      exitDate: "2024-10-22",
      cargoWeight: 27000,
      vgm: 29000,
      bookingNumber: "B009",
      billOfLading: "BL009",
      sealNumber: "SN017",
      secondarySealNumber: "SN018",
      planCode: "PC009",
      owner: "Owner I",
      cargoType: "Pharmaceuticals",
      goodsDescription: "Medicines",
      class: "Class I",
      temperature: 10,
      vent: 6,
      ventUnit: "CFM",
      domesticOrForeign: "Foreign",
      notes: "Keep cool",
      transitPort: "Port AR",
      deliveryPort: "Port AS",
    },
    {
      Masid: 10,
      hqDeclaration: "HQ010",
      containerNumber: "C010",
      operator: "Operator J",
      direction: "East",
      feType: "E",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus: "Empty",
      block: "B10",
      bay: "Bay10",
      row: "R10",
      tier: "T10",
      region: "Region J",
      portOfLoading: "Port AT",
      dischargePort: "Port AU",
      destinationPort: "Port AV",
      entryDate: "2024-10-17",
      exitDate: "2024-10-27",
      cargoWeight: 19000,
      vgm: 20000,
      bookingNumber: "B010",
      billOfLading: "BL010",
      sealNumber: "SN019",
      secondarySealNumber: "SN020",
      planCode: "PC010",
      owner: "Owner J",
      cargoType: "Raw Materials",
      goodsDescription: "Steel Bars",
      class: "Class J",
      temperature: 30,
      vent: 9,
      ventUnit: "CFM",
      domesticOrForeign: "Domestic",
      notes: "Standard handling",
      transitPort: "Port AW",
      deliveryPort: "Port AX",
    },
    {
      Masid: 11,
      hqDeclaration: "HQ001",
      containerNumber: "C001",
      operator: "Operator A",
      direction: "North",
      feType: "F",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus: "Full",
      block: "B1",
      bay: "Bay1",
      row: "R1",
      tier: "T1",
      region: "Region A",
      portOfLoading: "Port A",
      dischargePort: "Port B",
      destinationPort: "Port C",
      entryDate: "2024-10-01",
      exitDate: "2024-10-10",
      cargoWeight: 20000,
      vgm: 22000,
      bookingNumber: "B001",
      billOfLading: "BL001",
      sealNumber: "SN001",
      secondarySealNumber: "SN002",
      planCode: "PC001",
      owner: "Owner A",
      cargoType: "General Cargo",
      goodsDescription: "Furniture",
      class: "Class A",
      temperature: 15,
      vent: 5,
      ventUnit: "CFM",
      domesticOrForeign: "Domestic",
      notes: "Handle with care",
      transitPort: "Port D",
      deliveryPort: "Port E",
    },
    {
      Masid: 12,
      hqDeclaration: "HQ002",
      containerNumber: "C002",
      operator: "Operator B",
      direction: "East",
      feType: "E",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus: "Empty",
      block: "B2",
      bay: "Bay2",
      row: "R2",
      tier: "T2",
      region: "Region B",
      portOfLoading: "Port F",
      dischargePort: "Port G",
      destinationPort: "Port H",
      entryDate: "2024-09-25",
      exitDate: "2024-10-02",
      cargoWeight: 10000,
      vgm: 11000,
      bookingNumber: "B002",
      billOfLading: "BL002",
      sealNumber: "SN003",
      secondarySealNumber: "SN004",
      planCode: "PC002",
      owner: "Owner B",
      cargoType: "Perishable Goods",
      goodsDescription: "Vegetables",
      class: "Class B",
      temperature: 4,
      vent: 10,
      ventUnit: "CFM",
      domesticOrForeign: "Foreign",
      notes: "Keep refrigerated",
      transitPort: "Port I",
      deliveryPort: "Port J",
    },
    {
      Masid: 13,
      hqDeclaration: "HQ003",
      containerNumber: "C003",
      operator: "Operator C",
      direction: "South",
      feType: "F",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus: "Full",
      block: "B3",
      bay: "Bay3",
      row: "R3",
      tier: "T3",
      region: "Region C",
      portOfLoading: "Port K",
      dischargePort: "Port L",
      destinationPort: "Port M",
      entryDate: "2024-10-05",
      exitDate: "2024-10-15",
      cargoWeight: 25000,
      vgm: 26000,
      bookingNumber: "B003",
      billOfLading: "BL003",
      sealNumber: "SN005",
      secondarySealNumber: "SN006",
      planCode: "PC003",
      owner: "Owner C",
      cargoType: "Electronics",
      goodsDescription: "Laptops",
      class: "Class C",
      temperature: 20,
      vent: 7,
      ventUnit: "CFM",
      domesticOrForeign: "Foreign",
      notes: "Fragile",
      transitPort: "Port N",
      deliveryPort: "Port O",
    },
    {
      Masid: 14,
      hqDeclaration: "HQ004",
      containerNumber: "C004",
      operator: "Operator D",
      direction: "West",
      feType: "E",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus: "Empty",
      block: "B4",
      bay: "Bay4",
      row: "R4",
      tier: "T4",
      region: "Region D",
      portOfLoading: "Port P",
      dischargePort: "Port Q",
      destinationPort: "Port R",
      entryDate: "2024-09-20",
      exitDate: "2024-09-30",
      cargoWeight: 15000,
      vgm: 17000,
      bookingNumber: "B004",
      billOfLading: "BL004",
      sealNumber: "SN007",
      secondarySealNumber: "SN008",
      planCode: "PC004",
      owner: "Owner D",
      cargoType: "Automotive Parts",
      goodsDescription: "Engine Components",
      class: "Class D",
      temperature: 18,
      vent: 12,
      ventUnit: "CFM",
      domesticOrForeign: "Domestic",
      notes: "Handle carefully",
      transitPort: "Port S",
      deliveryPort: "Port T",
    },
    {
      Masid: 15,
      hqDeclaration: "HQ005",
      containerNumber: "C005",
      operator: "Operator E",
      direction: "North",
      feType: "F",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus: "Full",
      block: "B5",
      bay: "Bay5",
      row: "R5",
      tier: "T5",
      region: "Region E",
      portOfLoading: "Port U",
      dischargePort: "Port V",
      destinationPort: "Port W",
      entryDate: "2024-10-10",
      exitDate: "2024-10-20",
      cargoWeight: 22000,
      vgm: 24000,
      bookingNumber: "B005",
      billOfLading: "BL005",
      sealNumber: "SN009",
      secondarySealNumber: "SN010",
      planCode: "PC005",
      owner: "Owner E",
      cargoType: "Furniture",
      goodsDescription: "Sofas",
      class: "Class E",
      temperature: 16,
      vent: 8,
      ventUnit: "CFM",
      domesticOrForeign: "Foreign",
      notes: "Avoid moisture",
      transitPort: "Port X",
      deliveryPort: "Port Y",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("CustomsDeclarationUpdate");
  const [sizeChecks, setSizeChecks] = useState({
    all: false,
    size20: false,
    size40: false,
    size45: false,
  });

  const [characteristicsChecks, setCharacteristicsChecks] = useState({
    all: false,
    dry: false,
    reffer: false,
    other: false,
  });

  const handleSizeChange = (key: keyof typeof sizeChecks) => {
    if (key === "all") {
      const allSelected = !sizeChecks.all;
      setSizeChecks({
        all: allSelected,
        size20: allSelected,
        size40: allSelected,
        size45: allSelected,
      });
    } else {
      const newSizeChecks = { ...sizeChecks, [key]: !sizeChecks[key] };
      newSizeChecks.all =
        newSizeChecks.size20 && newSizeChecks.size40 && newSizeChecks.size45;
      setSizeChecks(newSizeChecks);
    }
  };

  const handleCharacteristicsChange = (
    key: keyof typeof characteristicsChecks
  ) => {
    if (key === "all") {
      const allSelected = !characteristicsChecks.all;
      setCharacteristicsChecks({
        all: allSelected,
        dry: allSelected,
        reffer: allSelected,
        other: allSelected,
      });
    } else {
      const newCharacteristicsChecks = {
        ...characteristicsChecks,
        [key]: !characteristicsChecks[key],
      };
      newCharacteristicsChecks.all =
        newCharacteristicsChecks.dry &&
        newCharacteristicsChecks.reffer &&
        newCharacteristicsChecks.other;
      setCharacteristicsChecks(newCharacteristicsChecks);
    }
  };
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "hqDeclaration",
        headerName: t("hqDeclaration"),
        editable: true,
      },
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "feType", headerName: t("feType"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      {
        field: "containerStatus",
        headerName: t("containerStatus"),
        editable: true,
      },
      { field: "block", headerName: t("block"), editable: true },
      { field: "bay", headerName: t("bay"), editable: true },
      { field: "row", headerName: t("row"), editable: true },
      { field: "tier", headerName: t("tier"), editable: true },
      { field: "region", headerName: t("region"), editable: true },
      {
        field: "portOfLoading",
        headerName: t("portOfLoading"),
        editable: true,
      },
      {
        field: "dischargePort",
        headerName: t("dischargePort"),
        editable: true,
      },
      {
        field: "destinationPort",
        headerName: t("destinationPort"),
        editable: true,
      },
      { field: "entryDate", headerName: t("entryDate"), editable: true },
      { field: "exitDate", headerName: t("exitDate"), editable: true },
      { field: "cargoWeight", headerName: t("cargoWeight"), editable: true },
      { field: "vgm", headerName: t("vgm"), editable: true },
      {
        field: "bookingNumber",
        headerName: t("bookingNumber"),
        editable: true,
      },
      { field: "billOfLading", headerName: t("billOfLading"), editable: true },
      { field: "sealNumber", headerName: t("sealNumber"), editable: true },
      {
        field: "secondarySealNumber",
        headerName: t("secondarySealNumber"),
        editable: true,
      },
      { field: "planCode", headerName: t("planCode"), editable: true },
      { field: "owner", headerName: t("owner"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      {
        field: "goodsDescription",
        headerName: t("goodsDescription"),
        editable: true,
      },
      { field: "class", headerName: t("class"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "vent", headerName: t("vent"), editable: true },
      { field: "ventUnit", headerName: t("ventUnit"), editable: true },
      {
        field: "domesticOrForeign",
        headerName: t("domesticOrForeign"),
        editable: true,
      },
      { field: "notes", headerName: t("notes"), editable: true },
      { field: "transitPort", headerName: t("transitPort"), editable: true },
      { field: "deliveryPort", headerName: t("deliveryPort"), editable: true },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find((row) => row.Masid === event.data.Masid);
      if (existingRow) {
        return prev.map((row) =>
          row.Masid === event.data.Masid ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success(t("datasave"));
  }, [editedRows, t]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: CustomsDeclarationUpdate[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          Masid: currentRowCount + i + 1,
          hqDeclaration: "",
          containerNumber: "",
          operator: "",
          direction: "",
          feType: "",
          size: "",
          isoSize: "",
          containerStatus: "",
          block: "",
          bay: "",
          row: "",
          tier: "",
          region: "",
          portOfLoading: "",
          dischargePort: "",
          destinationPort: "",
          entryDate: "",
          exitDate: "",
          cargoWeight: 0,
          vgm: 0,
          bookingNumber: "",
          billOfLading: "",
          sealNumber: "",
          secondarySealNumber: "",
          planCode: "",
          owner: "",
          cargoType: "",
          goodsDescription: "",
          class: "",
          temperature: 0,
          vent: 0,
          ventUnit: "",
          domesticOrForeign: "",
          notes: "",
          transitPort: "",
          deliveryPort: "",
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
      setIsModalVisible(false); // Đóng modal
      message.success(`${newRowsCount} ${t("addrow")}`);
    } else {
      message.error(t("plsvalid"));
    }
  }, [newRowsCount, rowData, t]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      message.success(t("selectrowdel"));
    } else {
      message.warning(t("norowdel"));
    }
  }, [rowData, t]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("rowadd")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("rownumber")}</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)}
          style={{ marginLeft: "5px" }}
        />
      </Modal>
      <LayoutContent
        layoutType={3}
        content1={
          <div>
            <Form
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "12px",
              }}
              layout="inline"
            >
              <div style={{ flexGrow: 0.4 }} className="">
                {/* Choose vessel */}
                <Form.Item style={{ width: "100%" }}>
                  <InputShip />
                </Form.Item>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    marginTop: "6px",
                  }}
                >
                  <div style={{ fontWeight: 500 }}>{t("size")}</div>
                  <div style={{ display: "flex", gap: "12px" }}>
                    <CcheckBox
                      checked={sizeChecks.all}
                      onChange={() => handleSizeChange("all")}
                    >
                      {t("All")}
                    </CcheckBox>
                    <CcheckBox
                      checked={sizeChecks.size20}
                      onChange={() => handleSizeChange("size20")}
                    >
                      {"20'"}
                    </CcheckBox>
                    <CcheckBox
                      checked={sizeChecks.size40}
                      onChange={() => handleSizeChange("size40")}
                    >
                      {"40'"}
                    </CcheckBox>
                    <CcheckBox
                      checked={sizeChecks.size45}
                      onChange={() => handleSizeChange("size45")}
                    >
                      {"45'"}
                    </CcheckBox>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      marginTop: "6px",
                    }}
                  >
                    <div style={{ fontWeight: 500 }}>
                      {t("Characteristics")}
                    </div>
                    <div style={{ display: "flex", gap: "12px" }}>
                      <CcheckBox
                        checked={characteristicsChecks.all}
                        onChange={() => handleCharacteristicsChange("all")}
                      >
                        {t("All")}
                      </CcheckBox>
                      <CcheckBox
                        checked={characteristicsChecks.dry}
                        onChange={() => handleCharacteristicsChange("dry")}
                      >
                        {t("Dry")}
                      </CcheckBox>
                      <CcheckBox
                        checked={characteristicsChecks.reffer}
                        onChange={() => handleCharacteristicsChange("reffer")}
                      >
                        {t("Reffer")}
                      </CcheckBox>
                      <CcheckBox
                        checked={characteristicsChecks.other}
                        onChange={() => handleCharacteristicsChange("other")}
                      >
                        {t("Other")}
                      </CcheckBox>
                    </div>
                  </div>
                </div>
              </div>

              <div className="vertical-divider"></div>

              {/* Vessel */}
              <div
                style={{
                  flexGrow: 1,
                  gap: "12px",
                  display: "flex",
                  flexDirection: "column",
                }}
                className=""
              >
                <div style={{ fontWeight: "600" }}>{t("port")}</div>
                <Form.Item style={{ width: "100%" }}>
                  <Cselect placeholder={`${t("portOfLoading")}`} />
                </Form.Item>
                <Form.Item style={{ width: "100%" }}>
                  <Cselect placeholder={`${t("dischargePort")}`} />
                </Form.Item>
                <Form.Item style={{ width: "100%" }}>
                  <Cselect placeholder={`${t("destinationPort")}`} />
                </Form.Item>
              </div>

              <div className="vertical-divider"></div>

              {/* Information */}
              <div
                style={{
                  flexGrow: 0.6,
                  gap: "12px",
                  display: "flex",
                  flexDirection: "column",
                }}
                className=""
              >
                <div style={{ fontWeight: "600" }}>{t("coninfor")}</div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "12px",
                  }}
                >
                  <Form.Item>
                    <Cinput placeholder={`${t("entercon")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cinput placeholder={`${t("operator")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("feType")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("enterblock")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("domesticOrForeign")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("Region")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("enterdirection")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("status")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("cargoType")}`} />
                  </Form.Item>
                </div>
              </div>
            </Form>

            <Button
              className="btn-query"
              type="default"
              style={{
                padding: "12px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                float: "right",
                backgroundColor: "white",
                color: "#EFB008",
                marginTop: "12px",
                marginRight: "14px",
              }}
            >
              <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
            </Button>
          </div>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} />
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={12}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default CustomsDeclarationUpdate;
