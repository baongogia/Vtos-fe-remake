/* eslint-disable react-hooks/exhaustive-deps */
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
import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useRef, useState } from "react";
import "./index.scss"; // Assuming the SCSS styling is shared
import { useTheme } from "next-themes";
import ErrorCellRenderer from "@/components/basicUI/cTableAG/ErrorCellRenderer";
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
  onGridReady?: (params: any) => void; // Thêm prop onGridReady
  loading?: boolean; // Prop để quản lý trạng thái loading
  enableFilter?: boolean;
  showSTT?: boolean; // Add new prop to control STT visibility
  pivotMode?: boolean;
  defaultColDef?: ColDef;
  onRowSelected?: (event: any) => void;
  onColumnHeaderClicked?: (event: any) => void;
  domLayout?: string;
  onRowClicked?: (event: any) => void;
  getRowClass?: (params: any) => string;
}

const AgGridComponent: React.FC<AgGridComponentProps> = ({
  rowData,
  columnDefs,
  onCellValueChanged,
  onCellEditingStarted,
  onRowDoubleClicked,
  onSelectionChanged,
  onRowSelected,
  gridRef,
  getRowStyle,
  maxRowsVisible = 11,
  columnFlex = 0, // The flex value passed by the user
  rowSelection = "multiple",
  rownumber = true,
  gridOptions = {},
  pinnedBottomRowData = [],
  headerHeight,
  sideBar = {},
  loading = false, // Prop để quản lý trạng thái loading
  enableFilter = true,
  showSTT = true, // Add default value
  pivotMode = false,
  onGridReady,
  onColumnHeaderClicked,
  domLayout = "normal" as "normal" | "autoHeight" | "print",
  onRowClicked = () => {},
  getRowClass = () => "",
}) => {
  const t = useTranslations("AgGridComponent");
  const [totalRows, setTotalRows] = useState<number>(0); // Initialize totalRows with 0
  const gridWrapperRef = useRef<HTMLDivElement>(null);
  const [selectedCells, setSelectedCells] = useState<Set<string>>(new Set());
  const [isSelecting, setIsSelecting] = useState(false);
  useEffect(() => {
    setTotalRows(rowData.length);
  }, [rowData]);
  // Quản lý trạng thái loading khi nhận props mới
  const [startCell, setStartCell] = useState<{
    rowIndex: number;
    colField: string;
  } | null>(null);
  // Xử lý sự kiện Grid Ready
  // Hàm xử lý sự kiện chuột được nhấn xuống trên ô
  const handleMouseDown = (event: any) => {
    // Kiểm tra xem sự kiện có chứa thông tin về rowIndex và colField hay không
    if (event.rowIndex != null && event.colDef?.field) {
      // Tạo một ID duy nhất cho ô được nhấn (dựa trên rowIndex và colField)
      const cellId = `${event.rowIndex}-${event.colDef.field}`;

      // Lưu lại thông tin ô bắt đầu được chọn
      setStartCell({ rowIndex: event.rowIndex, colField: event.colDef.field });

      // Đánh dấu ô đầu tiên là đã chọn
      setSelectedCells(new Set([cellId]));

      // Bật trạng thái đang chọn (isSelecting = true)
      setIsSelecting(true);
    }
  };

  // Hàm xử lý khi chuột di chuyển qua các ô trong khi đang chọn
  const handleMouseOver = (event: any) => {
    // Nếu đang chọn và sự kiện có rowIndex và colField
    if (isSelecting && event.rowIndex != null && event.colDef?.field) {
      // Lấy thông tin về ô bắt đầu và ô hiện tại (ô cuối cùng trong quá trình di chuyển chuột)
      const startRowIndex = startCell?.rowIndex ?? event.rowIndex;
      const endRowIndex = event.rowIndex;
      const startColField = startCell?.colField ?? event.colDef.field;
      const endColField = event.colDef.field;

      // Lấy danh sách các cột từ columnDefs để xác định thứ tự
      const columnOrder = columnDefs
        .map((col) => col.field) // Lấy `field` từ cột
        .filter((field): field is string => !!field); // Bỏ qua các cột không hợp lệ

      // Xác định vị trí của các cột bắt đầu và kết thúc
      const startColIndex = columnOrder.indexOf(startColField);
      const endColIndex = columnOrder.indexOf(endColField);

      // Nếu không tìm thấy cột, thoát khỏi hàm
      if (startColIndex === -1 || endColIndex === -1) return;

      // Tạo tập hợp các ô đã chọn
      const selectedCellsSet = new Set<string>();

      // Duyệt qua tất cả các hàng và cột nằm trong vùng được chọn
      for (
        let rowIndex = Math.min(startRowIndex, endRowIndex);
        rowIndex <= Math.max(startRowIndex, endRowIndex);
        rowIndex++
      ) {
        for (
          let colIndex = Math.min(startColIndex, endColIndex);
          colIndex <= Math.max(startColIndex, endColIndex);
          colIndex++
        ) {
          const colField = columnOrder[colIndex]; // Tên cột hiện tại
          selectedCellsSet.add(`${rowIndex}-${colField}`); // Thêm ID ô vào tập hợp
        }
      }

      // Cập nhật danh sách các ô đã chọn
      setSelectedCells(selectedCellsSet);
    }
  };

  // Hàm xử lý khi chuột được thả
  const handleMouseUp = () => {
    // Tắt trạng thái đang chọn (isSelecting = false)
    setIsSelecting(false);

    // Xóa thông tin về ô bắt đầu
    setStartCell(null);
  };

  // Hàm xử lý khi người dùng click ra ngoài bảng
  const handleClickOutside = (event: MouseEvent) => {
    // Nếu click không nằm trong vùng bảng
    if (
      gridWrapperRef.current &&
      !gridWrapperRef.current.contains(event.target as Node)
    ) {
      // Xóa tất cả các ô đã chọn
      setSelectedCells(new Set());
    }
  };
  // Hàm xử lý sự kiện nhấn phím (Ctrl+C để sao chép các ô đã chọn)
  const handleKeyDown = (event: KeyboardEvent) => {
    // Kiểm tra tổ hợp phím Ctrl+C
    if (event.ctrlKey && event.key === "c") {
      const clipboardData: string[] = [];
      const gridApi = gridRef.current?.api;
      if (!gridApi) return;

      try {
        // Lấy danh sách các cột theo thứ tự trong columnDefs
        const columnDefs = gridApi.getColumnDefs();
        if (!columnDefs) {
          console.error("Column definitions are undefined.");
          return;
        }

        // Lọc và lấy `field` từ các đối tượng ColDef
        const columnOrder = (columnDefs as ColDef[])
          .filter(
            (colDef) =>
              colDef &&
              typeof colDef === "object" &&
              "field" in colDef &&
              !!colDef.field
          )
          .map((colDef) => colDef.field as string);

        if (columnOrder.length === 0) {
          console.warn("No valid column fields found in columnDefs");
          return;
        }

        // Parse và sắp xếp các ô đã chọn
        const sortedCells = Array.from(selectedCells).sort((a, b) => {
          const [rowA, colFieldA] = a.split("-");
          const [rowB, colFieldB] = b.split("-");

          // Kiểm tra giá trị hợp lệ
          if (!rowA || !rowB || !colFieldA || !colFieldB) return 0;

          const colIndexA = columnOrder.indexOf(colFieldA);
          const colIndexB = columnOrder.indexOf(colFieldB);

          // Xử lý trường hợp không tìm thấy cột
          if (colIndexA === -1 || colIndexB === -1) {
            return colIndexA === -1 ? 1 : -1; // Đẩy cột không tìm thấy xuống cuối
          }

          return rowA === rowB
            ? colIndexA - colIndexB
            : parseInt(rowA, 10) - parseInt(rowB, 10);
        });

        // Tạo cấu trúc dữ liệu clipboard
        const rowDataMap: { [key: number]: { [key: string]: string } } = {};

        sortedCells.forEach((cellId) => {
          const parts = cellId.split("-");
          if (parts.length !== 2) return;

          const [rowIndexString, colField] = parts;
          const rowIndex = parseInt(rowIndexString, 10);

          if (isNaN(rowIndex)) return;

          const rowNode = gridApi.getDisplayedRowAtIndex(rowIndex);
          if (!rowNode || !rowNode.data) return;

          if (!rowDataMap[rowIndex]) {
            rowDataMap[rowIndex] = {};
          }

          // Xử lý dữ liệu của ô an toàn
          let cellValue = "";
          try {
            cellValue =
              rowNode.data[colField] !== undefined &&
              rowNode.data[colField] !== null
                ? String(rowNode.data[colField]).replace(/\r/g, "").trim()
                : "";
          } catch (err) {
            console.warn(
              `Error processing cell value at ${rowIndex}-${colField}:`,
              err
            );
          }

          rowDataMap[rowIndex][colField] = cellValue;
        });

        // Chỉ xây dựng dữ liệu cho các ô đã chọn
        const rowKeys = Object.keys(rowDataMap)
          .map(Number)
          .sort((a, b) => a - b);

        rowKeys.forEach((rowKey) => {
          const row = rowDataMap[rowKey];
          const rowValues: string[] = [];

          // Đảm bảo sử dụng đúng thứ tự cột theo bảng hiện tại
          columnOrder.forEach((colField) => {
            if (
              sortedCells.some((cellId) => cellId === `${rowKey}-${colField}`)
            ) {
              rowValues.push(row[colField] || "");
            }
          });

          if (rowValues.length > 0) {
            clipboardData.push(rowValues.join("\t")); // Kết hợp các ô trong hàng bằng tab
          }
        });

        // Ghi dữ liệu vào clipboard
        if (clipboardData.length > 0) {
          navigator.clipboard
            .writeText(clipboardData.join("\n")) // Kết hợp các hàng bằng xuống dòng
            .then(() => console.log("Copied successfully!"))
            .catch((err) => console.error("Copy failed!", err));
        }
      } catch (error) {
        console.error("Error processing clipboard data:", error);
      }
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedCells, handleKeyDown]);

  const defaultColDef = useMemo<ColDef>(
    () => ({
      flex: columnFlex,
      editable: true,
      resizable: true,
      sortable: true,
      filter: enableFilter,
      suppressClipboardPaste: false,
      cellStyle: (params: any): CellStyle => {
        const cellId = `${params.rowIndex}-${params.colDef.field}`;
        // Nếu ô được chọn, trả về style đặc biệt
        if (selectedCells.has(cellId)) {
          return {
            backgroundColor: "#d3ebf5",
            border: "2px solid #0078d7",
            fontWeight: "bold", // Đảm bảo fontWeight luôn có giá trị hợp lệ
          };
        }
        // Style mặc định
        return {
          backgroundColor: "white",
          border: "1px solid #b9e7f8",
          fontWeight: "normal", // Đặt giá trị mặc định cho fontWeight
        };
      },
      cellClass: (params: any) => {
        const cellId = `${params.rowIndex}-${params.colDef.field}`;
        return selectedCells.has(cellId) ? "selected-cell" : "";
      },
    }),
    [selectedCells, columnFlex, enableFilter]
  );

  const extendedColumnDefs: ColDef[] = useMemo(() => {
    if (!showSTT) {
      return columnDefs;
    }

    const sttColumn: ColDef = {
      headerName: "",
      valueGetter: (params: ValueGetterParams<any, any>) => {
        if (params.node?.rowPinned) {
          return "";
        }
        return params.node?.rowIndex != null ? params.node.rowIndex + 1 : "";
      },
      width: 70,
      pinned: "left",
      lockPosition: true,
      editable: false,
      filter: false,
      suppressMenu: true,
      resizable: false,
      cellRenderer: (params: any) => {
        if (params.data?.isError) {
          return ErrorCellRenderer(params);
        }
        return params.value;
      },
      cellStyle: (params: CellClassParams<any>): CellStyle => {
        if (params.data.isSaved) {
          return {
            backgroundColor: "#8bd8f4",
            textAlign: "center",
            cursor: "pointer",
          };
        } else if (params.data.isError) {
          return {
            backgroundColor: "#efb008",
            textAlign: "center",
            cursor: "pointer",
            zIndex: 99999, // Ensure STT column is above other cells
          };
        }
        return {
          backgroundColor: "#e6f7ff",
          textAlign: "center",
        };
      },
      tooltipValueGetter: (params) => {
        // Display error messages when hovering over the STT cell
        if (params.data?.errorMessages) {
          // Process the error messages for proper formatting
          const formattedMessage = params.data.errorMessages
            .split("\n") // Split by newline characters first
            .map((line: string) => {
              // For lines that start with dash, replace dash with bullet point
              if (line.trim().startsWith("-")) {
                return line.trim().replace(/^-/, "• ");
              }
              return line.trim(); // Keep other lines as is
            })
            .join("\n"); // Join back with newline characters

          return formattedMessage;
        }
        return "";
      },
      tooltipComponent: "CustomTooltip",
      getQuickFilterText: () => "",
    };

    return [sttColumn, ...columnDefs];
  }, [columnDefs, showSTT]);

  // Create a custom tooltip component with better styling
  const CustomTooltip = (props: any) => {
    if (!props.value) return null;

    return (
      <div
        style={{
          padding: "12px",
          backgroundColor: "#ffeeee",
          color: "#d32f2f",
          border: "1px solid #d32f2f",
          maxWidth: "400px",
          whiteSpace: "pre-line", // This preserves line breaks
          fontWeight: "bold",
          fontSize: "14px",
          lineHeight: "2.0", // Increased line height for better spacing
          borderRadius: "4px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        }}
      >
        {props.value}
      </div>
    );
  };

  // Register the custom components
  gridOptions.components = {
    ...gridOptions.components,
    CustomTooltip: CustomTooltip,
    ErrorCellRenderer: ErrorCellRenderer,
  };

  // Add tooltip configuration to gridOptions to ensure immediate display
  gridOptions.tooltipShowDelay = 0;
  gridOptions.tooltipMouseTrack = true;

  const overlayLoadingTemplate = `
  <div class="containerr">
    <div class="loading-wave">
      <div class="loading-bar"></div>
      <div class="loading-bar"></div>
      <div class="loading-bar"></div>
      <div class="loading-bar"></div>
    </div>
  </div>
`;
  const rowHeight = 36;

  const gridHeight = useMemo(() => {
    if (rowData.length === 1) {
      return rowHeight * 2;
    }
    const visibleRows = Math.min(rowData.length, maxRowsVisible);
    const calculatedHeight = visibleRows * rowHeight;
    const minHeight = rowHeight * 3;
    return Math.max(calculatedHeight, minHeight);
  }, [rowData.length, maxRowsVisible, rowHeight]);

  const { theme } = useTheme(); // Lấy trạng thái theme từ next-themes

  return (
    <div>
      <div
        ref={gridWrapperRef}
        onMouseUp={handleMouseUp}
        style={{
          height: `${gridHeight + 240}px`,
          width: "100%",
          overflowY: rowData.length > maxRowsVisible ? "auto" : "hidden",
          overflowX: "auto",
        }}
        className={
          theme === "dark" ? "ag-theme-quartz-dark" : "ag-theme-quartz"
        } // Áp dụng theme dựa trên trạng thái
      >
        <AgGridReact
          ref={gridRef}
          rowData={rowData}
          onRowSelected={onRowSelected}
          columnDefs={extendedColumnDefs}
          defaultColDef={defaultColDef}
          editType={"fullRow"}
          pivotMode={pivotMode}
          onRowDoubleClicked={onRowDoubleClicked}
          onCellValueChanged={onCellValueChanged}
          onCellEditingStarted={onCellEditingStarted}
          onSelectionChanged={onSelectionChanged}
          onCellMouseDown={handleMouseDown}
          onCellMouseOver={handleMouseOver}
          getRowStyle={getRowStyle}
          suppressRowClickSelection={false}
          rowSelection={rowSelection}
          domLayout={domLayout as "normal" | "autoHeight" | "print"}
          rowHeight={56}
          headerHeight={headerHeight}
          stopEditingWhenCellsLoseFocus={true}
          gridOptions={gridOptions}
          tooltipShowDelay={0}
          pinnedBottomRowData={pinnedBottomRowData}
          animateRows={true}
          getRowClass={getRowClass}
          onRowClicked={onRowClicked}
          sideBar={sideBar}
          onColumnHeaderClicked={onColumnHeaderClicked}
          onGridReady={(params) => {
            // Configure tooltip parameters directly on the API for immediate effect
            params.api.setGridOption("tooltipShowDelay", 0);
            // params.api.setGridOption("tooltipInteraction", true); // Not a valid grid option key

            if (loading) params.api.showLoadingOverlay();
            else params.api.hideOverlay();
            if (onGridReady) {
              onGridReady(params);
            }
          }}
          overlayLoadingTemplate={overlayLoadingTemplate} // Updated loading template
          overlayNoRowsTemplate={`<span style="font-size: 16px; color: #666;">${t(
            "Nodata"
          )}</span>`} // Thêm nội dung khi không có dữ liệu
        />
      </div>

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
