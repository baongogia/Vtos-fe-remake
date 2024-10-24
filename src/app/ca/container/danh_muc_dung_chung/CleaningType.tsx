/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { InputNumber, message, Modal } from "antd"; // Import Modal and InputNumber from Ant Design
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

// Define the CleaningType interface
export interface CleaningType {
  code: string;
  description: string;
}

const CleaningType: React.FC = () => {
  const t = useTranslations("CleaningType"); // Use translations for CleaningType
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<CleaningType[]>([]); // Track edited rows
  const [rowData, setRowData] = useState<CleaningType[]>([
    { code: "001", description: "Standard Cleaning" },
    { code: "002", description: "Deep Cleaning" },
    { code: "003", description: "Window Cleaning" },
    { code: "004", description: "Carpet Cleaning" },
    { code: "005", description: "Office Cleaning" },
    { code: "006", description: "Residential Cleaning" },
    { code: "007", description: "Post-Renovation Cleaning" },
    { code: "008", description: "Move-in/Move-out Cleaning" },
    { code: "009", description: "Commercial Cleaning" },
    { code: "010", description: "Industrial Cleaning" },
    { code: "011", description: "Emergency Cleaning" },
    { code: "012", description: "Pressure Washing" },
  ]);

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Rows to add
  const [isModalVisible, setIsModalVisible] = useState(false); // Modal visibility
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "code", headerName: t("code"), editable: false }, // Dynamic column header
      { field: "description", headerName: t("description"), editable: true },
    ],
    [t]
  );
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);
  useEffect(() => {
    setIsClient(true); // Client-side rendering check
  }, []);
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find((row) => row.code === event.data.code);
      if (existingRow) {
        return prev.map((row) =>
          row.code === event.data.code ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log(t("allEditedRows"), editedRows);
    message.success(t("dataSaved"));
  }, [editedRows,t]);

  const addRow = useCallback(() => {
    setIsModalVisible(true); // Show modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: CleaningType[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          code: `${currentRowCount + i + 1}`, // Ensure unique code
          description: `Cleaning Type ${currentRowCount + i + 1}`,
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Add new rows
      setIsModalVisible(false); // Hide modal
      message.success(t("rowsAdded", { count: newRowsCount }));
    } else {
      message.error(t("invalidRowCount"));
    }
  }, [newRowsCount, rowData,t]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Hide modal
  }, []);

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
  }, [rowData,t]);

  if (!isClient) {
    return null; // Prevent server-side rendering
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
          onChange={(value) => setNewRowsCount(value || 1)} // Handle empty input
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
          maxRowsVisible={12}
          columnFlex={1}
        />
      </>
    </div>
  );
};

export default CleaningType;
