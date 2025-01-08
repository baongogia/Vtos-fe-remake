/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import ChooseShip from "@/components/modalChooseShip";
import { maxWeight } from "@/model/ship/ship-definition/maxWeight";
import { Ship } from "@/model/ship/ship-definition/ship";
import {
  addMaxWeight,
  deleteMaxWeight,
  getMaxWeight,
} from "@/services/ship-planning/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { InputNumber, message, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";

function WeightMax() {
  const t = useTranslations("weightMax");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<maxWeight[]>([]);
  const [rowData, setRowData] = useState<maxWeight[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<maxWeight[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const selectedShipKey = JSON.parse(
    localStorage.getItem("selectedData") || "{}"
  );

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-boxs") as HTMLInputElement).value
    );
  }, []);

  const fetchDataCus = useCallback(async () => {
    try {
      const searchFilter: any = [];
      if (selectedShipKey?.shipCD)
        searchFilter.push({
          key: "shipCD",
          type: "ilike",
          value: selectedShipKey?.shipCD,
        });
      const res = await getMaxWeight(searchFilter);
      const allData = res.data.data;
      setrowDataTemp(allData);
      setRowData(allData);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  }, [selectedShipKey?.shipCD]);

  useEffect(() => {
    fetchDataCus();
  }, [fetchDataCus]);

  const onSelectionChanged = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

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

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      const newRows = editedRows.filter(
        (row) => !rowDataTemp.some((existing) => existing.id === row.id)
      );

      try {
        if (newRows.length > 0) {
          await Promise.all(
            newRows.map(async (row) => {
              await addMaxWeight(row);
            })
          );
          toast.success(
            mes("success.newCustomersAdded", { count: newRows.length })
          );
        }
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => editedRow.cVBay === row.cVBay)
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        setEditedRows([]);
        fetchDataCus();
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        toast.error(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      toast.info(mes("info.noChanges"));
    }
  }, [editedRows, rowDataTemp, mes, fetchDataCus]);

  const addRow = useCallback(() => {
    setIsModalVisible(true);
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: maxWeight[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          id: rowData.length + i + 1,
          shipCD: selectedShipKey?.shipCD,
          cVBay: "",
          cVRow: "",
          cLoai: "",
          maxWeight: 0,
        });
      }
      setRowData((prev) => [...prev, ...newRows]);
      setIsModalVisible(false);
      message.success(t("rowsAdded", { count: newRowsCount }));
    } else {
      message.error(t("invalidRowCount"));
    }
  }, [newRowsCount, rowData, t, selectedShipKey?.shipCD]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            await deleteMaxWeight(data.id);
            fetchDataCus();
          }
          const index = remainingRows.findIndex((row) => row.id === data.id);
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }
        }
        setEditedRows((prevEditedRows) =>
          prevEditedRows.filter(
            (row) => !selectedData.some((data) => row.unitKey === data.unitKey)
          )
        );
        setRowData(remainingRows);
        toast.success(mes("success.rowsDeleted"));
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes, fetchDataCus]);

  if (!isClient) {
    return null;
  }

  const handleSelectShip = (selectedShip: Ship) => {
    localStorage.setItem("selectedData", JSON.stringify(selectedShip));
    window.location.reload();
  };

  const storedShipData = localStorage.getItem("selectedData");
  const selectedData = storedShipData ? JSON.parse(storedShipData) : null;

  if (!selectedData) {
    return (
      <ChooseShip
        id="filter-text-boxs"
        onInput={onFilterTextBoxChanged}
        onSelectShip={handleSelectShip}
      />
    );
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
              <InputSearch
                placeholder={t("search")}
                id="filter-text-boxs"
                onInput={onFilterTextBoxChanged}
              />
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
                rowSelected={rowSelected}
              />
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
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
