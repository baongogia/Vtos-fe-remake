/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { CellStyle, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Input } from "antd";
import { FileExcelOutlined } from "@ant-design/icons";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineSearch } from "react-icons/ai";
import {
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LabelList,
} from "recharts";
import "./index.scss";

interface KPICard {
  title: string;
  value: number;
  unit: string;
  change: number;
  previousPeriod: number;
  samePeriod: number;
}

interface DonutData {
  name: string;
  value: number;
  fill: string;
}

interface ChartData {
  period: string;
  waterway: number;
  road: number;
  exportCargo: number;
  importCargo: number;
}

interface TableRow {
  category: string;
  road20: number;
  road40: number;
  roadTeu: number;
  waterway20: number;
  waterway40: number;
  waterwayTeu: number;
  totalTeu: number;
}

function SanLuongXepDoPage() {
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [kpiData, setKpiData] = useState<KPICard[]>([]);
  const [outerRingData, setOuterRingData] = useState<DonutData[]>([]);
  const [innerRingData, setInnerRingData] = useState<DonutData[]>([]);
  const [chartData1, setChartData1] = useState<ChartData[]>([]);
  const [chartData2, setChartData2] = useState<ChartData[]>([]);
  const [tableData, setTableData] = useState<TableRow[]>([]);
  const [waterRoadRatio, setWaterRoadRatio] = useState<number>(0);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Initialize mock data
  useEffect(() => {
    if (isClient) {
      // KPI Cards Data
      const mockKpiData: KPICard[] = [
        {
          title: "Tổng sản lượng",
          value: 124390,
          unit: "Teu",
          change: 20.44,
          previousPeriod: 2123,
          samePeriod: 2123,
        },
        {
          title: "SL đường bộ",
          value: 4663,
          unit: "Teu",
          change: 20.44,
          previousPeriod: 2123,
          samePeriod: 2123,
        },
        {
          title: "SL đường thuỷ",
          value: 119727,
          unit: "Teu",
          change: 20.44,
          previousPeriod: 2123,
          samePeriod: 2123,
        },
        {
          title: "SL Hàng nhập",
          value: 119727,
          unit: "Teu",
          change: 20.44,
          previousPeriod: 2123,
          samePeriod: 2123,
        },
        {
          title: "SL Hàng Xuất",
          value: 119727,
          unit: "Teu",
          change: 20.44,
          previousPeriod: 2123,
          samePeriod: 2123,
        },
      ];
      setKpiData(mockKpiData);

      // Donut Chart - Outer Ring Data
      const mockOuterRing: DonutData[] = [
        { name: "Cont 20'", value: 7672, fill: "#5DC9EF" },
        { name: "Hàng xuất", value: 24328, fill: "#5DC9EF" },
        { name: "Cont 40'", value: 16566, fill: "#5DC9EF" },
        { name: "Đường thủy", value: 69425, fill: "#5DC9EF" },
        { name: "Hàng nhập", value: 45051, fill: "#5DC9EF" },
        { name: "Cont 20'", value: 11451, fill: "#5DC9EF" },
      ];
      setOuterRingData(mockOuterRing);

      // Donut Chart - Inner Ring Data
      const mockInnerRing: DonutData[] = [
        { name: "Đường bộ", value: 5768, fill: "#2e7d32" },
        { name: "Đường thủy", value: 119727 - 5768, fill: "#5DC9EF" },
      ];
      setInnerRingData(mockInnerRing);

      // Chart Data 1: Sản lượng theo phương án
      const mockChartData1: ChartData[] = [
        {
          period: "T12",
          waterway: 23,
          road: 18,
          exportCargo: 0,
          importCargo: 0,
        },
        {
          period: "T01",
          waterway: 42,
          road: 22,
          exportCargo: 0,
          importCargo: 0,
        },
        {
          period: "T02",
          waterway: 35,
          road: 26,
          exportCargo: 0,
          importCargo: 0,
        },
        {
          period: "T03",
          waterway: 27,
          road: 22,
          exportCargo: 0,
          importCargo: 0,
        },
        {
          period: "T04",
          waterway: 43,
          road: 38,
          exportCargo: 0,
          importCargo: 0,
        },
        {
          period: "T05",
          waterway: 22,
          road: 12,
          exportCargo: 0,
          importCargo: 0,
        },
      ];
      setChartData1(mockChartData1);

      // Chart Data 2: Sản lượng theo loại nhập xuất
      const mockChartData2: ChartData[] = [
        {
          period: "T12",
          waterway: 0,
          road: 0,
          exportCargo: 35,
          importCargo: 25,
        },
        {
          period: "T01",
          waterway: 0,
          road: 0,
          exportCargo: 50,
          importCargo: 40,
        },
        {
          period: "T02",
          waterway: 0,
          road: 0,
          exportCargo: 28,
          importCargo: 18,
        },
        {
          period: "T03",
          waterway: 0,
          road: 0,
          exportCargo: 39,
          importCargo: 29,
        },
        {
          period: "T04",
          waterway: 0,
          road: 0,
          exportCargo: 41,
          importCargo: 31,
        },
        {
          period: "T05",
          waterway: 0,
          road: 0,
          exportCargo: 33,
          importCargo: 23,
        },
      ];
      setChartData2(mockChartData2);

      // Table Data
      const mockTableData: TableRow[] = [
        {
          category: "Hàng nhập",
          road20: 41,
          road40: 960,
          roadTeu: 1961,
          waterway20: 7672,
          waterway40: 16656,
          waterwayTeu: 40984,
          totalTeu: 42945,
        },
        {
          category: "Hàng xuất",
          road20: 624,
          road40: 1039,
          roadTeu: 2702,
          waterway20: 11451,
          waterway40: 33646,
          waterwayTeu: 78743,
          totalTeu: 81445,
        },
        {
          category: "Tổng cộng",
          road20: 665,
          road40: 1999,
          roadTeu: 4663,
          waterway20: 19123,
          waterway40: 50302,
          waterwayTeu: 119727,
          totalTeu: 124390,
        },
      ];
      setTableData(mockTableData);

      // Calculate ratio
      setWaterRoadRatio(96.3);
    }
  }, [isClient]);

  // Generate ticks for custom left TEU axis
  const generateNiceTicks = useCallback(
    (values: number[], steps = 4): number[] => {
      const maxValue = Math.max(0, ...values);
      if (maxValue === 0) return [0];
      // round up to a nice number
      const magnitude = Math.pow(
        10,
        Math.max(0, Math.floor(Math.log10(maxValue)))
      );
      const normalized = Math.ceil(maxValue / magnitude);
      const niceNormalized = normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
      const niceMax = niceNormalized * magnitude;
      const step = niceMax / steps;
      const ticks: number[] = [];
      for (let i = 0; i <= steps; i++) {
        ticks.push(Math.round(i * step));
      }
      return ticks;
    },
    []
  );

  const ticksChart1 = useMemo(() => {
    return generateNiceTicks(chartData1.map((d) => d.waterway));
  }, [chartData1, generateNiceTicks]);

  const ticksChart2 = useMemo(() => {
    return generateNiceTicks(chartData2.map((d) => d.exportCargo));
  }, [chartData2, generateNiceTicks]);

  // Custom SVG label with rounded background for line values
  const createRoundedLabel = useCallback(
    (bgColor: string, textColor = "#fff") => {
      const LabelWithBg = (props: any) => {
        const { x, y, value } = props;
        if (x == null || y == null || value == null) return null;
        const label = Number(value).toLocaleString("vi-VN");
        const paddingX = 6;
        const paddingY = 4;
        const charWidth = 7; // approximate character width
        const textWidth = label.length * charWidth;
        const width = textWidth + paddingX * 2;
        const height = 12 + paddingY * 2;
        const rectX = x - width / 2;
        const rectY = y - height - 8; // place above the point
        return (
          <g>
            <rect
              x={rectX}
              y={rectY}
              width={width}
              height={height}
              rx={6}
              ry={6}
              fill={bgColor}
              stroke="#ffffff"
              strokeWidth={1.2}
              opacity={0.95}
            />
            <text
              x={x}
              y={rectY + height / 2}
              fill={textColor}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={12}
              fontWeight="700"
            >
              {label}
            </text>
          </g>
        );
      };
      (LabelWithBg as any).displayName = "LabelWithBg";
      return LabelWithBg;
    },
    []
  );

  const onFilterTextBoxChanged = useCallback(() => {
    const searchValue =
      (document.getElementById("filter-text-box") as HTMLInputElement)?.value ||
      "";
    if (gridRef.current) {
      gridRef.current.api.setGridOption("quickFilterText", searchValue);
    }
  }, []);

  // Column definitions for AgGrid
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: "Loại",
        field: "category",
        width: 150,
        pinned: "left",
        cellStyle: { fontWeight: "bold" },
      },
      {
        headerName: "Đường bộ",
        children: [
          {
            headerName: "20'",
            field: "road20",
            width: 100,
            valueFormatter: (params: any) =>
              params.value ? params.value.toLocaleString("vi-VN") : "",
          },
          {
            headerName: "40'",
            field: "road40",
            width: 100,
            valueFormatter: (params: any) =>
              params.value ? params.value.toLocaleString("vi-VN") : "",
          },
          {
            headerName: "Teu",
            field: "roadTeu",
            width: 120,
            valueFormatter: (params: any) =>
              params.value ? params.value.toLocaleString("vi-VN") : "",
            cellStyle: (params: any): CellStyle => {
              if (params.data?.category === "Tổng cộng") {
                return { fontWeight: "bold", backgroundColor: "#f0f0f0" };
              }
              return { fontWeight: "normal" };
            },
          },
        ],
      },
      {
        headerName: "Đường thuỷ",
        children: [
          {
            headerName: "20'",
            field: "waterway20",
            width: 100,
            valueFormatter: (params: any) =>
              params.value ? params.value.toLocaleString("vi-VN") : "",
          },
          {
            headerName: "40'",
            field: "waterway40",
            width: 100,
            valueFormatter: (params: any) =>
              params.value ? params.value.toLocaleString("vi-VN") : "",
          },
          {
            headerName: "Teu",
            field: "waterwayTeu",
            width: 120,
            valueFormatter: (params: any) =>
              params.value ? params.value.toLocaleString("vi-VN") : "",
            cellStyle: (params: any): CellStyle => {
              if (params.data?.category === "Tổng cộng") {
                return { fontWeight: "bold", backgroundColor: "#f0f0f0" };
              }
              return { fontWeight: "normal" };
            },
          },
        ],
      },
      {
        headerName: "Tổng (Teu)",
        field: "totalTeu",
        width: 150,
        valueFormatter: (params: any) =>
          params.value ? params.value.toLocaleString("vi-VN") : "",
        cellStyle: (params: any): CellStyle => {
          if (params.data?.category === "Tổng cộng") {
            return { fontWeight: "bold", backgroundColor: "#f0f0f0" };
          }
          return { fontWeight: "normal" };
        },
      },
    ],
    []
  );

  // Colors for donut chart
  const OUTER_RING_COLORS = [
    "#5DC9EF",
    "#4ab8d8",
    "#3a9bc7",
    "#2a8ab6",
    "#1a79a5",
    "#0d6894",
  ];
  const INNER_RING_COLORS = ["#2e7d32", "#5DC9EF"];

  if (!isClient) {
    return null;
  }

  return (
    <div className="san-luong-xep-do-container">
      {/* Main Content Section */}
      <LayoutContent
        layoutType={2}
        option={{ sizeAdjust: [5, 5] }}
        content1={
          <div className="left-section">
            {/* KPI Cards Section */}
            <div className="kpi-cards-section">
              {kpiData.map((kpi, index) => (
                <div className="kpi-card" key={index}>
                  <div className="kpi-content">
                    <div className="kpi-info">
                      <h3 className="kpi-title">{kpi.title}</h3>
                      <div className="kpi-value">
                        {kpi.value.toLocaleString("vi-VN")} {kpi.unit}
                      </div>
                      <div className="kpi-change positive">
                        <span className="change-icon">▲</span>
                        <span>{kpi.change.toFixed(2)}%</span>
                      </div>
                      <div className="kpi-comparison">
                        <div className="comparison-item">
                          <span className="comparison-label">Kỳ trước:</span>
                          <span className="comparison-value">
                            {kpi.previousPeriod.toLocaleString("vi-VN")}{" "}
                            {kpi.unit}
                          </span>
                        </div>
                        <div className="comparison-item">
                          <span className="comparison-label">Cùng kỳ:</span>
                          <span className="comparison-value">
                            {kpi.samePeriod.toLocaleString("vi-VN")} {kpi.unit}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="kpi-icon">
                      <div className="icon-circle"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Donut Chart Section */}
            <div className="donut-chart-section">
              <h3 className="chart-title">Sản lượng vận chuyển vòng ngoài</h3>
              <ResponsiveContainer width="100%" height={420}>
                <PieChart>
                  <Pie
                    data={outerRingData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={140}
                    innerRadius={100}
                    label={({ name, value }) =>
                      `${name}: ${value.toLocaleString("vi-VN")}`
                    }
                  >
                    {outerRingData.map((entry, index) => (
                      <Cell
                        key={`outer-${index}`}
                        fill={
                          OUTER_RING_COLORS[index % OUTER_RING_COLORS.length]
                        }
                      />
                    ))}
                  </Pie>
                  <Pie
                    data={innerRingData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    innerRadius={0}
                    label={({
                      cx,
                      cy,
                      midAngle,
                      innerRadius,
                      outerRadius,
                      value,
                    }) => {
                      const RADIAN = Math.PI / 180;
                      const radius =
                        innerRadius + (outerRadius - innerRadius) * 0.5;
                      const x = cx + radius * Math.cos(-midAngle * RADIAN);
                      const y = cy + radius * Math.sin(-midAngle * RADIAN);
                      return (
                        <text
                          x={x}
                          y={y}
                          fill="white"
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={14}
                          fontWeight="bold"
                        >
                          {value.toLocaleString("vi-VN")}
                        </text>
                      );
                    }}
                  >
                    {innerRingData.map((entry, index) => (
                      <Cell
                        key={`inner-${index}`}
                        fill={
                          INNER_RING_COLORS[index % INNER_RING_COLORS.length]
                        }
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any) => value.toLocaleString("vi-VN")}
                  />
                  <Legend
                    formatter={(value) => value}
                    wrapperStyle={{ paddingTop: "20px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-legend">
                <div className="legend-item">
                  <span
                    className="legend-color"
                    style={{ backgroundColor: "#2e7d32" }}
                  ></span>
                  <span>Đường bộ</span>
                </div>
                <div className="legend-item">
                  <span
                    className="legend-color"
                    style={{ backgroundColor: "#5DC9EF" }}
                  ></span>
                  <span>Đường thủy</span>
                </div>
              </div>
            </div>

            {/* Table Section */}
            <div className="table-section">
              <div className="table-header">
                <div className="ratio-display">
                  Tỷ lệ Thuỷ/Bộ : {waterRoadRatio.toFixed(1)}%
                </div>
              </div>
              <div className="table-controls">
                <div className="search-filter-row">
                  <div className="search-container">
                    <Input
                      id="filter-text-box"
                      placeholder="TÌM KIẾM"
                      prefix={<AiOutlineSearch style={{ color: "#999" }} />}
                      onChange={onFilterTextBoxChanged}
                      style={{
                        width: "100%",
                        height: "36px",
                        borderRadius: "4px",
                      }}
                    />
                  </div>
                  <div className="export-button-container">
                    <Button
                      type="primary"
                      icon={<FileExcelOutlined />}
                      style={{
                        backgroundColor: "#5DC9EF",
                        borderColor: "#5DC9EF",
                        height: "36px",
                        borderRadius: "4px",
                      }}
                    >
                      Xuất Excel
                    </Button>
                  </div>
                </div>
              </div>

              {/* AgGrid Table */}
              <div className="table-container">
                <AgGridComponent
                  rowData={tableData}
                  columnDefs={columnDefs}
                  gridRef={gridRef}
                  maxRowsVisible={12}
                  columnFlex={0}
                  showSearch={false}
                  showExportExcel={false}
                />
              </div>

              {/* Footer */}
              <div className="table-footer"></div>
            </div>
          </div>
        }
        content2={
          <div className="charts-section">
            {/* Chart 1: Sản lượng theo phương án */}
            <div className="chart-container">
              <h3 className="chart-title">Sản lượng theo phương án</h3>
              <ResponsiveContainer width="100%" height={400}>
                <ComposedChart
                  data={chartData1}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis
                    yAxisId="left"
                    ticks={ticksChart1}
                    domain={[0, ticksChart1[ticksChart1.length - 1] || 0]}
                    axisLine={{ stroke: "#e0e0e0" }}
                    tick={{ fill: "#8c8c8c", fontSize: 12 }}
                    label={{ value: "TEU", angle: -90, position: "insideLeft" }}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    label={{ value: "%", angle: 90, position: "insideRight" }}
                    domain={[20, 60]}
                  />
                  <Tooltip />
                  <Legend />
                  <Bar
                    yAxisId="right"
                    dataKey="waterway"
                    fill="#5DC9EF"
                    name="Đường Thuỷ"
                  >
                    <LabelList
                      dataKey="waterway"
                      position="top"
                      style={{
                        fontSize: 12,
                        fill: "#666",
                        fontWeight: "bold",
                      }}
                    />
                  </Bar>
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="road"
                    stroke="#2e7d32"
                    strokeWidth={2}
                    name="Đường bộ"
                    dot={{ fill: "#2e7d32", r: 4 }}
                  >
                    <LabelList content={createRoundedLabel("#2e7d32")} />
                  </Line>
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {/* Chart 2: Sản lượng theo loại nhập xuất */}
            <div className="chart-container" style={{ marginTop: 16 }}>
              <h3 className="chart-title">Sản lượng theo loại nhập xuất</h3>
              <ResponsiveContainer width="100%" height={400}>
                <ComposedChart
                  data={chartData2}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis
                    yAxisId="left"
                    ticks={ticksChart2}
                    domain={[0, ticksChart2[ticksChart2.length - 1] || 0]}
                    axisLine={{ stroke: "#e0e0e0" }}
                    tick={{ fill: "#8c8c8c", fontSize: 12 }}
                    label={{ value: "TEU", angle: -90, position: "insideLeft" }}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    label={{ value: "%", angle: 90, position: "insideRight" }}
                    domain={[20, 60]}
                  />
                  <Tooltip />
                  <Legend />
                  <Bar
                    yAxisId="right"
                    dataKey="exportCargo"
                    fill="#5DC9EF"
                    name="Hàng xuất"
                  >
                    <LabelList
                      dataKey="exportCargo"
                      position="top"
                      style={{
                        fontSize: 12,
                        fill: "#666",
                        fontWeight: "bold",
                      }}
                    />
                  </Bar>
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="importCargo"
                    stroke="#2e7d32"
                    strokeWidth={2}
                    name="Hàng nhập"
                    dot={{ fill: "#2e7d32", r: 4 }}
                  >
                    <LabelList content={createRoundedLabel("#2e7d32")} />
                  </Line>
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        }
      />
    </div>
  );
}

export default SanLuongXepDoPage;
