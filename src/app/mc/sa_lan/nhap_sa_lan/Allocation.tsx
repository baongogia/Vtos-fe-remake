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
import {
  deteleAllocation,
  GetImportSaLan,
  updateAllocation,
} from "@/services/mc/api";
import ActionButtons from "@/components/action-button";

interface AllocationProps {
  formData: {
    dateRange: [string | null, string | null];
    selectedShip: any;
    isBeforeExit: boolean;
  };
}

const Allocation: React.FC<AllocationProps> = ({ formData }) => {
  const t = useTranslations("Allocation");
  const gridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  const isActionRef = useRef("");
  const selectedShipKey = formData.selectedShip;
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState([]);
  const prevFormDataRef = useRef<AllocationProps["formData"] | null>(null);

  // Get data from API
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
      const res = await GetImportSaLan(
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
      { field: "localSztp", headerName: t("internalCode"), editable: true },
      { field: "isoSztp", headerName: t("isoCode"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "imVoy", headerName: t("imVoy"), editable: true },
      { field: "exVoy", headerName: t("outVoy"), editable: true },
      { field: "berthDate", headerName: t("arrivalDate"), editable: true },
      { field: "cmdWeight", headerName: t("cargoWeight"), editable: true },
      {
        field: "bookingNo",
        headerName: t("bookingNumber"),
        editable: true,
      },
      { field: "portCD", headerName: t("loadingPort"), editable: true },
      { field: "fpol", headerName: "POL", editable: true },
      { field: "pod", headerName: "POD", editable: true },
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
      { field: "class", headerName: t("class"), editable: true },
      { field: "unNo", headerName: t("unno"), editable: true },
      { field: "oogTop", headerName: t("oogTop"), editable: true },
      { field: "oogLeft", headerName: t("oogLeft"), editable: true },
      { field: "oogRight", headerName: t("oogRight"), editable: true },
      { field: "oogBack", headerName: t("oogBack"), editable: true },
      { field: "oogFront", headerName: t("oogFront"), editable: true },
      { field: "note", headerName: t("orderNote"), editable: true },
    ],
    [t]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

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

  const handleDelete = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];
      try {
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            await deteleAllocation(data.id);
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

  const handleSave = useCallback(async () => {
    if (formData.isBeforeExit) {
      mes("error.updateInfor");
      return;
    }
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];
      try {
        for (const data of selectedData) {
          if (data.id) {
            await updateAllocation(data.id);
          }
        }
        isActionRef.current = "action";
        setRowData(remainingRows);
        toast.success(mes("success.updateInfor"));
      } catch (error: any) {
        toast.error(
          mes("error.updateInfor", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelect"));
    }
  }, [rowData, mes]);

  if (!isClient) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <div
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
          onDelete={handleDelete}
          onSave={handleSave}
          rowSelected={rowSelected}
        />
      </div>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        onSelectionChanged={onSelectionChanged}
        gridRef={gridRef}
        maxRowsVisible={10}
      />
    </div>
  );
};

export default Allocation;
