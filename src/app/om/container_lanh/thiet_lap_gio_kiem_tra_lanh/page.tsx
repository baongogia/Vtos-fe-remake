/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { showError, showSuccess } from "@/hooks/useNotification";
import { dtoRFConfig } from "@/model/om/container_lanh/RFConfig";
import { getRFConfig, updateRFConfig } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

function SettingContInspectionTime() {
  const t = useTranslations("SettingContInspectionTime");
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoRFConfig[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [updatedRows, setUpdatedRows] = useState<
    { id: string; usage: boolean }[]
  >([]);
  const fetchRFConfig = useCallback(async () => {
    try {
      const searchFilter: any = [];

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
      showError(error.response?.data || "Error fetching data");
    }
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

      showSuccess(mes("success.updateInfor", { count: updatedRows.length }));
      setUpdatedRows([]); // Clear updated rows after saving
      fetchRFConfig(); // Refresh data if needed
    } catch (error: any) {
      showError(mes("error.processingRows", { error: error.response.data }));
    }
  };

  useEffect(() => {
    fetchRFConfig();
  }, []);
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
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  useEffect(() => {
    setIsClient(true);
  }, []);
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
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
            <AgGridComponent
              rowData={rowData}
              onCellValueChanged={onCellValueChanged}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={6.9}
              columnFlex={1}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                onDelete: () => {},
                onSave: onSave,
                showAddRowsModal: true,
                modalInitialCount: 1,
                // buttonProps: buttonProps,
              }}
            />
          </>
        }
      />
    </div>
  );
}

export default SettingContInspectionTime;
