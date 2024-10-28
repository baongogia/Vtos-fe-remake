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
import { Modal, InputNumber, message } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";

// Định nghĩa interface InternalNote
export interface InternalNote {
  ChangeID: number;
  containerNumber: string; // Số Container
  internalNotes: string; // Ghi chú nội bộ
  notes: string; // Ghi chú
  shipName: string; // Tên tàu
  year: number; // Năm
  voyage: string; // Chuyến
  operator: string; // Hãng khai thác
  size: string; // Kích cỡ
  isoSize: string; // Kích cỡ ISO
  feType: string; // F/E
  loadingPort: string; // Cảng xếp
  dischargePort: string; // Cảng dỡ
  destinationPort: string; // Cảng đích
  cargoType: string; // Loại hàng hóa
  direction: string; // Hướng
  containerStatus: string; // Trạng thái container
  block: string; // Block
  bay: string; // Bay
  row: string; // Row
  tier: string; // Tier
  area: string; // Vùng
  entryDate: string; // Ngày vào bãi
  exitDate: string; // Ngày ra bãi
  blNo: string; // BL No
  damageStatus: string; // Tình trạng vỏ
}

const InternalNote: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<InternalNote[]>([]); // Track các dòng đã được chỉnh sửa

  const [rowData, setRowData] = useState<InternalNote[]>([
    {
      ChangeID: 1,
      containerNumber: "C001",
      internalNotes: "Urgent shipment",
      notes: "Handle with care",
      shipName: "Ocean Breeze",
      year: 2024,
      voyage: "V001",
      operator: "Operator A",
      size: "20ft",
      isoSize: "ISO20",
      feType: "Full",
      loadingPort: "Port A",
      dischargePort: "Port B",
      destinationPort: "Port C",
      cargoType: "Electronics",
      direction: "North",
      containerStatus: "Active",
      block: "Block A",
      bay: "Bay 1",
      row: "Row 1",
      tier: "Tier 1",
      area: "Area 1",
      entryDate: "2024-10-01",
      exitDate: "2024-10-10",
      blNo: "BL001",
      damageStatus: "Good",
    },
    {
      ChangeID: 2,
      containerNumber: "C002",
      internalNotes: "Requires inspection",
      notes: "Minor scratches",
      shipName: "Sea Voyager",
      year: 2024,
      voyage: "V002",
      operator: "Operator B",
      size: "40ft",
      isoSize: "ISO40",
      feType: "Empty",
      loadingPort: "Port D",
      dischargePort: "Port E",
      destinationPort: "Port F",
      cargoType: "Textiles",
      direction: "South",
      containerStatus: "In Yard",
      block: "Block B",
      bay: "Bay 2",
      row: "Row 2",
      tier: "Tier 2",
      area: "Area 2",
      entryDate: "2024-10-02",
      exitDate: "2024-10-12",
      blNo: "BL002",
      damageStatus: "Scratched",
    },
    {
      ChangeID: 3,
      containerNumber: "C003",
      internalNotes: "Temperature-sensitive",
      notes: "Keep below 15°C",
      shipName: "Polar Star",
      year: 2024,
      voyage: "V003",
      operator: "Operator C",
      size: "45ft",
      isoSize: "ISO45",
      feType: "Full",
      loadingPort: "Port G",
      dischargePort: "Port H",
      destinationPort: "Port I",
      cargoType: "Pharmaceuticals",
      direction: "West",
      containerStatus: "Active",
      block: "Block C",
      bay: "Bay 3",
      row: "Row 3",
      tier: "Tier 3",
      area: "Area 3",
      entryDate: "2024-10-03",
      exitDate: "2024-10-15",
      blNo: "BL003",
      damageStatus: "Good",
    },
    {
      ChangeID: 4,
      containerNumber: "C004",
      internalNotes: "Priority load",
      notes: "Load first",
      shipName: "Pacific Dream",
      year: 2024,
      voyage: "V004",
      operator: "Operator D",
      size: "20ft",
      isoSize: "ISO20",
      feType: "Empty",
      loadingPort: "Port J",
      dischargePort: "Port K",
      destinationPort: "Port L",
      cargoType: "Furniture",
      direction: "East",
      containerStatus: "In Yard",
      block: "Block D",
      bay: "Bay 4",
      row: "Row 4",
      tier: "Tier 4",
      area: "Area 4",
      entryDate: "2024-10-04",
      exitDate: "2024-10-16",
      blNo: "BL004",
      damageStatus: "Dented",
    },
    {
      ChangeID: 5,
      containerNumber: "C005",
      internalNotes: "Heavy load",
      notes: "Require crane",
      shipName: "Atlantic Spirit",
      year: 2024,
      voyage: "V005",
      operator: "Operator E",
      size: "40ft",
      isoSize: "ISO40",
      feType: "Full",
      loadingPort: "Port M",
      dischargePort: "Port N",
      destinationPort: "Port O",
      cargoType: "Machinery",
      direction: "North",
      containerStatus: "Active",
      block: "Block E",
      bay: "Bay 5",
      row: "Row 5",
      tier: "Tier 5",
      area: "Area 5",
      entryDate: "2024-10-05",
      exitDate: "2024-10-17",
      blNo: "BL005",
      damageStatus: "Good",
    },
    {
      ChangeID: 6,
      containerNumber: "C006",
      internalNotes: "For export",
      notes: "Customs cleared",
      shipName: "Indian Ocean",
      year: 2024,
      voyage: "V006",
      operator: "Operator F",
      size: "45ft",
      isoSize: "ISO45",
      feType: "Empty",
      loadingPort: "Port P",
      dischargePort: "Port Q",
      destinationPort: "Port R",
      cargoType: "Chemicals",
      direction: "South",
      containerStatus: "In Yard",
      block: "Block F",
      bay: "Bay 6",
      row: "Row 6",
      tier: "Tier 6",
      area: "Area 6",
      entryDate: "2024-10-06",
      exitDate: "2024-10-18",
      blNo: "BL006",
      damageStatus: "Good",
    },
    {
      ChangeID: 7,
      containerNumber: "C007",
      internalNotes: "Fragile goods",
      notes: "No stacking",
      shipName: "Arctic Breeze",
      year: 2024,
      voyage: "V007",
      operator: "Operator G",
      size: "20ft",
      isoSize: "ISO20",
      feType: "Full",
      loadingPort: "Port S",
      dischargePort: "Port T",
      destinationPort: "Port U",
      cargoType: "Glassware",
      direction: "West",
      containerStatus: "Active",
      block: "Block G",
      bay: "Bay 7",
      row: "Row 7",
      tier: "Tier 7",
      area: "Area 7",
      entryDate: "2024-10-07",
      exitDate: "2024-10-19",
      blNo: "BL007",
      damageStatus: "Cracked",
    },
    {
      ChangeID: 8,
      containerNumber: "C008",
      internalNotes: "Pending inspection",
      notes: "Inspect for leaks",
      shipName: "Mediterranean Sun",
      year: 2024,
      voyage: "V008",
      operator: "Operator H",
      size: "40ft",
      isoSize: "ISO40",
      feType: "Empty",
      loadingPort: "Port V",
      dischargePort: "Port W",
      destinationPort: "Port X",
      cargoType: "Oils",
      direction: "East",
      containerStatus: "In Yard",
      block: "Block H",
      bay: "Bay 8",
      row: "Row 8",
      tier: "Tier 8",
      area: "Area 8",
      entryDate: "2024-10-08",
      exitDate: "2024-10-20",
      blNo: "BL008",
      damageStatus: "Leaking",
    },
    {
      ChangeID: 9,
      containerNumber: "C009",
      internalNotes: "Sensitive equipment",
      notes: "Handle with care",
      shipName: "Blue Sky",
      year: 2024,
      voyage: "V009",
      operator: "Operator I",
      size: "45ft",
      isoSize: "ISO45",
      feType: "Full",
      loadingPort: "Port Y",
      dischargePort: "Port Z",
      destinationPort: "Port AA",
      cargoType: "Electronics",
      direction: "North",
      containerStatus: "Active",
      block: "Block I",
      bay: "Bay 9",
      row: "Row 9",
      tier: "Tier 9",
      area: "Area 9",
      entryDate: "2024-10-09",
      exitDate: "2024-11-01",
      blNo: "BL009",
      damageStatus: "Good",
    },
    {
      ChangeID: 10,
      containerNumber: "C010",
      internalNotes: "Repair scheduled",
      notes: "Door latch broken",
      shipName: "Pacific Dawn",
      year: 2024,
      voyage: "V010",
      operator: "Operator J",
      size: "20ft",
      isoSize: "ISO20",
      feType: "Empty",
      loadingPort: "Port AB",
      dischargePort: "Port AC",
      destinationPort: "Port AD",
      cargoType: "Household Goods",
      direction: "South",
      containerStatus: "Under Repair",
      block: "Block J",
      bay: "Bay 10",
      row: "Row 10",
      tier: "Tier 10",
      area: "Area 10",
      entryDate: "2024-10-10",
      exitDate: "2024-11-02",
      blNo: "BL010",
      damageStatus: "Door latch broken",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("InternalNote");

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
      },
      {
        field: "internalNotes",
        headerName: t("internalNotes"),
        editable: true,
      },
      { field: "notes", headerName: t("notes"), editable: true },
      { field: "shipName", headerName: t("shipName"), editable: true },
      { field: "year", headerName: t("year"), editable: true },
      { field: "voyage", headerName: t("voyage"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "feType", headerName: t("feType"), editable: true },
      { field: "loadingPort", headerName: t("loadingPort"), editable: true },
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
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      { field: "direction", headerName: t("direction"), editable: true },
      {
        field: "containerStatus",
        headerName: t("containerStatus"),
        editable: true,
      },
      { field: "block", headerName: t("block"), editable: true },
      { field: "bay", headerName: t("bay"), editable: true },
      { field: "row", headerName: t("row"), editable: true },
      { field: "tier", headerName: t("tier"), editable: true },
      { field: "area", headerName: t("area"), editable: true },
      { field: "entryDate", headerName: t("entryDate"), editable: true },
      { field: "exitDate", headerName: t("exitDate"), editable: true },
      { field: "blNo", headerName: t("blNo"), editable: true },
      { field: "damageStatus", headerName: t("damageStatus"), editable: true },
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
        (row) => row.ChangeID === event.data.ChangeID
      );
      if (existingRow) {
        return prev.map((row) =>
          row.ChangeID === event.data.ChangeID ? { ...event.data } : row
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
      const newRows: InternalNote[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          ChangeID: currentRowCount + i + 1,
          containerNumber: "",
          internalNotes: "",
          notes: "",
          shipName: "",
          year: new Date().getFullYear(),
          voyage: "",
          operator: "",
          size: "",
          isoSize: "",
          feType: "",
          loadingPort: "",
          dischargePort: "",
          destinationPort: "",
          cargoType: "",
          direction: "",
          containerStatus: "",
          block: "",
          bay: "",
          row: "",
          tier: "",
          area: "",
          entryDate: "",
          exitDate: "",
          blNo: "",
          damageStatus: "",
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
        layoutType={1}
        content1={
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
              maxRowsVisible={15}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default InternalNote;
