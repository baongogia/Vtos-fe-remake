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
      { field: "fQty", headerName: "FULL QTY (20/20HC/40/40HC/45)", editable: false }, // Full QTY
      { field: "eQty", headerName: "EMPTY QTY (20/20HC/40/40HC/45)", editable: false }, // Empty QTY
      { field: "totalFQty", headerName: "TOTAL FULL (VAN/TEU)", editable: false }, // Tổng hàng
      { field: "totalEQty", headerName: "TOTAL EMPTY (VAN/TEU)", editable: false }, // Tổng rỗng
      { field: "totalFEQty", headerName: "TOTAL (VAN/TEU)", editable: false }, // Tổng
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

  const safeRowData = Array.isArray(rowData) ? rowData : [];
  // For grid display: filter out TOTAL/GRAND rows for the body, keep totals pinned
  const totalItem = useMemo(() => safeRowData.filter((item) => item?.cjModeCD !== "GRAND TOTAL"), [safeRowData]);

  const pinnedBottomRowData = useMemo(
    () => safeRowData.filter((row) => row?.cjModeCD === "GRAND TOTAL"),
    [safeRowData]
  );

  // ---------- New logic for charts (as requested) ----------
  // Parse fQty/eQty string "4/0/3/0/0" => array of 5 numbers [4,0,3,0,0]
  const parseQtyString = (qtyStr: string | null | undefined) => {
    if (!qtyStr || typeof qtyStr !== "string") return [0, 0, 0, 0, 0];
    const parts = qtyStr.split("/").map((p) => {
      const n = Number(p);
      return Number.isFinite(n) ? n : 0;
    });
    // ensure length 5
    while (parts.length < 5) parts.push(0);
    return parts.slice(0, 5);
  };

  // Extract ship/operator name from operationCode like "Total(ONE)" => "ONE"
  const extractNameFromTotalOperation = (opCode: string | null | undefined) => {
    if (!opCode || typeof opCode !== "string") return null;
    const match = opCode.match(/total\s*\(\s*([^)]+)\s*\)/i);
    if (match && match[1]) return match[1].trim();
    return null;
  };

  // Filter rows where operationCode includes "Total(" (case-insensitive)
  const totalRowsForOperators = useMemo(() => {
    return safeRowData.filter((r) => {
      const op = r?.operationCode;
      return typeof op === "string" && /total\s*\(/i.test(op);
    });
  }, [safeRowData]);

  // Build chart data: for each Total(...) row, produce object:
  // { name: "ONE", f_20: x, f_20hc: y, f_40: z, ..., e_45: w, totalUnits: n }
  const finalChartData = useMemo(() => {
    const data: any[] = [];

    totalRowsForOperators.forEach((row) => {
      const op = row.operationCode as string;
      const name = extractNameFromTotalOperation(op) || op;

      const [f20, f20hc, f40, f40hc, f45] = parseQtyString(row.fQty);
      const [e20, e20hc, e40, e40hc, e45] = parseQtyString(row.eQty);

      const obj: any = {
        name,
        // full
        f_20: f20,
        f_20hc: f20hc,
        f_40: f40,
        f_40hc: f40hc,
        f_45: f45,
        // empty
        e_20: e20,
        e_20hc: e20hc,
        e_40: e40,
        e_40hc: e40hc,
        e_45: e45,
      };

      // compute a total units number for convenience (sum of all 10 parts)
      obj.totalUnits =
        f20 +
        f20hc +
        f40 +
        f40hc +
        f45 +
        e20 +
        e20hc +
        e40 +
        e40hc +
        e45;

      data.push(obj);
    });

    return data;
  }, [totalRowsForOperators]);

  // If no Total(...) rows found, fallback: try to use rows where cjModeCD startsWith("Total(") or use pinned totals row
  const fallbackChartData = useMemo(() => {
    if (finalChartData.length > 0) return finalChartData;

    // try rows where cjModeCD contains 'Total('
    const alt = safeRowData
      .filter((r) => typeof r?.cjModeCD === "string" && /total\s*\(/i.test(r.cjModeCD))
      .map((row) => {
        const nameMatch = (row.cjModeCD as string).match(/total\s*\(\s*([^)]+)\s*\)/i);
        const name = (nameMatch && nameMatch[1]) || "TOTAL";
        const [f20, f20hc, f40, f40hc, f45] = parseQtyString(row.fQty);
        const [e20, e20hc, e40, e40hc, e45] = parseQtyString(row.eQty);
        return {
          name,
          f_20: f20,
          f_20hc: f20hc,
          f_40: f40,
          f_40hc: f40hc,
          f_45: f45,
          e_20: e20,
          e_20hc: e20hc,
          e_40: e40,
          e_40hc: e40hc,
          e_45: e45,
          totalUnits: f20 + f20hc + f40 + f40hc + f45 + e20 + e20hc + e40 + e40hc + e45,
        };
      });

    if (alt.length > 0) return alt;

    // last fallback: try to build from GRAND TOTAL pinned row (single bar)
    if (pinnedBottomRowData.length > 0) {
      const pinned = pinnedBottomRowData[0];
      const [f20, f20hc, f40, f40hc, f45] = parseQtyString(pinned.fQty);
      const [e20, e20hc, e40, e40hc, e45] = parseQtyString(pinned.eQty);
      return [
        {
          name: "GRAND TOTAL",
          f_20: f20,
          f_20hc: f20hc,
          f_40: f40,
          f_40hc: f40hc,
          f_45: f45,
          e_20: e20,
          e_20hc: e20hc,
          e_40: e40,
          e_40hc: e40hc,
          e_45: e45,
          totalUnits: f20 + f20hc + f40 + f40hc + f45 + e20 + e20hc + e40 + e40hc + e45,
        },
      ];
    }

    return [];
  }, [finalChartData, safeRowData, pinnedBottomRowData]);

  // Build pie/donut data: use totalFEQty (fallback totalFQty), parse first part before "/"
  const grandPieData = useMemo(() => {
    const pie: any[] = [];

    // prefer rows that are Total(...) (same source as bar chart pipeline), but for pie we want the operator totals
    const sourceRows = totalRowsForOperators.length > 0 ? totalRowsForOperators : safeRowData.filter((r) => typeof r?.operationCode === "string" && r.operationCode.toLowerCase().includes("total("));

    sourceRows.forEach((row) => {
      const op = row.operationCode as string;
      const name = extractNameFromTotalOperation(op) || op || "UNKNOWN";

      const qtyStr = row.totalFEQty || row.totalFQty || "";
      let unit = 0;
      if (typeof qtyStr === "string") {
        const parts = qtyStr.split("/");
        unit = safeNum(parts[0]);
      } else {
        unit = 0;
      }

      // if no unit and chart data contains totalUnits for the same name, use that fallback
      if (!unit) {
        const found = fallbackChartData.find((d) => String(d.name).toLowerCase() === String(name).toLowerCase());
        if (found) unit = safeNum(found.totalUnits);
      }

      if (unit > 0) {
        pie.push({ name, value: unit });
      }
    });

    // If still empty, try to use fallbackChartData aggregating by name
    if (pie.length === 0 && fallbackChartData.length > 0) {
      fallbackChartData.forEach((d) => {
        pie.push({ name: d.name, value: safeNum(d.totalUnits) });
      });
    }

    return pie;
  }, [totalRowsForOperators, safeRowData, fallbackChartData]);

  // Colors / stack order
  // We want each column to stack: full 5 categories then empty 5 categories (so visual groups)
  const STACK_ORDER = ["f_20", "f_20hc", "f_40", "f_40hc", "f_45", "e_20", "e_20hc", "e_40", "e_40hc", "e_45"];
  const STACK_COLORS: Record<string, string> = {
    f_20: "#1f77b4",
    f_20hc: "#2ca02c",
    f_40: "#ff7f0e",
    f_40hc: "#d62728",
    f_45: "#9467bd",
    e_20: "#8dd1e1",
    e_20hc: "#a4de6c",
    e_40: "#ffc658",
    e_40hc: "#ff8042",
    e_45: "#c49c94",
  };

  // Render stacked bar chart
  const renderStackedChart = () => (
    <div style={{ width: "100%", height: 460 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={fallbackChartData} margin={{ top: 20, right: 30, left: 0, bottom: 80 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" angle={-35} textAnchor="end" interval={0} height={80} />
          <YAxis />
          <Tooltip />
          <Legend />
          {STACK_ORDER.map((key) => (
            <Bar key={key} dataKey={key} stackId="a" name={key.replace(/^./, (s) => (s === "f" ? "F " : "E ") ) + key.replace(/^f_|^e_/, "").toUpperCase()} fill={STACK_COLORS[key] || "#8884d8"} />
          ))}
        </BarChart>
      </ResponsiveContainer>
      <h4 style={{ textAlign: "center", marginTop: 8 }}>Tổng và chi tiết loại container (Full + Empty) theo hãng</h4>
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
    <div style={{ width: "100%", height: 400 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            dataKey="value"
            data={grandPieData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={110}
            label={(entry) => `${entry.name}: ${entry.value}`}
          >
            {grandPieData.map((entry: any, idx: number) => (
              <Cell key={`cell-${idx}`} fill={COLORS_FOR_PIE[idx % COLORS_FOR_PIE.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend layout="vertical" verticalAlign="middle" align="right" />
        </PieChart>
      </ResponsiveContainer>
      <h4 style={{ textAlign: "center", marginTop: 8 }}>Tỉ trọng tổng container theo hãng (unit)</h4>
    </div>
  );

  // ---------------------------------------------------------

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
        <div style={{ position: "relative", display: "flex", gap: 24,flexDirection: "column", alignItems: "center", marginBottom: 16, height: "100%" }}>
          <div style={{ width: "100%", height: "50%" }}>
            {renderStackedChart()}
          </div>

          <div style={{ width: "100%", height: "50%" }}>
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
