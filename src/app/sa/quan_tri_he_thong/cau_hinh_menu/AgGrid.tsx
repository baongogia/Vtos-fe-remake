/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { ClientSideRowModelModule } from "@ag-grid-community/client-side-row-model";
import {
  CellClassParams,
  CellStyle,
  CellValueChangedEvent,
  ColDef,
  ModuleRegistry,
  RowDoubleClickedEvent,
  ValueGetterParams,
} from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import "@ag-grid-community/styles/ag-grid.css";
import "@ag-grid-community/styles/ag-theme-quartz.css";
import { ColumnsToolPanelModule } from "@ag-grid-enterprise/column-tool-panel";
import { MenuModule } from "@ag-grid-enterprise/menu";
import React, { useEffect, useMemo, useState } from "react";
import "./index.scss"; // Assuming the SCSS styling is shared
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";

ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  ColumnsToolPanelModule,
  MenuModule,
]);

interface AgGridComponentProps {
  rowData: any[];
  columnDefs: ColDef[];
  onCellValueChanged?: (event: CellValueChangedEvent) => void; //Edit table
  onRowDoubleClicked?: (event: RowDoubleClickedEvent) => void;
  onSelectionChanged?: () => void; // Add onSelectionChanged prop
  gridRef: React.RefObject<AgGridReact>;
  maxRowsVisible?: number; // Prop to limit the number of visible rows
  columnFlex?: number; // New prop to allow users to define flex
  rowSelection?: "single" | "multiple";
  gridHeight?: string | number;
}

const AgGridComponent: React.FC<AgGridComponentProps> = ({
  rowData,
  columnDefs,
  onCellValueChanged,
  onRowDoubleClicked,
  onSelectionChanged,
  gridRef,
  // maxRowsVisible = 11,
  columnFlex = 0, // The flex value passed by the user
  rowSelection = "multiple",
  gridHeight = "500px",
}) => {
  const t = useTranslations("AgGridComponent");
  const { theme } = useTheme();
  const [totalRows, setTotalRows] = useState<number>(0); // Initialize totalRows with 0

  // Update totalRows based on rowData length
  useEffect(() => {
    setTotalRows(rowData.length);
  }, [rowData]);

  // Default column properties with user-specified flex value
  const defaultColDef = useMemo<ColDef>(() => {
    return {
      flex: columnFlex, // Use the flex value passed by the user
      editable: true,
      filter: true,
      resizable: true, // Allow resizing columns
    };
  }, [columnFlex]);

  const extendedColumnDefs: ColDef[] = useMemo(() => {
    const sttColumn: ColDef = {
      headerName: "",
      valueGetter: (params: ValueGetterParams<any, any>) =>
        params.node?.rowIndex != null ? params.node.rowIndex + 1 : "",
      width: 70,
      pinned: "left",
      lockPosition: true,
      editable: false,
      filter: false,
      suppressMenu: true,
      resizable: false,
      cellStyle: (params: CellClassParams<any>): CellStyle => {
        if (params.data.isSaved) {
          return {
            backgroundColor: "#8bd8f4 ", // Custom background color when saved
            textAlign: "center", // Center the text
          };
        } else if (params.data.isError) {
          return {
            backgroundColor: "#efb008", // Custom background color when saved
            textAlign: "center", // Center the text
          };
        }
        return {
          backgroundColor: "#e6f7ff", // Ensure a default value is returned
          textAlign: "center", // Default alignment for unsaved rows
        };
      },
      headerClass: "stt-header-class", // Custom header class if needed
    };

    return [sttColumn, ...columnDefs];
  }, [columnDefs]);

  return (
    <div>
      <div
        style={{
          width: "100%",
          height: gridHeight,
          overflow: "auto",
        }}
        className={
          theme === "dark" ? "ag-theme-quartz-dark" : "ag-theme-quartz"
        }
      >
        <AgGridReact
          debug={true}
          ref={gridRef}
          rowData={rowData}
          columnDefs={extendedColumnDefs} // Use extended column definitions
          defaultColDef={defaultColDef}
          editType={"fullRow"}
          onRowDoubleClicked={onRowDoubleClicked}
          onCellValueChanged={onCellValueChanged}
          onSelectionChanged={onSelectionChanged}
          rowSelection={rowSelection}
          domLayout="autoHeight" // Allow table to adjust height automatically
          suppressRowHoverHighlight={false}
          rowHeight={56}
          stopEditingWhenCellsLoseFocus={true}
          overlayNoRowsTemplate={`<span style="font-size: 16px; color: #666;">${t(
            "Nodata"
          )}</span>`} // Thêm nội dung khi không có dữ liệu
        />
      </div>

      {/* Display total row count below the table */}
      <div style={{ marginTop: "10px", textAlign: "right" }}>
        <strong>
          {t("totalRow")}: {totalRows}
        </strong>
      </div>
    </div>
  );
};

export default AgGridComponent;
