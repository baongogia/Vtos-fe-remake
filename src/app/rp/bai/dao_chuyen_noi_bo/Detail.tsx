/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getDaoChuyenNoiBo } from "@/services/rp/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface Detail {
  id?: string;
  cntrNo: string;
  oprCD: string;
  isoSizeType: string;
  status: string;
  cntrClass: string;
  fromPos: string;
  toPos: string;
  yardCrane: string;
  reverseDate: Date;
}

export interface SumCont {
  sum20f: number;
  sum20e: number;
  sum40f: number;
  sum40e: number;
  sum45f: number;
  sum45e: number;
  totalContainers: number;
  totalTeu: number;
  totalWeight: number;
}

function Detail({
  filter,
  onSubmit,
  activeTabKey,
  setFullData,
}: {
  filter: any;
  onSubmit: number;
  activeTabKey: string;
  setFullData: (data: SumCont) => void;  // Sửa lại kiểu dữ liệu
}) {
  const t = useTranslations("Detail");
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<Detail[]>([]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "containerNo", headerName: t("cntrNo"), editable: true },
      { field: "operationCode", headerName: t("oprCD"), editable: true },
      { field: "isoSizeType", headerName: t("isoSize"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "containerClass", headerName: t("cntrClass"), editable: true },
      { field: "cYardJob", headerName: t("fromPos"), editable: true },
      { field: "oldYardPos", headerName: t("toPos"), editable: true },
      { field: "yardPosistion", headerName: t("yardCrane"), editable: true },
      {
        field: "fdate",
        headerName: t("reverseDate"),
        editable: true,
      },
    ],
    [t]
  );

  const fetchData = useCallback(async () => {
    if (!filter.fromDate || !filter.toDate) {
      showWarning(t("pleaseSelectDate"));
      return;
    } else {
      try {
        const response = await getDaoChuyenNoiBo(
          filter.fromDate,
          filter.toDate,
          filter.operationCode,
          filter.isoSizeType,
          filter.status,
          filter.equPre
        );
        const allData = response.data.data;
        setRowData(allData);
        setFullData(response.data.sumCont);

        if (allData.length === 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
      } catch (error: any) {
        showError(error.response.data.message);
      }
    }
  }, [filter, mes]);

  useEffect(() => {
    if (onSubmit > 0 && activeTabKey === "1") {
      fetchData();
    }
  }, [onSubmit, fetchData, activeTabKey]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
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
      showSearch={true}
      inputSearchProps={{
        id: "filter-text-box",
        placeholder: t("search"),
        onInput: onFilterTextBoxChanged,
      }}
    />
  );
}

export default Detail;
