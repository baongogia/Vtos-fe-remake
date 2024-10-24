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

// Define the Country interface
export interface Country {
  nationNo: string;
  nationName: string;
}

const CountryStatus: React.FC = () => {
  const t = useTranslations("CountryStatus"); // Use translations for CountryStatus
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<Country[]>([]); // Track edited rows
  const [rowData, setRowData] = useState<Country[]>([
    { nationNo: "001", nationName: "Vietnam" },
    { nationNo: "002", nationName: "USA" },
    { nationNo: "003", nationName: "Canada" },
    { nationNo: "004", nationName: "Germany" },
    { nationNo: "005", nationName: "France" },
    { nationNo: "006", nationName: "Japan" },
    { nationNo: "007", nationName: "South Korea" },
    { nationNo: "008", nationName: "Australia" },
    { nationNo: "009", nationName: "Brazil" },
    { nationNo: "010", nationName: "India" },
    { nationNo: "011", nationName: "Russia" },
    { nationNo: "012", nationName: "China" },
    { nationNo: "013", nationName: "Mexico" },
    { nationNo: "014", nationName: "Argentina" },
    { nationNo: "015", nationName: "Italy" },
    { nationNo: "016", nationName: "Spain" },
    { nationNo: "017", nationName: "Thailand" },
    { nationNo: "018", nationName: "Malaysia" },
    { nationNo: "019", nationName: "Singapore" },
    { nationNo: "020", nationName: "Philippines" },
  ]);

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Rows to add
  const [isModalVisible, setIsModalVisible] = useState(false); // Modal visibility
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "nationNo", headerName: t("nationNo"), editable: false }, // Translated column header
      { field: "nationName", headerName: t("nationName"), editable: true },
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
      const existingRow = prev.find(
        (row) => row.nationNo === event.data.nationNo
      );
      if (existingRow) {
        return prev.map((row) =>
          row.nationNo === event.data.nationNo ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log(t("allEditedRows"), editedRows);
    message.success(t("dataSaved"));
  }, [editedRows]);

  const addRow = useCallback(() => {
    setIsModalVisible(true); // Show modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: Country[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          nationNo: `${currentRowCount + i + 1}`, // Ensure unique nationNo
          nationName: `Country ${currentRowCount + i + 1}`,
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Add new rows
      setIsModalVisible(false); // Hide modal
      message.success(t("rowsAdded", { count: newRowsCount }));
    } else {
      message.error(t("invalidRowCount"));
    }
  }, [newRowsCount, rowData]);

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
  }, [rowData]);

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

export default CountryStatus;
