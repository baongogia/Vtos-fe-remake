"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { getApiLog } from "@/services/his/api";
//

function EDISubmissionHistory() {
  const t = useTranslations("EDISubmissionHistory");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<Array<Record<string, string>>>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const defaultPageSize = 20;
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [total, setTotal] = useState(0);

  const formatVN = (ts: string) => {
    if (!ts) return "";
    const d = new Date(ts);
    if (isNaN(d.getTime())) return "";
    const parts = new Intl.DateTimeFormat("vi-VN", {
      timeZone: "Asia/Ho_Chi_Minh",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).formatToParts(d);
    const v = (t: string) => parts.find((p) => p.type === t)?.value || "";
    return `${v("day")}/${v("month")}/${v("year")} ${v("hour")}:${v(
      "minute"
    )}:${v("second")}`;
  };

  useEffect(() => {
    const fetchLogs = async (page: number, size: number) => {
      setLoading(true);
      try {
        const from = page <= 1 ? 0 : (page - 1) * size;
        const res = await getApiLog(
          from,
          size,
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          "send-edi"
        );
        setTotal(res?.data?.total || 0);
        const logs: Array<Record<string, unknown>> = res?.data?.logs || [];
        const mapped = logs.map((log) => {
          const anyLog = log as Record<string, unknown>;
          const fields = (anyLog["fields"] as Record<string, unknown>) || {};
          const metadata =
            (fields["metadata"] as Record<string, unknown>) || {};
          const trace = (metadata["trace"] as Record<string, unknown>) || null;
          const src = (trace || metadata) as Record<string, unknown>;
          const createdAt =
            (src["createdAt"] as string) ||
            (anyLog["@timestamp"] as string) ||
            "";
          const status = src["status"] as number | undefined;
          const severity = fields["severity"] as number | undefined;
          const method = (src["method"] as string | undefined) || "";
          return {
            sendDate: formatVN(createdAt),
            ediFileName:
              (src["ediFileName"] as string) ||
              (src["fileName"] as string) ||
              "",
            carrier: (src["carrier"] as string) || "",
            containerStatus: (src["containerStatus"] as string) || "",
            sendStatus:
              (status || severity) === 200
                ? "Success"
                : status
                ? String(status)
                : "",
            sendMethod: method,
          };
        });
        setRowData(mapped);
      } catch {
        setRowData([]);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs(currentPage, pageSize);
  }, [currentPage, pageSize]);

  const columnDefs = [
    {
      headerName: t("sendDate"),
      field: "sendDate",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("ediFileName"),
      field: "ediFileName",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("carrier"),
      field: "carrier",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("containerStatus"),
      field: "containerStatus",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("sendStatus"),
      field: "sendStatus",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("sendMethod"),
      field: "sendMethod",
      sortable: true,
      filter: true,
      flex: 1,
    },
  ];

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <AgGridComponent
            rowData={rowData}
            loading={loading}
            showSearch={true}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: t("search"),
              onInput: onFilterTextBoxChanged,
            }}
            columnDefs={columnDefs}
            maxRowsVisible={15}
            columnFlex={1}
            gridRef={gridRef}
            pagination={true}
            total={total}
            paginationPageSize={pageSize}
            onChangePage={(page, size) => {
              setCurrentPage(page);
              setPageSize(size);
            }}
          />
        </div>
      }
    />
  );
}

export default EDISubmissionHistory;
