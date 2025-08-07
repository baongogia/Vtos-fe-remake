/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { Card } from "antd";
import { useTranslations } from "next-intl";
import { useMemo, useState, useRef } from "react";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";

interface FeeData {
  id: string;
  serviceName: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  notes?: string;
}
interface FeeCalculationProps {
  selectedShipKey: string;
}
export default function FeeCalculation({ }: FeeCalculationProps) {
  const t = useTranslations("UnloadCont");
  const [rowDataa, setRowData] = useState<FeeData[]>([]);
  const gridRef = useRef<AgGridReact>(null);

  const handleModalOk = (count: number) => {
    if (count > 0) {
      const newRows: FeeData[] = [];
      for (let i = 0; i < count; i++) {
        newRows.push({
          id: `${Date.now()}_${i}`,
          serviceName: "",
          unit: "",
          quantity: 0,
          unitPrice: 0,
          totalAmount: 0,
          notes: "",
        });
      }
      setRowData((prev) => [...newRows, ...prev]);
    }
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "serviceName",
        headerName:"Tên dịch vụ",
        editable: true,
        filter: true,
      },
      {
        field: "unit",
        headerName: "Đơn vị",
        editable: true,
        filter: true,
      },
      {
        field: "quantity",
        headerName: "Số lượng",
        editable: true,
        filter: true,
        type: "numericColumn",
      },
      {
        field: "unitPrice",
        headerName: "Đơn giá",
        editable: true,
        filter: true,
        type: "numericColumn",
        valueFormatter: (params) => {
          return params.value ? params.value.toLocaleString() : "";
        },
      },
      {
        field: "totalAmount",
        headerName: "Thành tiền",
        editable: false,
        filter: true,
        type: "numericColumn",
        valueGetter: (params) => {
          const quantity = params.data.quantity || 0;
          const unitPrice = params.data.unitPrice || 0;
          return quantity * unitPrice;
        },
        valueFormatter: (params) => {
          return params.value ? params.value.toLocaleString() : "";
        },
      },
      {
        field: "notes",
        headerName: t("notes") || "Ghi chú",
        editable: true,
        filter: true,
      },
    ],
    [t]
  );

  return (
    <Card className="table-card">
      <AgGridComponent
        gridRef={gridRef}
        loading={false}
        rowData={rowDataa}
        columnDefs={columnDefs}
        maxRowsVisible={10}
        columnFlex={0}
        rowSelection="multiple"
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
          showAddRowsModal: true,
          modalInitialCount: 1,
          onModalOk: handleModalOk,
        }}
      />
    </Card>
  );
}
