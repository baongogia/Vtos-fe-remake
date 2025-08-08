"use client";
import React, { useRef, useState, useCallback } from "react";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { useTranslations } from "next-intl";

export interface AttachedServiceItem {
  planCode: string;
  planName: string;
  containerQuantity: number;
}

interface AttachedServicesGridProps {
  isVisible: boolean;
  onServicesChange?: (selectedServices: AttachedServiceItem[]) => void;
}

const AttachedServicesGrid: React.FC<AttachedServicesGridProps> = ({
  isVisible,
  onServicesChange,
}) => {
  const t = useTranslations("AttachedServicesGrid")
  const gridRef = useRef<AgGridReact>(null);
  const [services] = useState<AttachedServiceItem[]>([
    {planCode: "CAN", planName: "Cân container", containerQuantity: 1 },
    {planCode: "DC", planName: "Đảo chuyển container nội bộ Cảng", containerQuantity: 2 },
    {planCode: "HH", planName: "", containerQuantity: 0 },
  ]);
  const handleSelectionChanged = useCallback(() => {
    if (gridRef.current && typeof onServicesChange === "function") {
      const gridApi = gridRef.current.api;
      const selectedRows = gridApi.getSelectedRows();
      onServicesChange(selectedRows.length > 0 ? selectedRows : []);
    }
  }, [onServicesChange]);

  const columnDefs: ColDef[] = [
    {
      headerName: t("Check"),
      field: "check",
      editable: false,
      checkboxSelection: true,
      cellStyle: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      },
      width: 130,
    },
    { headerName: t("planCode"), field: "planCode", editable: false },
    { headerName: t("planName"), field: "planName", editable: false, flex: 1 },
    {
      headerName: t("containerQuantity"),
      field: "containerQuantity",
      editable: false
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
      onSelectionChanged={handleSelectionChanged}
    />
  );
};

export default AttachedServicesGrid;


