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
import { BiSearchAlt } from "react-icons/bi";
import InputSearch from "@/components/basicUI/InputSearch";
import Cselect from "@/components/basicUI/Cselect";

// Định nghĩa interface TemporaryLoadList
export interface TemporaryLoadList {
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

const TemporaryLoadList: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<TemporaryLoadList[]>([]); // Track các dòng đã được chỉnh sửa

  const [rowData, setRowData] = useState<TemporaryLoadList[]>([
    {
      containerNumber: "Container 1",
      operator: "Operator A",
      bookingNumber: 12345,
      size: "40",
      isoSize: "ISO 1",
      feType: "F",
      loadingPort: "Port A",
      dischargePort: "Port B",
      destinationPort: "Port C",
      cargoWeight: 1000,
      vgm: true,
      sealNumber: "Seal 1",
      solution: "Solution A",
      deliveryMethod: "Delivery A",
      shipper: "Shipper A",
      cargoType: "Type A",
      cargoClass: "Class A",
      unno: "UN123",
      goodsDescription: "Goods A",
      containerClass: "Class 1",
      domesticForeign: "Nội",
      team: "Team A",
      transshipmentPort: "Port T",
      deliveryPort: "Port D",
    },
    {
      containerNumber: "Container 2",
      operator: "Operator B",
      bookingNumber: 12346,
      size: "20",
      isoSize: "ISO 2",
      feType: "E",
      loadingPort: "Port X",
      dischargePort: "Port Y",
      destinationPort: "Port Z",
      cargoWeight: 2000,
      vgm: false,
      sealNumber: "Seal 2",
      solution: "Solution B",
      deliveryMethod: "Delivery B",
      shipper: "Shipper B",
      cargoType: "Type B",
      cargoClass: "Class B",
      unno: "UN456",
      goodsDescription: "Goods B",
      containerClass: "Class 2",
      domesticForeign: "Ngoại",
      team: "Team B",
      transshipmentPort: "Port U",
      deliveryPort: "Port V",
    },
    {
      containerNumber: "Container 3",
      operator: "Operator C",
      bookingNumber: 12347,
      size: "45",
      isoSize: "ISO 3",
      feType: "F",
      loadingPort: "Port C",
      dischargePort: "Port D",
      destinationPort: "Port E",
      cargoWeight: 1500,
      vgm: true,
      sealNumber: "Seal 3",
      solution: "Solution C",
      deliveryMethod: "Delivery C",
      shipper: "Shipper C",
      cargoType: "Type C",
      cargoClass: "Class C",
      unno: "UN789",
      goodsDescription: "Goods C",
      containerClass: "Class 3",
      domesticForeign: "Nội",
      team: "Team C",
      transshipmentPort: "Port Q",
      deliveryPort: "Port R",
    },
    {
      containerNumber: "Container 4",
      operator: "Operator D",
      bookingNumber: 12348,
      size: "30",
      isoSize: "ISO 4",
      feType: "E",
      loadingPort: "Port M",
      dischargePort: "Port N",
      destinationPort: "Port O",
      cargoWeight: 2500,
      vgm: false,
      sealNumber: "Seal 4",
      solution: "Solution D",
      deliveryMethod: "Delivery D",
      shipper: "Shipper D",
      cargoType: "Type D",
      cargoClass: "Class D",
      unno: "UN101",
      goodsDescription: "Goods D",
      containerClass: "Class 4",
      domesticForeign: "Ngoại",
      team: "Team D",
      transshipmentPort: "Port P",
      deliveryPort: "Port S",
    },
    {
      containerNumber: "Container 5",
      operator: "Operator E",
      bookingNumber: 12349,
      size: "50",
      isoSize: "ISO 5",
      feType: "F",
      loadingPort: "Port F",
      dischargePort: "Port G",
      destinationPort: "Port H",
      cargoWeight: 1800,
      vgm: true,
      sealNumber: "Seal 5",
      solution: "Solution E",
      deliveryMethod: "Delivery E",
      shipper: "Shipper E",
      cargoType: "Type E",
      cargoClass: "Class E",
      unno: "UN234",
      goodsDescription: "Goods E",
      containerClass: "Class 5",
      domesticForeign: "Nội",
      team: "Team E",
      transshipmentPort: "Port I",
      deliveryPort: "Port J",
    },
    {
      containerNumber: "Container 6",
      operator: "Operator F",
      bookingNumber: 12350,
      size: "40",
      isoSize: "ISO 6",
      feType: "F",
      loadingPort: "Port H",
      dischargePort: "Port I",
      destinationPort: "Port J",
      cargoWeight: 2200,
      vgm: false,
      sealNumber: "Seal 6",
      solution: "Solution F",
      deliveryMethod: "Delivery F",
      shipper: "Shipper F",
      cargoType: "Type F",
      cargoClass: "Class F",
      unno: "UN567",
      goodsDescription: "Goods F",
      containerClass: "Class 6",
      domesticForeign: "Ngoại",
      team: "Team F",
      transshipmentPort: "Port K",
      deliveryPort: "Port L",
    },
    {
      containerNumber: "Container 7",
      operator: "Operator G",
      bookingNumber: 12351,
      size: "40",
      isoSize: "ISO 7",
      feType: "E",
      loadingPort: "Port L",
      dischargePort: "Port M",
      destinationPort: "Port N",
      cargoWeight: 2100,
      vgm: true,
      sealNumber: "Seal 7",
      solution: "Solution G",
      deliveryMethod: "Delivery G",
      shipper: "Shipper G",
      cargoType: "Type G",
      cargoClass: "Class G",
      unno: "UN890",
      goodsDescription: "Goods G",
      containerClass: "Class 7",
      domesticForeign: "Nội",
      team: "Team G",
      transshipmentPort: "Port O",
      deliveryPort: "Port P",
    },
    {
      containerNumber: "Container 8",
      operator: "Operator H",
      bookingNumber: 12352,
      size: "20",
      isoSize: "ISO 8",
      feType: "E",
      loadingPort: "Port S",
      dischargePort: "Port T",
      destinationPort: "Port U",
      cargoWeight: 1600,
      vgm: false,
      sealNumber: "Seal 8",
      solution: "Solution H",
      deliveryMethod: "Delivery H",
      shipper: "Shipper H",
      cargoType: "Type H",
      cargoClass: "Class H",
      unno: "UN012",
      goodsDescription: "Goods H",
      containerClass: "Class 8",
      domesticForeign: "Ngoại",
      team: "Team H",
      transshipmentPort: "Port V",
      deliveryPort: "Port W",
    },
    {
      containerNumber: "Container 9",
      operator: "Operator I",
      bookingNumber: 12353,
      size: "30",
      isoSize: "ISO 9",
      feType: "F",
      loadingPort: "Port X",
      dischargePort: "Port Y",
      destinationPort: "Port Z",
      cargoWeight: 3000,
      vgm: true,
      sealNumber: "Seal 9",
      solution: "Solution I",
      deliveryMethod: "Delivery I",
      shipper: "Shipper I",
      cargoType: "Type I",
      cargoClass: "Class I",
      unno: "UN345",
      goodsDescription: "Goods I",
      containerClass: "Class 9",
      domesticForeign: "Nội",
      team: "Team I",
      transshipmentPort: "Port Z",
      deliveryPort: "Port A",
    },
    {
      containerNumber: "Container 10",
      operator: "Operator J",
      bookingNumber: 12354,
      size: "45",
      isoSize: "ISO 10",
      feType: "E",
      loadingPort: "Port P",
      dischargePort: "Port Q",
      destinationPort: "Port R",
      cargoWeight: 2700,
      vgm: false,
      sealNumber: "Seal 10",
      solution: "Solution J",
      deliveryMethod: "Delivery J",
      shipper: "Shipper J",
      cargoType: "Type J",
      cargoClass: "Class J",
      unno: "UN678",
      goodsDescription: "Goods J",
      containerClass: "Class 10",
      domesticForeign: "Ngoại",
      team: "Team J",
      transshipmentPort: "Port S",
      deliveryPort: "Port T",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("TemporaryLoadList");

  const columnDefs: ColDef[] = useMemo(
    () => [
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
      const newRows: TemporaryLoadList[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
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
        layoutType={3}
        content1={
          <>
            <div
              style={{ display: "flex", flexDirection: "column" }}
              className=""
            >
              {/* Select */}
              <div style={{ marginBottom: "-12px" }} className="">
                {/* Select */}
                <Row
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                  gutter={12}
                >
                  {[
                    { span: 5, placeholder: t("status") },
                    { span: 5, placeholder: t("containernumber") },
                    { span: 4, placeholder: t("dischargePort") },
                    { span: 5, placeholder: t("protype") },
                    { span: 5, placeholder: t("operator") },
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

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  marginBottom: "12px",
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
                  <BiSearchAlt size={20} /> {t("truyvan")}
                </Button>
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
                maxRowsVisible={5}
                columnFlex={0}
              />
            </div>
          </>
        }
        content2={<div className=""></div>}
      />
    </div>
  );
};

export default TemporaryLoadList;
