/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { FaChartBar } from "react-icons/fa";
import { GrDocumentText } from "react-icons/gr";
import { useTranslations } from "next-intl";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { getContainerInOut } from "@/services/rp/api";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import ContReport from "@/components/report/ContReport";
import { SumCont } from "@/model/rp/dtoSumCont";

function Total({
  filter,
  onSubmit,
  activeTabKey,
}: {
  filter: any;
  onSubmit: number;
  activeTabKey: string;
}) {
  const t = useTranslations("ExportingImportingListVessel");
  const [toggleViewMode, setToggleViewMode] = useState("doc");
  const [rowData, setRowData] = useState<any[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [fullData, setFullData] = useState<SumCont>({}); // khởi tạo object rỗng ok

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cjModeCD",
        headerName: t("solution"),
        editable: false,
      }, // Phương án
      { field: "operationCode", headerName: t("operator"), editable: false }, // Hãng khai thác
      { field: "description", headerName: t("cargoType"), editable: false }, // Loại hàng
      { field: "fQty", headerName: "FULL QTY", editable: false }, // Full QTY
      { field: "eQty", headerName: "EMPTY QTY", editable: false }, // Empty QTY
      { field: "totalFQty", headerName: "TOTAL FULL", editable: false }, // Tổng hàng
      { field: "totalEQty", headerName: "TOTAL EMPTY", editable: false }, // Tổng rỗng
      { field: "totalFEQty", headerName: "TOTAL", editable: false }, // Tổng
    ],
    [t]
  );

  const fetchData = useCallback(async () => {
    if (!filter.shipKey) {
      showWarning(t("pleaseSelectShip"));
      return;
    }

    try {
      const response = await getContainerInOut(
        filter.direction,
        filter.shipKey,
        filter.operationCode,
        filter.cargoType,
        filter.cjModeCode,
        filter.dMethodOutCode,
        filter.cmStatus,
        filter.fe,
        filter.isoSt,
        filter.pod,
        filter.equipment
      );

      let allData = response?.data?.data;
      if (!Array.isArray(allData)) {
        allData = [];
      }

      setRowData(allData);
      setFullData(response.data.sumCont);
      if (allData.length === 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (error: any) {
      showError(error.response?.data?.message || "Lỗi không xác định");
    }
  }, [filter, mes, t]);

  useEffect(() => {
    if (onSubmit > 0 && activeTabKey === "2") {
      fetchData();
    }
  }, [onSubmit, fetchData, activeTabKey]);

  // safe number conversion
  const safeNum = (v: any) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };

  // Some APIs use operationCode, some use oprCD — pick what's available for labels
  const getOperatorName = (row: any) => {
    return row.operationCode || row.oprCD || row.operator || row.opr || row.cjModeCD || "UNKNOWN";
  };

  // totalItem: filter out aggregated/totals rows — common marker: oprCD === "Tổng" or operationCode startsWith('Total')
  const totalItem = rowData.filter((item) => {
    const name = getOperatorName(item);
    if (typeof name === "string") {
      const normalized = name.trim().toLowerCase();
      if (normalized === "tổng" || normalized.startsWith("total") || normalized.includes("total(")) {
        return false;
      }
    }
    // also keep rows where cjModeCD is not Total(...)
    if (item.cjModeCD && typeof item.cjModeCD === "string") {
      const cm = item.cjModeCD.toLowerCase();
      if (cm.startsWith("total")) return false;
    }
    return true;
  });

  const pinnedBottomRowData = useMemo(() => rowData.filter((row) => {
    const name = getOperatorName(row);
    return typeof name === "string" && (name.trim().toLowerCase() === "tổng" || name.trim().toLowerCase() === "grand total" || name.toLowerCase().includes("grand"));
  }), [rowData]);

  // Define the list of keys we'll use for the stacked bars (both full and empty in/out)
  const STACK_KEYS = [
    // Inbound Full
    "_20fi",
    "_40fi_dc",
    "_40fi_hc",
    "_45fi",
    // Inbound Empty
    "_20ei",
    "_40ei_dc",
    "_40ei_hc",
    "_45ei",
    // Outbound Full
    "_20fo",
    "_40fo_dc",
    "_40fo_hc",
    "_45fo",
    // Outbound Empty
    "_20eo",
    "_40eo_dc",
    "_40eo_hc",
    "_45eo",
    // Refs (if available)
    "_20firef",
    "_40firef",
  ];

  // Map each operator to chart row: { name: 'ONE', _20fi: 2, ... }
  const chartData = totalItem.map((row) => {
    const base: any = { name: String(getOperatorName(row)) };

    STACK_KEYS.forEach((k) => {
      base[k] = safeNum(row[k]);
    });

    // also include a computed total (sum of the stack keys) for convenience
    base.total = STACK_KEYS.reduce((acc, k) => acc + (safeNum(row[k]) || 0), 0);

    return base;
  });

  // If chartData is empty but pinnedBottomRowData contains totals per size, we can build a single-bar chart from totals
  const fallbackTotalsFromPinned = pinnedBottomRowData.length > 0 ? (() => {
    // reduce pinned rows to a single totals object like earlier logic
    const tRow = pinnedBottomRowData[0]; // if API returns single totals row
    const base: any = { name: "TOTAL" };
    STACK_KEYS.forEach((k) => {
      base[k] = safeNum(tRow[k]);
    });
    base.total = STACK_KEYS.reduce((acc, k) => acc + (safeNum(tRow[k]) || 0), 0);
    return [base];
  })() : [];

  const finalChartData = chartData.length > 0 ? chartData : fallbackTotalsFromPinned;

  // Colors for stacks (reliable set of hex)
  const STACK_COLORS: Record<string, string> = {
    _20fi: "#1f77b4",
    _40fi_dc: "#ff7f0e",
    _40fi_hc: "#2ca02c",
    _45fi: "#d62728",
    _20ei: "#9467bd",
    _40ei_dc: "#8c564b",
    _40ei_hc: "#e377c2",
    _45ei: "#7f7f7f",
    _20fo: "#bcbd22",
    _40fo_dc: "#17becf",
    _40fo_hc: "#aec7e8",
    _45fo: "#ffbb78",
    _20eo: "#98df8a",
    _40eo_dc: "#c5b0d5",
    _40eo_hc: "#ff9896",
    _45eo: "#c49c94",
    _20firef: "#f7b6d2",
    _40firef: "#dbdb8d",
  };

  // Build grand total pie data: sum per operator (use finalChartData totals)
  const grandMap: Record<string, number> = {};
  finalChartData.forEach((r: any) => {
    const name = r.name || "UNKNOWN";
    grandMap[name] = (grandMap[name] || 0) + (safeNum(r.total) || 0);
  });

  const grandPieData = Object.entries(grandMap)
    .map(([name, value]) => ({ name, value }))
    .filter((d) => d.value > 0);

  // Fallback: if grandPieData is empty but pinnedBottomRowData has a GRAND TOTAL row, build single slice
  if (grandPieData.length === 0 && pinnedBottomRowData.length > 0) {
    const pinned = pinnedBottomRowData[0];
    const pinnedTotal = STACK_KEYS.reduce((acc, k) => acc + safeNum(pinned[k]), 0);
    if (pinnedTotal > 0) {
      grandPieData.push({ name: "GRAND TOTAL", value: pinnedTotal });
    }
  }

  // Renderers
  const renderStackedChart = () => (
    <div style={{ width: "100%", height: 420 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={finalChartData} margin={{ top: 20, right: 30, left: 0, bottom: 50 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" angle={-25} textAnchor="end" interval={0} height={60} />
          <YAxis />
          <Tooltip />
          <Legend verticalAlign="top" />
          {/* render Bars in the order of STACK_KEYS */}
          {STACK_KEYS.map((key) => (
            <Bar
              key={key}
              dataKey={key}
              stackId="a"
              name={key.replace(/^_/, "")}
              fill={STACK_COLORS[key] || "#8884d8"}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
      <h4 style={{ textAlign: "center", marginTop: 8 }}>Stacked: Tổng và chi tiết loại container theo hãng</h4>
    </div>
  );

  const COLORS_FOR_PIE = [
    "#8884d8",
    "#82ca9d",
    "#ffc658",
    "#ff8042",
    "#8dd1e1",
    "#a4de6c",
    "#d88484",
    "#20B2AA",
    "#FF69B4",
    "#9370DB",
    "#6B8E23",
    "#4682B4",
  ];

  const renderGrandPieChart = () => (
    <div style={{ width: "100%", height: 350 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            dataKey="value"
            data={grandPieData}
            cx="50%"
            cy="50%"
            outerRadius={110}
            label={(entry) => `${entry.name}: ${entry.value}`}
          >
            {grandPieData.map((entry: any, idx: number) => (
              <Cell key={`cell-${idx}`} fill={COLORS_FOR_PIE[idx % COLORS_FOR_PIE.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
      <h4 style={{ textAlign: "center", marginTop: 8 }}>Grand Total — Tỉ lệ theo hãng</h4>
    </div>
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) return null;

  return (
    <>
      {toggleViewMode === "chart" && Array.isArray(rowData) && rowData.length > 0 ? (
        <div style={{ position: "relative", display: "flex", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 700px", minWidth: 320 }}>
            {renderStackedChart()}
          </div>

          <div style={{ width: 360, minWidth: 300 }}>
            {renderGrandPieChart()}
          </div>
        </div>
      ) : toggleViewMode === "doc" ? (
        <>
          <AgGridComponent
            rowData={totalItem}
            columnDefs={columnDefs}
            maxRowsVisible={15}
            columnFlex={0}
            gridRef={gridRef}
            showSearch={true}
            pinnedBottomRowData={pinnedBottomRowData}
          />
          <ContReport fullData={fullData} hiddenItems={["20r", "40r", "45r"]} />
        </>
      ) : null}

      <div className="toggle-button-container">
        <div className="toggle-button gd">
          <div className="btn btn-rect" id="custom-switch">
            <input
              onClick={() => {
                const newMode = toggleViewMode === "chart" ? "doc" : "chart";
                setToggleViewMode(newMode);
              }}
              type="checkbox"
              className="checkbox"
            />
            <div className="knob">
              <span>{toggleViewMode === "chart" ? <FaChartBar color="white" /> : <GrDocumentText color="white" />}</span>
            </div>
            <div className="btn-bg" />
          </div>
        </div>
      </div>
    </>
  );
}

export default Total;
