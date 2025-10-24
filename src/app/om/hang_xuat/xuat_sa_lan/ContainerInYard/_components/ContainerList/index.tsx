"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useCallback, useMemo, useRef } from "react";
import { getTableContainerInYardColumns } from "./columnTable";
import { ContainerListProps } from "./prop";

function ContainerList({ shipData, form }: ContainerListProps) {
  const gridRef = useRef<AgGridReact>(null);

  console.log("shipData", shipData);
  console.log("form", form);

  const columnDefs: ColDef[] = useMemo(
    () => getTableContainerInYardColumns(),
    []
  );

  const onSave = useCallback(async () => {}, []);
  return (
    <div>
      <AgGridComponent
        rowData={[]}
        columnDefs={columnDefs}
        maxRowsVisible={15}
        columnFlex={0}
        gridRef={gridRef}
        showSearch={true}
        showActionButtons={true}
        actionButtonsProps={{
          hideAdd: true,
          hideDelete: true,
          hideDivider: true,
          onSave: onSave,
        }}
      />
    </div>
  );
}

export default ContainerList;
