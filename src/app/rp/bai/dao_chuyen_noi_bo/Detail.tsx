/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";

export interface Detail {
  id?: string;
  cntrNo: string;
  oprCD: string;
  isoSize: string;
  status: string;
  cntrClass: string;
  fromPos: string;
  toPos: string;
  yardCrane: string;
  reverseDate: Date;
}

function Detail() {
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("Detail");
  const [rowData] = useState<Detail[]>([
    {
      cntrNo: "CNTR001",
      oprCD: "OPR001",
      isoSize: "20FT",
      status: "F",
      cntrClass: "3",
      fromPos: "Apron A",
      toPos: "CFS 1",
      yardCrane: "Yard Crane 1",
      reverseDate: new Date("2024-11-29"),
    },
    {
      cntrNo: "CNTR002",
      oprCD: "OPR002",
      isoSize: "40FT",
      status: "E",
      cntrClass: "3",
      fromPos: "Apron B",
      toPos: "CFS 2",
      yardCrane: "Yard Crane 2",
      reverseDate: new Date("2024-11-28"),
    },
    {
      cntrNo: "CNTR003",
      oprCD: "OPR003",
      isoSize: "40FT",
      status: "F",
      cntrClass: "3",
      fromPos: "Apron C",
      toPos: "CFS 3",
      yardCrane: "Yard Crane 3",
      reverseDate: new Date("2024-11-27"),
    },
    {
      cntrNo: "CNTR004",
      oprCD: "OPR004",
      isoSize: "20FT",
      status: "F",
      cntrClass: "3",
      fromPos: "Apron D",
      toPos: "CFS 4",
      yardCrane: "Yard Crane 4",
      reverseDate: new Date("2024-11-26"),
    },
    {
      cntrNo: "CNTR005",
      oprCD: "OPR005",
      isoSize: "20FT",
      status: "E",
      cntrClass: "3",
      fromPos: "Apron E",
      toPos: "CFS 5",
      yardCrane: "Yard Crane 5",
      reverseDate: new Date("2024-11-25"),
    },
    {
      cntrNo: "CNTR006",
      oprCD: "OPR006",
      isoSize: "40FT",
      status: "E",
      cntrClass: "3",
      fromPos: "Apron F",
      toPos: "CFS 6",
      yardCrane: "Yard Crane 6",
      reverseDate: new Date("2024-11-24"),
    },
    {
      cntrNo: "CNTR007",
      oprCD: "OPR007",
      isoSize: "40FT",
      status: "F",
      cntrClass: "3",
      fromPos: "Apron G",
      toPos: "CFS 7",
      yardCrane: "Yard Crane 7",
      reverseDate: new Date("2024-11-23"),
    },
    {
      cntrNo: "CNTR008",
      oprCD: "OPR008",
      isoSize: "20FT",
      status: "E",
      cntrClass: "3",
      fromPos: "Apron H",
      toPos: "CFS 8",
      yardCrane: "Yard Crane 8",
      reverseDate: new Date("2024-11-22"),
    },
    {
      cntrNo: "CNTR009",
      oprCD: "OPR009",
      isoSize: "40FT",
      status: "F",
      cntrClass: "3",
      fromPos: "Apron I",
      toPos: "CFS 9",
      yardCrane: "Yard Crane 9",
      reverseDate: new Date("2024-11-21"),
    },
    {
      cntrNo: "CNTR010",
      oprCD: "OPR010",
      isoSize: "20FT",
      status: "F",
      cntrClass: "3",
      fromPos: "Apron J",
      toPos: "CFS 10",
      yardCrane: "Yard Crane 10",
      reverseDate: new Date("2024-11-20"),
    },
  ]);
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("cntrNo"), editable: true },
      { field: "oprCD", headerName: t("oprCD"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "cntrClass", headerName: t("cntrClass"), editable: true },
      { field: "fromPos", headerName: t("fromPos"), editable: true },
      { field: "toPos", headerName: t("toPos"), editable: true },
      { field: "yardCrane", headerName: t("yardCrane"), editable: true },
      {
        field: "reverseDate",
        headerName: t("reverseDate"),
        editable: true,
      },
    ],
    [t]
  );
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }
  return (
    <AgGridComponent
      rowData={rowData}
      columnDefs={columnDefs}
      gridRef={gridRef}
      maxRowsVisible={12}
      columnFlex={1}
    />
  );
}

export default Detail;
