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

// Định nghĩa interface FinalLoadList
export interface FinalLoadList {
  cancel: boolean; // Hủy bỏ
  stt: number; // Số thứ tự (STT)
  containerNumber: string; // Số Container
  containerStatus: string; // Trạng thái Container
  operator: string; // Hãng khai thác
  size: string; // Kích cỡ
  isoSize: string; // Kích cỡ ISO
  feType: string; // F/E (Full/Empty)
  yardPosition: string; // Vị trí bãi
  returnStatus: boolean; // Trả lại
  bookingNumber: string; // Số Đặt hàng (Booking Number)
  orderNumber: string; // Số lệnh
  portOfLoading: string; // Cảng xếp
  dischargePort: string; // Cảng dỡ
  destinationPort: string; // Cảng đích
  cargoWeight: number; // Trọng lượng hàng
  vgm: number; // VGM
  direction1: string; // Hướng
  unno: string; // UNNO
  temperature: number; // Nhiệt độ
  sealNumber: string; // Số niêm chỉ
  secondarySealNumber: string; // Số niêm chỉ 1
  owner: string; // Chủ hàng
  cargoType: string; // Loại hàng hóa
  direction: string; // Hướng
  domesticOrForeign: string; // Hướng Nội/Ngoại
  notes: string; // Ghi chú
  customsDeclaration: string; // TLHQ (Tờ khai hải quan)
  transitPort: string; // Cảng chuyển
  deliveryPort: string; // Cảng giao nhận
}

const FinalLoadList: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<FinalLoadList[]>([]); // Track các dòng đã được chỉnh sửa

  const [rowData, setRowData] = useState<FinalLoadList[]>([
    {
      cancel: false,
      stt: 1,
      containerNumber: "C001",
      containerStatus: "Full",
      operator: "Operator A",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      yardPosition: "Yard 1",
      returnStatus: true,
      bookingNumber: "B001",
      orderNumber: "O001",
      portOfLoading: "Port A",
      dischargePort: "Port B",
      destinationPort: "Port C",
      cargoWeight: 24000,
      vgm: 25000,
      direction1: "Import",
      unno: "UN001",
      temperature: -10,
      sealNumber: "S001",
      secondarySealNumber: "SS001",
      owner: "Owner A",
      cargoType: "Type A",
      direction: "North",
      domesticOrForeign: "Domestic",
      notes: "Handle with care",
      customsDeclaration: "CD001",
      transitPort: "Port X",
      deliveryPort: "Port Y",
    },
    {
      cancel: true,
      stt: 2,
      containerNumber: "C002",
      containerStatus: "Empty",
      operator: "Operator B",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      yardPosition: "Yard 2",
      returnStatus: false,
      bookingNumber: "B002",
      orderNumber: "O002",
      portOfLoading: "Port D",
      dischargePort: "Port E",
      destinationPort: "Port F",
      cargoWeight: 10000,
      vgm: 11000,
      direction1: "Export",
      unno: "UN002",
      temperature: 0,
      sealNumber: "S002",
      secondarySealNumber: "SS002",
      owner: "Owner B",
      cargoType: "Type B",
      direction: "South",
      domesticOrForeign: "Foreign",
      notes: "Fragile",
      customsDeclaration: "CD002",
      transitPort: "Port Y",
      deliveryPort: "Port Z",
    },
    {
      cancel: false,
      stt: 3,
      containerNumber: "C003",
      containerStatus: "Full",
      operator: "Operator C",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      yardPosition: "Yard 3",
      returnStatus: true,
      bookingNumber: "B003",
      orderNumber: "O003",
      portOfLoading: "Port G",
      dischargePort: "Port H",
      destinationPort: "Port I",
      cargoWeight: 30000,
      vgm: 31000,
      direction1: "Import",
      unno: "UN003",
      temperature: 5,
      sealNumber: "S003",
      secondarySealNumber: "SS003",
      owner: "Owner C",
      cargoType: "Type C",
      direction: "West",
      domesticOrForeign: "Domestic",
      notes: "Perishable goods",
      customsDeclaration: "CD003",
      transitPort: "Port W",
      deliveryPort: "Port X",
    },
    {
      cancel: false,
      stt: 4,
      containerNumber: "C004",
      containerStatus: "Empty",
      operator: "Operator D",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      yardPosition: "Yard 4",
      returnStatus: true,
      bookingNumber: "B004",
      orderNumber: "O004",
      portOfLoading: "Port J",
      dischargePort: "Port K",
      destinationPort: "Port L",
      cargoWeight: 18000,
      vgm: 19000,
      direction1: "Export",
      unno: "UN004",
      temperature: 12,
      sealNumber: "S004",
      secondarySealNumber: "SS004",
      owner: "Owner D",
      cargoType: "Type D",
      direction: "East",
      domesticOrForeign: "Foreign",
      notes: "Hazardous material",
      customsDeclaration: "CD004",
      transitPort: "Port V",
      deliveryPort: "Port U",
    },
    {
      cancel: true,
      stt: 5,
      containerNumber: "C005",
      containerStatus: "Full",
      operator: "Operator E",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      yardPosition: "Yard 5",
      returnStatus: true,
      bookingNumber: "B005",
      orderNumber: "O005",
      portOfLoading: "Port M",
      dischargePort: "Port N",
      destinationPort: "Port O",
      cargoWeight: 26000,
      vgm: 27000,
      direction1: "Import",
      unno: "UN005",
      temperature: -20,
      sealNumber: "S005",
      secondarySealNumber: "SS005",
      owner: "Owner E",
      cargoType: "Type E",
      direction: "North",
      domesticOrForeign: "Domestic",
      notes: "Handle with care",
      customsDeclaration: "CD005",
      transitPort: "Port R",
      deliveryPort: "Port S",
    },
    {
      cancel: false,
      stt: 6,
      containerNumber: "C006",
      containerStatus: "Empty",
      operator: "Operator F",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      yardPosition: "Yard 6",
      returnStatus: false,
      bookingNumber: "B006",
      orderNumber: "O006",
      portOfLoading: "Port P",
      dischargePort: "Port Q",
      destinationPort: "Port R",
      cargoWeight: 12000,
      vgm: 13000,
      direction1: "Export",
      unno: "UN006",
      temperature: 15,
      sealNumber: "S006",
      secondarySealNumber: "SS006",
      owner: "Owner F",
      cargoType: "Type F",
      direction: "West",
      domesticOrForeign: "Foreign",
      notes: "Requires ventilation",
      customsDeclaration: "CD006",
      transitPort: "Port T",
      deliveryPort: "Port U",
    },
    {
      cancel: false,
      stt: 7,
      containerNumber: "C007",
      containerStatus: "Full",
      operator: "Operator G",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      yardPosition: "Yard 7",
      returnStatus: true,
      bookingNumber: "B007",
      orderNumber: "O007",
      portOfLoading: "Port S",
      dischargePort: "Port T",
      destinationPort: "Port U",
      cargoWeight: 28000,
      vgm: 29000,
      direction1: "Import",
      unno: "UN007",
      temperature: -5,
      sealNumber: "S007",
      secondarySealNumber: "SS007",
      owner: "Owner G",
      cargoType: "Type G",
      direction: "East",
      domesticOrForeign: "Domestic",
      notes: "Perishable goods",
      customsDeclaration: "CD007",
      transitPort: "Port W",
      deliveryPort: "Port X",
    },
    {
      cancel: false,
      stt: 4,
      containerNumber: "C004",
      containerStatus: "Empty",
      operator: "Operator D",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      yardPosition: "Yard 4",
      returnStatus: true,
      bookingNumber: "B004",
      orderNumber: "O004",
      portOfLoading: "Port J",
      dischargePort: "Port K",
      destinationPort: "Port L",
      cargoWeight: 18000,
      vgm: 19000,
      direction1: "Export",
      unno: "UN004",
      temperature: 12,
      sealNumber: "S004",
      secondarySealNumber: "SS004",
      owner: "Owner D",
      cargoType: "Type D",
      direction: "East",
      domesticOrForeign: "Foreign",
      notes: "Hazardous material",
      customsDeclaration: "CD004",
      transitPort: "Port V",
      deliveryPort: "Port U",
    },
    {
      cancel: true,
      stt: 5,
      containerNumber: "C005",
      containerStatus: "Full",
      operator: "Operator E",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      yardPosition: "Yard 5",
      returnStatus: true,
      bookingNumber: "B005",
      orderNumber: "O005",
      portOfLoading: "Port M",
      dischargePort: "Port N",
      destinationPort: "Port O",
      cargoWeight: 26000,
      vgm: 27000,
      direction1: "Import",
      unno: "UN005",
      temperature: -20,
      sealNumber: "S005",
      secondarySealNumber: "SS005",
      owner: "Owner E",
      cargoType: "Type E",
      direction: "North",
      domesticOrForeign: "Domestic",
      notes: "Handle with care",
      customsDeclaration: "CD005",
      transitPort: "Port R",
      deliveryPort: "Port S",
    },
    {
      cancel: false,
      stt: 6,
      containerNumber: "C006",
      containerStatus: "Empty",
      operator: "Operator F",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      yardPosition: "Yard 6",
      returnStatus: false,
      bookingNumber: "B006",
      orderNumber: "O006",
      portOfLoading: "Port P",
      dischargePort: "Port Q",
      destinationPort: "Port R",
      cargoWeight: 12000,
      vgm: 13000,
      direction1: "Export",
      unno: "UN006",
      temperature: 15,
      sealNumber: "S006",
      secondarySealNumber: "SS006",
      owner: "Owner F",
      cargoType: "Type F",
      direction: "West",
      domesticOrForeign: "Foreign",
      notes: "Requires ventilation",
      customsDeclaration: "CD006",
      transitPort: "Port T",
      deliveryPort: "Port U",
    },
    {
      cancel: false,
      stt: 7,
      containerNumber: "C007",
      containerStatus: "Full",
      operator: "Operator G",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      yardPosition: "Yard 7",
      returnStatus: true,
      bookingNumber: "B007",
      orderNumber: "O007",
      portOfLoading: "Port S",
      dischargePort: "Port T",
      destinationPort: "Port U",
      cargoWeight: 28000,
      vgm: 29000,
      direction1: "Import",
      unno: "UN007",
      temperature: -5,
      sealNumber: "S007",
      secondarySealNumber: "SS007",
      owner: "Owner G",
      cargoType: "Type G",
      direction: "East",
      domesticOrForeign: "Domestic",
      notes: "Perishable goods",
      customsDeclaration: "CD007",
      transitPort: "Port W",
      deliveryPort: "Port X",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("FinalLoadList");

  const columnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("cancel"), field: "cancel", editable: true },
      { headerName: t("stt"), field: "stt", editable: true },
      {
        headerName: t("containerNumber"),
        field: "containerNumber",
        editable: true,
      },
      {
        headerName: t("containerStatus"),
        field: "containerStatus",
        editable: true,
      },
      { headerName: t("operator"), field: "operator", editable: true },
      { headerName: t("size"), field: "size", editable: true },
      { headerName: t("isoSize"), field: "isoSize", editable: true },
      { headerName: t("feType"), field: "feType", editable: true },
      { headerName: t("yardPosition"), field: "yardPosition", editable: true },
      { headerName: t("returnStatus"), field: "returnStatus", editable: true },
      {
        headerName: t("bookingNumber"),
        field: "bookingNumber",
        editable: true,
      },
      { headerName: t("orderNumber"), field: "orderNumber", editable: true },
      {
        headerName: t("portOfLoading"),
        field: "portOfLoading",
        editable: true,
      },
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
      { headerName: t("vgm"), field: "vgm", editable: true },
      { headerName: t("direction"), field: "direction1", editable: true },
      { headerName: t("unno"), field: "unno", editable: true },
      { headerName: t("temperature"), field: "temperature", editable: true },
      { headerName: t("sealNumber"), field: "sealNumber", editable: true },
      {
        headerName: t("secondarySealNumber"),
        field: "secondarySealNumber",
        editable: true,
      },
      { headerName: t("owner"), field: "owner", editable: true },
      { headerName: t("cargoType"), field: "cargoType", editable: true },
      { headerName: t("direction"), field: "direction", editable: true },
      {
        headerName: t("domesticOrForeign"),
        field: "domesticOrForeign",
        editable: true,
      },
      { headerName: t("notes"), field: "notes", editable: true },
      {
        headerName: t("customsDeclaration"),
        field: "customsDeclaration",
        editable: true,
      },
      { headerName: t("transitPort"), field: "transitPort", editable: true },
      { headerName: t("deliveryPort"), field: "deliveryPort", editable: true },
    ],
    [t]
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
      const newRows: FinalLoadList[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          cancel: false,
          stt: currentRowCount + i + 1,
          containerNumber: `Container ${currentRowCount + i + 1}`,
          containerStatus: "",
          operator: "",
          size: "",
          isoSize: "",
          feType: "",
          yardPosition: "",
          returnStatus: false,
          bookingNumber: "",
          orderNumber: "",
          portOfLoading: "",
          dischargePort: "",
          destinationPort: "",
          cargoWeight: 0,
          vgm: 0,
          direction1: "",
          unno: "",
          temperature: 0,
          sealNumber: "",
          secondarySealNumber: "",
          owner: "",
          cargoType: "",
          direction: "",
          domesticOrForeign: "",
          notes: "",
          customsDeclaration: "",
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
              {/* Query */}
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
                  <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                </Button>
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
                maxRowsVisible={8}
                columnFlex={0}
              />
            </div>
          </>
        }
      />
    </div>
  );
};

export default FinalLoadList;
