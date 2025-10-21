/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { dtoYardJob } from "@/model/mc/bai/yardJob";

type Props = {
  rowData: dtoYardJob[];
  columnDefs: ColDef[];
  gridRef: React.RefObject<AgGridReact>;
  onRowSelect: () => void;
  onFilterTextBoxChanged: () => void;
  t?: (k: string) => string;
};

const YardJobGrid: React.FC<Props> = ({
  rowData,
  columnDefs,
  gridRef,
  onRowSelect,
  onFilterTextBoxChanged,
  t,
}) => {
  return (
    <>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={gridRef}
        maxRowsVisible={14}
        columnFlex={0}
        rowSelection="multiple"
        onSelectionChanged={onRowSelect}
        showSearch={true}
        inputSearchProps={{
          id: "filter-text-box",
          placeholder: t ? t("search") : "",
          onInput: onFilterTextBoxChanged,
        }}
        showActionButtons={false}
        getRowStyle={(params: { data?: Partial<dtoYardJob> }) => {
          const data = params.data as any;

          // If the row has validation errors, show a pale red background (error takes precedence)
          if (data?.isError) {
            return {
              backgroundImage: "url('/assets/image/erro.jpg')",
              color: "#8a0000",
              fontWeight: "bold",
            };
          }

          // Keep the existing 'New' styling for new rows
          if (data?.new === "New") {
            return {
              color: "green",
              fontWeight: "bold",
              fontSize: "15px",
              backgroundImage: "url('/assets/image/new.jpg')",
            };
          }

          return {};
        }}
      />
    </>
  );
};

export default YardJobGrid;
