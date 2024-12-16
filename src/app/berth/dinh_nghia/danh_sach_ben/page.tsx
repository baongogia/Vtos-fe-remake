/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { Modal, InputNumber, message } from "antd"; // Import Modal và InputNumber từ Ant Design
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import { dtoListBerth } from "@/model/berth/dinh_nghia/listBerth";
import { toast } from "react-toastify";
import { getListBerth } from "@/services/berth/api";

// Định nghĩa interface TerminalsList
export interface TerminalsList {
  dockCode: string;
  depth: string;
  weight: string;
  meterFrom: string;
  meterTo: string;
  equipment: string;
  order: string;
  group: string;
  note: string;
}

const TerminalsList: React.FC = () => {
  const t = useTranslations("TerminalsList"); // Use translations for ContainerStatus
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<TerminalsList[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoListBerth[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);

  const fetchData = async () => {
    try {
      const res = await getListBerth();
      setRowData(res.data.data);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const [columnDefs] = useState<ColDef[]>([
    { field: "berthCD", headerName: t("dockCode"), editable: true },
    { field: "deepHeight", headerName: t("depth"), editable: true },
    { field: "capacity", headerName: t("weight"), editable: true },
    { field: "posFrom", headerName: t("meterFrom"), editable: true },
    { field: "posTo", headerName: t("meterTo"), editable: true },
    { field: "equipment", headerName: t("equipment"), editable: true },
    { field: "orderBy", headerName: t("order"), editable: true },
    { field: "groupBerth", headerName: t("group"), editable: true },
    { field: "note", headerName: t("note"), editable: true },
  ]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find(
        (row) => row.dockCode === event.data.dockCode
      );
      if (existingRow) {
        return prev.map((row) =>
          row.dockCode === event.data.dockCode ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success(mes("success.saveData"));
  }, [editedRows]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: TerminalsList[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          dockCode: `DockCode ${currentRowCount + i + 1}`, // Đảm bảo dockCode là duy nhất
          depth: "",
          weight: "",
          meterFrom: "",
          meterTo: "",
          equipment: "",
          order: `${currentRowCount + i + 1}`, // Đảm bảo order là duy nhất
          group: "",
          note: "",
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
      setIsModalVisible(false); // Đóng modal
      message.success(`${newRowsCount} ` + mes("success.enterValidRowsCount"));
    } else {
      message.error(mes("error.enterValidRowsCount"));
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
      message.success(mes("success.rowsDeleted"));
    } else {
      message.warning(mes("warning.noRowsSelected"));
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
        <label htmlFor="newRowsCount">{t("enterRowsCount")}</label>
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
              maxRowsVisible={14}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};

export default TerminalsList;
