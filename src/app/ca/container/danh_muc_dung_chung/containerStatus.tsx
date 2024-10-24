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

// Define the containerStatus interface
export interface containerStatus {
  code: string;
  description: string;
  damaged: boolean;
}

const ContainerStatus: React.FC = () => {
  const t = useTranslations("ContainerStatus"); // Use translations for ContainerStatus
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<containerStatus[]>([]); // Track edited rows
  const [rowData, setRowData] = useState<containerStatus[]>([
    { code: "001", description: "Container A", damaged: false },
    { code: "002", description: "Container B", damaged: true },
    { code: "003", description: "Container C", damaged: false },
    { code: "004", description: "Container D", damaged: false },
    { code: "005", description: "Container E", damaged: true },
    { code: "006", description: "Container F", damaged: false },
    { code: "007", description: "Container G", damaged: true },
    { code: "008", description: "Container H", damaged: false },
    { code: "009", description: "Container I", damaged: true },
    { code: "010", description: "Container J", damaged: false },
  ]);

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Rows to add
  const [isModalVisible, setIsModalVisible] = useState(false); // Modal visibility
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "code", headerName: t("code"), editable: false }, // Translated column header
      { field: "description", headerName: t("description"), editable: true },
      {
        field: "damaged",
        headerName: t("damaged"),
        editable: true,
        cellEditor: "agCheckboxCellEditor",
      },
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
  }, [editedRows, t]);

  const addRow = useCallback(() => {
    setIsModalVisible(true); // Show modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: containerStatus[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          code: `${currentRowCount + i + 1}`, // Ensure unique code
          description: `Container ${String.fromCharCode(
            65 + currentRowCount + i
          )}`,
          damaged: false,
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Add new rows
      setIsModalVisible(false); // Hide modal
      message.success(t("rowsAdded", { count: newRowsCount }));
    } else {
      message.error(t("invalidRowCount"));
    }
  }, [newRowsCount, rowData, t]); // Add 't' to the dependency array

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
  }, [rowData, t]);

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
          maxRowsVisible={8}
          columnFlex={1}
        />
      </>
    </div>
  );
};

export default ContainerStatus;
