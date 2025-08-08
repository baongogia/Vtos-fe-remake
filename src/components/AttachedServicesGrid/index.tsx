"use client";
import React, { useRef, useState } from "react";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef, ICellRendererParams } from "@ag-grid-community/core";

export interface AttachedServiceItem {
  id: string;
  selected: boolean;
  planCode: string;
  planName: string;
  containerQuantity: number;
}

interface AttachedServicesGridProps {
  isVisible: boolean;
  onServicesChange?: (services: AttachedServiceItem[]) => void;
}

const AttachedServicesGrid: React.FC<AttachedServicesGridProps> = ({
  isVisible,
  onServicesChange,
}) => {
  const gridRef = useRef<AgGridReact>(null);
  const [services, setServices] = useState<AttachedServiceItem[]>([
    { id: "1", selected: false, planCode: "CAN", planName: "Cân container", containerQuantity: 1 },
    { id: "2", selected: false, planCode: "DC", planName: "Đảo chuyển container nội bộ Cảng", containerQuantity: 2 },
    { id: "3", selected: false, planCode: "HH", planName: "", containerQuantity: 0 },
  ]);

  const columnDefs: ColDef[] = [
    {
      headerName: "Chọn",
      field: "selected",
      editable: false,
      cellRenderer: (params: ICellRendererParams) => (
        <input
          type="checkbox"
          checked={Boolean(params.value)}
          onChange={(e) => {
            const updated = [...services];
            const index = updated.findIndex((s) => s.id === (params.data).id);
            if (index !== -1) {
              updated[index].selected = e.target.checked;
              setServices(updated);
              onServicesChange?.(updated);
            }
          }}
        />
      ),
    },
    { headerName: "Mã phương án", field: "planCode", editable: true },
    { headerName: "Tên phương án", field: "planName", editable: true },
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
          columnFlex={1}
          rowSelection="multiple"
          showActionButtons={false}
        />
  );
};

export default AttachedServicesGrid;


