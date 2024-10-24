/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { InputNumber, message, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

// Define interface for DamageUnit
interface DamageUnit {
  code: string;
  description: string;
}

function DamageUnit() {
  const t = useTranslations("DamageUnit");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<DamageUnit[]>([]);
  const [rowData, setRowData] = useState<DamageUnit[]>([
    { code: "DU001", description: "Minor scratch" },
    { code: "DU002", description: "Dent on surface" },
    { code: "DU003", description: "Broken handle" },
    { code: "DU004", description: "Chipped paint" },
    { code: "DU005", description: "Cracked screen" },
    { code: "DU006", description: "Water damage" },
    { code: "DU007", description: "Fire damage" },
    { code: "DU008", description: "Structural damage" },
    { code: "DU009", description: "Electrical fault" },
    { code: "DU010", description: "Surface corrosion" },
  ]);

  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "code",
        headerName: t("code"),
        editable: true,
        width: 230,
      },
      {
        field: "description",
        headerName: t("description"),
        editable: true,
        width: 230,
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
    setIsClient(true);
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
    console.log("All Edited Rows: ", editedRows);
    message.success("Data saved successfully!");
  }, [editedRows]);

  const addRow = useCallback(() => {
    setIsModalVisible(true);
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: DamageUnit[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          code: "",
          description: "",
        });
      }
      setRowData((prev) => [...prev, ...newRows]);
      setIsModalVisible(false);
      message.success(`${newRowsCount} rows added successfully!`);
    } else {
      message.error("Please enter a valid number of rows to add.");
    }
  }, [newRowsCount, rowData]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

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
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("title")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("placeholder")}:</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)}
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
          maxRowsVisible={10}
          columnFlex={1}
        />
      </>
    </div>
  );
}

export default DamageUnit;
