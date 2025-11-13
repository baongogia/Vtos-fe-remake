/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { dtoCraneJob } from "../../types";

type Props = {
  rowData: dtoCraneJob[];
  columnDefs: ColDef[];
  gridRef: React.RefObject<AgGridReact>;
  onRowSelect?: () => void;
  t?: (k: string) => string;
  loading?: boolean;
  buttonProps?: React.ReactNode;
};

const CraneJobGrid: React.FC<Props> = ({
  rowData,
  columnDefs,
  gridRef,
  onRowSelect,
  loading,
  buttonProps,
}) => {
  return (
    <>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={gridRef}
        maxRowsVisible={15}
        columnFlex={0}
        rowSelection="multiple"
        disableDragCopy
        onSelectionChanged={onRowSelect}
        showSearch={true}
        inputSearchProps={{ id: "filter-text-box" }}
        showActionButtons={true}
        actionButtonsProps={{
          hideAdd: true,
          hideDelete: true,
          hideSave: true,
          hideDivider: true,
          buttonProps: buttonProps,
        }}
        loading={loading}
        getRowStyle={(params: { data?: Partial<dtoCraneJob> }) => {
          const data = params.data as any;
          if (data?.isError) {
            return {
              backgroundImage: "url('/assets/image/erro.jpg')",
              color: "#8a0000",
              fontWeight: "bold",
            };
          }
          return {};
        }}
      />
    </>
  );
};

export default CraneJobGrid;
