import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useMemo, useRef } from "react";

function TariffList() {
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("CreateInvoice");
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "tariffCode",
        headerName: t("tariffCode"),
        sortable: true,
        filter: true,
      },
      {
        field: "tariffName",
        headerName: t("tariffName"),
        sortable: true,
        filter: true,
      },
      {
        field: "invoiceNote",
        headerName: t("invoiceNote"),
        sortable: true,
        filter: true,
      },
      {
        field: "unit",
        headerName: t("unit"),
        sortable: true,
        filter: true,
      },
      {
        field: "direction",
        headerName: t("direction"),
        sortable: true,
        filter: true,
      },
      {
        field: "itemType",
        headerName: t("itemType"),
        sortable: true,
        filter: true,
      },
      {
        field: "size",
        headerName: t("size"),
        sortable: true,
        filter: true,
      },
      {
        field: "fe",
        headerName: t("fe"),
        sortable: true,
        filter: true,
      },
      {
        field: "domesticInternational",
        headerName: t("domesticInternational"),
        sortable: true,
        filter: true,
      },
      {
        field: "quantity",
        headerName: t("quantity"),
        sortable: true,
        filter: "agNumberColumnFilter",
        type: "numericColumn",
      },
      {
        field: "unitPriceWithTax",
        headerName: t("unitPriceWithTax"),
        sortable: true,
        filter: "agNumberColumnFilter",
        type: "numericColumn",
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN", {
              style: "currency",
              currency: "VND",
            }).format(params.value);
          }
          return "";
        },
      },
      {
        field: "unitPriceWithoutTax",
        headerName: t("unitPriceWithoutTax"),
        sortable: true,
        filter: "agNumberColumnFilter",
        type: "numericColumn",
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN", {
              style: "currency",
              currency: "VND",
            }).format(params.value);
          }
          return "";
        },
      },
      {
        field: "amount",
        headerName: t("amount"),
        sortable: true,
        filter: "agNumberColumnFilter",
        type: "numericColumn",
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN", {
              style: "currency",
              currency: "VND",
            }).format(params.value);
          }
          return "";
        },
      },
      {
        field: "taxPercent",
        headerName: t("taxPercent"),
        sortable: true,
        filter: "agNumberColumnFilter",
        type: "numericColumn",
        valueFormatter: (params) => {
          if (params.value) {
            return `${params.value}%`;
          }
          return "";
        },
      },
      {
        field: "taxAmount",
        headerName: t("taxAmount"),
        sortable: true,
        filter: "agNumberColumnFilter",
        type: "numericColumn",
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN", {
              style: "currency",
              currency: "VND",
            }).format(params.value);
          }
          return "";
        },
      },
      {
        field: "totalAmount",
        headerName: t("totalAmount"),
        sortable: true,
        filter: "agNumberColumnFilter",
        type: "numericColumn",
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN", {
              style: "currency",
              currency: "VND",
            }).format(params.value);
          }
          return "";
        },
      },
    ],
    [t]
  );
  return (
    <div>
      <AgGridComponent
        rowData={[]}
        columnDefs={columnDefs}
        pagination={false}
        gridRef={gridRef}
        showExportExcel={false}
        showActionButtons={true}
        actionButtonsProps={{
          onSave: () => {},
          onDelete: () => {},
        }}
      />
    </div>
  );
}

export default TariffList;
