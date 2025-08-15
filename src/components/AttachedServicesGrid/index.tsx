"use client";
import React, { useRef, useState, useCallback, useEffect } from "react";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { useTranslations } from "next-intl";
import { getFindAttachServices } from "@/services/ca/api";

export interface AttachedServiceItem {
  id: string;
  cjModeCode: string;
  cjModeName: string;
}

interface AttachedServicesGridProps {
  isVisible: boolean;
  onServicesChange?: (selectedServices: AttachedServiceItem[]) => void;
}

const AttachedServicesGrid: React.FC<AttachedServicesGridProps> = ({
  isVisible,
  onServicesChange,
}) => {
  const t = useTranslations("AttachedServicesGrid");
  const gridRef = useRef<AgGridReact>(null);
  const [services, setServices] = useState<AttachedServiceItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const fetchServices = async () => {
      setLoading(true);
      try {
        const response = await getFindAttachServices("");
        setServices(response.data?.data || []);
      } catch (error) {
        console.error("Error fetching attach services:", error);
        setServices([]);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);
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
    { headerName: t("cjModeCode"), field: "cjModeCode", editable: false },
    {
      headerName: t("cjModeName"),
      field: "cjModeName",
      editable: false,
      flex: 1,
    },
  ];

  if (!isVisible) return null;

  return (
    <AgGridComponent
      gridRef={gridRef}
      loading={loading}
      showSearch={false}
      showActionButtons={false}
      showExportExcel={false}
      rowData={services}
      columnDefs={columnDefs}
      rowSelection="multiple"
      onSelectionChanged={handleSelectionChanged}
    />
  );
};

export default AttachedServicesGrid;
