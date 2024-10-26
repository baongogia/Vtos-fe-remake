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
import { Modal, InputNumber, message, Button, Radio, Col, Row } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import {
  AiOutlineExport,
  AiOutlineImport,
  AiOutlineLoading3Quarters,
} from "react-icons/ai";
import { IoIosSave } from "react-icons/io";

// Định nghĩa interface OMReconcile
export interface OMReconcile {
  Masid: number;
  direction1: string;
  planCode1: string;
  gnMethod1: string;
  cargoType1: string;
  domesticOrForeign1: string;
  class1: string;
  unno1: string;
  temperature1: number;
  deliveryPort1: string;
  transitPort1: string;
  containerNumber: string;
  vesselCode: string;
  year: number;
  voyage: string;
  operator: string;
  size: string;
  isoSize: string;
  containerStatus1: string;
  cargoWeight: number;
  vgm: number;
  portOfLoading: string;
  dischargePort: string;
  destinationPort: string;
  direction: string;
  planCode: string;
  gnMethod: string;
  cargoType: string;
  domesticOrForeign: string;
  class: string;
  unno: string;
  temperature: number;
  deliveryPort: string;
  transitPort: string;
  containerStatus: string;
  customsDeclaration: string;
  sealNumber: string;
  bookingNumber: string;
}

const OMReconcile: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<OMReconcile[]>([]); // Track các dòng đã được chỉnh sửa

  const [rowData, setRowData] = useState<OMReconcile[]>([
    {
      Masid: 1,
      direction1: "East",
      planCode1: "Plan_1709",
      gnMethod1: "Method C",
      cargoType1: "Type Y",
      domesticOrForeign1: "Domestic",
      class1: "Class 2",
      unno1: "UN136",
      temperature1: 20.2,
      deliveryPort1: "Port_C",
      transitPort1: "Port_X",
      containerNumber: "CONT_5738",
      vesselCode: "VES_123",
      year: 2021,
      voyage: "VOY_15",
      operator: "Operator_A",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus1: "Full",
      cargoWeight: 3500.75,
      vgm: 3600.25,
      portOfLoading: "Port_A",
      dischargePort: "Port_B",
      destinationPort: "Port_C",
      direction: "North",
      planCode: "Plan_3456",
      gnMethod: "Method A",
      cargoType: "Type X",
      domesticOrForeign: "Foreign",
      class: "Class 1",
      unno: "UN109",
      temperature: 18.5,
      deliveryPort: "Port_Y",
      transitPort: "Port_Z",
      containerStatus: "Empty",
      customsDeclaration: "DECL_7583",
      sealNumber: "SEAL_4257",
      bookingNumber: "BOOK_7324",
    },
    {
      Masid: 2,
      direction1: "West",
      planCode1: "Plan_8747",
      gnMethod1: "Method A",
      cargoType1: "Type Z",
      domesticOrForeign1: "Foreign",
      class1: "Class 1",
      unno1: "UN584",
      temperature1: 25.5,
      deliveryPort1: "Port_A",
      transitPort1: "Port_X",
      containerNumber: "CONT_5467",
      vesselCode: "VES_456",
      year: 2020,
      voyage: "VOY_12",
      operator: "Operator_B",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus1: "Empty",
      cargoWeight: 2600.25,
      vgm: 2650.75,
      portOfLoading: "Port_D",
      dischargePort: "Port_F",
      destinationPort: "Port_H",
      direction: "South",
      planCode: "Plan_6748",
      gnMethod: "Method B",
      cargoType: "Type Y",
      domesticOrForeign: "Domestic",
      class: "Class 2",
      unno: "UN672",
      temperature: 21.5,
      deliveryPort: "Port_V",
      transitPort: "Port_X",
      containerStatus: "Full",
      customsDeclaration: "DECL_5003",
      sealNumber: "SEAL_4794",
      bookingNumber: "BOOK_1096",
    },
    {
      Masid: 3,
      direction1: "North",
      planCode1: "Plan_3345",
      gnMethod1: "Method B",
      cargoType1: "Type X",
      domesticOrForeign1: "Domestic",
      class1: "Class 3",
      unno1: "UN294",
      temperature1: 15.3,
      deliveryPort1: "Port_D",
      transitPort1: "Port_Y",
      containerNumber: "CONT_1234",
      vesselCode: "VES_789",
      year: 2022,
      voyage: "VOY_34",
      operator: "Operator_C",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus1: "Full",
      cargoWeight: 4100.0,
      vgm: 4200.1,
      portOfLoading: "Port_B",
      dischargePort: "Port_G",
      destinationPort: "Port_Z",
      direction: "East",
      planCode: "Plan_6543",
      gnMethod: "Method C",
      cargoType: "Type Z",
      domesticOrForeign: "Foreign",
      class: "Class 1",
      unno: "UN543",
      temperature: 23.5,
      deliveryPort: "Port_W",
      transitPort: "Port_Q",
      containerStatus: "Empty",
      customsDeclaration: "DECL_1234",
      sealNumber: "SEAL_7890",
      bookingNumber: "BOOK_1235",
    },
    {
      Masid: 4,
      direction1: "South",
      planCode1: "Plan_7856",
      gnMethod1: "Method C",
      cargoType1: "Type Y",
      domesticOrForeign1: "Foreign",
      class1: "Class 2",
      unno1: "UN237",
      temperature1: 17.8,
      deliveryPort1: "Port_E",
      transitPort1: "Port_Z",
      containerNumber: "CONT_9821",
      vesselCode: "VES_888",
      year: 2019,
      voyage: "VOY_23",
      operator: "Operator_D",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus1: "Empty",
      cargoWeight: 1800.5,
      vgm: 1900.75,
      portOfLoading: "Port_C",
      dischargePort: "Port_H",
      destinationPort: "Port_F",
      direction: "West",
      planCode: "Plan_9002",
      gnMethod: "Method B",
      cargoType: "Type X",
      domesticOrForeign: "Domestic",
      class: "Class 1",
      unno: "UN768",
      temperature: 19.4,
      deliveryPort: "Port_Y",
      transitPort: "Port_X",
      containerStatus: "Full",
      customsDeclaration: "DECL_3445",
      sealNumber: "SEAL_1324",
      bookingNumber: "BOOK_5728",
    },
    {
      Masid: 5,
      direction1: "North",
      planCode1: "Plan_2345",
      gnMethod1: "Method A",
      cargoType1: "Type Z",
      domesticOrForeign1: "Foreign",
      class1: "Class 1",
      unno1: "UN435",
      temperature1: 30.5,
      deliveryPort1: "Port_B",
      transitPort1: "Port_X",
      containerNumber: "CONT_7485",
      vesselCode: "VES_555",
      year: 2024,
      voyage: "VOY_54",
      operator: "Operator_E",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus1: "Full",
      cargoWeight: 4500.2,
      vgm: 4600.8,
      portOfLoading: "Port_E",
      dischargePort: "Port_F",
      destinationPort: "Port_Z",
      direction: "East",
      planCode: "Plan_7654",
      gnMethod: "Method C",
      cargoType: "Type Y",
      domesticOrForeign: "Domestic",
      class: "Class 3",
      unno: "UN765",
      temperature: 22.5,
      deliveryPort: "Port_W",
      transitPort: "Port_Y",
      containerStatus: "Empty",
      customsDeclaration: "DECL_4321",
      sealNumber: "SEAL_9087",
      bookingNumber: "BOOK_5678",
    },
    {
      Masid: 6,
      direction1: "West",
      planCode1: "Plan_9567",
      gnMethod1: "Method B",
      cargoType1: "Type X",
      domesticOrForeign1: "Domestic",
      class1: "Class 2",
      unno1: "UN587",
      temperature1: 16.5,
      deliveryPort1: "Port_A",
      transitPort1: "Port_Y",
      containerNumber: "CONT_1235",
      vesselCode: "VES_654",
      year: 2023,
      voyage: "VOY_35",
      operator: "Operator_F",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus1: "Empty",
      cargoWeight: 1500.75,
      vgm: 1600.35,
      portOfLoading: "Port_F",
      dischargePort: "Port_G",
      destinationPort: "Port_X",
      direction: "North",
      planCode: "Plan_4325",
      gnMethod: "Method A",
      cargoType: "Type Z",
      domesticOrForeign: "Foreign",
      class: "Class 1",
      unno: "UN209",
      temperature: 28.2,
      deliveryPort: "Port_Z",
      transitPort: "Port_V",
      containerStatus: "Full",
      customsDeclaration: "DECL_7653",
      sealNumber: "SEAL_7654",
      bookingNumber: "BOOK_8765",
    },
    {
      Masid: 7,
      direction1: "East",
      planCode1: "Plan_7854",
      gnMethod1: "Method C",
      cargoType1: "Type Y",
      domesticOrForeign1: "Domestic",
      class1: "Class 3",
      unno1: "UN654",
      temperature1: 24.6,
      deliveryPort1: "Port_Z",
      transitPort1: "Port_X",
      containerNumber: "CONT_7825",
      vesselCode: "VES_777",
      year: 2021,
      voyage: "VOY_29",
      operator: "Operator_G",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus1: "Full",
      cargoWeight: 3200.6,
      vgm: 3300.25,
      portOfLoading: "Port_C",
      dischargePort: "Port_B",
      destinationPort: "Port_A",
      direction: "South",
      planCode: "Plan_5432",
      gnMethod: "Method B",
      cargoType: "Type Z",
      domesticOrForeign: "Foreign",
      class: "Class 1",
      unno: "UN409",
      temperature: 27.4,
      deliveryPort: "Port_Q",
      transitPort: "Port_T",
      containerStatus: "Empty",
      customsDeclaration: "DECL_2345",
      sealNumber: "SEAL_9032",
      bookingNumber: "BOOK_9087",
    },
    {
      Masid: 8,
      direction1: "West",
      planCode1: "Plan_5698",
      gnMethod1: "Method B",
      cargoType1: "Type X",
      domesticOrForeign1: "Foreign",
      class1: "Class 1",
      unno1: "UN532",
      temperature1: 21.5,
      deliveryPort1: "Port_Y",
      transitPort1: "Port_V",
      containerNumber: "CONT_9456",
      vesselCode: "VES_888",
      year: 2022,
      voyage: "VOY_10",
      operator: "Operator_H",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus1: "Empty",
      cargoWeight: 2100.3,
      vgm: 2200.75,
      portOfLoading: "Port_B",
      dischargePort: "Port_C",
      destinationPort: "Port_F",
      direction: "East",
      planCode: "Plan_7890",
      gnMethod: "Method A",
      cargoType: "Type Y",
      domesticOrForeign: "Domestic",
      class: "Class 2",
      unno: "UN432",
      temperature: 20.8,
      deliveryPort: "Port_W",
      transitPort: "Port_Z",
      containerStatus: "Full",
      customsDeclaration: "DECL_6745",
      sealNumber: "SEAL_5896",
      bookingNumber: "BOOK_9786",
    },
    {
      Masid: 9,
      direction1: "North",
      planCode1: "Plan_9347",
      gnMethod1: "Method A",
      cargoType1: "Type Z",
      domesticOrForeign1: "Foreign",
      class1: "Class 1",
      unno1: "UN738",
      temperature1: 29.7,
      deliveryPort1: "Port_X",
      transitPort1: "Port_Q",
      containerNumber: "CONT_4923",
      vesselCode: "VES_987",
      year: 2023,
      voyage: "VOY_76",
      operator: "Operator_I",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus1: "Full",
      cargoWeight: 4100.5,
      vgm: 4200.7,
      portOfLoading: "Port_Y",
      dischargePort: "Port_F",
      destinationPort: "Port_W",
      direction: "West",
      planCode: "Plan_0987",
      gnMethod: "Method C",
      cargoType: "Type X",
      domesticOrForeign: "Domestic",
      class: "Class 2",
      unno: "UN345",
      temperature: 24.9,
      deliveryPort: "Port_T",
      transitPort: "Port_S",
      containerStatus: "Empty",
      customsDeclaration: "DECL_7532",
      sealNumber: "SEAL_8475",
      bookingNumber: "BOOK_4930",
    },
    {
      Masid: 10,
      direction1: "South",
      planCode1: "Plan_4538",
      gnMethod1: "Method B",
      cargoType1: "Type X",
      domesticOrForeign1: "Foreign",
      class1: "Class 2",
      unno1: "UN102",
      temperature1: 22.3,
      deliveryPort1: "Port_V",
      transitPort1: "Port_Y",
      containerNumber: "CONT_6598",
      vesselCode: "VES_999",
      year: 2024,
      voyage: "VOY_89",
      operator: "Operator_J",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus1: "Full",
      cargoWeight: 3800.9,
      vgm: 3900.5,
      portOfLoading: "Port_C",
      dischargePort: "Port_G",
      destinationPort: "Port_H",
      direction: "East",
      planCode: "Plan_9847",
      gnMethod: "Method A",
      cargoType: "Type Y",
      domesticOrForeign: "Domestic",
      class: "Class 3",
      unno: "UN765",
      temperature: 19.5,
      deliveryPort: "Port_F",
      transitPort: "Port_R",
      containerStatus: "Empty",
      customsDeclaration: "DECL_4327",
      sealNumber: "SEAL_7984",
      bookingNumber: "BOOK_5983",
    },
  ]);

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("OMReconcile");

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "direction1", headerName: t("direction"), editable: true },
      { field: "planCode1", headerName: t("planCode"), editable: true },
      { field: "gnMethod1", headerName: t("gnMethod"), editable: true },
      { field: "cargoType1", headerName: t("cargoType"), editable: true },
      {
        field: "domesticOrForeign1",
        headerName: t("domesticOrForeign"),
        editable: true,
      },
      { field: "class1", headerName: t("class"), editable: true },
      { field: "unno1", headerName: t("unno"), editable: true },
      { field: "temperature1", headerName: t("temperature"), editable: true },
      {
        field: "deliveryPort1",
        headerName: t("deliveryPort"),
        editable: true,
      },
      { field: "transitPort1", headerName: t("transitPort"), editable: true },
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "vesselCode", headerName: t("vesselCode"), editable: true },
      { field: "year", headerName: t("year"), editable: true },
      { field: "voyage", headerName: t("voyage"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      {
        field: "containerStatus1",
        headerName: t("containerStatus"),
        editable: true,
      },
      { field: "cargoWeight", headerName: t("cargoWeight"), editable: true },
      { field: "vgm", headerName: t("vgm"), editable: true },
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
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "planCode", headerName: t("planCode"), editable: true },
      { field: "gnMethod", headerName: t("gnMethod"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      {
        field: "domesticOrForeign",
        headerName: t("domesticOrForeign"),
        editable: true,
      },
      { field: "class", headerName: t("class"), editable: true },
      { field: "unno", headerName: t("unno"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "deliveryPort", headerName: t("deliveryPort"), editable: true },
      { field: "transitPort", headerName: t("transitPort"), editable: true },
      {
        field: "containerStatus",
        headerName: t("containerStatus"),
        editable: true,
      },
      {
        field: "customsDeclaration",
        headerName: t("customsDeclaration"),
        editable: true,
      },
      { field: "sealNumber", headerName: t("sealNumber"), editable: true },
      {
        field: "bookingNumber",
        headerName: t("bookingNumber"),
        editable: true,
      },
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
      const newRows: OMReconcile[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          Masid: currentRowCount + i + 1,
          direction1: "",
          planCode1: "",
          gnMethod1: "",
          cargoType1: "",
          domesticOrForeign1: "",
          class1: "",
          unno1: "",
          temperature1: 0,
          deliveryPort1: "",
          transitPort1: "",
          containerNumber: "",
          vesselCode: "",
          year: new Date().getFullYear(),
          voyage: "",
          operator: "",
          size: "",
          isoSize: "",
          containerStatus1: "",
          cargoWeight: 0,
          vgm: 0,
          portOfLoading: "",
          dischargePort: "",
          destinationPort: "",
          direction: "",
          planCode: "",
          gnMethod: "",
          cargoType: "",
          domesticOrForeign: "",
          class: "",
          unno: "",
          temperature: 0,
          deliveryPort: "",
          transitPort: "",
          containerStatus: "",
          customsDeclaration: "",
          sealNumber: "",
          bookingNumber: "",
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
          <div
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
            className=""
          >
            {/* Input form */}
            <Row gutter={12}>
              <Col className="gutter-row" span={8}>
                <InputShip />
              </Col>
              <Col className="gutter-row" span={8}>
                <Cselect
                  style={{ width: "100%", height: "36px" }}
                  placeholder={`${t("kt")}`}
                />
              </Col>
              <Col className="gutter-row" span={8}>
                <Cselect
                  style={{ width: "100%", height: "36px" }}
                  placeholder={`${t("full/empty")}`}
                />
              </Col>
            </Row>
            {/* Check box */}
            <div>
              <Radio.Group
                style={{
                  display: "flex",
                  gap: "12px",
                }}
              >
                <Radio value={1}>{t("all")}</Radio>
                <Radio value={2}>{t("fit")}</Radio>
                <Radio value={3}>{t("nofit")}</Radio>

                <div
                  style={{ height: "24px" }}
                  className="vertical-divider"
                ></div>

                <Radio value={4}>{t("all")}</Radio>
                <Radio value={5}>{t("exportlist")}</Radio>
                <Radio value={6}>{t("inyard")}</Radio>
              </Radio.Group>
            </div>

            {/* Button */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
              className=""
            >
              <div style={{ display: "flex", gap: "12px" }} className="">
                <Button
                  className="btn-query"
                  type="default"
                  style={{
                    paddingLeft: "24px",
                    paddingRight: "24px",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "#5DC9EF",
                    color: "white",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  <IoIosSave size={20} />
                  {t("searchcont")}
                </Button>
                <Button
                  className="btn-query"
                  type="default"
                  style={{
                    paddingLeft: "24px",
                    paddingRight: "24px",
                    borderRadius: "4px",
                    backgroundColor: "white",
                    color: "#4F575E",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                    marginRight: "12px",
                  }}
                >
                  0 cont
                </Button>
              </div>
              <div style={{ display: "flex", gap: "12px" }} className="">
                <Button
                  className="btn-query"
                  type="default"
                  style={{
                    padding: "12px",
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
                <Button
                  className="btn-query"
                  type="default"
                  style={{
                    paddingLeft: "24px",
                    paddingRight: "24px",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "#5DC9EF",
                    color: "white",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  <IoIosSave size={20} />
                  {t("checkallvgm")}
                </Button>
                <Button
                  className="btn-query"
                  type="default"
                  style={{
                    paddingLeft: "24px",
                    paddingRight: "24px",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "#5DC9EF",
                    color: "white",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  <IoIosSave size={20} />
                  {t("checkall")}
                </Button>
              </div>
            </div>
          </div>
        }
        content2={
          <>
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

                <ActionButtons
                  onAdd={addRow}
                  onDelete={deleteRow}
                  onSave={onSave}
                />
              </div>
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={10}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default OMReconcile;
