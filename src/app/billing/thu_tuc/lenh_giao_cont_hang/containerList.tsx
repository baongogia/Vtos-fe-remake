/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ContainerListProps } from "./indexProp";

// Update props to include onPaymentComplete
export default function ContainerList({
  rowData,
  setRowData,
  onUpdateExcludedIds,
  filterRef,
}: ContainerListProps & {
  onUpdateExcludedIds?: (ids: string[]) => void;
  onPaymentComplete?: (orderCode: string) => void;
}) {
  const t = useTranslations("UnloadCont");
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const offsetRef = useRef<number>(0);
  const fetchAllOptions = useCallback(async () => {
    try {
      await fetchAllDropdownOptions(
        {
          setCargoOptions,
        },
        offsetRef,
        {
          terminal: true,
          cargo: true,
        }
      );
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);
  useEffect(() => {
    fetchAllOptions();
  }, []);
  console.log(
    "filterRef.current?.getFormValues().isExportContainer",
    filterRef.current?.getFormValues().isExportContainer
  );

  const gridRef = useRef<AgGridReact>(null);
  const [fe] = useState([
    { label: "Full", value: "F" },
    { label: "Empty", value: "E" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: t("domestic") },
    { value: "F", label: t("foreign") },
  ]);
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cntrNo",
        headerClass: "header-with-asterisk",
        headerName: t("containerNo"),
        editable: false,
        filter: true,
      },
      {
        field: filterRef.current?.getFormValues().isExportContainer
          ? "bookingNo"
          : "blNo",
        headerName: "BL/ BK",
        editable: false,
        sortable: true,
      },
      {
        field: "cntrClass",
        headerName: t("cntrClass"),
        sortable: true,
        editable: false,
        valueFormatter: (params) => {
          const value = params.data.cntrClass;
          return value === "1"
            ? "Nhập"
            : value === "3"
            ? "Xuất"
            : value === "4"
            ? "Nhập chuyển cảng"
            : value === "5"
            ? "Xuất chuyển cảng"
            : "";
        },
      },
      {
        field: "oprCd",
        headerClass: "header-with-asterisk",
        headerName: t("operatingCarrier"),
        editable: false,
      },
      {
        field: "localSztp",
        headerClass: "header-with-asterisk",
        headerName: t("internalSize"),
        editable: false,
      },
      {
        field: "isoSztp",
        headerName: t("isoSize"),
        editable: false,
      },
      {
        field: "status",
        headerName: t("fullEmpty"),
        editable: false,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fe,
        },
        valueFormatter: (params) => {
          const found = fe.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        field: "sealNo",
        headerName: t("sealNo"),
        editable: false,
        filter: true,
      },
      {
        field: "isLocal",
        headerClass: "header-with-asterisk",
        headerName: t("isLocal"),
        editable: false,
        filter: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: hangNoiNgoaiOptions,
        },
        valueFormatter: (params) => {
          const found = hangNoiNgoaiOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "cmdWeight",
        headerClass: "header-with-asterisk",
        headerName: t("cmdWeight"),
        editable: false,
        filter: true,
        valueGetter: (params) => {
          const value = params.data.cmdWeight;
          return value ? parseFloat(value).toFixed(2) : "";
        },
      },
      {
        field: "cargoTypeCD",
        headerClass: "header-with-asterisk",
        headerName: t("cargoType"),
        editable: false,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: cargoOptions,
        },
        valueFormatter: (params) => {
          const found = cargoOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "temperature",
        headerName: t("temperature"),
        editable: false,
        filter: true,
      },
      {
        field: "classUnno",
        headerName: t("dangerousCode"),
        editable: false,
        filter: true,
      },
      {
        field: "note",
        headerName: t("note"),
        editable: false,
        filter: true,
      },
      {
        field: "cTlhq",
        headerName: "TLHQ",
        valueFormatter: (params) => {
          const value = params.data.cTlhq;
          return value === "0" ? "Chưa thanh lý" : "Đã thanh lý";
        },
        editable: false,
        filter: true,
      },
    ],
    [cargoOptions, fe, filterRef, hangNoiNgoaiOptions, t]
  );
  // Handle selected rows
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  // Handle delete selected rows
  const handleDelete = useCallback(async () => {
    if (gridRef.current?.api) {
      const selectedRows = gridRef.current.api.getSelectedRows();
      if (selectedRows.length > 0) {
        // Remove selected rows from rowData
        const remainingData = rowData.filter(
          (item) => !selectedRows.some((selected) => selected.id === item.id)
        );
        setRowData(remainingData);
        setRowSelected(0);

        // Remove deleted containers from excludedIds so they can be selected again
        if (onUpdateExcludedIds) {
          const deletedIds = selectedRows.map((item) => item.id);
          onUpdateExcludedIds(deletedIds);
        }
      }
    }
  }, [rowData, setRowData, onUpdateExcludedIds]);

  return (
    <AgGridComponent
      rowData={rowData}
      columnDefs={columnDefs}
      gridRef={gridRef}
      maxRowsVisible={10}
      columnFlex={0}
      rowSelection="multiple"
      onSelectionChanged={onSelectionChanged}
      headerHeight={40}
      defaultColDef={{
        resizable: true,
        sortable: true,
        filter: true,
        flex: 1,
        minWidth: 100,
      }}
      showActionButtons={true}
      actionButtonsProps={{
        hideAdd: true,
        hideSave: true,
        hideDivider: true,
        rowSelected,
        onDelete: handleDelete,
      }}
    />
  );
}
