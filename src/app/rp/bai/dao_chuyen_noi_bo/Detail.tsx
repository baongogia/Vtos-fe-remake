/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import ContReport from "@/components/report/ContReport";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { SumCont } from "@/model/rp/dtoSumCont";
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

function Detail({
  filter,
  onSubmit,
  activeTabKey,
}: {
  filter: any;
  onSubmit: number;
  activeTabKey: string;
}) {
  const t = useTranslations("Detail");
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<Detail[]>([]);
  const [fullData, setFullData] = useState<SumCont>({}); // khởi tạo object rỗng ok

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "containerNo", headerName: t("cntrNo"), editable: false },
      { field: "operationCode", headerName: t("oprCD"), editable: false },
      { field: "isoSizeType", headerName: t("isoSize"), editable: false },
      { field: "status", headerName: t("status"), editable: false },
      { field: "containerClass", headerName: t("cntrClass"), editable: false },
      { field: "cYardJob", headerName: t("fromPos"), editable: false },
      { field: "oldYardPos", headerName: t("toPos"), editable: false },
      { field: "yardPosistion", headerName: t("yardCrane"), editable: false },
      {
        field: "fdate",
        headerName: t("reverseDate"),
        editable: false,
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
        const msg =
          error?.response?.data?.message ??
          error?.response?.data ??
          error?.message ??
          JSON.stringify(error);
        showError(msg);
      }
    }
  }, [filter, mes, t]);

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
    <>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={gridRef}
        maxRowsVisible={15}
        columnFlex={0}
        showSearch={true}
        inputSearchProps={{
          id: "filter-text-box",
          placeholder: t("search"),
          onInput: onFilterTextBoxChanged,
        }}
      />
      <ContReport
        fullData={fullData}
        hiddenItems={["20r", "40r", "45r"]}
      />
    </>
  );
}

export default Detail;
