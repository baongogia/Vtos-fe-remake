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

// Định nghĩa interface Chassis
export interface Chassis {
  chassisID: number;
  group: string;
  description: string;
  weight: string;
}

const Chassis: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<Chassis[]>([]);
  const [rowData, setRowData] = useState<Chassis[]>([
    {
      chassisID: 1,
      group: "Group A",
      description: "Heavy-duty chassis for large vehicles",
      weight: "1500kg",
    },
    {
      chassisID: 2,
      group: "Group B",
      description: "Lightweight chassis for compact cars",
      weight: "900kg",
    },
    {
      chassisID: 3,
      group: "Group A",
      description: "Reinforced chassis for trucks",
      weight: "1800kg",
    },
    {
      chassisID: 4,
      group: "Group C",
      description: "Standard chassis for mid-size sedans",
      weight: "1200kg",
    },
    {
      chassisID: 5,
      group: "Group B",
      description: "Economy chassis for fuel-efficient vehicles",
      weight: "950kg",
    },
    {
      chassisID: 6,
      group: "Group D",
      description: "Chassis designed for electric vehicles",
      weight: "1100kg",
    },
    {
      chassisID: 7,
      group: "Group A",
      description: "Heavy-duty chassis for construction vehicles",
      weight: "2000kg",
    },
    {
      chassisID: 8,
      group: "Group C",
      description: "Lightweight chassis for performance cars",
      weight: "1000kg",
    },
    {
      chassisID: 9,
      group: "Group B",
      description: "Chassis designed for hybrid vehicles",
      weight: "1050kg",
    },
    {
      chassisID: 10,
      group: "Group D",
      description: "Advanced chassis for autonomous vehicles",
      weight: "1300kg",
    },
  ]);
  const t = useTranslations("Chassis");
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "chassisID", headerName: t("chassisID"), editable: true },
      { field: "group", headerName: t("group"), editable: true },
      { field: "description", headerName: t("description"), editable: true },
      { field: "weight", headerName: t("weight"), editable: true },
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
        (row) => row.chassisID === event.data.chassisID
      );
      if (existingRow) {
        return prev.map((row) =>
          row.chassisID === event.data.chassisID ? { ...event.data } : row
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
      const newRows: Chassis[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          chassisID: currentRowCount + i + 1,
          group: "",
          description: "",
          weight: "",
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
              maxRowsVisible={10}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};

export default Chassis;
