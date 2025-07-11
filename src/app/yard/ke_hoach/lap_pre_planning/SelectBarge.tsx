/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { message } from "antd"; // Import Modal và InputNumber từ Ant Design
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import "@/app/globals.css";
import { showError, showSuccess } from "@/hooks/useNotification";

// Định nghĩa interface SelectBarge
export interface SelectBarge {
  terminal: string;
  code: string;
  dienGai: string;
}

const SelectBarge: React.FC = () => {
    const mes = useTranslations("HandleNotion");
  const t = useTranslations("SelectBarge");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<SelectBarge[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<SelectBarge[]>([
    { terminal: "Terminal 1", code: "Code A", dienGai: "Description 1" },
    { terminal: "Terminal 2", code: "Code B", dienGai: "Description 2" },
    { terminal: "Terminal 3", code: "Code C", dienGai: "Description 3" },
    { terminal: "Terminal 4", code: "Code D", dienGai: "Description 4" },
    { terminal: "Terminal 5", code: "Code E", dienGai: "Description 5" },
  ]);

  // const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  // const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const [rowSelected, setRowSelected] = useState<number>(0);

  const [columnDefs] = useState<ColDef[]>([
    { field: "terminal", headerName: t("terminal"), editable: true },
    { field: "code", headerName: t("code"), editable: true },
    { field: "dienGai", headerName: t("description"), editable: true },
  ]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find(
        (row) => row.terminal === event.data.terminal
      );
      if (existingRow) {
        return prev.map((row) =>
          row.terminal === event.data.terminal ? { ...event.data } : row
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
  // const addRow = useCallback(() => {
  //   setIsModalVisible(true); // Hiển thị modal
  // }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback((count: number) => {
    if (count > 0) {
      const newRows: SelectBarge[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < count; i++) {
        newRows.push({
          terminal: `Terminal ${currentRowCount + i + 1}`, // Đảm bảo terminal là duy nhất
          code: "",
          dienGai: "",
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
      // setIsModalVisible(false); // Đóng modal
        showSuccess(mes("success.rowsAdded", { count: count }));
    } else {
        showError(mes("error.invalidRowCount"));
    }
  }, [mes, rowData]);

  // Xử lý khi nhấn Cancel trên Modal
  // const handleModalCancel = useCallback(() => {
  //   setIsModalVisible(false); // Đóng modal
  // }, []);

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

  // Handle selected rows
    const onSelectionChanged = useCallback(() => {
      // Cập nhật số lượng dòng được chọn
      const selectedNodes = gridRef.current?.api.getSelectedNodes();
      setRowSelected(selectedNodes ? selectedNodes.length : 0);
    }, []);

   //tìm kiếm all col
    const onFilterTextBoxChanged = useCallback(() => {
      gridRef.current!.api.setGridOption(
        "quickFilterText",
        (document.getElementById("filter-text-box") as HTMLInputElement).value
      );
    }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      {/* <Modal
        title={t("rowadd")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("rownumber")}</label>
        <input
          type="number"
          id="newRowsCountt"
          value={newRowsCount}
          onChange={(e: any) => {
            // Cho phép người dùng nhập bất kỳ giá trị nào
            setNewRowsCount(e.target.value);
          }}
          onBlur={(e) => {
            // Khi rời khỏi ô input, kiểm tra giá trị
            const value = Number(e.target.value);
            setNewRowsCount(value <= 0 || isNaN(value) ? 1 : value);
          }}
          style={{ marginLeft: "5px" }}
        />
      </Modal> */}

      <LayoutContent
        layoutType={1}
        content1={
          <>
            {/* <ActionButtons
              onAdd={addRow}
              onDelete={deleteRow}
              onSave={onSave}
            /> */}
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              gridRef={gridRef}
              maxRowsVisible={5}
              columnFlex={1}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                onDelete: deleteRow,
                onSave: onSave,
                rowSelected,
                // buttonProps: buttonProps,
                showAddRowsModal: true,
                modalInitialCount: 1,
                onModalOk: handleModalOk,
              }}
            />
          </>
        }
      />
    </div>
  );
};

export default SelectBarge;
