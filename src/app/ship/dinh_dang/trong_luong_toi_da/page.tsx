/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import DefinitionChooseShip from "@/components/modalDefinitionShip";
import {
  selectShipData,
  updateShipData,
} from "@/lib/store/slices/shipDataSlice";
import { ShipDefinition } from "@/model/ship/ship-definition/ship";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { InputNumber, message, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

interface MaxWeight {
  id: number;
  cVBay: string;
  cVRow: string;
  cLoai: string;
  maxWeight: number;
}

function WeightMax() {
  const t = useTranslations("weightMax");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<MaxWeight[]>([]);
  const [rowData, setRowData] = useState<MaxWeight[]>([
    { id: 1, cVBay: "01", cVRow: "00", cLoai: "A", maxWeight: 100 },
    { id: 2, cVBay: "02", cVRow: "00", cLoai: "D", maxWeight: 200 },
    { id: 3, cVBay: "03", cVRow: "01", cLoai: "T", maxWeight: 300 },
    { id: 4, cVBay: "01", cVRow: "01", cLoai: "D", maxWeight: 150 },
    { id: 5, cVBay: "02", cVRow: "01", cLoai: "B", maxWeight: 250 },
    { id: 6, cVBay: "03", cVRow: "03", cLoai: "C", maxWeight: 200 },
    { id: 7, cVBay: "04", cVRow: "02", cLoai: "A", maxWeight: 100 },
    { id: 8, cVBay: "05", cVRow: "04", cLoai: "E", maxWeight: 350 },
    { id: 9, cVBay: "02", cVRow: "02", cLoai: "B", maxWeight: 400 },
    { id: 10, cVBay: "06", cVRow: "03", cLoai: "D", maxWeight: 150 },
    { id: 11, cVBay: "01", cVRow: "01", cLoai: "E", maxWeight: 300 },
    { id: 12, cVBay: "04", cVRow: "04", cLoai: "A", maxWeight: 100 },
    { id: 13, cVBay: "05", cVRow: "05", cLoai: "F", maxWeight: 200 },
    { id: 14, cVBay: "06", cVRow: "01", cLoai: "C", maxWeight: 300 },
    { id: 15, cVBay: "03", cVRow: "05", cLoai: "B", maxWeight: 150 },
    { id: 16, cVBay: "07", cVRow: "02", cLoai: "D", maxWeight: 250 },
    { id: 17, cVBay: "01", cVRow: "03", cLoai: "A", maxWeight: 350 },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cVBay", headerName: "cVBay", editable: true },
      { field: "cVRow", headerName: "cVRow", editable: true },
      { field: "cLoai", headerName: "cLoai", editable: true },
      { field: "maxWeight", headerName: t("maxWeight"), editable: true },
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
    message.success(t("dataSaved"));
  }, [editedRows, t]);

  const addRow = useCallback(() => {
    setIsModalVisible(true);
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: MaxWeight[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          id: rowData.length + i + 1,
          cVBay: "0",
          cVRow: "New",
          cLoai: "New",
          maxWeight: 0,
        });
      }
      setRowData((prev) => [...prev, ...newRows]);
      setIsModalVisible(false);
      message.success(t("rowsAdded", { count: newRowsCount }));
    } else {
      message.error(t("invalidRowCount"));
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
      message.success(t("rowsDeleted"));
    } else {
      message.warning(t("noRowsSelected"));
    }
  }, [rowData, t]);

  const storedShipData = useSelector(selectShipData);
  const dispatch = useDispatch();
  console.log(storedShipData);
  const handleSelectShip = (selectedShip: ShipDefinition) => {
    dispatch(updateShipData(selectedShip));
  };
  if (storedShipData.shipData === null) {
    return <DefinitionChooseShip onSelectShip={handleSelectShip} />;
  }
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
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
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

export default WeightMax;
