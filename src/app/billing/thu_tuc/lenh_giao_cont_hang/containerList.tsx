/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GiMoneyStack } from "react-icons/gi";
import { ContainerListProps } from "./indexProp";

// Update props to include onPaymentComplete
export default function ContainerList({
  rowData,
  setRowData,
  onUpdateExcludedIds,
  onPaymentComplete, // Add onPaymentComplete prop
}: ContainerListProps & {
  onUpdateExcludedIds?: (ids: string[]) => void;
  onPaymentComplete?: (orderCode: string) => void;
}) {
  const t = useTranslations("UnloadCont");
  const [loading, setLoading] = useState<boolean>(false);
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
        field: "blNo",
        headerName: "BL/ BK",
        sortable: true,
      },
      {
        field: "cntrClass",
        headerName: t("cntrClass"),
        sortable: true,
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
        field: "cargoType",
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
        editable: false,
        filter: true,
      },
    ],
    [cargoOptions, fe, hangNoiNgoaiOptions, t]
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

        // NEW: Update excludedIds for ContainerInfo to uncheck deleted rows
        if (onUpdateExcludedIds) {
          const deletedIds = selectedRows.map((item) => item.id);
          onUpdateExcludedIds(deletedIds);
        }
      }
    }
  }, [rowData, setRowData, onUpdateExcludedIds]);

  // Handle payment process
  const handlePayment = useCallback(async () => {
    try {
      setLoading(true);

      // Simulating payment process
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Generate a random order code for demo purposes
      const orderCode = `DO-${Date.now().toString().slice(-8)}`;

      // Call the onPaymentComplete callback if provided
      if (onPaymentComplete) {
        onPaymentComplete(orderCode);
      } else {
        Modal.success({
          title: "Thanh toán thành công",
          content: `Mã đơn hàng: ${orderCode}`,
        });
      }
    } catch (error) {
      console.error("Payment error:", error);
      Modal.error({
        title: "Lỗi thanh toán",
        content: "Đã xảy ra lỗi trong quá trình thanh toán. Vui lòng thử lại.",
      });
    } finally {
      setLoading(false);
    }
  }, [onPaymentComplete]);

  return (
    <AgGridComponent
      loading={loading}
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
        rowSelected,
        onDelete: handleDelete,
        onSave: handlePayment, // Connect to handlePayment function
        saveButtonContent: (
          <>
            <GiMoneyStack size={20} /> Thanh toán
          </>
        ),
      }}
    />
  );
}
