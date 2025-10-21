/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getContainerThroughputReportPort } from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Row } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { FaChartBar } from "react-icons/fa";
import { GrDocumentText } from "react-icons/gr";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface TotalProps {
  filter?: {
    fromDate: string;
    toDate: string;
    cntrClass: string;
    shipKey: string;
    berthNo: string;
    oprCD: string;
    cargoType: string;
    isLocal: string;
    status: string;
    isoSztp: string;
  };
  count?: number;
}

type BarChartData = {
  name: string;
  f20: number;
  f40: number;
  e20: number;
  e40: number;
  total20?: number;
  total40?: number;
};

type PieChartData = {
  name: string;
  value: number;
  fill: string;
};

const toNumberSafe = (v: any) => {
  if (v === null || v === undefined) return 0;
  const s = String(v).replace(/[^\d\-.eE]/g, "");
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
};

const formatNumberReadable = (n: number | undefined | null) => {
  if (n === undefined || n === null) return "0";
  const abs = Math.abs(n);
  if (abs >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (abs >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (abs >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return Number(n).toLocaleString();
};

const Total: React.FC<TotalProps> = ({ filter, count }) => {
  const t = useTranslations("ContainerThroughputReportPortTotal");
  const mes = useTranslations("HandleNotion");
  const [toggleViewMode, setToggleViewMode] = useState("doc");
  const [rowData, setRowData] = useState<any[]>([]);
  const [dischargePieData, setDischargePieData] = useState<PieChartData[]>([]);
  const [dischargeBarData, setDischargeBarData] = useState<BarChartData[]>([]);
  const [loadingPieData, setLoadingPieData] = useState<PieChartData[]>([]);
  const [loadingBarData, setLoadingBarData] = useState<BarChartData[]>([]);
  const [pinnedBottomRowData, setPinnedBottomRowData] = useState<any[]>([]);
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs = [
    { headerName: t("vessel"), field: "vsl" },
    { headerName: t("voy"), field: "voy" },
    {
      headerName: t("arr"),
      field: "berthDate",
      valueFormatter: (params: any) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : "";
      },
    },
    {
      headerName: t("dep"),
      field: "departed",
      valueFormatter: (params: any) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : "";
      },
    },
    { headerName: t("berth"), field: "berth" },
    // ... (giữ các column Discharge/Loading như trước)
    {
      headerName: t("Discharge"),
      children: [
        {
          headerName: t("VSL-CY"),
          children: [
            { headerName: "20'", children: [{ headerName: "LD", field: "ds_cy_2f" }, { headerName: "MT", field: "ds_cy_2e" }] },
            { headerName: "40'", children: [{ headerName: "LD", field: "ds_cy_4f" }, { headerName: "MT", field: "ds_cy_4e" }] },
          ],
        },
        {
          headerName: t("SHIPSIDE"),
          children: [
            { headerName: "20'", children: [{ headerName: "LD", field: "ds_ss_2f" }, { headerName: "MT", field: "ds_ss_2e" }] },
            { headerName: "40'", children: [{ headerName: "LD", field: "ds_ss_4f" }, { headerName: "MT", field: "ds_ss_4e" }] },
          ],
        },
        {
          headerName: t("Total"),
          children: [
            { headerName: "unit", field: "ds_unit" },
            { headerName: "Teu", field: "ds_teu" },
            { headerName: "Ton", field: "ds_ton" },
          ],
        },
      ],
    },
    {
      headerName: t("Loading"),
      children: [
        {
          headerName: t("VSL-CY"),
          children: [
            { headerName: "20'", children: [{ headerName: "LD", field: "ld_cy_2f" }, { headerName: "MT", field: "ld_cy_2e" }] },
            { headerName: "40'", children: [{ headerName: "LD", field: "ld_cy_4f" }, { headerName: "MT", field: "ld_cy_4e" }] },
          ],
        },
        {
          headerName: t("SHIPSIDE"),
          children: [
            { headerName: "20'", children: [{ headerName: "LD", field: "ld_ss_2f" }, { headerName: "MT", field: "ld_ss_2e" }] },
            { headerName: "40'", children: [{ headerName: "LD", field: "ld_ss_4f" }, { headerName: "MT", field: "ld_ss_4e" }] },
          ],
        },
        {
          headerName: t("Total"),
          children: [
            { headerName: "unit", field: "ld_unit" },
            { headerName: "Teu", field: "ld_teu" },
            { headerName: "Ton", field: "ld_ton" },
          ],
        },
      ],
    },
  ];

  const convertBarChartData = (data: any, mode: "ds" | "ld") => {
    if (!data) return [];
    const get = (k: string) => toNumberSafe(data[k]);
    const items: BarChartData[] = [
      {
        name: "VSL-CY",
        f20: get(`${mode}_cy_2f`),
        f40: get(`${mode}_cy_4f`),
        e20: get(`${mode}_cy_2e`),
        e40: get(`${mode}_cy_4e`),
      },
      {
        name: "SHIPSIDE",
        f20: get(`${mode}_ss_2f`),
        f40: get(`${mode}_ss_4f`),
        e20: get(`${mode}_ss_2e`),
        e40: get(`${mode}_ss_4e`),
      },
    ];

    return items.map((it) => ({
      ...it,
      total20: (it.f20 || 0) + (it.e20 || 0),
      total40: (it.f40 || 0) + (it.e40 || 0),
    }));
  };

  const convertPieChartData = (data: any, mode: "ds" | "ld") => {
    if (!data) return [];
    return [
      { name: "UNIT", value: toNumberSafe(data[`${mode}_unit`]), fill: "url(#gradient_unit)" },
      { name: "TEU", value: toNumberSafe(data[`${mode}_teu`]), fill: "url(#gradient_teu)" },
      { name: "TON", value: toNumberSafe(data[`${mode}_ton`]), fill: "url(#gradient_ton)" },
    ];
  };

  const fetchData = React.useCallback(async () => {
    if (!filter) {
      showWarning(mes("nofind"));
      return;
    }

    if (!filter.fromDate && !filter.toDate) {
      return showWarning(mes("warning.selectDate"));
    }

    try {
      const response = await getContainerThroughputReportPort(
        filter.fromDate,
        filter.toDate,
        filter.oprCD,
        filter.berthNo,
        filter.cargoType,
        filter.isLocal,
        filter.status,
        filter.isoSztp,
        filter.cntrClass,
        filter.shipKey
      );

      const allData = response.data || [];

      // Compute totals safely
      const total = allData.reduce(
        (acc: any, cur: any) => {
          // use toNumberSafe for totals
          acc.ds_unit += toNumberSafe(cur.ds_unit);
          acc.ds_teu += toNumberSafe(cur.ds_teu);
          acc.ds_ton += toNumberSafe(cur.ds_ton);

          acc.ld_unit += toNumberSafe(cur.ld_unit);
          acc.ld_teu += toNumberSafe(cur.ld_teu);
          acc.ld_ton += toNumberSafe(cur.ld_ton);

          // CY + SHIPSIDE keys
          [
            "ds_cy_2f", "ds_cy_4f", "ds_cy_2e", "ds_cy_4e",
            "ds_ss_2f", "ds_ss_4f", "ds_ss_2e", "ds_ss_4e",
            "ld_cy_2f", "ld_cy_4f", "ld_cy_2e", "ld_cy_4e",
            "ld_ss_2f", "ld_ss_4f", "ld_ss_2e", "ld_ss_4e",
          ].forEach((key) => {
            acc[key] += toNumberSafe(cur[key]);
          });

          return acc;
        },
        {
          ds_unit: 0,
          ds_teu: 0,
          ds_ton: 0,
          ld_unit: 0,
          ld_teu: 0,
          ld_ton: 0,
          ds_cy_2f: 0,
          ds_cy_4f: 0,
          ds_cy_2e: 0,
          ds_cy_4e: 0,
          ds_ss_2f: 0,
          ds_ss_4f: 0,
          ds_ss_2e: 0,
          ds_ss_4e: 0,
          ld_cy_2f: 0,
          ld_cy_4f: 0,
          ld_cy_2e: 0,
          ld_cy_4e: 0,
          ld_ss_2f: 0,
          ld_ss_4f: 0,
          ld_ss_2e: 0,
          ld_ss_4e: 0,
        }
      );

      setRowData(allData || []);

      // create total row and pin it
      const totalRow = {
        vsl: "TỔNG",
        voy: "",
        berthDate: "",
        departed: "",
        berth: "",
        // totals (ensure numbers)
        ...total,
      };
      setPinnedBottomRowData([totalRow]);

      // Set chart data (convert from total)
      setDischargePieData(convertPieChartData(total, "ds"));
      setDischargeBarData(convertBarChartData(total, "ds"));
      setLoadingPieData(convertPieChartData(total, "ld"));
      setLoadingBarData(convertBarChartData(total, "ld"));

      showSuccess(mes("successs"));
    } catch (error: any) {
      console.error("Lỗi khi fetch dữ liệu:", error);
      showError(mes("error.serverInfor"));
    }
  }, [filter]);

  useEffect(() => {
    if (count ? count > 1 : "") {
      fetchData();
    }
  }, [count, fetchData, filter]);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  return (
    <>
      {toggleViewMode === "chart" ? (
        <Row gutter={16}>
          <Col span={12}>
            <div style={{ position: "relative" }}>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <defs>
                    <linearGradient id="gradient_unit" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#8884d8" />
                      <stop offset="100%" stopColor="#4A90E2" />
                    </linearGradient>
                    <linearGradient id="gradient_teu" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#82ca9d" />
                      <stop offset="100%" stopColor="#3AB795" />
                    </linearGradient>
                    <linearGradient id="gradient_ton" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#ffc658" />
                      <stop offset="100%" stopColor="#FFA500" />
                    </linearGradient>
                  </defs>
                  <Pie dataKey="value" data={dischargePieData} cx="50%" cy="50%" outerRadius={90} label />
                  <Tooltip formatter={(v) => formatNumberReadable(Number(v))} />
                  <Legend verticalAlign="bottom" />
                </PieChart>
              </ResponsiveContainer>
              <h4 style={{ textAlign: "center" }}>Discharge - Tổng</h4>

              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dischargeBarData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(v) => formatNumberReadable(Number(v))} />
                  <Tooltip formatter={(value) => formatNumberReadable(Number(value))} />
                  <Legend />
                  <Bar dataKey="f20" fill="#8884d8" />
                  <Bar dataKey="f40" fill="#82ca9d" />
                  <Bar dataKey="e20" fill="#ffc658" />
                  <Bar dataKey="e40" fill="#ff8042" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Col>

          <Col span={12}>
            <div style={{ position: "relative" }}>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <defs>
                    <linearGradient id="gradient_unit" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#8884d8" />
                      <stop offset="100%" stopColor="#4A90E2" />
                    </linearGradient>
                    <linearGradient id="gradient_teu" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#82ca9d" />
                      <stop offset="100%" stopColor="#3AB795" />
                    </linearGradient>
                    <linearGradient id="gradient_ton" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#ffc658" />
                      <stop offset="100%" stopColor="#FFA500" />
                    </linearGradient>
                  </defs>
                  <Pie dataKey="value" data={loadingPieData} cx="50%" cy="50%" outerRadius={90} label />
                  <Tooltip formatter={(v) => formatNumberReadable(Number(v))} />
                  <Legend verticalAlign="bottom" />
                </PieChart>
              </ResponsiveContainer>
              <h4 style={{ textAlign: "center" }}>Loading - Tổng</h4>

              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={loadingBarData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(v) => formatNumberReadable(Number(v))} />
                  <Tooltip formatter={(value) => formatNumberReadable(Number(value))} />
                  <Legend />
                  <Bar dataKey="f20" fill="#8884d8" />
                  <Bar dataKey="f40" fill="#82ca9d" />
                  <Bar dataKey="e20" fill="#ffc658" />
                  <Bar dataKey="e40" fill="#ff8042" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Col>
        </Row>
      ) : toggleViewMode === "doc" ? (
        <AgGridComponent
          rowData={rowData}
          columnDefs={columnDefs}
          maxRowsVisible={16}
          columnFlex={0}
          gridRef={React.createRef()}
          headerHeight={36}
          pinnedBottomRowData={pinnedBottomRowData}
          getRowStyle={(params: any) => {
            if (params.node.rowPinned) {
              return {
                color: "red",
                fontWeight: "bold",
                fontSize: "15px",
                backgroundImage: "url('/assets/image/bg.png')",
              };
            }
            return "";
          }}
          showSearch={false}
          inputSearchProps={{
            id: "filter-text-box",
            placeholder: "Tìm kiếm...",
            onInput: onFilterTextBoxChanged,
          }}
        />
      ) : null}

      {/* ToggleButton */}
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
            <div className="btn-bg"></div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Total;
