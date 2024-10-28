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

// Định nghĩa interface EmptyManagement
export interface EmptyManagement {
  ChangeID: number;
  containerNumber: string; // Số Container
  damageStatus: string; // Tình trạng vỏ
  sealNumber1: string; // Số niêm chì
  internalNotes: string; // Ghi chú nội bộ
  notes: string; // Ghi chú
  vesselPosition: string; // Vị trí tàu
  vesselName: string; // Tên tàu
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
  area: string; // Vùng in
  YardDate: string; // Ngày vào bãi
  outYardDate: string; // Ngày ra bãi
  blNumber: string; // BL No
}

const EmptyManagement: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<EmptyManagement[]>([]); // Track các dòng đã được chỉnh sửa

  const [rowData, setRowData] = useState<EmptyManagement[]>([
    {
      ChangeID: 1,
      containerNumber: "C001",
      damageStatus: "Good",
      sealNumber1: "SN12345",
      internalNotes: "Priority load",
      notes: "Handled carefully",
      vesselPosition: "Dock A",
      vesselName: "Ocean Star",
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
      YardDate: "2024-10-01",
      outYardDate: "2024-10-10",
      blNumber: "BL001",
    },
    {
      ChangeID: 2,
      containerNumber: "C002",
      damageStatus: "Damaged",
      sealNumber1: "SN54321",
      internalNotes: "Repair required",
      notes: "Minor scratches",
      vesselPosition: "Dock B",
      vesselName: "Sea King",
      year: 2024,
      voyage: "V002",
      operator: "Operator B",
      size: "40ft",
      isoSize: "ISO40",
      feType: "Empty",
      loadingPort: "Port D",
      dischargePort: "Port E",
      destinationPort: "Port F",
      cargoType: "Machinery",
      direction: "East",
      containerStatus: "Inactive",
      block: "Block B",
      bay: "Bay 2",
      row: "Row 2",
      tier: "Tier 2",
      area: "Area 2",
      YardDate: "2024-10-02",
      outYardDate: "2024-10-15",
      blNumber: "BL002",
    },
    {
      ChangeID: 3,
      containerNumber: "C003",
      damageStatus: "Good",
      sealNumber1: "SN67890",
      internalNotes: "Check temperature",
      notes: "Fragile items",
      vesselPosition: "Dock C",
      vesselName: "Ocean Pearl",
      year: 2024,
      voyage: "V003",
      operator: "Operator C",
      size: "45ft",
      isoSize: "ISO45",
      feType: "Full",
      loadingPort: "Port G",
      dischargePort: "Port H",
      destinationPort: "Port I",
      cargoType: "Food",
      direction: "South",
      containerStatus: "In Transit",
      block: "Block C",
      bay: "Bay 3",
      row: "Row 3",
      tier: "Tier 3",
      area: "Area 3",
      YardDate: "2024-10-03",
      outYardDate: "2024-10-18",
      blNumber: "BL003",
    },
    {
      ChangeID: 4,
      containerNumber: "C004",
      damageStatus: "Repaired",
      sealNumber1: "SN09876",
      internalNotes: "Check for leaks",
      notes: "Previously damaged",
      vesselPosition: "Dock D",
      vesselName: "Blue Wave",
      year: 2024,
      voyage: "V004",
      operator: "Operator D",
      size: "20ft",
      isoSize: "ISO20",
      feType: "Empty",
      loadingPort: "Port J",
      dischargePort: "Port K",
      destinationPort: "Port L",
      cargoType: "Chemicals",
      direction: "West",
      containerStatus: "Pending",
      block: "Block D",
      bay: "Bay 4",
      row: "Row 4",
      tier: "Tier 4",
      area: "Area 4",
      YardDate: "2024-10-04",
      outYardDate: "2024-10-20",
      blNumber: "BL004",
    },
    {
      ChangeID: 5,
      containerNumber: "C005",
      damageStatus: "Good",
      sealNumber1: "SN11223",
      internalNotes: "Priority handling",
      notes: "High-value cargo",
      vesselPosition: "Dock E",
      vesselName: "Green Tide",
      year: 2024,
      voyage: "V005",
      operator: "Operator E",
      size: "40ft",
      isoSize: "ISO40",
      feType: "Full",
      loadingPort: "Port M",
      dischargePort: "Port N",
      destinationPort: "Port O",
      cargoType: "Textiles",
      direction: "North",
      containerStatus: "Active",
      block: "Block E",
      bay: "Bay 5",
      row: "Row 5",
      tier: "Tier 5",
      area: "Area 5",
      YardDate: "2024-10-05",
      outYardDate: "2024-10-22",
      blNumber: "BL005",
    },
    {
      ChangeID: 6,
      containerNumber: "C006",
      damageStatus: "Damaged",
      sealNumber1: "SN33445",
      internalNotes: "Hold for inspection",
      notes: "Structural damage",
      vesselPosition: "Dock F",
      vesselName: "Sea Breeze",
      year: 2024,
      voyage: "V006",
      operator: "Operator F",
      size: "45ft",
      isoSize: "ISO45",
      feType: "Empty",
      loadingPort: "Port P",
      dischargePort: "Port Q",
      destinationPort: "Port R",
      cargoType: "Automobiles",
      direction: "East",
      containerStatus: "Under Repair",
      block: "Block F",
      bay: "Bay 6",
      row: "Row 6",
      tier: "Tier 6",
      area: "Area 6",
      YardDate: "2024-10-06",
      outYardDate: "2024-10-25",
      blNumber: "BL006",
    },
    {
      ChangeID: 7,
      containerNumber: "C007",
      damageStatus: "Good",
      sealNumber1: "SN55667",
      internalNotes: "Temperature control",
      notes: "Perishable items",
      vesselPosition: "Dock G",
      vesselName: "Ocean Queen",
      year: 2024,
      voyage: "V007",
      operator: "Operator G",
      size: "20ft",
      isoSize: "ISO20",
      feType: "Full",
      loadingPort: "Port S",
      dischargePort: "Port T",
      destinationPort: "Port U",
      cargoType: "Produce",
      direction: "South",
      containerStatus: "Active",
      block: "Block G",
      bay: "Bay 7",
      row: "Row 7",
      tier: "Tier 7",
      area: "Area 7",
      YardDate: "2024-10-07",
      outYardDate: "2024-10-28",
      blNumber: "BL007",
    },
    {
      ChangeID: 8,
      containerNumber: "C008",
      damageStatus: "Repaired",
      sealNumber1: "SN77889",
      internalNotes: "Fragile items",
      notes: "Requires careful handling",
      vesselPosition: "Dock H",
      vesselName: "Golden Horizon",
      year: 2024,
      voyage: "V008",
      operator: "Operator H",
      size: "40ft",
      isoSize: "ISO40",
      feType: "Empty",
      loadingPort: "Port V",
      dischargePort: "Port W",
      destinationPort: "Port X",
      cargoType: "Furniture",
      direction: "West",
      containerStatus: "In Transit",
      block: "Block H",
      bay: "Bay 8",
      row: "Row 8",
      tier: "Tier 8",
      area: "Area 8",
      YardDate: "2024-10-08",
      outYardDate: "2024-10-30",
      blNumber: "BL008",
    },
    {
      ChangeID: 9,
      containerNumber: "C009",
      damageStatus: "Good",
      sealNumber1: "SN99001",
      internalNotes: "Sensitive equipment",
      notes: "Handle with care",
      vesselPosition: "Dock I",
      vesselName: "Blue Sky",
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
      YardDate: "2024-10-09",
      outYardDate: "2024-11-01",
      blNumber: "BL009",
    },
    {
      ChangeID: 10,
      containerNumber: "C010",
      damageStatus: "Damaged",
      sealNumber1: "SN11002",
      internalNotes: "Repair scheduled",
      notes: "Door latch broken",
      vesselPosition: "Dock J",
      vesselName: "Pacific Dawn",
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
      YardDate: "2024-10-10",
      outYardDate: "2024-11-02",
      blNumber: "BL010",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("EmptyManagement");

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "damageStatus", headerName: t("damageStatus"), editable: true },
      { field: "sealNumber1", headerName: t("sealNumber"), editable: true },
      {
        field: "internalNotes",
        headerName: t("internalNotes"),
        editable: true,
      },
      { field: "notes", headerName: t("notes"), editable: true },
      {
        field: "vesselPosition",
        headerName: t("vesselPosition"),
        editable: true,
      },
      { field: "vesselName", headerName: t("vesselName"), editable: true },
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
      { field: "YardDate", headerName: t("YardDate"), editable: true },
      { field: "outYardDate", headerName: t("outYardDate"), editable: true },
      { field: "blNumber", headerName: t("blNumber"), editable: true },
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
      const newRows: EmptyManagement[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          ChangeID: currentRowCount + i + 1,
          containerNumber: "",
          damageStatus: "",
          sealNumber1: "",
          internalNotes: "",
          notes: "",
          vesselPosition: "",
          vesselName: "",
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
          YardDate: "",
          outYardDate: "",
          blNumber: "",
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

export default EmptyManagement;
