/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type ContainerListProps = {
  rowData: any[];
  setRowData: (rows: any[]) => void;
};

export default function ContainerList({
  rowData,
  setRowData,
}: ContainerListProps) {
  const u = useTranslations("EmptyContReleaseOrder");
  const t = useTranslations("UnloadCont");
  const gridRef = useRef<AgGridReact>(null);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [cjModeCDOptions] = useState([
    { label: "Hạ Bãi", value: "HBAI" },
    { label: "Trả rỗng", value: "TRAR" },
    { label: "Lấy nguyên ", value: "LAYN" },
    { label: "Cấp rỗng", value: "CAPR" },
  ]);
  const [fe] = useState([
    { label: "Full", value: "F" },
    { label: "Empty", value: "E" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: t("domestic") },
    { value: "F", label: t("foreign") },
  ]);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [deliveryModeOptions, setDeliveryModeOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const offsetRef = useRef<number>(0);
  const fetchAllOptions = useCallback(async () => {
    try {
      await fetchAllDropdownOptions(
        {
          setCargoOptions,
          setDeliveryModeOptions,
        },
        offsetRef,
        {
          terminal: true,
          deliveryMode: true,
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

  // Giữ nguyên các trường cột như hiện có
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "hasCompared",
        headerName: u("done"),
        width: 120,
        filter: false,
        cellStyle: { display: "flex", justifyContent: "center" },
        cellRenderer: "agCheckboxCellRenderer",
        editable: false,
      },
      {
        field: "cjModeCD",
        headerName: u("tacNghiep"),
        headerClass: "header-with-asterisk",
        editable: false,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: cjModeCDOptions,
        },
        valueFormatter: (params) => {
          const found = cjModeCDOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "orderNo",
        headerName: u("orderNo"),
        headerClass: "header-with-asterisk",
        sortable: true,
      },
      {
        field: "pinNo",
        headerName: u("pinNo"),
        headerClass: "header-with-asterisk",
        sortable: true,
      },
      {
        field: "hanlenh",
        headerClass: "header-with-asterisk",
        headerName: u("hanlenh"),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "hanDien",
        headerClass: "header-with-asterisk",
        headerName: u("hanDien"),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "cntrNo",
        headerClass: "header-with-asterisk",
        headerName: u("soCont"),
        editable: false,
        filter: true,
        cellEditorParams: { maxLength: 11 },
        valueSetter: (params) => {
          if (params.newValue) {
            params.data.cntrNo = params.newValue.toUpperCase();
            return true;
          }
          return false;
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
        field: "deliveryMode",
        headerClass: "header-with-asterisk",
        headerName: "PTGN",
        editable: false,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: deliveryModeOptions,
        },
        valueFormatter: (params) => {
          const found = deliveryModeOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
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
        field: "cmdCD",
        headerName: t("goods"),
        editable: false,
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
        field: "shipInFo",
        headerName: t("shipInFo"),
        editable: false,
        sortable: true,
      },
      {
        field: "blNo",
        headerName: t("blNo"),
        editable: false,
        sortable: true,
      },
      {
        field: "bookingNo",
        headerName: t("bookingNo"),
        editable: false,
        sortable: true,
      },
      {
        field: "methodPayment",
        headerName: "HTTT",
        sortable: true,
        editable: false,
        valueFormatter: (params) => {
          const value = params.data.methodPayment;
          return value === "C" ? "Thu sau" : value === "M" ? "Thu ngay" : "";
        },
      },
    ],
    [
      cargoOptions,
      cjModeCDOptions,
      deliveryModeOptions,
      fe,
      hangNoiNgoaiOptions,
      t,
      u,
    ]
  );

  const onSelectionChanged = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const handleDelete = useCallback(() => {
    if (!gridRef.current?.api) return;
    const selectedRows = gridRef.current.api.getSelectedRows();
    if (selectedRows.length === 0) return;
    const remainingData = rowData.filter(
      (item) => !selectedRows.some((selected) => selected.id === item.id)
    );
    setRowData(remainingData);
    setRowSelected(0);
  }, [rowData, setRowData]);

  return (
    <AgGridComponent
      gridRef={gridRef}
      rowData={rowData}
      columnDefs={columnDefs}
      showSearch={true}
      showExportExcel={false}
      rowSelection="multiple"
      onSelectionChanged={onSelectionChanged}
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
