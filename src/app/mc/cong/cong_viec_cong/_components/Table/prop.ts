/* eslint-disable @typescript-eslint/no-explicit-any */
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { dtoGate } from "../../types";

export interface GateJobProps {
  rowData: dtoGate[];
  loading: boolean;
  columnDefs: ColDef[];
  onSelectionChanged: () => void;
  onCancelGateJob?: () => void;
  rowSelected: number;
  gridRef: React.RefObject<AgGridReact>;
  t: any;
}
