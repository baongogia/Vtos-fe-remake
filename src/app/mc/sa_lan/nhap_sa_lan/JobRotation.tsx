/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";
import { deteleJobRotation, GetJobRotation } from "@/services/mc/api";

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

interface JobRotationProps {
  formData: {
    dateRange: [string | null, string | null];
    selectedShip: any;
    isBeforeExit: boolean;
  };
}

const JobRotation: React.FC<JobRotationProps> = ({ formData }) => {
  const t = useTranslations("JobRotation");
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<JobRotation[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const selectedShipKey = formData.selectedShip;
  const isActionRef = useRef("");
  const mes = useTranslations("HandleNotion");
  const prevFormDataRef = useRef<JobRotationProps["formData"] | null>(null);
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
    if (!selectedShipKey) {
      if (!toast.isActive("selectShipFirst")) {
        toast.warning(mes("warning.selectShipFirst"), {
          toastId: "selectShipFirst",
        });
      }
      return;
    }
    try {
      const searchFilter: any = [];
      if (selectedShipKey?.shipKey)
        searchFilter.push({
          key: "shipKey",
          type: "ilike",
          value: selectedShipKey?.shipKey,
        });
      const res = await GetJobRotation(
        searchFilter,
        formData.dateRange[0] ?? "",
        formData.dateRange[1] ?? ""
      );
      const allData = res.data.data;
      setRowData(allData);

      if (isActionRef.current !== "action") {
        if (allData.length <= 0) {
          toast.warning(mes("nofind"));
        } else {
          toast.success(mes("successs"));
        }
      }
    } catch (error: any) {
      toast.error(error.response.data);
    }
  }, [selectedShipKey, mes, formData]);

  useEffect(() => {
    if (!formData) return;
    if (
      prevFormDataRef.current &&
      JSON.stringify(prevFormDataRef.current) === JSON.stringify(formData)
    ) {
      return;
    }
    prevFormDataRef.current = formData;
    fetchDataCus();
  }, [formData]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "shipCD", headerName: t("ship"), editable: true },
      { field: "shipYear", headerName: t("year"), editable: true },
      { field: "shipVoy", headerName: t("voyage"), editable: true },
      { field: "cntrNo", headerName: t("ctnNum"), editable: true },
      { field: "cntrClass", headerName: t("direction"), editable: true },
      { field: "oprCD", headerName: t("operator"), editable: true },
      { field: "isoSztp", headerName: t("sizeISO"), editable: true },
      { field: "status", headerName: t("fullEmpty"), editable: true },
      { field: "jobTypeRF", headerName: t("workType"), editable: true },
      {
        field: "fdate",
        headerName: t("completionDate"),
        editable: true,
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
        toast.success(mes("success.rowsDeleted"));
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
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
      {/* <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "12px",
        }}
      >
        <InputSearch
          placeholder={t("search")}
          id="filter-text-box"
          onInput={onFilterTextBoxChanged}
        />
        <ActionButtons
          hideAdd
          hideSave
          onDelete={handleDelete}
          rowSelected={rowSelected}
        />
      </div> */}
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
          rowSelected,
          showAddRowsModal: true,
          modalInitialCount: 1,
        }}
      />
    </div>
  );
};

export default JobRotation;
