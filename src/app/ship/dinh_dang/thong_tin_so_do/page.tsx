/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { InputNumber, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface ShipInfo {
  id: number;
  bay: number;
  tier: number;
  khoang: number;
}

function InfoShip() {
  const t = useTranslations("InfoShip");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<ShipInfo[]>([]);
  const [rowData, setRowData] = useState<ShipInfo[]>([
    { id: 1, bay: 1, tier: 2, khoang: 1 },
    { id: 2, bay: 2, tier: 2, khoang: 1 },
    { id: 3, bay: 3, tier: 3, khoang: 2 },
    { id: 4, bay: 4, tier: 4, khoang: 3 },
    { id: 5, bay: 5, tier: 3, khoang: 3 },
    { id: 6, bay: 6, tier: 0, khoang: 5 },
    { id: 7, bay: 7, tier: 1, khoang: 9 },
    { id: 8, bay: 8, tier: 4, khoang: 9 },
    { id: 9, bay: 9, tier: 3, khoang: 9 },
    { id: 10, bay: 10, tier: 10, khoang: 10 },
    { id: 11, bay: 11, tier: 5, khoang: 10 },
    { id: 12, bay: 11, tier: 4, khoang: 10 },
    { id: 13, bay: 12, tier: 3, khoang: 11 },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "bay", headerName: t("bay"), editable: true },
      { field: "tier", headerName: t("tier"), editable: true },
      { field: "khoang", headerName: t("khoang"), editable: true },
    ],
    [t]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find((row) => row.id === event.data.id);
      if (existingRow) {
        return prev.map((row) =>
          row.id === event.data.id ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("allEditedRows", editedRows);
    showSuccess(t("dataSaved"));
  }, [editedRows, t]);

  const addRow = useCallback(() => {
    setIsModalVisible(true);
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: ShipInfo[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          id: rowData.length + i + 1,
          bay: 0,
          tier: 0,
          khoang: 0,
        });
      }
      setRowData((prev) => [...prev, ...newRows]);
      setIsModalVisible(false);
      showSuccess(t("rowsAdded", { count: newRowsCount }));
    } else {
      showError(t("invalidRowCount"));
    }
  }, [newRowsCount, rowData, t]);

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
      showSuccess(t("rowsDeleted"));
    } else {
      showWarning(t("noRowsSelected"));
    }
  }, [rowData, t]);

  if (!isClient) {
    return null;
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
              maxRowsVisible={12}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
}

export default InfoShip;
