/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { selectAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import {
  cntrClassOptionsFull,
  hangNoiNgoaiAllOptions,
} from "@/model/enumDropdown";
import {
  deteleAllocation,
  GetImportSaLan,
  updateAllocations,
} from "@/services/mc/api";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { getItemId } from "@/utils/client/validationHelpers";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";

function Allocation({
  filter,
  onSubmit,
  activeTabKey,
}: {
  filter: any;
  onSubmit: number;
  activeTabKey: string;
}) {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("Allocation");
  const gridRef = useRef<AgGridReact>(null);
  const isActionRef = useRef("");
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<any[]>([]);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const [methodOptions, setMethodOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương thức giao nhận

  const [deliveryMode, setDeliveryModeOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án

  const itemErrorsFromRedux = useSelector(selectAllItemErrors);

  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

  useEffect(() => {
    setRowData((prevRowData) =>
      prevRowData.map((row) => {
        const itemId = getItemId(row);
        const errorMessages = collectErrorMessagesForItem(itemId);
        const hasErrors = errorMessages.length > 0;
        return {
          ...row,
          errorMessages: errorMessages,
          isError: hasErrors,
          isSaved: !hasErrors,
        };
      })
    );
  }, [itemErrorsFromRedux, collectErrorMessagesForItem]);
  const offsetRef = useRef<number>(0); // Add a ref to track offset between renders
  const fetchAllOptions = useCallback(async () => {
    try {
      await fetchAllDropdownOptions(
        {
          setCargoOptions,
          setMethodOptions,
          setDeliveryModeOptions,
        },
        offsetRef,
        {
          cargo: true,
          method: true,
          deliveryMode: true,
        }
      );
      // Ensure a default wildcard option is present for deliveryMode
      setDeliveryModeOptions((prev) => {
        // Avoid duplicating if already present
        const hasWildcard = prev?.some((o) => o?.value === "*");
        if (hasWildcard) return prev;
        return [{ label: "*", value: "*" }, ...(prev || [])];
      });
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);
  useEffect(() => {
    fetchAllOptions();
  }, [fetchAllOptions]);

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
      {
        field: "",
        headerName: t("choose"),
        editable: false,
        checkboxSelection: true,
        filter: false,
        width: 100,
        align: "center"
      },
      { field: "", headerName: t("ctnSEQ"), editable: false },
      { field: "eirNo", headerName: t("orderNum"), editable: false },
      {
        field: "vesselSchedule.shipCD",
        headerName: t("ship"),
        editable: false,
      },
      {
        field: "vesselSchedule.shipYear",
        headerName: t("shipYear"),
        editable: false,
      },
      {
        field: "vesselSchedule.shipVoy",
        headerName: t("shipVoyage"),
        editable: false,
      },
      { field: "bargeCD", headerName: t("salanCode"), editable: false },
      { field: "bargeYear", headerName: t("salanYear"), editable: false },
      { field: "bargeCallSeq", headerName: t("salanVoyage"), editable: false },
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
      { field: "oprCD", headerName: t("opr"), editable: false },
      { field: "localSztp", headerName: t("internalCode"), editable: false },
      { field: "isoSztp", headerName: t("isoCode"), editable: false },
      {
        field: "status",
        headerName: t("status"),
        editable: false,
        typeColumn: "Select",
        selectOptions: hangNoiNgoaiAllOptions,
      },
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
      { field: "bookingNo", headerName: t("bookingNumber"), editable: false },
      { field: "portCD", headerName: "POL", editable: false },
      { field: "pod", headerName: "POD", editable: false },
      {
        field: "cargoType",
        headerName: t("cargoType"),
        editable: false,
        typeColumn: "Select",
        selectOptions: cargoOptions,
      },
      { field: "shipperName", headerName: t("cargoOwner"), editable: false },
      { field: "temperature", headerName: t("temperature"), editable: false },
      { field: "vent", headerName: t("ventilation"), editable: false },
      { field: "ventUnit", headerName: t("ventilationUnit"), editable: false },
      {
        field: "cjModeCD",
        headerName: t("solution"),
        editable: false,
        typeColumn: "Select",
        selectOptions: deliveryMode,
      },
      {
        field: "dMethodCD",
        headerName: t("deliveryMethod"),
        editable: false,
        width: 250,
        typeColumn: "Select",
        selectOptions: methodOptions,
      },
      { field: "class", headerName: t("class"), editable: false },
      { field: "unNo", headerName: t("unno"), editable: false },
      { field: "oogTop", headerName: t("oogTop"), editable: false },
      { field: "oogLeft", headerName: t("oogLeft"), editable: false },
      { field: "oogRight", headerName: t("oogRight"), editable: false },
      { field: "oogBack", headerName: t("oogBack"), editable: false },
      { field: "oogFront", headerName: t("oogFront"), editable: false },
      { field: "note", headerName: t("orderNote"), editable: false },
    ],
    [cargoOptions, deliveryMode, methodOptions, t]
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
  const handleSave = useCallback(async () => {
    if (filter.isBeforeExit) {
      showWarning(mes("error.updateInfor"));
      return;
    }

    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => ({
        id: Number(node.data.id),
      }));

      try {
        let updateErrorCount = 0;
        const erro = await updateAllocations(selectedData as any);

        if (erro.data.length <= 0) {
          isActionRef.current = "action";
          showSuccess(mes("success.updateInfor"));
          fetchDataCus();
          return;
        }
        updateErrorCount = erro.data.length;
        setRowData((prevRowData) =>
          prevRowData.map((row) => {
            const errorItem = erro.data.find(
              (errItem: any) => String(errItem.id) === row.id
            );
            return errorItem
              ? {
                  ...row,
                  isError: true,
                  isSaved: false,
                  errorMessages: errorItem.message,
                }
              : row;
          })
        );
        showWarning(mes("error.updateInfor", { error: updateErrorCount }));
      } catch (error: any) {
        showError(
          mes("error.updateInfor", { error: error.response?.data?.message })
        );
      }
    } else {
      // nothing selected
      showWarning(mes("warning.noRowsSelect"));
    }
  }, [filter, mes, fetchDataCus]);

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
          onSave: handleSave,
          onDelete: handleDelete,
          hideAdd: true,
          rowSelected,
          showAddRowsModal: true,
          modalInitialCount: 1,
        }}
      />
    </div>
  );
}

export default Allocation;
