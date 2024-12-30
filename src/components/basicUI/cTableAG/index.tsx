/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { ClientSideRowModelModule } from "@ag-grid-community/client-side-row-model";
import {
  CellClassParams,
  CellEditingStartedEvent,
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
ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  ColumnsToolPanelModule,
  MenuModule,
]);

interface AgGridComponentProps {
  rowData: any[];
  columnDefs: ColDef[];
  onCellValueChanged?: (event: CellValueChangedEvent) => void; //Edit table
  onCellEditingStarted?: (event: CellEditingStartedEvent) => void; //Edit table
  onRowDoubleClicked?: (event: RowDoubleClickedEvent) => void;
  onSelectionChanged?: () => void; // Add onSelectionChanged prop
  gridRef: React.RefObject<AgGridReact>;
  maxRowsVisible?: number; // Prop to limit the number of visible rows
  columnFlex?: number; // New prop to allow users to define flex
  rowSelection?: "single" | "multiple";
  rownumber?: boolean;
  gridOptions?: any;
  pinnedBottomRowData?: any[];
  getRowStyle?: any;
  headerHeight?: any;
  sideBar?: any;
}

const AgGridComponent: React.FC<AgGridComponentProps> = ({
  rowData = [],
  columnDefs,
  onCellValueChanged,
  onCellEditingStarted,
  onRowDoubleClicked,
  onSelectionChanged,
  gridRef,
  maxRowsVisible = 11,
  columnFlex = 0, // The flex value passed by the user
  rowSelection = "multiple",
  rownumber = true,
  gridOptions = {},
  pinnedBottomRowData = [],
  getRowStyle,
  headerHeight,
  sideBar = {},
}) => {
  const t = useTranslations("AgGridComponent");
  const [totalRows, setTotalRows] = useState<number>(0); // Initialize totalRows with 0

  // Update totalRows based on rowData length
  useEffect(() => {
    setTotalRows(rowData.length);
  }, [rowData]);

  // Default column properties with user-specified flex value
  const defaultColDef = useMemo<ColDef>(
    () => ({
      flex: columnFlex, // Đảm bảo giá trị flex được áp dụng cho các cột
      editable: true, // Cho phép chỉnh sửa mặc định
      resizable: true, // Cho phép thay đổi kích thước cột
      sortable: true, // Cho phép sắp xếp cột
      filter: true, // Cho phép lọc cột
      cellEditorFramework: true,
      cellEditor: true,
    }),
    [columnFlex]
  );

  const extendedColumnDefs: ColDef[] = useMemo(() => {
    const sttColumn: ColDef = {
      headerName: "",
      valueGetter: (params: ValueGetterParams<any, any>) => {
        if (params.node?.rowPinned) {
          return ""; // Không hiển thị số thứ tự cho pinned row
        }
        return params.node?.rowIndex != null ? params.node.rowIndex + 1 : "";
      },
      width: 70,
      pinned: "left", // Gắn cột "STT" vào phía bên trái
      lockPosition: true,
      editable: false,
      filter: false,
      suppressMenu: true,
      resizable: false, // Không thể thay đổi kích thước cột "STT"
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
      getQuickFilterText: () => "",
    };

    return [sttColumn, ...columnDefs];
  }, [columnDefs]);

  const rowHeight = 36;

  // Dynamically calculate the table height based on rowData length
  const gridHeight = useMemo(() => {
    if (rowData.length === 1) {
      return rowHeight * 2; // Height of only one row
    }
    const visibleRows = Math.min(rowData.length, maxRowsVisible);
    const calculatedHeight = visibleRows * rowHeight;
    const minHeight = rowHeight * 3; // Set a minimum height (e.g., 3 rows)
    return Math.max(calculatedHeight, minHeight); // Ensure the height is at least the minimum height
  }, [rowData.length, maxRowsVisible, rowHeight]);

  // Cấu hình sidebar

  return (
    <div>
      <div
        style={{
          height: `${gridHeight + 240}px`, // Adjust the height dynamically based on the maxRowsVisible
          width: "100%",
          overflowY: rowData.length > maxRowsVisible ? "auto" : "hidden",
          overflowX: "auto", // Enable horizontal scroll
          maxHeight: `${maxRowsVisible * 56}px`,
          // height: `${maxRowsVisible * 56}px`,
          position: "relative",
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
          onCellEditingStarted={onCellEditingStarted}
          onSelectionChanged={onSelectionChanged}
          rowSelection={rowSelection}
          domLayout="normal" // Allow table to adjust height automatically
          suppressRowHoverHighlight={false}
          rowHeight={56}
          headerHeight={headerHeight}
          stopEditingWhenCellsLoseFocus={true}
          gridOptions={gridOptions}
          pinnedBottomRowData={pinnedBottomRowData}
          animateRows={true}
          // pagination={true}
          // paginationPageSize={2}
          getRowStyle={getRowStyle}
          // paginationPageSizeSelector={false}
          sideBar={sideBar}
          overlayNoRowsTemplate={`<span style="font-size: 16px; color: #666;">${t(
            "Nodata"
          )}</span>`} // Thêm nội dung khi không có dữ liệu
        />
      </div>

      {/* Display total row count below the table */}
      {rownumber && (
        <div
          style={{
            marginTop: "10px",
            textAlign: "right",
          }}
        >
          <strong>
            {t("totalRow")}: {totalRows}
          </strong>
        </div>
      )}
    </div>
  );
};

export default AgGridComponent;
