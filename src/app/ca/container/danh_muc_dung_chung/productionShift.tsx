/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { InputNumber, message, Modal } from "antd"; // Import Modal và InputNumber từ Ant Design
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

// Định nghĩa interface ProductionShift
export interface ProductionShift {
  noId: number;
  fromTime: Date;
  toTime: Date;
}

const ProductionShift: React.FC = () => {
  const t = useTranslations("ProductionShift"); // Sử dụng useTranslations để lấy chuỗi dịch
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<ProductionShift[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<ProductionShift[]>([
    { noId: 1, fromTime: new Date(), toTime: new Date() },
    { noId: 2, fromTime: new Date(), toTime: new Date() },
    { noId: 3, fromTime: new Date(), toTime: new Date() },
    { noId: 4, fromTime: new Date(), toTime: new Date() },
    { noId: 5, fromTime: new Date(), toTime: new Date() },
    { noId: 6, fromTime: new Date(), toTime: new Date() },
    { noId: 7, fromTime: new Date(), toTime: new Date() },
    { noId: 8, fromTime: new Date(), toTime: new Date() },
    { noId: 9, fromTime: new Date(), toTime: new Date() },
    { noId: 10, fromTime: new Date(), toTime: new Date() },
    { noId: 11, fromTime: new Date(), toTime: new Date() },
    { noId: 12, fromTime: new Date(), toTime: new Date() },
    { noId: 13, fromTime: new Date(), toTime: new Date() },
    { noId: 14, fromTime: new Date(), toTime: new Date() },
    { noId: 15, fromTime: new Date(), toTime: new Date() },
  ]);

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "noId", headerName: t("noId"), editable: false }, // Sử dụng t để dịch
      {
        field: "fromTime",
        headerName: t("fromTime"), // Dịch tiêu đề cột
        editable: true,
        valueFormatter: ({ value }) => new Date(value).toLocaleString(),
      },
      {
        field: "toTime",
        headerName: t("toTime"), // Dịch tiêu đề cột
        editable: true,
        valueFormatter: ({ value }) => new Date(value).toLocaleString(),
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
      const existingRow = prev.find((row) => row.noId === event.data.noId);
      if (existingRow) {
        return prev.map((row) =>
          row.noId === event.data.noId ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log(t("allEditedRows"), editedRows);
    message.success(t("dataSaved"));
  }, [editedRows]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: ProductionShift[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          noId: currentRowCount + i + 1, // Đảm bảo noId là duy nhất
          fromTime: new Date(),
          toTime: new Date(),
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
      setIsModalVisible(false); // Đóng modal
      message.success(t("rowsAdded", { count: newRowsCount }));
    } else {
      message.error(t("invalidRowCount"));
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
      message.success(t("rowsDeleted"));
    } else {
      message.warning(t("noRowsSelected"));
    }
  }, [rowData]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("addRows")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("enterRowsCount")}:</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)} // Xử lý khi không có giá trị
          style={{ marginLeft: "5px" }}
        />
      </Modal>

      <>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <InputSearch placeholder={t("search")} />
          <ActionButtons onAdd={addRow} onDelete={deleteRow} onSave={onSave} />
        </div>
        <AgGridComponent
          rowData={rowData}
          columnDefs={columnDefs}
          onCellValueChanged={onCellValueChanged}
          gridRef={gridRef}
          maxRowsVisible={15}
          columnFlex={1}
        />
      </>
    </div>
  );
};

export default ProductionShift;
