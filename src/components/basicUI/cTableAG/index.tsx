/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { ClientSideRowModelModule } from "@ag-grid-community/client-side-row-model";
import {
  CellValueChangedEvent,
  ColDef,
  ModuleRegistry,
  RowDoubleClickedEvent,
} from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import "@ag-grid-community/styles/ag-grid.css";
import "@ag-grid-community/styles/ag-theme-quartz.css";
import { ColumnsToolPanelModule } from "@ag-grid-enterprise/column-tool-panel";
import { MenuModule } from "@ag-grid-enterprise/menu";
import React, { useMemo, useState } from "react";
import "./index.scss"; // Assuming the SCSS styling is shared
import { useTranslations } from "next-intl";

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
  gridRef: React.RefObject<AgGridReact>;
  maxRowsVisible?: number; // Prop to limit the number of visible rows
  columnFlex?: number; // New prop to allow users to define flex
  rowSelection?: "single" | "multiple";
}

const AgGridComponent: React.FC<AgGridComponentProps> = ({
  rowData,
  columnDefs,
  onCellValueChanged,
  onRowDoubleClicked,
  gridRef,
  maxRowsVisible = 7,
  columnFlex = 0, // The flex value passed by the user
  rowSelection = "multiple",
}) => {
  const t = useTranslations("AgGridComponent");
  const [totalRows] = useState<number>(rowData.length); // Total number of rows in the table

  // Default column properties with user-specified flex value
  const defaultColDef = useMemo<ColDef>(() => {
    return {
      flex: columnFlex, // Use the flex value passed by the user
      editable: true,
      resizable: true, // Allow resizing columns
    };
  }, [columnFlex]);

  // Add STT column as the first column
  const extendedColumnDefs = useMemo<ColDef[]>(() => {
    return [
      {
        // Name of the column
        valueGetter: (params) =>
          params.node?.rowIndex != null ? params.node.rowIndex + 1 : "", // Auto-generate row index
        width: 70, // Fixed width for STT column
        pinned: "left", // Optional: Pin the STT column to the left
        cellClass: "stt-column",
        editable: false, // Disable editing
        cellStyle: { textAlign: "center" },
        suppressMenu: true,
        headerClass: "no-underline-header",
      },
      ...columnDefs, // Spread the existing columns after STT
    ];
  }, [columnDefs]);

  // Calculate table height dynamically based on row count
  const gridHeight = useMemo(() => {
    // Default row height is 48px (adjust if different)
    const rowHeight = 55;
    // Calculate height based on rowData length, or limit to maxRowsVisible if provided
    const visibleRows = Math.min(rowData.length, maxRowsVisible);
    return visibleRows * rowHeight;
  }, [rowData.length, maxRowsVisible]);

  return (
    <div>
      <div
        style={{
          height: `${gridHeight}px`, // Adjust the height dynamically based on the maxRowsVisible
          width: "100%",
          overflowX: "auto", // Enable horizontal scroll
        }}
        className={"ag-theme-quartz"}
      >
        <AgGridReact
          ref={gridRef}
          rowData={rowData}
          columnDefs={extendedColumnDefs} // Use extended column definitions
          defaultColDef={defaultColDef}
          editType={"fullRow"}
          onRowDoubleClicked={onRowDoubleClicked}
          onCellValueChanged={onCellValueChanged}
          rowSelection={rowSelection}
          domLayout="normal" // Allow table to adjust height automatically
          suppressRowHoverHighlight={false}
          rowHeight={50}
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
