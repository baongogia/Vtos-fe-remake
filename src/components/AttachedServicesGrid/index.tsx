"use client";
import React, { useMemo, useRef } from "react";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";

export interface AttachedServiceItem {
  id: string;
  selected: boolean;
  planCode: string;
  planName: string;
  containerQuantity: number;
}

interface AttachedServicesGridProps {
  isVisible: boolean;
}

const AttachedServicesGrid: React.FC<AttachedServicesGridProps> = ({
  isVisible,
}) => {
  const gridRef = useRef<AgGridReact>(null);
  const services = useMemo<AttachedServiceItem[]>(
    () => [
      { id: "1", selected: false, planCode: "CAN", planName: "Cân container", containerQuantity: 1 },
      { id: "2", selected: false, planCode: "DC", planName: "Đảo chuyển container nội bộ Cảng", containerQuantity: 2 },
      { id: "3", selected: false, planCode: "HH", planName: "", containerQuantity: 0 },
    ],
    []
  );

  const columnDefs: ColDef[] = [
    {
      headerName: "Chọn",
      field: "check",
      editable: false,
      checkboxSelection: true,
      cellStyle: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      },
    },
    { headerName: "Mã phương án", field: "planCode", editable: true },
    { headerName: "Tên phương án", field: "planName", editable: true, flex: 1 },
    {
      headerName: "Số lượng Cont",
      field: "containerQuantity",
      type: "numericColumn",
      filter: "agNumberColumnFilter",
      editable: true,
    },
  ];

  if (!isVisible) return null;

  return (
    <AgGridComponent
      gridRef={gridRef}
      loading={false}
      rowData={services}
      columnDefs={columnDefs}
      rowSelection="multiple"
      showActionButtons={false}
    />
  );
};

export default AttachedServicesGrid;


