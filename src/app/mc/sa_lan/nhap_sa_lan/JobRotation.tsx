/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { cntrClassOptionsFull, fe } from "@/model/enumDropdown";
import { deteleJobRotation, GetJobRotation } from "@/services/mc/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface JobRotation {
  ship: string;
  year: number;
  voyage: string;
  ctnNum: string;
  direction: string;
  operator: string;
  sizeISO: number;
  fullEmpty: string;
  loadingPort: string;
  workType: string;
  completionDate: Date;
}

function JobRotation({
  filter,
  onSubmit,
  activeTabKey,
}: {
  filter: any;
  onSubmit: number;
  activeTabKey: string;
}) {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("JobRotation");
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<JobRotation[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const isActionRef = useRef("");
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const fetchDataCus = useCallback(async () => {
    if (!filter.shipKey) {
      showWarning(mes("warning.selectShipFirst"));
      return;
    }
    try {
      const searchFilter: any = [];

      const res = await GetJobRotation(
        searchFilter,
        filter.timeIn,
        filter.timeOut,
        filter.shipKey
      );
      const allData = res.data.data;
      setRowData(allData);

      if (isActionRef.current !== "action") {
        if (allData.length <= 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
      }
    } catch (error: any) {
      showError(error.response.data);
    }
  }, [filter, mes]);

  useEffect(() => {
    if (onSubmit > 1 && activeTabKey === "2") {
      fetchDataCus();
    }
  }, [onSubmit, fetchDataCus, activeTabKey]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "shipCD", headerName: t("ship"), editable: false },
      { field: "shipYear", headerName: t("year"), editable: false },
      { field: "shipVoy", headerName: t("voyage"), editable: false },
      {
        field: "cntrNo",
        headerName: t("ctnNum"),
        editable: false,
        cellEditorParams: { maxLength: 11 },
      },
      {
        field: "cntrClass",
        headerName: t("direction"),
        editable: false,
        typeColumn: "Select",
        selectOptions: cntrClassOptionsFull,
      },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "isoSztp", headerName: t("sizeISO"), editable: false },
      { field: "status", headerName: t("fullEmpty"), editable: false,
         typeColumn: "Select",
        selectOptions: fe,
       },
      { field: "jobTypeRF", headerName: t("workType"), editable: false },
      {
        field: "fdate",
        headerName: t("completionDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
    ],
    [t]
  );

  const handleDelete = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];
      try {
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            await deteleJobRotation(data.id);
          }
        }
        isActionRef.current = "action";
        setRowData(remainingRows);
        showSuccess(mes("success.rowsDeleted"));
        fetchDataCus();
      } catch (error: any) {
        showError(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <AgGridComponent
        rowData={rowData}
        onSelectionChanged={onSelectionChanged}
        columnDefs={columnDefs}
        gridRef={gridRef}
        maxRowsVisible={10}
        showExportExcel={true}
        exportFileName="Mẫu-Quay-Job-Nhập-sà-lan.xlsx"
        showSearch={true}
        inputSearchProps={{
          id: "filter-text-box",
          placeholder: t("search"),
          onInput: onFilterTextBoxChanged,
        }}
        showActionButtons={true}
        actionButtonsProps={{
          onDelete: handleDelete,
          hideAdd: true,
          hideSave: true,
          hideDivider: true,
          rowSelected,
          showAddRowsModal: true,
          modalInitialCount: 1,
        }}
      />
    </div>
  );
}

export default JobRotation;
