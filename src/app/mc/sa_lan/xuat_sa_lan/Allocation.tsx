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
import InputSearch from "@/components/basicUI/InputSearch";
import { toast } from "react-toastify";
import { GetExportSaLan } from "@/services/mc/api";
interface AllocationProps {
  formData: {
    dateRange: [string | null, string | null];
    selectedShip: any;
    isBeforeExit: boolean;
  };
}
const Allocation: React.FC<AllocationProps> = ({ formData }) => {
  const t = useTranslations("Allocation");
  const selectedShipKey = formData.selectedShip;
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState([]);
  const gridRef = useRef<AgGridReact>(null);
  const isActionRef = useRef("");
  const prevFormDataRef = useRef<AllocationProps["formData"] | null>(null);
  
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
      const res = await GetExportSaLan(
        searchFilter,
        formData.dateRange[0] ?? "",
        formData.dateRange[1] ?? "",
        formData.isBeforeExit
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
      {
        field: "",
        headerName: t("choose"),
        editable: true,
        checkboxSelection: true,
      },
      { field: "bargeCallSeq", headerName: t("ctnSEQ"), editable: true },
      { field: "eirNo", headerName: t("orderNum"), editable: true },
      { field: "vesselSchedule.shipCD", headerName: t("ship"), editable: true },
      {
        field: "vesselSchedule.shipYear",
        headerName: t("shipYear"),
        editable: true,
      },
      {
        field: "vesselSchedule.shipVoy",
        headerName: t("shipVoyage"),
        editable: true,
      },
      { field: "bargeCD", headerName: t("salanCode"), editable: true },
      { field: "bargeYear", headerName: t("salanYear"), editable: true },
      { field: "imVoy", headerName: t("salanVoyage"), editable: true },
      { field: "cntrNo", headerName: t("ctnNum"), editable: true },
      { field: "cntrClass", headerName: t("direction"), editable: true },
      { field: "oprCD", headerName: t("opr"), editable: true },
      { field: "internalCode", headerName: t("internalCode"), editable: true },
      { field: "isoSztp", headerName: t("isoCode"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "imVoy", headerName: t("imVoy"), editable: true },
      { field: "exVoy", headerName: t("outVoy"), editable: true },
      { field: "arrivalDate", headerName: t("arrivalDate"), editable: true },
      { field: "localSztp", headerName: t("cargoWeight"), editable: true },
      {
        field: "bookingNo",
        headerName: t("bookingNumber"),
        editable: true,
      },
      { field: "portCD", headerName: t("loadingPort"), editable: true },
      { field: "fpol", headerName: t("pol"), editable: true },
      { field: "pod", headerName: t("pod"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      { field: "shipperName", headerName: t("cargoOwner"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "vent", headerName: t("ventilation"), editable: true },
      {
        field: "ventUnit",
        headerName: t("ventilationUnit"),
        editable: true,
      },
      { field: "cjModeCD", headerName: t("solution"), editable: true },
      {
        field: "dMethodCD",
        headerName: t("deliveryMethod"),
        editable: true,
      },
      { field: "unNo", headerName: t("unno"), editable: true },
      { field: "class", headerName: t("class"), editable: true },
      { field: "oogTop", headerName: t("oogTop"), editable: true },
      { field: "oogLeft", headerName: t("oogLeft"), editable: true },
      { field: "oogRight", headerName: t("oogRight"), editable: true },
      { field: "oogBack", headerName: t("oogBack"), editable: true },
      { field: "oogFront", headerName: t("oogFront"), editable: true },
      { field: "note", headerName: t("orderNote"), editable: true },
    ],
    [t]
  );

  //tìm kiếm all col
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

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
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <InputSearch placeholder={t("search")} />
        {/* <ActionButtons
          hideAdd
          onDelete={handleDelete}
          onSave={handleSave}
          rowSelected={rowSelected}
        /> */}
      </div>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={gridRef}
        maxRowsVisible={10}
        showExportExcel={true}
        exportFileName="Mẫu-lược-khai-hàng-hóa.xlsx"
        showSearch={true}
        inputSearchProps={{
          id: "filter-text-box",
          placeholder: t("search"),
          onInput: onFilterTextBoxChanged,
        }}
      />
    </div>
  );
};

export default Allocation;
