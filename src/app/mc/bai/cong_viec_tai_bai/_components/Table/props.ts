/* eslint-disable @typescript-eslint/no-explicit-any */
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { dtoYardJob } from "../../types";

export interface YardJobGridProps {
  rowData: dtoYardJob[];
  loading: boolean;
  columnDefs: ColDef[];
  gridRef: React.RefObject<AgGridReact>;
  onRowSelect: () => void;
  onShowBayMap: () => void;
  onYardEdit: () => void;
  onDeleteRow: () => void;
  onSuccess: () => void;
  rowSelected: number;
  t: (key: string) => string;
}
