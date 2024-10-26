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
import {
  Modal,
  InputNumber,
  message,
  Form,
  Button,
  Row,
  Col,
  Radio,
  Tabs,
} from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

// Định nghĩa interface VesselTransfer
export interface VesselTransfer {
  Masid: string; // ID
  stt: number; // Số thứ tự
  containerNumber: string; // Số container
  operator: string; // Hãng khai thác
  bookingNumber: string; // Booking No
  size: string; // Kích cỡ
  isoSize: string; // Kích cỡ ISO
  feType: string; // F/E (Full/Empty)
  portOfLoading: string; // Cảng xếp
  dischargePort: string; // Cảng dỡ
  destinationPort: string; // Cảng đích
  cargoWeight: number; // TL hàng (Trọng lượng hàng)
  vgm: number; // VGM
  temperature: number; // Nhiệt độ
  vent: string; // Vent
  ventUnit: string; // Vent Unit
  sealNumber: string; // Số niêm chỉ
  secondarySealNumber: string; // Số niêm chỉ 1
  planCode: string; // Phương Án
  gnMethod: string; // Phương thức giao nhận
  owner: string; // Chủ hàng
  cargoType: string; // Loại hàng
  class: string; // CLASS
  unno: string; // UNNO
  cargoDescription: string; // Hàng hóa
  ctrlClass: string; // CtrlClass
  domesticOrForeign: string; // Hàng nội/ngoại
  notes: string; // Ghi chú
  oogTop: number; // OOG_TOP
  oogLeft: number; // OOG_LEFT
  oogRight: number; // OOG_RIGHT
  oogBack: number; // OOG_BACK
  oogFront: number; // OOG_FRONT
  loadingInstructions: string; // Chỉ dẫn xếp dỡ
  tag: string; // Tem
  transitPort: string; // Cảng chuyển
  deliveryPort: string; // Cảng giao nhận
}

const VesselTransfer: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<VesselTransfer[]>([]); // Track các dòng đã được chỉnh sửa

  const [rowData, setRowData] = useState<VesselTransfer[]>([
    {
      Masid: "001",
      stt: 1,
      containerNumber: "CNT001",
      operator: "Operator A",
      bookingNumber: "BN001",
      size: "40ft",
      isoSize: "ISO40",
      feType: "Full",
      portOfLoading: "Cảng Hải Phòng",
      dischargePort: "Cảng Đà Nẵng",
      destinationPort: "Cảng Quy Nhơn",
      cargoWeight: 25000,
      vgm: 25500,
      temperature: -18,
      vent: "Open",
      ventUnit: "cm³/h",
      sealNumber: "SN001",
      secondarySealNumber: "SSN001",
      planCode: "PA001",
      gnMethod: "By Air",
      owner: "Owner A",
      cargoType: "Dry Goods",
      class: "Class 1",
      unno: "UN001",
      cargoDescription: "Electronics",
      ctrlClass: "C",
      domesticOrForeign: "Nội địa",
      notes: "Handle with care",
      oogTop: 2.5,
      oogLeft: 1.2,
      oogRight: 1.3,
      oogBack: 2.0,
      oogFront: 2.1,
      loadingInstructions: "Careful during loading",
      tag: "T001",
      transitPort: "Cảng TP. Hồ Chí Minh",
      deliveryPort: "Cảng Cần Thơ",
    },
    {
      Masid: "002",
      stt: 2,
      containerNumber: "CNT002",
      operator: "Operator B",
      bookingNumber: "BN002",
      size: "20ft",
      isoSize: "ISO20",
      feType: "Empty",
      portOfLoading: "Cảng TP. Hồ Chí Minh",
      dischargePort: "Cảng Nha Trang",
      destinationPort: "Cảng Hải Phòng",
      cargoWeight: 0,
      vgm: 500,
      temperature: 0,
      vent: "Closed",
      ventUnit: "cm³/h",
      sealNumber: "SN002",
      secondarySealNumber: "SSN002",
      planCode: "PA002",
      gnMethod: "By Sea",
      owner: "Owner B",
      cargoType: "General Cargo",
      class: "Class 2",
      unno: "UN002",
      cargoDescription: "Clothing",
      ctrlClass: "B",
      domesticOrForeign: "Ngoại quốc",
      notes: "Urgent delivery",
      oogTop: 2.8,
      oogLeft: 1.5,
      oogRight: 1.6,
      oogBack: 2.1,
      oogFront: 2.3,
      loadingInstructions: "Fast loading",
      tag: "T002",
      transitPort: "Cảng Cát Lái",
      deliveryPort: "Cảng Vũng Tàu",
    },
    {
      Masid: "003",
      stt: 3,
      containerNumber: "CNT003",
      operator: "Operator C",
      bookingNumber: "BN003",
      size: "40ft",
      isoSize: "ISO40",
      feType: "Full",
      portOfLoading: "Cảng Hải Phòng",
      dischargePort: "Cảng Quy Nhơn",
      destinationPort: "Cảng Đà Nẵng",
      cargoWeight: 27000,
      vgm: 27500,
      temperature: -5,
      vent: "Open",
      ventUnit: "cm³/h",
      sealNumber: "SN003",
      secondarySealNumber: "SSN003",
      planCode: "PA003",
      gnMethod: "By Land",
      owner: "Owner C",
      cargoType: "Perishable Goods",
      class: "Class 3",
      unno: "UN003",
      cargoDescription: "Fruits",
      ctrlClass: "A",
      domesticOrForeign: "Nội địa",
      notes: "Keep refrigerated",
      oogTop: 2.7,
      oogLeft: 1.4,
      oogRight: 1.5,
      oogBack: 2.0,
      oogFront: 2.2,
      loadingInstructions: "Fragile, handle with care",
      tag: "T003",
      transitPort: "Cảng Đà Nẵng",
      deliveryPort: "Cảng TP. Hồ Chí Minh",
    },
    {
      Masid: "004",
      stt: 4,
      containerNumber: "CNT004",
      operator: "Operator D",
      bookingNumber: "BN004",
      size: "20ft",
      isoSize: "ISO20",
      feType: "Empty",
      portOfLoading: "Cảng Vũng Tàu",
      dischargePort: "Cảng Hải Phòng",
      destinationPort: "Cảng Quy Nhơn",
      cargoWeight: 5000,
      vgm: 5500,
      temperature: 10,
      vent: "Closed",
      ventUnit: "cm³/h",
      sealNumber: "SN004",
      secondarySealNumber: "SSN004",
      planCode: "PA004",
      gnMethod: "By Rail",
      owner: "Owner D",
      cargoType: "Chemicals",
      class: "Class 4",
      unno: "UN004",
      cargoDescription: "Hazardous Materials",
      ctrlClass: "D",
      domesticOrForeign: "Ngoại quốc",
      notes: "Handle with extra care",
      oogTop: 3.0,
      oogLeft: 1.6,
      oogRight: 1.7,
      oogBack: 2.2,
      oogFront: 2.4,
      loadingInstructions: "Use protective gear",
      tag: "T004",
      transitPort: "Cảng Nha Trang",
      deliveryPort: "Cảng Đà Nẵng",
    },
    {
      Masid: "005",
      stt: 5,
      containerNumber: "CNT005",
      operator: "Operator E",
      bookingNumber: "BN005",
      size: "40ft",
      isoSize: "ISO40",
      feType: "Full",
      portOfLoading: "Cảng Cát Lái",
      dischargePort: "Cảng Hải Phòng",
      destinationPort: "Cảng Đà Nẵng",
      cargoWeight: 28000,
      vgm: 28500,
      temperature: -15,
      vent: "Open",
      ventUnit: "cm³/h",
      sealNumber: "SN005",
      secondarySealNumber: "SSN005",
      planCode: "PA005",
      gnMethod: "By Air",
      owner: "Owner E",
      cargoType: "Pharmaceuticals",
      class: "Class 5",
      unno: "UN005",
      cargoDescription: "Medicines",
      ctrlClass: "A",
      domesticOrForeign: "Nội địa",
      notes: "Store in cool area",
      oogTop: 3.2,
      oogLeft: 1.7,
      oogRight: 1.8,
      oogBack: 2.3,
      oogFront: 2.5,
      loadingInstructions: "Sensitive to temperature",
      tag: "T005",
      transitPort: "Cảng TP. Hồ Chí Minh",
      deliveryPort: "Cảng Cần Thơ",
    },
    {
      Masid: "006",
      stt: 6,
      containerNumber: "CNT006",
      operator: "Operator F",
      bookingNumber: "BN006",
      size: "20ft",
      isoSize: "ISO20",
      feType: "Empty",
      portOfLoading: "Cảng Hải Phòng",
      dischargePort: "Cảng Vũng Tàu",
      destinationPort: "Cảng Đà Nẵng",
      cargoWeight: 15000,
      vgm: 15500,
      temperature: 5,
      vent: "Closed",
      ventUnit: "cm³/h",
      sealNumber: "SN006",
      secondarySealNumber: "SSN006",
      planCode: "PA006",
      gnMethod: "By Sea",
      owner: "Owner F",
      cargoType: "Machinery",
      class: "Class 6",
      unno: "UN006",
      cargoDescription: "Heavy Machinery",
      ctrlClass: "C",
      domesticOrForeign: "Ngoại quốc",
      notes: "Sensitive equipment",
      oogTop: 3.3,
      oogLeft: 1.8,
      oogRight: 1.9,
      oogBack: 2.4,
      oogFront: 2.6,
      loadingInstructions: "Handle carefully",
      tag: "T006",
      transitPort: "Cảng Quy Nhơn",
      deliveryPort: "Cảng Cần Thơ",
    },
    {
      Masid: "007",
      stt: 7,
      containerNumber: "CNT007",
      operator: "Operator G",
      bookingNumber: "BN007",
      size: "40ft",
      isoSize: "ISO40",
      feType: "Full",
      portOfLoading: "Cảng Đà Nẵng",
      dischargePort: "Cảng Hải Phòng",
      destinationPort: "Cảng Quy Nhơn",
      cargoWeight: 23000,
      vgm: 23500,
      temperature: -10,
      vent: "Open",
      ventUnit: "cm³/h",
      sealNumber: "SN007",
      secondarySealNumber: "SSN007",
      planCode: "PA007",
      gnMethod: "By Rail",
      owner: "Owner G",
      cargoType: "Frozen Food",
      class: "Class 7",
      unno: "UN007",
      cargoDescription: "Seafood",
      ctrlClass: "B",
      domesticOrForeign: "Nội địa",
      notes: "Keep frozen",
      oogTop: 3.4,
      oogLeft: 1.9,
      oogRight: 2.0,
      oogBack: 2.5,
      oogFront: 2.7,
      loadingInstructions: "Keep temperature stable",
      tag: "T007",
      transitPort: "Cảng TP. Hồ Chí Minh",
      deliveryPort: "Cảng Vũng Tàu",
    },
    {
      Masid: "008",
      stt: 8,
      containerNumber: "CNT008",
      operator: "Operator H",
      bookingNumber: "BN008",
      size: "20ft",
      isoSize: "ISO20",
      feType: "Empty",
      portOfLoading: "Cảng Quy Nhơn",
      dischargePort: "Cảng Vũng Tàu",
      destinationPort: "Cảng Đà Nẵng",
      cargoWeight: 8000,
      vgm: 8500,
      temperature: 15,
      vent: "Closed",
      ventUnit: "cm³/h",
      sealNumber: "SN008",
      secondarySealNumber: "SSN008",
      planCode: "PA008",
      gnMethod: "By Air",
      owner: "Owner H",
      cargoType: "Textiles",
      class: "Class 8",
      unno: "UN008",
      cargoDescription: "Clothes",
      ctrlClass: "D",
      domesticOrForeign: "Ngoại quốc",
      notes: "Fragile materials",
      oogTop: 3.5,
      oogLeft: 2.0,
      oogRight: 2.1,
      oogBack: 2.6,
      oogFront: 2.8,
      loadingInstructions: "Handle with care",
      tag: "T008",
      transitPort: "Cảng Nha Trang",
      deliveryPort: "Cảng Hải Phòng",
    },
    {
      Masid: "009",
      stt: 9,
      containerNumber: "CNT009",
      operator: "Operator I",
      bookingNumber: "BN009",
      size: "40ft",
      isoSize: "ISO40",
      feType: "Full",
      portOfLoading: "Cảng Cần Thơ",
      dischargePort: "Cảng Hải Phòng",
      destinationPort: "Cảng Quy Nhơn",
      cargoWeight: 29000,
      vgm: 29500,
      temperature: -5,
      vent: "Open",
      ventUnit: "cm³/h",
      sealNumber: "SN009",
      secondarySealNumber: "SSN009",
      planCode: "PA009",
      gnMethod: "By Land",
      owner: "Owner I",
      cargoType: "Pharmaceuticals",
      class: "Class 9",
      unno: "UN009",
      cargoDescription: "Medicines",
      ctrlClass: "A",
      domesticOrForeign: "Nội địa",
      notes: "Temperature-sensitive",
      oogTop: 3.6,
      oogLeft: 2.1,
      oogRight: 2.2,
      oogBack: 2.7,
      oogFront: 2.9,
      loadingInstructions: "Do not expose to heat",
      tag: "T009",
      transitPort: "Cảng Cát Lái",
      deliveryPort: "Cảng TP. Hồ Chí Minh",
    },
    {
      Masid: "010",
      stt: 10,
      containerNumber: "CNT010",
      operator: "Operator J",
      bookingNumber: "BN010",
      size: "20ft",
      isoSize: "ISO20",
      feType: "Empty",
      portOfLoading: "Cảng TP. Hồ Chí Minh",
      dischargePort: "Cảng Đà Nẵng",
      destinationPort: "Cảng Hải Phòng",
      cargoWeight: 12000,
      vgm: 12500,
      temperature: 20,
      vent: "Closed",
      ventUnit: "cm³/h",
      sealNumber: "SN010",
      secondarySealNumber: "SSN010",
      planCode: "PA010",
      gnMethod: "By Sea",
      owner: "Owner J",
      cargoType: "Automobiles",
      class: "Class 10",
      unno: "UN010",
      cargoDescription: "Cars",
      ctrlClass: "B",
      domesticOrForeign: "Ngoại quốc",
      notes: "Large vehicles",
      oogTop: 3.7,
      oogLeft: 2.2,
      oogRight: 2.3,
      oogBack: 2.8,
      oogFront: 3.0,
      loadingInstructions: "Ensure stable transport",
      tag: "T010",
      transitPort: "Cảng Cát Lái",
      deliveryPort: "Cảng Vũng Tàu",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("VesselTransfer");

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "stt", headerName: t("stt"), editable: true },
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "operator", headerName: t("operator"), editable: true },
      {
        field: "bookingNumber",
        headerName: t("bookingNumber"),
        editable: true,
      },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "feType", headerName: t("feType"), editable: true },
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
      { field: "cargoWeight", headerName: t("cargoWeight"), editable: true },
      { field: "vgm", headerName: t("vgm"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "vent", headerName: t("vent"), editable: true },
      { field: "ventUnit", headerName: t("ventUnit"), editable: true },
      { field: "sealNumber", headerName: t("sealNumber"), editable: true },
      {
        field: "secondarySealNumber",
        headerName: t("secondarySealNumber"),
        editable: true,
      },
      { field: "planCode", headerName: t("planCode"), editable: true },
      { field: "gnMethod", headerName: t("gnMethod"), editable: true },
      { field: "owner", headerName: t("owner"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      { field: "class", headerName: t("class"), editable: true },
      { field: "unno", headerName: t("unno"), editable: true },
      {
        field: "cargoDescription",
        headerName: t("cargoDescription"),
        editable: true,
      },
      { field: "ctrlClass", headerName: t("ctrlClass"), editable: true },
      {
        field: "domesticOrForeign",
        headerName: t("domesticOrForeign"),
        editable: true,
      },
      { field: "notes", headerName: t("notes"), editable: true },
      { field: "oogTop", headerName: t("oogTop"), editable: true },
      { field: "oogLeft", headerName: t("oogLeft"), editable: true },
      { field: "oogRight", headerName: t("oogRight"), editable: true },
      { field: "oogBack", headerName: t("oogBack"), editable: true },
      { field: "oogFront", headerName: t("oogFront"), editable: true },
      {
        field: "loadingInstructions",
        headerName: t("loadingInstructions"),
        editable: true,
      },
      { field: "tag", headerName: t("tag"), editable: true },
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
      const newRows: VesselTransfer[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          Masid: (currentRowCount + i + 1).toString(),
          stt: currentRowCount + i + 1,
          containerNumber: "",
          operator: "",
          bookingNumber: "",
          size: "",
          isoSize: "",
          feType: "",
          portOfLoading: "",
          dischargePort: "",
          destinationPort: "",
          cargoWeight: 0,
          vgm: 0,
          temperature: 0,
          vent: "",
          ventUnit: "",
          sealNumber: "",
          secondarySealNumber: "",
          planCode: "",
          gnMethod: "",
          owner: "",
          cargoType: "",
          class: "",
          unno: "",
          cargoDescription: "",
          ctrlClass: "",
          domesticOrForeign: "",
          notes: "",
          oogTop: 0,
          oogLeft: 0,
          oogRight: 0,
          oogBack: 0,
          oogFront: 0,
          loadingInstructions: "",
          tag: "",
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
          <>
            <div
              style={{ display: "flex", flexDirection: "column" }}
              className=""
            >
              <Row className="gutter-row">
                <Col className="" span={5}>
                  <InputShip />
                </Col>
              </Row>
              {/* Tabs */}
              <Tabs
                defaultActiveKey="1"
                tabBarGutter={80}
                style={{ width: "700px" }}
              >
                <Tabs.TabPane tab={t("cancelexport")} key="1">
                  {/* Content for Tab 1 */}
                </Tabs.TabPane>
                <Tabs.TabPane tab={t("handle")} key="2">
                  {/* Content for Tab 2 */}
                </Tabs.TabPane>
                <Tabs.TabPane tab={t("temporary")} key="3">
                  {/* Content for Tab 3 */}
                </Tabs.TabPane>
              </Tabs>
              {/* Select */}
              <div style={{ marginBottom: "-12px" }} className="">
                <Row
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                  gutter={12}
                >
                  {[
                    { span: 4, placeholder: t("containertype") },
                    { span: 4, placeholder: t("protype") },
                    { span: 4, placeholder: t("status") },
                    { span: 4, placeholder: t("operator") },
                  ].map((item, index) => (
                    <Col key={index} className="gutter-row" span={item.span}>
                      <Cselect
                        style={{
                          width: "100%",
                          height: "36px",
                          marginTop: "16.5px",
                        }}
                        placeholder={item.placeholder}
                      />
                    </Col>
                  ))}
                  {[
                    {
                      span: 2,
                      title: t("full/empty"),
                      options: [
                        { value: "option1", label: "F" },
                        { value: "option2", label: "E" },
                      ],
                    },
                    {
                      span: 3,
                      title: t("direction"),
                      options: [
                        { value: "option1", label: t("import") },
                        { value: "option2", label: t("export") },
                      ],
                    },
                    {
                      span: 3,
                      title: t("full/empty"),
                      options: [
                        { value: "option1", label: "20" },
                        { value: "option2", label: "40" },
                        { value: "option3", label: "45" },
                      ],
                    },
                  ].map((item, index) => (
                    <Col key={index} className="gutter-row" span={item.span}>
                      <div
                        style={{
                          border: "1px solid #d9d9d9",
                          padding: "10px",
                          height: "70%",
                          borderRadius: "4px",
                        }}
                      >
                        <h4>{item.title}</h4>
                        <Form.Item>
                          <Radio.Group style={{ display: "flex", gap: "12px" }}>
                            {item.options.map((option, idx) => (
                              <Radio key={idx} value={option.value}>
                                {option.label}
                              </Radio>
                            ))}
                          </Radio.Group>
                        </Form.Item>
                      </div>
                    </Col>
                  ))}
                </Row>
              </div>
              {/* Button */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <InputSearch placeholder={t("search")} />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "12px",
                  }}
                  className=""
                >
                  <Button
                    className="btn-query"
                    type="default"
                    style={{
                      padding: "18px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#EFB008",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                  </Button>
                  <ActionButtons
                    onAdd={addRow}
                    onDelete={deleteRow}
                    onSave={onSave}
                  />
                </div>
              </div>
              {/* Table */}
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                onCellValueChanged={onCellValueChanged}
                gridRef={gridRef}
                maxRowsVisible={11}
                columnFlex={0}
              />
            </div>
          </>
        }
        content2={
          <div className="">
            <AgGridComponent
              rowData={[
                { shipcode: "SC001", year: "2023" },
                { shipcode: "SC002", year: "2024" },
              ]}
              columnDefs={[
                {
                  field: "shipcode",
                  headerName: t("shipcode"),
                  editable: true,
                },
                { field: "year", headerName: t("year"), editable: true },
              ]}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={2}
              columnFlex={1}
            />
          </div>
        }
      />
    </div>
  );
};

export default VesselTransfer;
