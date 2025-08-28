/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { Card } from "antd";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import { IoAddCircleOutline } from "react-icons/io5";
import { useRouter } from "next/navigation";
import { ColDef } from "@ag-grid-community/core";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";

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
  const router = useRouter();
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
  // Giữ nguyên các trường cột như hiện có
  const columnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("soCont"), field: "cntrNo", editable: false },
      { headerName: t("soBookingCol"), field: "bookingNo", editable: false },
      {
        headerName: t("huong"),
        field: "cntrClass",
        sortable: true,
        editable: false,
        valueFormatter: (params) => {
          const value = params.data.cntrClass;
          return value === "1"
            ? "Nhập"
            : value === "2"
            ? "Empty Storage"
            : value === "3"
            ? "Xuất"
            : value === "4"
            ? "Nhập chuyển cảng"
            : value === "5"
            ? "Xuất chuyển cảng"
            : "";
        },
      },
      { headerName: t("hangKhaiThac"), field: "oprCd", editable: false },
      { headerName: t("kichCoNoiBo"), field: "localSztp", editable: false },
      { headerName: t("kichCoISO"), field: "isoSztp", editable: false },
      {
        headerName: t("hangRong"),
        field: "status",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fe,
        },
        valueFormatter: (params) => {
          const found = fe.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      { headerName: t("soChi"), field: "sealNo", editable: false },
      {
        headerName: t("noiNgoai"),
        field: "isLocal",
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
        headerName: t("trongLuong"),
        field: "cmdWeight",
        editable: false,
        filter: true,
        valueGetter: (params) => {
          const value = params.data.cmdWeight;
          return value ? parseFloat(value).toFixed(2) : "";
        },
      },
      {
        headerName: t("loaiHang"),
        field: "cargoTypeCD",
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
      { headerName: t("note"), field: "note", editable: false },
      {
        headerName: t("tlhq"),
        field: "cTlhq",
        valueFormatter: (params) => {
          const value = params.data.cTlhq;
          return value === "0" ? "Chưa thanh lý" : "Đã thanh lý";
        },
        editable: false,
        filter: true,
      },
    ],
    [cargoOptions, fe, hangNoiNgoaiOptions, t]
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
          // hideSave: true,
          hideDivider: true,
          rowSelected,
          onDelete: handleDelete,
          onSave: async () => {
            router.push("/billing/thu_tuc/dang_ky_booking");
          },
          saveButtonContent: (
            <>
              <IoAddCircleOutline size={20} /> {t("booking")}
            </>
          ),
        }}
      />
    </Card>
  );
}
