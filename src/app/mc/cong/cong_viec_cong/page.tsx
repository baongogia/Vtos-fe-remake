/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import useSocket from "@/hooks/useSocket";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Form } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import GateJobFilter from "./_components/Filter/Filter";
import { getTableGateJobColumns } from "./_components/Table/GateJobColumn";
import GateJobGrid from "./_components/Table/GateJobGrid";
import useGateJobSocket from "./_hooks/useGateSocket";
import { useTableData } from "./_hooks/useTableData";
import { dtoGate, FormValues } from "./types";

function GateJob() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("GateJob");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoGate[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm<FormValues>();

  const socket = useSocket();
  //Socket IO for Gate Job
  useGateJobSocket(socket, rowData, setRowData);

  const columnDefs: ColDef[] = useMemo(() => getTableGateJobColumns(t), [t]);

  const { fetchData, loading, onSelectionChanged, cancelJob, rowSelected } =
    useTableData(form, mes, setRowData, gridRef, rowData);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }
  return (
    <LayoutContent
      layoutType={3}
      content1={<GateJobFilter form={form} onFinish={fetchData} t={t} />}
      content2={
        <GateJobGrid
          loading={loading}
          rowData={rowData}
          columnDefs={columnDefs}
          gridRef={gridRef}
          onSelectionChanged={onSelectionChanged}
          onCancelGateJob={cancelJob}
          rowSelected={rowSelected.length}
          t={t}
        />
      }
    />
  );
}

export default GateJob;
