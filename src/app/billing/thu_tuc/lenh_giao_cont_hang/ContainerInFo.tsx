/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ContainerData } from "@/model/billing/containerData";
import { getContainerData } from "@/services/billing/apti";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useRef, useState } from "react";

interface ContainerGridProps {
  isVisible: boolean;
  onSelectRows?: (selectedRows: ContainerData[]) => void;
  excludedIds?: string[];
  soVanDon?: string | null | undefined;
  onLoadingChange?: (loading: boolean) => void;
}

const ContainerGrid: React.FC<ContainerGridProps> = ({
  isVisible,
  onSelectRows,
  excludedIds = [],
  soVanDon,
  onLoadingChange,
}) => {
  const t = useTranslations("UnloadCont");
  const gridRef = useRef<AgGridReact>(null);

  const [services, setServices] = useState<ContainerData[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchContainerData = async () => {
    if (!soVanDon?.trim()) {
      setServices([]);
      return;
    }

    try {
      setLoading(true);
      onLoadingChange?.(true);
      const searchFilter: any = [];
      searchFilter.push({
        key: "blNo",
        type: FilterOperationType.Eq,
        value: soVanDon.trim(),
      });
      const res = await getContainerData(searchFilter);
      setServices(res.data.data || []);
    } catch (error) {
      console.error("Error fetching container data:", error);
      setServices([]);
    } finally {
      setLoading(false);
      onLoadingChange?.(false);
    }
  };

  useEffect(() => {
    if (soVanDon?.trim()) {
      fetchContainerData();
    }
  }, [soVanDon]);

  const onFilterTextBoxChanged = () => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  };

  const onSelectionChanged = () => {
    if (gridRef.current?.api && onSelectRows) {
      const selectedRows = gridRef.current.api.getSelectedRows();
      onSelectRows(selectedRows);
    }
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "check",
        headerName: "",
        editable: false,
        checkboxSelection: true,
        headerCheckboxSelection: true,
        headerClass: "ag-header-checkbox",
        filter: false,
        width: 60,
        cellStyle: {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        },
      },
      {
        headerName: t("containerGrid.containerNumber"),
        field: "cntrNo",
        width: 200,
        editable: false,
      },
      {
        headerName: t("containerGrid.operator"),
        field: "oprCd",
        width: 150,
        editable: false,
      },
      {
        headerName: t("containerGrid.size"),
        field: "localSztp",
        width: 150,
        editable: false,
      },
      {
        headerName: t("containerGrid.yardPosition"),
        field: "viTriBai",
        width: 160,
        editable: false,
      },
      {
        headerName: t("containerGrid.customsSettlement"),
        field: "cTlhq",
        width: 200,
        editable: false,
      },
      {
        headerName: t("containerGrid.localForeign"),
        field: "isLocal",
        width: 160,
        editable: false,
        valueSetter: (params) => {
          const value = params.newValue.toUpperCase();
          if (value === "L") {
            params.data.isLocal = t("containerGrid.local");
          } else if (value === "F") {
            params.data.isLocal = t("containerGrid.foreign");
          } else {
            params.data.isLocal = "";
          }
          return true;
        },
      },
    ],
    [t]
  );

  useEffect(() => {
    if (isVisible && gridRef.current?.api && excludedIds.length > 0) {
      gridRef.current.api.forEachNode((node) => {
        if (excludedIds.includes(node.data.id)) {
          node.setSelected(false);
        }
      });

      if (onSelectRows) {
        const selectedRows = gridRef.current.api.getSelectedRows();
        onSelectRows(selectedRows);
      }
    }
  }, [excludedIds, isVisible, onSelectRows]);

  if (!isVisible) return null;

  return (
    <AgGridComponent
      gridRef={gridRef}
      loading={loading}
      rowData={services}
      columnDefs={columnDefs}
      rowSelection="multiple"
      showActionButtons={false}
      maxRowsVisible={5}
      columnFlex={0}
      showSearch
      onSelectionChanged={onSelectionChanged}
      inputSearchProps={{
        id: "filter-text-box",
        onInput: onFilterTextBoxChanged,
      }}
    />
  );
};

export default ContainerGrid;
