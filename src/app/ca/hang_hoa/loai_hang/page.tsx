/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { AgGridReact } from "@ag-grid-community/react";
import { InputNumber, message, Modal } from "antd"; // Import Modal và InputNumber từ Ant Design
import { useTranslations } from "next-intl";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface CommodityType {
  commodityTypeCode: string;
  commodityTypeDescription: string;
}

const CommodityType: React.FC = () => {
  const t = useTranslations("CommodityType");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<CommodityType[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<CommodityType[]>(
    Array.from({ length: 20 }, (_, index) => ({
      commodityTypeCode: `Code ${index + 1}`,
      commodityTypeDescription: t("commodityTypeDescription") + ` ${String.fromCharCode(65 + index)}`,
    }))
  );
  

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(() => [
    { field: "commodityTypeCode", headerName: t("commodityTypeCode"), editable: true },
    { field: "commodityTypeDescription", headerName: t("commodityTypeDescription"), editable: true },
  ], [t]);
  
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
        (row) => row.commodityTypeCode === event.data.commodityTypeCode
      );
      if (existingRow) {
        return prev.map((row) =>
          row.commodityTypeCode === event.data.commodityTypeCode ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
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
      const newRows: CommodityType[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          commodityTypeCode: `CommodityType${currentRowCount + i + 1}`, // Đảm bảo là duy nhất
          commodityTypeDescription: "",
        });
      }
      setRowData((prev: any) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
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
        <label htmlFor="newRowsCount">{t("addQuestion")}:</label>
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
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};

export default CommodityType;
