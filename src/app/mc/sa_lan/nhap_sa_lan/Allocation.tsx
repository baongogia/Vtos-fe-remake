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
import {
  deteleAllocation,
  GetImportSaLan,
  updateAllocations,
} from "@/services/mc/api";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import dayjs from "dayjs";

function Allocation({
  filter,
  onSubmit,
  activeTabKey,
}: {
  filter: any;
  onSubmit: number;
  activeTabKey: string;
}) {
  const t = useTranslations("Allocation");
  const gridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  const isActionRef = useRef("");
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState([]);
  const [errorMap, setErrorMap] = useState<Record<number, string>>({}); // id -> message

  // Get data from API
  const fetchDataCus = useCallback(async () => {
    if (!filter.shipKey) {
      showWarning(mes("warning.selectShipFirst"));
      return;
    }
    try {
      const searchFilter: any = [];
      const res = await GetImportSaLan(
        searchFilter,
        filter.timeIn,
        filter.timeOut,
        filter.shipKey,
        filter.isBeforeExit
      );
      const allData = res.data.data;
      setRowData(allData);
      setErrorMap({});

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
    if (onSubmit > 0 && activeTabKey === "1") {
      fetchDataCus();
    }
  }, [onSubmit, fetchDataCus, activeTabKey]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "", headerName: t("choose"), editable: false, checkboxSelection: true, },
      { field: "bargeCallSeq", headerName: t("ctnSEQ"), editable: false },
      { field: "eirNo", headerName: t("orderNum"), editable: false },
      { field: "vesselSchedule.shipCD", headerName: t("ship"), editable: false },
      { field: "vesselSchedule.shipYear", headerName: t("shipYear"), editable: false, },
      { field: "vesselSchedule.shipVoy", headerName: t("shipVoyage"), editable: false, },
      { field: "bargeCD", headerName: t("salanCode"), editable: false },
      { field: "bargeYear", headerName: t("salanYear"), editable: false },
      { field: "imVoy", headerName: t("salanVoyage"), editable: false },
      { field: "cntrNo", headerName: t("ctnNum"), editable: false, cellEditorParams: { maxLength: 11 } },
      { field: "cntrClass", headerName: t("direction"), editable: false },
      { field: "oprCD", headerName: t("opr"), editable: false },
      { field: "localSztp", headerName: t("internalCode"), editable: false },
      { field: "isoSztp", headerName: t("isoCode"), editable: false },
      { field: "status", headerName: t("status"), editable: false },
      { field: "imVoy", headerName: t("imVoy"), editable: false },
      { field: "exVoy", headerName: t("outVoy"), editable: false },
      {
        field: "berthDate",
        headerName: t("arrivalDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      { field: "cmdWeight", headerName: t("cargoWeight"), editable: false },
      { field: "bookingNo", headerName: t("bookingNumber"), editable: false, },
      { field: "portCD", headerName: t("loadingPort"), editable: false },
      { field: "fpol", headerName: "POL", editable: false },
      { field: "pod", headerName: "POD", editable: false },
      { field: "cargoType", headerName: t("cargoType"), editable: false },
      { field: "shipperName", headerName: t("cargoOwner"), editable: false },
      { field: "temperature", headerName: t("temperature"), editable: false },
      { field: "vent", headerName: t("ventilation"), editable: false },
      { field: "ventUnit", headerName: t("ventilationUnit"), editable: false, },
      { field: "cjModeCD", headerName: t("solution"), editable: false },
      { field: "dMethodCD", headerName: t("deliveryMethod"), editable: false, },
      { field: "class", headerName: t("class"), editable: false },
      { field: "unNo", headerName: t("unno"), editable: false },
      { field: "oogTop", headerName: t("oogTop"), editable: false },
      { field: "oogLeft", headerName: t("oogLeft"), editable: false },
      { field: "oogRight", headerName: t("oogRight"), editable: false },
      { field: "oogBack", headerName: t("oogBack"), editable: false },
      { field: "oogFront", headerName: t("oogFront"), editable: false },
      { field: "note", headerName: t("orderNote"), editable: false },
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
  }, [rowData, mes, fetchDataCus]);

  const handleSave = useCallback(async () => {
    if (filter.isBeforeExit) {
      showWarning(mes("error.updateInfor"));
      return;
    }

    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);

      const payloadArray = selectedData.map((data: any) => ({
        id: Number(data.id),
      }));

      try {
        const res = await updateAllocations({ payload: payloadArray });

        // Giả sử API trả về mảng lỗi như bạn đưa, ở res.data (hoặc res.data.data tuỳ impl)
        const respArray = res?.data ?? res; // điều chỉnh tuỳ implement
        if (Array.isArray(respArray) && respArray.length > 0) {
          const map: Record<number, string> = {};
          respArray.forEach((it: any) => {
            // đảm bảo id là number
            const idNum = Number(it.id);
            if (!Number.isNaN(idNum)) map[idNum] = it.message;
          });
          setErrorMap(map);

          // thông báo tổng quan (tuỳ bạn muốn show success hay warning)
          showWarning(
            `${respArray.length} bản ghi có vấn đề. Vui lòng kiểm tra ô STT màu đỏ.`
          );
        } else {
          // nếu không có lỗi trả về thì clear highlights
          setErrorMap({});
          isActionRef.current = "action";
          showSuccess(mes("success.updateInfor"));
          fetchDataCus();
        }
      } catch (error: any) {
        showError(
          mes("error.updateInfor", { error: error.response?.data?.message })
        );
      }
    } else {
      showWarning(mes("warning.noRowsSelect"));
    }
  }, [filter, mes, fetchDataCus]);

  if (!isClient) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        onSelectionChanged={onSelectionChanged}
        gridRef={gridRef}
        maxRowsVisible={10}
        showExportExcel={true}
        exportFileName="Mẫu-nhập-sà-lan.xlsx"
        showSearch={true}
        inputSearchProps={{
          id: "filter-text-box",
          placeholder: t("search"),
          onInput: onFilterTextBoxChanged,
        }}
        showActionButtons={true}
        actionButtonsProps={{
          onDelete: handleDelete,
          onSave: handleSave,
          hideAdd: true,
          rowSelected,
          showAddRowsModal: true,
          modalInitialCount: 1,
        }}
      />
    </div>
  );
};

export default Allocation;
