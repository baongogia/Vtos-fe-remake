/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Card } from "antd";
import { useTranslations } from "next-intl";
import { useMemo, useRef } from "react";
import { FeeCalculationProps } from "./indexProp";

export default function FeeCalculation({ dataFee }: FeeCalculationProps) {
  const t = useTranslations("FeeCalculationDeliveryOrder");
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "draftInvoice",
        headerName: t("FreightChargeNote"),
        editable: true,
        filter: true,
      },
      {
        field: "unit",
        headerName: t("OrderNumber"),
        editable: true,
        filter: true,
      },
      {
        field: "tariffCode",
        headerName: t("ChargeCode"),
        editable: true,
        filter: true,
      },
      {
        field: "tariffName",
        headerName: t("ChargeName"),
        editable: true,
        filter: true,
        valueFormatter: (params) => {
          return params.value ? params.value.toLocaleString() : "";
        },
      },
      {
        field: "totalAmount",
        headerName: t("Unit"),
        editable: false,
        filter: true,
      },
      {
        field: "cntrJobType",
        headerName: t("JobType"),
        editable: false,
        filter: true,
      },
      {
        field: "deliveryMethod",
        headerName: t("PTGN"),
        editable: false,
        filter: true,
      },
      {
        field: "cargoType",
        headerName: t("CargoType"),
        editable: false,
        filter: true,
      },
      {
        field: "isoSztp",
        headerName: t("ISOSize"),
        editable: false,
        filter: true,
      },
      {
        field: "fe",
        headerName: t("FullEmpty"),
        editable: false,
        filter: true,
      },
      {
        field: "isLocal",
        headerName: t("DomesticForeign"),
        editable: false,
        filter: true,
      },
      {
        field: "quantity",
        headerName: t("Quantity"),
        editable: false,
        filter: true,
      },
      {
        field: "amount",
        headerName: t("UnitPrice"),
        editable: false,
        filter: true,
      },
      {
        field: "vatChk",
        headerName: t("DiscountPercent"),
        editable: false,
        filter: true,
      },
      {
        field: "discountTariff",
        headerName: t("DiscountUnitPrice"),
        editable: false,
        filter: true,
      },
      {
        field: "discountedTariff",
        headerName: t("UnitPriceAfterDiscount"),
        editable: false,
        filter: true,
      },
      {
        field: "amount",
        headerName: t("Amount"),
        editable: false,
        filter: true,
      },
      {
        field: "vatRate",
        headerName: t("VATPercent"),
        editable: false,
        filter: true,
      },
      {
        field: "vatAmount",
        headerName: t("VATAmount"),
        editable: false,
        filter: true,
      },
      {
        field: "subAmount",
        headerName: t("TotalAmount"),
        editable: false,
        filter: true,
      },
      {
        field: "unit",
        headerName: t("Currency"),
        editable: false,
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
        rowData={dataFee.results || []}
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
          onSave: async () => {
            // Implement save logic here
            console.log("Save button clicked");
          },
          onDelete: async () => {
            // Implement delete logic here
            console.log("Delete button clicked");
          },
        }}
      />
    </Card>
  );
}
