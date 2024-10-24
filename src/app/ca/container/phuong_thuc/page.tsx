/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { InputNumber, message, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface InfoMethod {
  methodId: number;
  transportationCode: string;
  transportationName: string;
  deliveryDirection: string;
  methodType: string;
}
const Method = () => {
  const t = useTranslations("Method");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<InfoMethod[]>([]);
  const [rowData, setRowData] = useState<InfoMethod[]>([
    {
      methodId: 1,
      transportationCode: "T001",
      transportationName: "Transport 1",
      deliveryDirection: "North",
      methodType: "Type A",
    },
    {
      methodId: 2,
      transportationCode: "T002",
      transportationName: "Transport 2",
      deliveryDirection: "South",
      methodType: "Type B",
    },
    {
      methodId: 3,
      transportationCode: "T003",
      transportationName: "Transport 3",
      deliveryDirection: "East",
      methodType: "Type C",
    },
    {
      methodId: 4,
      transportationCode: "T004",
      transportationName: "Transport 4",
      deliveryDirection: "West",
      methodType: "Type A",
    },
    {
      methodId: 5,
      transportationCode: "T005",
      transportationName: "Transport 5",
      deliveryDirection: "North",
      methodType: "Type B",
    },
    {
      methodId: 6,
      transportationCode: "T006",
      transportationName: "Transport 6",
      deliveryDirection: "South",
      methodType: "Type C",
    },
    {
      methodId: 7,
      transportationCode: "T007",
      transportationName: "Transport 7",
      deliveryDirection: "East",
      methodType: "Type A",
    },
    {
      methodId: 8,
      transportationCode: "T008",
      transportationName: "Transport 8",
      deliveryDirection: "West",
      methodType: "Type B",
    },
    {
      methodId: 9,
      transportationCode: "T009",
      transportationName: "Transport 9",
      deliveryDirection: "North",
      methodType: "Type C",
    },
    {
      methodId: 10,
      transportationCode: "T010",
      transportationName: "Transport 10",
      deliveryDirection: "South",
      methodType: "Type A",
    },
    {
      methodId: 11,
      transportationCode: "T011",
      transportationName: "Transport 11",
      deliveryDirection: "East",
      methodType: "Type D",
    },
    {
      methodId: 12,
      transportationCode: "T012",
      transportationName: "Transport 12",
      deliveryDirection: "North",
      methodType: "Type E",
    },
    {
      methodId: 13,
      transportationCode: "T013",
      transportationName: "Transport 13",
      deliveryDirection: "West",
      methodType: "Type F",
    },
    {
      methodId: 14,
      transportationCode: "T014",
      transportationName: "Transport 14",
      deliveryDirection: "South",
      methodType: "Type G",
    },
    {
      methodId: 15,
      transportationCode: "T015",
      transportationName: "Transport 15",
      deliveryDirection: "Northeast",
      methodType: "Type H",
    },
    {
      methodId: 16,
      transportationCode: "T016",
      transportationName: "Transport 16",
      deliveryDirection: "Southeast",
      methodType: "Type I",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Number of new rows to add
  const [isModalVisible, setIsModalVisible] = useState(false); // Modal visibility
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "transportationCode",
        headerName: t("transportationCode"),
        editable: true,
        width: 230,
      },
      {
        field: "transportationName",
        headerName: t("transportationName"),
        editable: true,
        width: 230,
      },
      {
        field: "deliveryDirection",
        headerName: t("deliveryDirection"),
        editable: true,
        width: 230,
      },
      {
        field: "methodType",
        headerName: t("methodType"),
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
    setIsClient(true); // Client-side rendering
  }, []);

  // Handle cell value changes
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find(
        (row) => row.methodId === event.data.methodId
      );
      if (existingRow) {
        return prev.map((row) =>
          row.methodId === event.data.methodId ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  // Save edited rows
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success("Data saved successfully!");
  }, [editedRows]);

  // Show modal to add new rows
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Show modal
  }, []);

  // Handle modal OK button
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: InfoMethod[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          methodId: currentRowCount + i + 1, // Ensure unique methodId
          transportationCode: "",
          transportationName: "",
          deliveryDirection: "",
          methodType: "",
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Add new rows to rowData
      setIsModalVisible(false); // Close modal
      message.success(`${newRowsCount} rows added successfully!`);
    } else {
      message.error("Please enter a valid number of rows to add.");
    }
  }, [newRowsCount, rowData]);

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
      message.success("Selected rows deleted successfully!");
    } else {
      message.warning("No rows selected to delete.");
    }
  }, [rowData]);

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
