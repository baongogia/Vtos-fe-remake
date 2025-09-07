/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { OperationData } from "@/model/billing/containerData";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useMemo, useRef, useState } from "react";

interface OperationGridProps {
  loading?: boolean; // Added loading prop to the interface
}

const fakeData: OperationData[] = [
  { tacNghiep: "Cấp rỗng", size20: 1, size40: 0, size45: 0, total: 1 },
  { tacNghiep: "Hạ bãi", size20: 3, size40: 0, size45: 0, total: 3 },
  { tacNghiep: "Lấy nguyên", size20: 3, size40: 0, size45: 0, total: 3 },
  { tacNghiep: "Trả rỗng", size20: 3, size40: 0, size45: 0, total: 3 },
  { tacNghiep: "TỔNG CỘNG", size20: 10, size40: 0, size45: 0, total: 10 },
];

const OperationGrid: React.FC<OperationGridProps> = ({ loading = false }) => {
  const t = useTranslations("UnloadCont");
  const gridRef = useRef<AgGridReact>(null);

  const [services] = useState<OperationData[]>(fakeData);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: t("operation.tacNghiep"),
        field: "tacNghiep",
        width: 130,
        editable: false,
        filter: false,
        cellStyle: () => {
          return {
            backgroundColor: "transparent",
            color: "res", // Tự động chọn màu chữ
            fontWeight: "bold",
            WebkitPrintColorAdjust: "exact",
            printColorAdjust: "exact",
            colorAdjust: "exact",
          };
        },
      },
      {
        headerName: "20",
        field: "size20",
        width: 80,
        filter: false,
        editable: false,
      },
      {
        headerName: "40",
        field: "size40",
        width: 80,
        filter: false,
        editable: false,
      },
      {
        headerName: "45",
        field: "size45",
        width: 80,
        filter: false,
        editable: false,
      },
      {
        headerName: t("operation.total"),
        field: "total",
        width: 92,
        filter: false,
        editable: false,
      },
    ],
    [t]
  );

  return (
    <AgGridComponent
      gridRef={gridRef}
      loading={loading} // Ensure loading is passed correctly
      rowData={services}
      columnDefs={columnDefs}
      rowSelection="multiple"
      showActionButtons={false}
      maxRowsVisible={4.5}
      columnFlex={1}
      showSearch={false}
      showSTT={false}
      getRowStyle={(params: any) => {
        if (params.data.tacNghiep === "TỔNG CỘNG") {
          return {
            color: "red",
            fontWeight: "bold",
            fontSize: "15px",
            backgroundImage: "url('/assets/image/bg.png')",
          }; // Gán lớp CSS cho dòng "TỔNG"
        }
        return {};
      }}
    />
  );
};

export default OperationGrid;
