import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useMemo, useRef } from "react";

type Order = {
  orderNo: string;
  orderDate: string;
  dueDate: string;
  shipYearVoy: string;
  blNo: string;
  owner: string;
  payerType: string;
  payMethod: string;
  plan: string;
  contractNo: string;
  ptcNo: string;
};

type OrderListProps = {
  rowData: Order[];
  onRowClicked?: (params: unknown) => void;
};

function OrderList({ rowData, onRowClicked }: OrderListProps) {
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("UpdateOrder");

  const columnDefs = useMemo(
    () => [
      { headerName: t("orderNoHeader"), field: "orderNo", minWidth: 130 },
      { headerName: t("orderDateHeader"), field: "orderDate", minWidth: 130 },
      { headerName: t("dueDateHeader"), field: "dueDate", minWidth: 120 },
      {
        headerName: t("shipYearVoyHeader"),
        field: "shipYearVoy",
        minWidth: 170,
      },
      { headerName: t("blNoHeader"), field: "blNo", minWidth: 140 },
      { headerName: t("ownerHeader"), field: "owner", minWidth: 140 },
      { headerName: t("payerTypeHeader"), field: "payerType", minWidth: 90 },
      { headerName: t("payMethodHeader"), field: "payMethod", minWidth: 90 },
      { headerName: t("planHeader"), field: "plan", minWidth: 120 },
      { headerName: t("contractNoHeader"), field: "contractNo", minWidth: 110 },
      { headerName: t("ptcNoHeader"), field: "ptcNo", minWidth: 110 },
    ],
    [t]
  );

  return (
    <AgGridComponent
      gridRef={gridRef}
      rowData={rowData}
      columnDefs={columnDefs}
      maxRowsVisible={5}
      showExportExcel={false}
      onRowClicked={onRowClicked}
    />
  );
}

export default OrderList;
