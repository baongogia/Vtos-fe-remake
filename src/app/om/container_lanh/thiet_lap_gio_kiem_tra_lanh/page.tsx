/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { dtoRFConfig } from "@/model/om/container_lanh/RFConfig";
import { getRFConfig, updateRFConfig } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";

function SettingContInspectionTime() {
  const t = useTranslations("SettingContInspectionTime");
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoRFConfig[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [updatedRows, setUpdatedRows] = useState<
    { id: string; usage: boolean }[]
  >([]);
  const fetchRFConfig = useCallback(async (searchTerm: string = "") => {
    try {
      const searchFilter: any = searchTerm
        ? [
            {
              key: "dailyCheckTime",
              type: FilterOperationType.Eq,
              value: searchTerm,
            },
          ]
        : [];

      const res = await getRFConfig(searchFilter);

      const sortedData = res.data.data.sort(
        (a: dtoRFConfig, b: dtoRFConfig) => {
          const timeA = a.dailyCheckTime ?? Number.POSITIVE_INFINITY; // Place undefined values at the end
          const timeB = b.dailyCheckTime ?? Number.POSITIVE_INFINITY;
          return timeA - timeB;
        }
      );

      setRowData(sortedData);
    } catch (error: any) {
      toast.error(error.response?.data || "Error fetching data");
    }
  }, []);
  // Handle search input
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);
  // Capture cell value changes for "usage" field
  const onCellValueChanged = useCallback((event: any) => {
    const { data, colDef } = event;
    if (colDef.field === "usage") {
      const updatedRow = {
        id: data.id, // Assuming `id` is available in the row data
        usage: data.usage,
      };

      // Add or update the modified row in updatedRows
      setUpdatedRows((prev) => {
        const existingIndex = prev.findIndex((row) => row.id === updatedRow.id);
        if (existingIndex !== -1) {
          const newUpdatedRows = [...prev];
          newUpdatedRows[existingIndex] = updatedRow;
          return newUpdatedRows;
        } else {
          return [...prev, updatedRow];
        }
      });
    }
  }, []);
  const onSave = async () => {
    try {
      // Iterate through updatedRows to save each modified row
      await Promise.all(
        updatedRows.map(async (row) => {
          await updateRFConfig(row.id, { usage: row.usage });
        })
      );

      toast.success(mes("success.update", { count: updatedRows.length }));
      setUpdatedRows([]); // Clear updated rows after saving
      fetchRFConfig(); // Refresh data if needed
    } catch (error: any) {
      toast.error("Error saving data");
    }
  };

  useEffect(() => {
    fetchRFConfig(searchTerm);
  }, [searchTerm, fetchRFConfig]);
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "usage",
        headerName: t("usage"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: { values: [true, false] },
      }, // Dynamic column header
      { field: "dailyCheckTime", headerName: t("checkTime"), editable: false },
    ],
    [t]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null; // Prevent server-side rendering
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} onSearch={onSearch} />
              <ActionButtons
                onAdd={() => {}}
                onDelete={() => {}}
                onSave={onSave}
                isAddDelete
                isDeleteDelete
              />
            </div>
            <AgGridComponent
              rowData={rowData}
              onCellValueChanged={onCellValueChanged}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={15}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
}

export default SettingContInspectionTime;
