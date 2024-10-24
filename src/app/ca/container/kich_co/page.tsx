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

// Define the new MapSize interface
interface MapSize {
  operator: number;
  size: string;
  isoSize: string;
  SZ_CD: string;
  heigh_CD: string;
  cntrType_CD: string;
}

function MapSize() {
  const t = useTranslations("MapSize");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<MapSize[]>([]);
  const [rowData, setRowData] = useState<MapSize[]>([
    {
      operator: 1,
      size: "40",
      isoSize: "ISO123",
      SZ_CD: "SZ001",
      heigh_CD: "H1",
      cntrType_CD: "CT01",
    },
    {
      operator: 2,
      size: "20",
      isoSize: "ISO456",
      SZ_CD: "SZ002",
      heigh_CD: "H2",
      cntrType_CD: "CT02",
    },
    {
      operator: 3,
      size: "20",
      isoSize: "20GP",
      SZ_CD: "SZ001",
      heigh_CD: "H1",
      cntrType_CD: "CT1",
    },
    {
      operator: 4,
      size: "40",
      isoSize: "40GP",
      SZ_CD: "SZ002",
      heigh_CD: "H2",
      cntrType_CD: "CT2",
    },
    {
      operator: 5,
      size: "45",
      isoSize: "45GP",
      SZ_CD: "SZ003",
      heigh_CD: "H3",
      cntrType_CD: "CT3",
    },
    {
      operator: 6,
      size: "48",
      isoSize: "48HQ",
      SZ_CD: "SZ004",
      heigh_CD: "H4",
      cntrType_CD: "CT4",
    },
    {
      operator: 7,
      size: "50",
      isoSize: "50HQ",
      SZ_CD: "SZ005",
      heigh_CD: "H5",
      cntrType_CD: "CT5",
    },
    {
      operator: 8,
      size: "20",
      isoSize: "20OT",
      SZ_CD: "SZ006",
      heigh_CD: "H1",
      cntrType_CD: "CT1",
    },
    {
      operator: 9,
      size: "40",
      isoSize: "40OT",
      SZ_CD: "SZ007",
      heigh_CD: "H2",
      cntrType_CD: "CT2",
    },
    {
      operator: 10,
      size: "45",
      isoSize: "45OT",
      SZ_CD: "SZ008",
      heigh_CD: "H3",
      cntrType_CD: "CT3",
    },
    {
      operator: 11,
      size: "48",
      isoSize: "48OT",
      SZ_CD: "SZ009",
      heigh_CD: "H4",
      cntrType_CD: "CT4",
    },
    {
      operator: 12,
      size: "50",
      isoSize: "50OT",
      SZ_CD: "SZ010",
      heigh_CD: "H5",
      cntrType_CD: "CT5",
    },
    {
      operator: 13,
      size: "20",
      isoSize: "20RF",
      SZ_CD: "SZ011",
      heigh_CD: "H1",
      cntrType_CD: "CT1",
    },
    {
      operator: 14,
      size: "40",
      isoSize: "40RF",
      SZ_CD: "SZ012",
      heigh_CD: "H2",
      cntrType_CD: "CT2",
    },
    {
      operator: 15,
      size: "45",
      isoSize: "45RF",
      SZ_CD: "SZ013",
      heigh_CD: "H3",
      cntrType_CD: "CT3",
    },
    {
      operator: 16,
      size: "48",
      isoSize: "48RF",
      SZ_CD: "SZ014",
      heigh_CD: "H4",
      cntrType_CD: "CT4",
    },
    {
      operator: 17,
      size: "50",
      isoSize: "50RF",
      SZ_CD: "SZ015",
      heigh_CD: "H5",
      cntrType_CD: "CT5",
    },
    {
      operator: 18,
      size: "20",
      isoSize: "20FR",
      SZ_CD: "SZ016",
      heigh_CD: "H1",
      cntrType_CD: "CT1",
    },
    {
      operator: 19,
      size: "40",
      isoSize: "40FR",
      SZ_CD: "SZ017",
      heigh_CD: "H2",
      cntrType_CD: "CT2",
    },
    {
      operator: 20,
      size: "45",
      isoSize: "45FR",
      SZ_CD: "SZ018",
      heigh_CD: "H3",
      cntrType_CD: "CT3",
    },
  ]);

  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "operator",
        headerName: t("operator"),
        editable: true,
        width: 150,
      },
      {
        field: "size",
        headerName: t("size"),
        editable: true,
        width: 150,
      },
      {
        field: "isoSize",
        headerName: t("isoSize"),
        editable: true,
        width: 150,
      },
      {
        field: "SZ_CD",
        headerName: t("SZ_CD"),
        editable: true,
        width: 150,
      },
      {
        field: "heigh_CD",
        headerName: t("heigh_CD"),
        editable: true,
        width: 150,
      },
      {
        field: "cntrType_CD",
        headerName: t("cntrType_CD"),
        editable: true,
        width: 150,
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
      const existingRow = prev.find(
        (row) => row.operator === event.data.operator
      );
      if (existingRow) {
        return prev.map((row) =>
          row.operator === event.data.operator ? { ...event.data } : row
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
      const newRows: MapSize[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          operator: currentRowCount + i + 1,
          size: "",
          isoSize: "",
          SZ_CD: "",
          heigh_CD: "",
          cntrType_CD: "",
        });
      }
      setRowData((prev) => [...prev, ...newRows]);
      setIsModalVisible(false);
      message.success(`${newRowsCount} rows added successfully!`);
    } else {
      message.error("Please enter a valid number of rows to add.");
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
      message.success("Selected rows deleted successfully!");
    } else {
      message.warning("No rows selected to delete.");
    }
  }, [rowData, t]);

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
}

export default MapSize;
