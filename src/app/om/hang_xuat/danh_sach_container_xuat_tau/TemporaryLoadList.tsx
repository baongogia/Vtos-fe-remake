/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { Modal, InputNumber, message } from "antd"; // Import Modal và InputNumber từ Ant Design
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";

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

const TemporaryLoadListComponent: React.FC = () => {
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

  const [columnDefs] = useState<ColDef[]>([
    {
      field: "containerNumber",
      headerName: "Container Number",
      editable: true,
    },
    { field: "operator", headerName: "Operator", editable: true, width: 150 },
    {
      field: "bookingNumber",
      headerName: "Booking Number",
      editable: true,
      cellEditor: "agNumericCellEditor",
      width: 150,
    }, // Custom editor for numeric input
    { field: "size", headerName: "Size", editable: true, width: 150 },
    { field: "isoSize", headerName: "ISO Size", editable: true, width: 150 },
    { field: "feType", headerName: "F/E", editable: true, width: 150 },
    {
      field: "loadingPort",
      headerName: "Loading Port",
      editable: true,
      width: 150,
    },
    {
      field: "dischargePort",
      headerName: "Discharge Port",
      editable: true,
      width: 150,
    },
    {
      field: "destinationPort",
      headerName: "Destination Port",
      editable: true,
      width: 150,
    },
    {
      field: "cargoWeight",
      headerName: "Cargo Weight",
      editable: true,
      cellEditor: "agNumericCellEditor",
      width: 150,
    }, // Numeric field
    {
      field: "vgm",
      headerName: "VGM",
      editable: true,
      checkboxSelection: true,
      width: 150,
    }, // Checkbox for boolean
    {
      field: "sealNumber",
      headerName: "Seal Number",
      editable: true,
      width: 150,
    },
    { field: "solution", headerName: "Solution", editable: true, width: 150 },
    {
      field: "deliveryMethod",
      headerName: "Delivery Method",
      editable: true,
      width: 150,
    },
    { field: "shipper", headerName: "Shipper", editable: true, width: 150 },
    {
      field: "cargoType",
      headerName: "Cargo Type",
      editable: true,
      width: 150,
    },
    {
      field: "cargoClass",
      headerName: "Cargo Class",
      editable: true,
      width: 150,
    },
    { field: "unno", headerName: "UNNO", editable: true, width: 150 },
    {
      field: "goodsDescription",
      headerName: "Goods Description",
      editable: true,
      width: 150,
    },
    {
      field: "containerClass",
      headerName: "Container Class",
      editable: true,
      width: 150,
    },
    {
      field: "domesticForeign",
      headerName: "Domestic/Foreign",
      editable: true,
      width: 150,
    },
    { field: "team", headerName: "Team", editable: true, width: 150 },
    {
      field: "transshipmentPort",
      headerName: "Transshipment Port",
      editable: true,
      width: 150,
    },
    {
      field: "deliveryPort",
      headerName: "Delivery Port",
      editable: true,
      width: 150,
    },
  ]);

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
    console.log("All Edited Rows: ", editedRows);
    message.success("Data saved successfully!");
  }, [editedRows]);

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
          containerNumber: `Container ${currentRowCount + i + 1}`, // Đảm bảo containerNumber là duy nhất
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
      message.success(`${newRowsCount} rows added successfully!`);
    } else {
      message.error("Please enter a valid number of rows to add.");
    }
  }, [newRowsCount, rowData]);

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
      message.success("Selected rows deleted successfully!");
    } else {
      message.warning("No rows selected to delete.");
    }
  }, [rowData]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title="Add Rows"
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">Số dòng bạn muốn thêm:</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)} // Xử lý khi không có giá trị
          style={{ marginLeft: "5px" }}
        />
      </Modal>

      <LayoutContent
        layoutType={1}
        content1={
          <>
            <ActionButtons
              onAdd={addRow}
              onDelete={deleteRow}
              onSave={onSave}
            />
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={8}
            />
          </>
        }
      />
    </div>
  );
};

export default TemporaryLoadListComponent;
