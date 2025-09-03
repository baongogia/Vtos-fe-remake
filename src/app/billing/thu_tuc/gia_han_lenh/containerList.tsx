/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { getItemId } from "@/utils/client/validationHelpers";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Card, Checkbox } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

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

  const [fe] = useState([
    { label: "Full", value: "F" },
    { label: "Empty", value: "E" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: "Hàng nội" },
    { value: "F", label: "Hàng ngoại" },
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
        field: "blNo",
        headerName: t("blNo"),
        headerClass: "header-with-asterisk",
        sortable: true,
      },
      {
        field: "oprCd",
        headerClass: "header-with-asterisk",
        headerName: t("hangKhaiThac"),
        editable: false,
      },
      {
        field: "localSztp",
        headerClass: "header-with-asterisk",
        headerName: t("kichCoNoiBo"),
        editable: false,
      },
      {
        field: "isoSztp",
        headerName: t("kichCoISO"),
        editable: false,
      },
      {
        field: "status",
        headerName: t("hangRong"),
        headerClass: "header-with-asterisk",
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
        field: "pod",
        headerClass: "header-with-asterisk",
        headerName: t("portOfDischarge"),
        cellEditor: AntdSelectCellEditor,
        editable: false,
      },
      {
        field: "fpod",
        headerClass: "header-with-asterisk",
        headerName: t("portOfDestination"),
        cellEditor: AntdSelectCellEditor,

        editable: false,
        filter: true,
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
        field: "cmdCd",
        headerName: t("goods"),
        headerClass: "header-with-asterisk",
        sortable: true,
      },
      {
        field: "vgm",
        headerName: "VGM",
        cellEditor: "agCheckboxCellEditor",
        cellStyle: { display: "flex", justifyContent: "center" },
        cellRenderer: (params: any) => {
          const checked = params.data.vgm;
          const itemId = getItemId(params.data);
          return (
            <Checkbox
              key={`vgm-${itemId}`}
              checked={checked}
              onChange={(e) => {
                const newVal = e.target.checked;
                // 1) cập nhật trực tiếp vào ag-grid row data
                params.node.setDataValue("vgm", newVal);
                setRowData(
                  rowData.map((item) => {
                    if (getItemId(item) === itemId) {
                      return { ...item, vgm: newVal };
                    }
                    return item;
                  })
                );
              }}
            />
          );
        },
        editable: false,
        filter: true,
      },
      {
        field: "cmdWeight",
        headerClass: "header-with-asterisk",
        headerName: t("trongLuong"),
        editable: false,
        filter: true,
        valueGetter: (params) => {
          const value = params.data.cmdWeight;
          return value ? parseFloat(value).toFixed(2) : "";
        },
      },
      {
        field: "temperature",
        headerName: t("temperature"),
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
      {
        field: "classUnno",
        headerName: t("dmgCode"),
        editable: false,
        filter: true,
      },
      { field: "transist", headerName: t("portTransfer"), editable: false },
      {
        field: "sealNo",
        headerName: "Seal H/Tàu",
        editable: false,
        filter: true,
      },
      {
        field: "sealNo1",
        headerName: "Seal H/Quan",
        editable: false,
        filter: true,
      },
      {
        field: "isLocal",
        headerClass: "header-with-asterisk",
        headerName: t("noiNgoai"),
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
    ],
    [cargoOptions, fe, hangNoiNgoaiOptions, rowData, setRowData, t]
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
