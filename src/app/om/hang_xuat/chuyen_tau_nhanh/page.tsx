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
import { Modal, InputNumber, message, Button, Row, Col } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import { IoIosSave } from "react-icons/io";

// Định nghĩa interface FastVesselTransfer
export interface FastVesselTransfer {
  Masid: number;
  select: boolean;
  containerNumber1: string;
  operator1: string;
  size1: string;
  isoSize1: string;
  containerStatus1: string;
  portOfLoading: string;
  dischargePort: string;
  destinationPort: string;
  containerNumber: string;
  vesselCode: string;
  year: number;
  voyage: string;
  operator: string;
  direction: string;
  size: string;
  isoSize: string;
  containerStatus: string;
}

const FastVesselTransfer: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<FastVesselTransfer[]>([]); // Track các dòng đã được chỉnh sửa

  const [rowData, setRowData] = useState<FastVesselTransfer[]>([
    {
      Masid: 1,
      select: false,
      containerNumber1: "C001",
      operator1: "Operator A",
      size1: "40ft",
      isoSize1: "ISO40",
      containerStatus1: "Full",
      portOfLoading: "Port A",
      dischargePort: "Port B",
      destinationPort: "Port C",
      containerNumber: "C001",
      vesselCode: "V001",
      year: 2024,
      voyage: "Voyage 001",
      operator: "Operator A",
      direction: "North",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus: "Full",
    },
    {
      Masid: 2,
      select: false,
      containerNumber1: "C002",
      operator1: "Operator B",
      size1: "20ft",
      isoSize1: "ISO20",
      containerStatus1: "Empty",
      portOfLoading: "Port D",
      dischargePort: "Port E",
      destinationPort: "Port F",
      containerNumber: "C002",
      vesselCode: "V002",
      year: 2023,
      voyage: "Voyage 002",
      operator: "Operator B",
      direction: "South",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus: "Empty",
    },
    {
      Masid: 3,
      select: false,
      containerNumber1: "C003",
      operator1: "Operator C",
      size1: "40ft",
      isoSize1: "ISO40",
      containerStatus1: "Full",
      portOfLoading: "Port G",
      dischargePort: "Port H",
      destinationPort: "Port I",
      containerNumber: "C003",
      vesselCode: "V003",
      year: 2025,
      voyage: "Voyage 003",
      operator: "Operator C",
      direction: "East",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus: "Full",
    },
    {
      Masid: 4,
      select: false,
      containerNumber1: "C004",
      operator1: "Operator D",
      size1: "20ft",
      isoSize1: "ISO20",
      containerStatus1: "Empty",
      portOfLoading: "Port J",
      dischargePort: "Port K",
      destinationPort: "Port L",
      containerNumber: "C004",
      vesselCode: "V004",
      year: 2022,
      voyage: "Voyage 004",
      operator: "Operator D",
      direction: "West",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus: "Empty",
    },
    {
      Masid: 5,
      select: false,
      containerNumber1: "C005",
      operator1: "Operator E",
      size1: "40ft",
      isoSize1: "ISO40",
      containerStatus1: "Full",
      portOfLoading: "Port M",
      dischargePort: "Port N",
      destinationPort: "Port O",
      containerNumber: "C005",
      vesselCode: "V005",
      year: 2024,
      voyage: "Voyage 005",
      operator: "Operator E",
      direction: "North-East",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus: "Full",
    },
    {
      Masid: 6,
      select: false,
      containerNumber1: "C006",
      operator1: "Operator F",
      size1: "20ft",
      isoSize1: "ISO20",
      containerStatus1: "Empty",
      portOfLoading: "Port P",
      dischargePort: "Port Q",
      destinationPort: "Port R",
      containerNumber: "C006",
      vesselCode: "V006",
      year: 2023,
      voyage: "Voyage 006",
      operator: "Operator F",
      direction: "South-West",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus: "Empty",
    },
    {
      Masid: 7,
      select: false,
      containerNumber1: "C007",
      operator1: "Operator G",
      size1: "40ft",
      isoSize1: "ISO40",
      containerStatus1: "Full",
      portOfLoading: "Port S",
      dischargePort: "Port T",
      destinationPort: "Port U",
      containerNumber: "C007",
      vesselCode: "V007",
      year: 2025,
      voyage: "Voyage 007",
      operator: "Operator G",
      direction: "East-North",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus: "Full",
    },
    {
      Masid: 8,
      select: false,
      containerNumber1: "C008",
      operator1: "Operator H",
      size1: "20ft",
      isoSize1: "ISO20",
      containerStatus1: "Empty",
      portOfLoading: "Port V",
      dischargePort: "Port W",
      destinationPort: "Port X",
      containerNumber: "C008",
      vesselCode: "V008",
      year: 2022,
      voyage: "Voyage 008",
      operator: "Operator H",
      direction: "West-South",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus: "Empty",
    },
    {
      Masid: 9,
      select: false,
      containerNumber1: "C009",
      operator1: "Operator I",
      size1: "40ft",
      isoSize1: "ISO40",
      containerStatus1: "Full",
      portOfLoading: "Port Y",
      dischargePort: "Port Z",
      destinationPort: "Port A1",
      containerNumber: "C009",
      vesselCode: "V009",
      year: 2024,
      voyage: "Voyage 009",
      operator: "Operator I",
      direction: "North-West",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus: "Full",
    },
    {
      Masid: 10,
      select: false,
      containerNumber1: "C010",
      operator1: "Operator J",
      size1: "20ft",
      isoSize1: "ISO20",
      containerStatus1: "Empty",
      portOfLoading: "Port B1",
      dischargePort: "Port C1",
      destinationPort: "Port D1",
      containerNumber: "C010",
      vesselCode: "V010",
      year: 2025,
      voyage: "Voyage 010",
      operator: "Operator J",
      direction: "South-East",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus: "Empty",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("FastVesselTransfer");

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "select",
        headerName: t("select"),
        editable: true,
        maxWidth: 100,
        cellStyle: { display: "flex", justifyContent: "center" },
      },
      {
        field: "containerNumber1",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "operator1", headerName: t("operator"), editable: true },
      { field: "size1", headerName: t("size"), editable: true },
      { field: "isoSize1", headerName: t("isoSize"), editable: true },
      {
        field: "containerStatus1",
        headerName: t("containerStatus"),
        editable: true,
      },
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
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "vesselCode", headerName: t("vesselCode"), editable: true },
      { field: "year", headerName: t("year"), editable: true },
      { field: "voyage", headerName: t("voyage"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      {
        field: "containerStatus",
        headerName: t("containerStatus"),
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
      const newRows: FastVesselTransfer[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          Masid: currentRowCount + i + 1,
          select: false,
          containerNumber1: "",
          operator1: "",
          size1: "",
          isoSize1: "",
          containerStatus1: "",
          portOfLoading: "",
          dischargePort: "",
          destinationPort: "",
          containerNumber: "",
          vesselCode: "",
          year: 0,
          voyage: "",
          operator: "",
          direction: "",
          size: "",
          isoSize: "",
          containerStatus: "",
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
          <div className="">
            <Row
              style={{ display: "flex", justifyContent: "space-between" }}
              gutter={12}
            >
              <Col className="gutter-row" span={7}>
                <InputShip />
              </Col>

              <div style={{ display: "flex", gap: "12px" }} className="">
                <Button
                  className="btn-query"
                  type="default"
                  style={{
                    padding: "17px",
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
                    padding: "17px",
                    borderRadius: "4px",
                    backgroundColor: "white",
                    color: "#4F575E",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                    marginRight: "6px",
                  }}
                >
                  0 cont
                </Button>
              </div>
            </Row>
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
              maxRowsVisible={10}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default FastVesselTransfer;
