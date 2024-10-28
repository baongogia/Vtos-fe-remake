/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { dtoDeliveryMethod } from "@/model/ca/container/deliveryMethod";
import { getDeliveryMethod } from "@/services/ca/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { InputNumber, message, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";

const Method = () => {
  const t = useTranslations("Method");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoDeliveryMethod[]>([]);

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Number of new rows to add
  const [isModalVisible, setIsModalVisible] = useState(false); // Modal visibility
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoDeliveryMethod[]>([]);
  // const [rowDataTemp, setrowDataTemp] = useState<dtoMethodDelivery[]>([]);
  // const [validationErrors, setValidationErrors] = useState<string[]>([]);
  // const [rowStatus, setRowStatus] = useState<
  //   Map<string, { isSaved: boolean; isError: boolean }>
  // >(new Map());
  // const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const fetchDataCus = async () => {
    try {
      const res = await getDeliveryMethod();
      // setrowDataTemp(res.data.data);
      setRowData(res.data.data);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };
  useEffect(() => {
    fetchDataCus();
  }, []);
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "dMethodCD",
        headerName: t("transportationCode"),
        editable: false,
        width: 230,
      },
      {
        field: "dMethodName",
        headerName: t("transportationName"),
        editable: false,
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
    setIsClient(true); // Client-side rendering
  }, []);

  // Handle cell value changes
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find(
        (row) => row.dMethodCD === event.data.dMethodCD
      );
      if (existingRow) {
        return prev.map((row) =>
          row.dMethodCD === event.data.dMethodCD ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  // Save edited rows
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success(t("dataSaved"));
  }, [editedRows]);

  // Show modal to add new rows
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Show modal
  }, []);

  // Handle modal OK button
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoDeliveryMethod[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          dMethodCD: "",
          dMethodName: "string",
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Add new rows to rowData
      setIsModalVisible(false); // Close modal
      message.success(t("rowsAdded"));
    } else {
      message.error(t("invalidRowCount"));
    }
  }, [newRowsCount, rowData, t]);

  // Handle modal cancel button
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Close modal
  }, []);

  // Delete selected rows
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
        title={t("tittle")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("placeholder")}:</label>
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

export default Method;
