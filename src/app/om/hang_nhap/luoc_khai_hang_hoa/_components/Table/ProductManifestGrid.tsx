/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { dtoMnfLd } from "../../types";
import { ColDef } from "@ag-grid-community/core";

interface ProductManifestGridProps {
  rowData: dtoMnfLd[];
  loading: boolean;
  columnDefs: ColDef[];
  total: number;
  currentPage: number;
  defaultPageSize: number;
  rowSelected: boolean;
  selectedShipData: any;
  gridRef: React.RefObject<any>;
  importExcelComponent: React.ReactNode;
  onCellValueChanged: (event: any) => void;
  onSelectionChanged: () => void;
  onLoadMore: (nextPage: number, pageSize: number) => void;
  onQuicksearch: (
    searchText: string | "",
    selectedFilterColumns: any[],
    filterValues: string | "",
    paginationSize: number
  ) => void;
  fillChangesHandler: (event: any) => void;
  deleteRow: () => void;
  onSave: () => Promise<void>;
  handleModalOk: (count: number) => void;
}

/**
 * ProductManifestGrid component
 * Wraps AgGridComponent with all features: infinite scroll, import/export, action buttons
 */
export const ProductManifestGrid: React.FC<ProductManifestGridProps> = ({
  rowData,
  loading,
  columnDefs,
  total,
  currentPage,
  defaultPageSize,
  rowSelected,
  selectedShipData,
  gridRef,
  importExcelComponent,
  onCellValueChanged,
  onSelectionChanged,
  onLoadMore,
  onQuicksearch,
  fillChangesHandler,
  deleteRow,
  onSave,
  handleModalOk,
}) => {
  return (
    <AgGridComponent
      rowData={rowData}
      loading={loading}
      columnDefs={columnDefs}
      onCellValueChanged={onCellValueChanged}
      onSelectionChanged={onSelectionChanged}
      gridRef={gridRef}
      maxRowsVisible={14}
      showExportExcel={true}
      exportFileName={
        selectedShipData
          ? `LKKH-${selectedShipData.shipCD}-${selectedShipData.vessel?.shipName}-${selectedShipData.imVoy}-${selectedShipData.exVoy}`
          : "Mẫu-lược-khai-hàng-hóa"
      }
      importComponent={importExcelComponent}
      enableInfiniteScroll={true}
      onLoadMore={onLoadMore}
      hasMore={rowData.length < total}
      infiniteScrollThreshold={100}
      total={Math.max(total, rowData.length)}
      paginationPageSize={defaultPageSize}
      paginationCurrentPage={currentPage}
      onQuicksearch={onQuicksearch}
      onFillChanges={fillChangesHandler}
      showSearch={true}
      showActionButtons={true}
      actionButtonsProps={{
        onDelete: deleteRow,
        onSave: onSave,
        rowSelected: rowSelected ? 1 : 0,
        showAddRowsModal: true,
        modalInitialCount: 1,
        onModalOk: handleModalOk,
      }}
    />
  );
};
