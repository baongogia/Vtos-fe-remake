/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { dtoReconcile } from "@/model/om/hang_nhap/Reconcile";

interface TableReconcileProps {
  rowData: dtoReconcile[];
  columnDefs: ColDef[];
  onCellValueChanged: (event: any) => void;
  gridRef: React.RefObject<any>;
  handleQuicksearch: (
    searchText: string,
    selectedFilterColumns: any[],
    filterValues: string,
    paginationSize: number
  ) => void;
  onSave: () => Promise<void>;
  loading: boolean;
  total: number;
  currentPage: number;
  pageSize: number;
  setPageSize: (size: number) => void;
  onPageChange: (page: number) => void;
}

export const TableReconcile: React.FC<TableReconcileProps> = ({
  rowData,
  columnDefs,
  onCellValueChanged,
  gridRef,
  handleQuicksearch,
  onSave,
  loading,
  total,
  currentPage,
  pageSize,
  setPageSize,
  onPageChange,
}) => {
  return (
    <AgGridComponent
      rowData={rowData}
      columnDefs={columnDefs}
      onCellValueChanged={onCellValueChanged}
      gridRef={gridRef}
      maxRowsVisible={10}
      columnFlex={0}
      showSearch={true}
      onQuicksearch={handleQuicksearch}
      showActionButtons={true}
      actionButtonsProps={{
        hideAdd:true,
        hideDelete:true,
        hideDivider:true,
        onSave: onSave,
      }}
      loading={loading}
      total={total}
      paginationCurrentPage={currentPage}
      paginationPageSize={pageSize}
      onChangePage={(page, size) => {
        if (size !== pageSize) {
          setPageSize(size);
        }
        if (page !== currentPage) {
          onPageChange(page);
        }
      }}
    />
  );
};
