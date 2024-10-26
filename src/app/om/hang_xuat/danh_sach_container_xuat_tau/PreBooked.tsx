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
} from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import Cselect from "@/components/basicUI/Cselect";
import {
  AiOutlineExport,
  AiOutlineImport,
  AiOutlineLoading3Quarters,
} from "react-icons/ai";

// Định nghĩa interface PreBooked
export interface PreBooked {
  stt: number;
  containerNumber: string; // Số container
  operator: string; // Hãng khai thác
  bookingNumber: number; // Số đặt hàng
  size: string; // Kích cỡ
  isoSize: string; // Kích cỡ iso
  feType: string; // F/E
  loadingPort: string; // Cảng xếp
  dischargePort: string; // Cảng dỡ
  destinationPort: string; // Cảng đích
  cargoWeight: number; // TL hàng (float)
  vgm: boolean; // VGM (boolean)
  temperature?: number; // Nhiệt độ
  vent?: string; // Vent
  ventUnit?: string; // Vent_unit
  sealNumber: string; // Số niêm chì
  sealNumber2?: string; // Số niêm chì 2 (optional)
  solution: string; // Phương án
  deliveryMethod: string; // Phương thức giao nhận
  shipper: string; // Chủ hàng
  cargoType: string; // Loại hàng
  cargoClass: string; // Class
  unno: string; // UNNO
  goodsDescription: string; // Hàng Hóa
  containerClass: string; // CntrClass
  domesticForeign: string; // Hàng Nội/Ngoại
  notes?: string; // Ghi chú (optional)
  oogTop?: number; // OOG_TOP (float)
  oogLeft?: number; // OOG_Left (float)
  oogRight?: number; // OOG_Right (float)
  oogBack?: number; // OOG_Back (float)
  oogFront?: number; // OOG_FRONT (float)
  handlingInstructions?: string; // Chỉ dẫn xếp dỡ (optional)
  team: string; // Team
  transshipmentPort: string; // Cảng chuyến
  deliveryPort: string; // Cảng giao nhận
}

const PreBooked: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<PreBooked[]>([]); // Track các dòng đã được chỉnh sửa

  const [rowData, setRowData] = useState<PreBooked[]>([
    {
      stt: 1,
      containerNumber: "C001",
      operator: "Operator A",
      bookingNumber: 12345,
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      loadingPort: "Port A",
      dischargePort: "Port B",
      destinationPort: "Port C",
      cargoWeight: 24000.5,
      vgm: true,
      temperature: -5,
      vent: "Open",
      ventUnit: "Cubic meter",
      sealNumber: "S001",
      sealNumber2: "S002",
      solution: "Solution A",
      deliveryMethod: "Method A",
      shipper: "Shipper A",
      cargoType: "Type A",
      cargoClass: "Class A",
      unno: "UN001",
      goodsDescription: "Goods A",
      containerClass: "Class A",
      domesticForeign: "Domestic",
      notes: "Handle with care",
      oogTop: 1.2,
      oogLeft: 0.5,
      oogRight: 0.5,
      oogBack: 1.0,
      oogFront: 1.3,
      handlingInstructions: "Stack on top",
      team: "Team A",
      transshipmentPort: "Port D",
      deliveryPort: "Port E",
    },
    {
      stt: 2,
      containerNumber: "C002",
      operator: "Operator B",
      bookingNumber: 12346,
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      loadingPort: "Port D",
      dischargePort: "Port E",
      destinationPort: "Port F",
      cargoWeight: 10000.0,
      vgm: false,
      temperature: 0,
      vent: "Closed",
      ventUnit: "Cubic meter",
      sealNumber: "S002",
      solution: "Solution B",
      deliveryMethod: "Method B",
      shipper: "Shipper B",
      cargoType: "Type B",
      cargoClass: "Class B",
      unno: "UN002",
      goodsDescription: "Goods B",
      containerClass: "Class B",
      domesticForeign: "Foreign",
      notes: "Fragile",
      oogTop: 1.1,
      oogLeft: 0.6,
      oogRight: 0.4,
      oogBack: 1.1,
      oogFront: 1.2,
      handlingInstructions: "Use special tools",
      team: "Team B",
      transshipmentPort: "Port Y",
      deliveryPort: "Port Z",
    },
    {
      stt: 3,
      containerNumber: "C003",
      operator: "Operator C",
      bookingNumber: 12347,
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      loadingPort: "Port G",
      dischargePort: "Port H",
      destinationPort: "Port I",
      cargoWeight: 30000.2,
      vgm: true,
      temperature: 5,
      vent: "Open",
      ventUnit: "Cubic meter",
      sealNumber: "S003",
      sealNumber2: "S004",
      solution: "Solution C",
      deliveryMethod: "Method C",
      shipper: "Shipper C",
      cargoType: "Type C",
      cargoClass: "Class C",
      unno: "UN003",
      goodsDescription: "Goods C",
      containerClass: "Class C",
      domesticForeign: "Domestic",
      notes: "Perishable goods",
      oogTop: 1.0,
      oogLeft: 0.7,
      oogRight: 0.3,
      oogBack: 1.2,
      oogFront: 1.0,
      handlingInstructions: "Ventilation required",
      team: "Team C",
      transshipmentPort: "Port M",
      deliveryPort: "Port N",
    },
    {
      stt: 4,
      containerNumber: "C004",
      operator: "Operator D",
      bookingNumber: 12348,
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      loadingPort: "Port J",
      dischargePort: "Port K",
      destinationPort: "Port L",
      cargoWeight: 18000.8,
      vgm: false,
      temperature: 12,
      vent: "Closed",
      ventUnit: "Cubic meter",
      sealNumber: "S004",
      solution: "Solution D",
      deliveryMethod: "Method D",
      shipper: "Shipper D",
      cargoType: "Type D",
      cargoClass: "Class D",
      unno: "UN004",
      goodsDescription: "Goods D",
      containerClass: "Class D",
      domesticForeign: "Foreign",
      notes: "Hazardous material",
      oogTop: 1.3,
      oogLeft: 0.8,
      oogRight: 0.5,
      oogBack: 1.0,
      oogFront: 1.4,
      handlingInstructions: "Requires special handling",
      team: "Team D",
      transshipmentPort: "Port P",
      deliveryPort: "Port Q",
    },
    {
      stt: 5,
      containerNumber: "C005",
      operator: "Operator E",
      bookingNumber: 12349,
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      loadingPort: "Port M",
      dischargePort: "Port N",
      destinationPort: "Port O",
      cargoWeight: 26000.0,
      vgm: true,
      temperature: -20,
      vent: "Open",
      ventUnit: "Cubic meter",
      sealNumber: "S005",
      solution: "Solution E",
      deliveryMethod: "Method E",
      shipper: "Shipper E",
      cargoType: "Type E",
      cargoClass: "Class E",
      unno: "UN005",
      goodsDescription: "Goods E",
      containerClass: "Class E",
      domesticForeign: "Domestic",
      notes: "Handle with care",
      oogTop: 1.2,
      oogLeft: 0.6,
      oogRight: 0.4,
      oogBack: 1.2,
      oogFront: 1.1,
      handlingInstructions: "Do not stack",
      team: "Team E",
      transshipmentPort: "Port T",
      deliveryPort: "Port U",
    },
    {
      stt: 6,
      containerNumber: "C006",
      operator: "Operator F",
      bookingNumber: 12350,
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      loadingPort: "Port P",
      dischargePort: "Port Q",
      destinationPort: "Port R",
      cargoWeight: 20000.0,
      vgm: true,
      temperature: 18,
      vent: "Open",
      ventUnit: "Cubic meter",
      sealNumber: "S006",
      solution: "Solution F",
      deliveryMethod: "Method F",
      shipper: "Shipper F",
      cargoType: "Type F",
      cargoClass: "Class F",
      unno: "UN006",
      goodsDescription: "Goods F",
      containerClass: "Class F",
      domesticForeign: "Foreign",
      oogTop: 1.3,
      oogLeft: 0.7,
      oogRight: 0.5,
      oogBack: 1.1,
      oogFront: 1.2,
      team: "Team F",
      transshipmentPort: "Port U",
      deliveryPort: "Port V",
    },
    {
      stt: 1,
      containerNumber: "C001",
      operator: "Operator A",
      bookingNumber: 12345,
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      loadingPort: "Port A",
      dischargePort: "Port B",
      destinationPort: "Port C",
      cargoWeight: 24000.5,
      vgm: true,
      temperature: -5,
      vent: "Open",
      ventUnit: "Cubic meter",
      sealNumber: "S001",
      sealNumber2: "S002",
      solution: "Solution A",
      deliveryMethod: "Method A",
      shipper: "Shipper A",
      cargoType: "Type A",
      cargoClass: "Class A",
      unno: "UN001",
      goodsDescription: "Goods A",
      containerClass: "Class A",
      domesticForeign: "Domestic",
      notes: "Handle with care",
      oogTop: 1.2,
      oogLeft: 0.5,
      oogRight: 0.5,
      oogBack: 1.0,
      oogFront: 1.3,
      handlingInstructions: "Stack on top",
      team: "Team A",
      transshipmentPort: "Port D",
      deliveryPort: "Port E",
    },
    {
      stt: 2,
      containerNumber: "C002",
      operator: "Operator B",
      bookingNumber: 12346,
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      loadingPort: "Port D",
      dischargePort: "Port E",
      destinationPort: "Port F",
      cargoWeight: 10000.0,
      vgm: false,
      temperature: 0,
      vent: "Closed",
      ventUnit: "Cubic meter",
      sealNumber: "S002",
      solution: "Solution B",
      deliveryMethod: "Method B",
      shipper: "Shipper B",
      cargoType: "Type B",
      cargoClass: "Class B",
      unno: "UN002",
      goodsDescription: "Goods B",
      containerClass: "Class B",
      domesticForeign: "Foreign",
      notes: "Fragile",
      oogTop: 1.1,
      oogLeft: 0.6,
      oogRight: 0.4,
      oogBack: 1.1,
      oogFront: 1.2,
      handlingInstructions: "Use special tools",
      team: "Team B",
      transshipmentPort: "Port Y",
      deliveryPort: "Port Z",
    },
    {
      stt: 1,
      containerNumber: "C001",
      operator: "Operator A",
      bookingNumber: 12345,
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      loadingPort: "Port A",
      dischargePort: "Port B",
      destinationPort: "Port C",
      cargoWeight: 24000.5,
      vgm: true,
      temperature: -5,
      vent: "Open",
      ventUnit: "Cubic meter",
      sealNumber: "S001",
      sealNumber2: "S002",
      solution: "Solution A",
      deliveryMethod: "Method A",
      shipper: "Shipper A",
      cargoType: "Type A",
      cargoClass: "Class A",
      unno: "UN001",
      goodsDescription: "Goods A",
      containerClass: "Class A",
      domesticForeign: "Domestic",
      notes: "Handle with care",
      oogTop: 1.2,
      oogLeft: 0.5,
      oogRight: 0.5,
      oogBack: 1.0,
      oogFront: 1.3,
      handlingInstructions: "Stack on top",
      team: "Team A",
      transshipmentPort: "Port D",
      deliveryPort: "Port E",
    },
    {
      stt: 2,
      containerNumber: "C002",
      operator: "Operator B",
      bookingNumber: 12346,
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      loadingPort: "Port D",
      dischargePort: "Port E",
      destinationPort: "Port F",
      cargoWeight: 10000.0,
      vgm: false,
      temperature: 0,
      vent: "Closed",
      ventUnit: "Cubic meter",
      sealNumber: "S002",
      solution: "Solution B",
      deliveryMethod: "Method B",
      shipper: "Shipper B",
      cargoType: "Type B",
      cargoClass: "Class B",
      unno: "UN002",
      goodsDescription: "Goods B",
      containerClass: "Class B",
      domesticForeign: "Foreign",
      notes: "Fragile",
      oogTop: 1.1,
      oogLeft: 0.6,
      oogRight: 0.4,
      oogBack: 1.1,
      oogFront: 1.2,
      handlingInstructions: "Use special tools",
      team: "Team B",
      transshipmentPort: "Port Y",
      deliveryPort: "Port Z",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("PreBooked");

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: "STT",
        field: "stt",
        editable: true,
      },
      {
        headerName: t("containerNumber"),
        field: "containerNumber",
        editable: true,
      },
      { headerName: t("operator"), field: "operator", editable: true },
      {
        headerName: t("bookingNumber"),
        field: "bookingNumber",
        editable: true,
      },
      { headerName: t("size"), field: "size", editable: true },
      { headerName: t("isoSize"), field: "isoSize", editable: true },
      { headerName: t("feType"), field: "feType", editable: true },
      { headerName: t("loadingPort"), field: "loadingPort", editable: true },
      {
        headerName: t("dischargePort"),
        field: "dischargePort",
        editable: true,
      },
      {
        headerName: t("destinationPort"),
        field: "destinationPort",
        editable: true,
      },
      { headerName: t("cargoWeight"), field: "cargoWeight", editable: true },
      {
        headerName: t("vgm"),
        field: "vgm",
        cellRenderer: "booleanCellRenderer",
        editable: true,
      },
      { headerName: t("temperature"), field: "temperature", editable: true },
      { headerName: t("vent"), field: "vent", editable: true },
      { headerName: t("ventUnit"), field: "ventUnit", editable: true },
      { headerName: t("sealNumber"), field: "sealNumber", editable: true },
      { headerName: t("sealNumber2"), field: "sealNumber2", editable: true },
      { headerName: t("solution"), field: "solution", editable: true },
      {
        headerName: t("deliveryMethod"),
        field: "deliveryMethod",
        editable: true,
      },
      { headerName: t("shipper"), field: "shipper", editable: true },
      { headerName: t("cargoType"), field: "cargoType", editable: true },
      { headerName: t("cargoClass"), field: "cargoClass", editable: true },
      { headerName: t("unno"), field: "unno", editable: true },
      {
        headerName: t("goodsDescription"),
        field: "goodsDescription",
        editable: true,
      },
      {
        headerName: t("containerClass"),
        field: "containerClass",
        editable: true,
      },
      {
        headerName: t("domesticForeign"),
        field: "domesticForeign",
        editable: true,
      },
      { headerName: t("notes"), field: "notes", editable: true },
      { headerName: t("oogTop"), field: "oogTop", editable: true },
      { headerName: t("oogLeft"), field: "oogLeft", editable: true },
      { headerName: t("oogRight"), field: "oogRight", editable: true },
      { headerName: t("oogBack"), field: "oogBack", editable: true },
      { headerName: t("oogFront"), field: "oogFront", editable: true },
      {
        headerName: t("handlingInstructions"),
        field: "handlingInstructions",
        editable: true,
      },
      { headerName: t("team"), field: "team", editable: true },
      {
        headerName: t("transshipmentPort"),
        field: "transshipmentPort",
        editable: true,
      },
      { headerName: t("deliveryPort"), field: "deliveryPort", editable: true },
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
      const existingRow = prev.find(
        (row) => row.containerNumber === event.data.containerNumber
      );
      if (existingRow) {
        return prev.map((row) =>
          row.containerNumber === event.data.containerNumber
            ? { ...event.data }
            : row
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
      const newRows: PreBooked[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          stt: currentRowCount + i + 1,
          containerNumber: `Container ${currentRowCount + i + 1}`,
          operator: "",
          bookingNumber: 0,
          size: "",
          isoSize: "",
          feType: "",
          loadingPort: "",
          dischargePort: "",
          destinationPort: "",
          cargoWeight: 0,
          vgm: false,
          sealNumber: "",
          solution: "",
          deliveryMethod: "",
          shipper: "",
          cargoType: "",
          cargoClass: "",
          unno: "",
          goodsDescription: "",
          containerClass: "",
          domesticForeign: "",
          team: "",
          transshipmentPort: "",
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
    setIsModalVisible(false);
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
    return null;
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
        layoutType={1}
        content1={
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: "-30px",
              }}
              className=""
            >
              {/* Select */}
              <div
                style={{ marginBottom: "-12px", display: "flex", gap: "22px" }}
                className=""
              >
                {/* Select */}
                <Row
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    width: "50%",
                  }}
                  gutter={12}
                >
                  {[
                    { span: 12, placeholder: t("bookingNumber") },
                    { span: 12, placeholder: t("kt") },
                    { span: 8, placeholder: t("contype") },
                    { span: 8, placeholder: t("protype") },
                    { span: 8, placeholder: t("target") },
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
                </Row>
                {/* Radio checkbox */}
                <Row
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginTop: "12px",
                    width: "50%",
                  }}
                  gutter={12}
                >
                  {[
                    {
                      span: 5,
                      title: t("size"),
                      options: [
                        { value: "option1", label: "20" },
                        { value: "option2", label: "40" },
                        { value: "option3", label: "45" },
                      ],
                    },
                    {
                      span: 5,
                      title: t("method"),
                      options: [
                        { value: "option1", label: t("exportport") },
                        { value: "option2", label: t("exportstraight") },
                      ],
                    },
                    {
                      span: 4,
                      title: t("domesticForeign"),
                      options: [
                        { value: "option1", label: t("domestic") },
                        { value: "option2", label: t("foreign") },
                      ],
                    },
                    {
                      span: 5,
                      title: t("full/empty"),
                      options: [
                        { value: "option1", label: "F" },
                        { value: "option2", label: "E" },
                      ],
                    },
                    {
                      span: 5,
                      title: t("direction"),
                      options: [
                        { value: "option1", label: t("import") },
                        { value: "option2", label: t("export") },
                      ],
                    },
                  ].map((item, index) => (
                    <Col key={index} className="gutter-row" span={item.span}>
                      <div
                        style={{
                          border: "1px solid #d9d9d9",
                          padding: "10px",
                          height: "85%",
                          borderRadius: "4px",
                        }}
                      >
                        <h4>{item.title}</h4>
                        <Form.Item>
                          <Radio.Group
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "12px",
                            }}
                          >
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
              <div style={{ display: "flex", justifyContent: "space-between" }}>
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
                    className="btn-add"
                    type="primary"
                    style={{
                      padding: "18px",
                      border: "1px solid #5DC9EF",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      textTransform: "uppercase",
                      backgroundColor: "white",
                      color: "#5DC9EF",
                    }}
                    onMouseEnter={(e) => {
                      const icon = e.currentTarget.querySelector("svg");
                      if (icon) icon.style.color = "white";
                    }}
                    onMouseLeave={(e) => {
                      const icon = e.currentTarget.querySelector("svg");
                      if (icon) icon.style.color = "#EFB008";
                    }}
                  >
                    <AiOutlineExport color="#EFB008" size={20} />{" "}
                    {t("exportExcel")}
                  </Button>

                  <Button
                    className="btn-add"
                    type="primary"
                    style={{
                      padding: "18px",
                      border: "1px solid #5DC9EF",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      textTransform: "uppercase",
                      backgroundColor: "white",
                      color: "#5DC9EF",
                    }}
                    onMouseEnter={(e) => {
                      const icon = e.currentTarget.querySelector("svg");
                      if (icon) icon.style.color = "white";
                    }}
                    onMouseLeave={(e) => {
                      const icon = e.currentTarget.querySelector("svg");
                      if (icon) icon.style.color = "#39BF2D";
                    }}
                  >
                    <AiOutlineImport color="#39BF2D" size={20} />{" "}
                    {t("importExcel")}
                  </Button>
                  <div
                    style={{ height: "37px" }}
                    className="vertical-divider"
                  ></div>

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
                maxRowsVisible={9}
                columnFlex={0}
              />
            </div>
          </>
        }
      />
    </div>
  );
};

export default PreBooked;
