/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Card } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { useCallback, useMemo, useRef, useState } from "react";

type ContainerListProps = {
  rowData: any[];
  setRowData: (rows: any[]) => void;
  onUpdateExcludedIds?: (ids: string[]) => void;
  onPaymentComplete?: (orderCode: string) => void;
};

export default function ContainerList({
  rowData,
  setRowData,
  onUpdateExcludedIds,
}: ContainerListProps) {
  const t = useTranslations("EmptyContReleaseOrder");
  const gridRef = useRef<AgGridReact>(null);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [cjModeCDOptions] = useState([
    { label: "Hạ Bãi", value: "HBAI" },
    { label: "Trả rỗng", value: "TRAR" },
    { label: "Lấy nguyên ", value: "LAYN" },
    { label: "Cấp rỗng", value: "CAPR" },
  ]);

  // Giữ nguyên các trường cột như hiện có
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "orderNo",
        headerName: t("orderNo"),
        headerClass: "header-with-asterisk",
        sortable: true,
      },
      {
        field: "cntrNo",
        headerClass: "header-with-asterisk",
        headerName: t("soCont"),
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
        field: "pinNo",
        headerName: t("pinNo"),
        headerClass: "header-with-asterisk",
        sortable: true,
      },
      {
        field: "cjModeCD",
        headerName: t("cjModeCD"),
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
        field: "hanlenh",
        headerClass: "header-with-asterisk",
        headerName: t("hanlenh"),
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
        headerName: t("hanDien"),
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
        headerName: t("hanDien"),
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
        field: "giaHanDien",
        headerClass: "header-with-asterisk",
        headerName: t("giaHanDien"),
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
        field: "giaHanDienLanh",
        headerClass: "header-with-asterisk",
        headerName: t("giaHanDienLanh"),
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
    ],
    [cjModeCDOptions, t]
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
    if (onUpdateExcludedIds) {
      const deletedIds = selectedRows
        .map((item: any) => item.id)
        .filter(Boolean);
      if (deletedIds.length) onUpdateExcludedIds(deletedIds);
    }
  }, [rowData, setRowData, onUpdateExcludedIds]);

  return (
    <Card
      style={{
        marginTop: 12,
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
        borderRadius: 8,
      }}
    >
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
    </Card>
  );
}
