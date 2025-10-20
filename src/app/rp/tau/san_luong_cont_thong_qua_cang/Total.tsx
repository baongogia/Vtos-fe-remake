/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getContainerThroughputReportPort } from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Row } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
};

type PieChartData = {
  name: string;
  value: number;
  fill: string;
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
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs = [
    {
      headerName: t("vessel"), //vessel
      field: "vsl",
    }, //Thiết bị
    { headerName: t("voy"), field: "voy" }, //voy
    {
      headerName: t("arr"), field: "berthDate",
      valueFormatter: (params: any) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
      },
    }, //arr
    {
      headerName: t("dep"), field: "departed",
      valueFormatter: (params: any) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
      },
    }, //dep
    { headerName: t("berth"), field: "berth" }, //berth
    {
      headerName: t("Discharge"), //Discharge
      children: [
        {
          headerName: t("VSL-CY"), //VSL-CY
          children: [
            {
              headerName: "20'",
              children: [
                {
                  headerName: "LD",
                  field: "ds_cy_2f",
                },
                {
                  headerName: "MT",
                  field: "ds_cy_2e",
                },
              ],
            },
            {
              headerName: "40'",
              children: [
                {
                  headerName: "LD",
                  field: "ds_cy_4f",
                },
                {
                  headerName: "MT",
                  field: "ds_cy_4e",
                },
              ],
            },
          ],
        },
        {
          headerName: t("SHIPSIDE"), //SHIPSIDE
          children: [
            {
              headerName: "20'",
              children: [
                {
                  headerName: "LD",
                  field: "ds_ss_2f",
                },
                {
                  headerName: "MT",
                  field: "ds_ss_2e",
                },
              ],
            },
            {
              headerName: "40'",
              children: [
                {
                  headerName: "LD",
                  field: "ds_ss_4f",
                },
                {
                  headerName: "MT",
                  field: "ds_ss_4e",
                },
              ],
            },
          ],
        },
        {
          headerName: t("Total"), //Total
          children: [
            {
              headerName: "unit",
              field: "ds_unit",
            },
            {
              headerName: "Teu",
              field: "ds_teu",
            },
            {
              headerName: "Ton",
              field: "ds_ton",
            },
          ],
        },
      ],
    },
    {
      headerName: t("Loading"), //Loading
      children: [
        {
          headerName: t("VSL-CY"), //VSL-CY
          children: [
            {
              headerName: "20'",
              children: [
                {
                  headerName: "LD",
                  field: "ld_cy_2f",
                },
                {
                  headerName: "MT",
                  field: "ld_cy_2e",
                },
              ],
            },
            {
              headerName: "40'",
              children: [
                {
                  headerName: "LD",
                  field: "ld_cy_4f",
                },
                {
                  headerName: "MT",
                  field: "ld_cy_4e",
                },
              ],
            },
          ],
        },
        {
          headerName: t("SHIPSIDE"), //SHIPSIDE
          children: [
            {
              headerName: "20'",
              children: [
                {
                  headerName: "LD",
                  field: "ld_ss_2f",
                },
                {
                  headerName: "MT",
                  field: "ld_ss_2e",
                },
              ],
            },
            {
              headerName: "40'",
              children: [
                {
                  headerName: "LD",
                  field: "ld_ss_4f",
                },
                {
                  headerName: "MT",
                  field: "ld_ss_4e",
                },
              ],
            },
          ],
        },
        {
          headerName: t("Total"), //Total
          children: [
            {
              headerName: "unit",
              field: "ld_unit",
            },
            {
              headerName: "Teu",
              field: "ld_teu",
            },
            {
              headerName: "Ton",
              field: "ld_ton",
            },
          ],
        },
      ],
    },
  ];

  const convertBarChartData = (data: any, mode: "ds" | "ld") => {
    if (!data) return [];
    return [
      {
        name: "VSL-CY",
        f20: data[`${mode}_cy_2f`],
        f40: data[`${mode}_cy_4f`],
        e20: data[`${mode}_cy_2e`],
        e40: data[`${mode}_cy_4e`],
      },
      {
        name: "SHIPSIDE",
        f20: data[`${mode}_ss_2f`],
        f40: data[`${mode}_ss_4f`],
        e20: data[`${mode}_ss_2e`],
        e40: data[`${mode}_ss_4e`],
      },
    ];
  };

  // Chuyển dữ liệu PieChart tổng
  const convertPieChartData = (data: any, mode: "ds" | "ld") => {
    if (!data) return [];
    return [
      {
        name: "UNIT",
        value: data[`${mode}_unit`],
        fill: "url(#gradientF20)",
      },
      {
        name: "TEU",
        value: data[`${mode}_teu`],
        fill: "url(#gradient40DC)",
      },
      {
        name: "TON",
        value: data[`${mode}_ton`],
        fill: "url(#gradient40HC)",
      },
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
      setRowData(allData);

      try {
        // Tính tổng các trường cần thiết
        const total = allData.reduce(
          (acc: any, cur: any) => {
            // Discharge
            acc.ds_unit += cur.ds_unit || 0;
            acc.ds_teu += cur.ds_teu || 0;
            acc.ds_ton += cur.ds_ton || 0;

            // Loading
            acc.ld_unit += cur.ld_unit || 0;
            acc.ld_teu += cur.ld_teu || 0;
            acc.ld_ton += cur.ld_ton || 0;

            // CY + SHIPSIDE
            [
              "ds_cy_2f", "ds_cy_4f", "ds_cy_2e", "ds_cy_4e",
              "ds_ss_2f", "ds_ss_4f", "ds_ss_2e", "ds_ss_4e",
              "ld_cy_2f", "ld_cy_4f", "ld_cy_2e", "ld_cy_4e",
              "ld_ss_2f", "ld_ss_4f", "ld_ss_2e", "ld_ss_4e",
            ].forEach(key => {
              acc[key] += cur[key] || 0;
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

        // Set dữ liệu biểu đồ
        setDischargePieData(convertPieChartData(total, "ds"));
        setDischargeBarData(convertBarChartData(total, "ds"));
        setLoadingPieData(convertPieChartData(total, "ld"));
        setLoadingBarData(convertBarChartData(total, "ld"));

        // const totalRow = { vessel: "TỔNG", ...total };
        // setRowData([...allData, totalRow]);

        showSuccess(mes("successs"));
      } catch (innerError) {
        console.error("Lỗi khi convert dữ liệu:", innerError);
        showError(mes("error.serverInfor"));
      }
    } catch (error: any) {
      console.error("Lỗi khi fetch dữ liệu:", error);
      showError(mes("error.serverInfor"));
    }
  }, [filter]);

  const pinnedBottomRowData = useMemo(() => {
    return rowData.filter((row) => row.vessel === "TỔNG");
  }, [rowData]);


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
              <div style={{ width: "100%" }}>
                <ResponsiveContainer width="100%" height={350}>
                  <PieChart>
                    <defs>
                      <linearGradient
                        id="gradientF20"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#8884d8" />
                        <stop offset="100%" stopColor="#4A90E2" />
                      </linearGradient>
                      <linearGradient
                        id="gradient40DC"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#82ca9d" />
                        <stop offset="100%" stopColor="#3AB795" />
                      </linearGradient>
                      <linearGradient
                        id="gradient40HC"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#ffc658" />
                        <stop offset="100%" stopColor="#FFA500" />
                      </linearGradient>
                      <linearGradient
                        id="gradient45F"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#d88484" />
                        <stop offset="100%" stopColor="#FF4500" />
                      </linearGradient>
                      <linearGradient
                        id="gradient20Ref"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#8dd1e1" />
                        <stop offset="100%" stopColor="#00CED1" />
                      </linearGradient>
                      <linearGradient
                        id="gradient40Ref"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#a4de6c" />
                        <stop offset="100%" stopColor="#32CD32" />
                      </linearGradient>
                    </defs>
                    <Pie
                      dataKey="value"
                      data={dischargePieData}
                      cx="50%"
                      cy="50%"
                      outerRadius={120}
                      stroke="#fff"
                      label
                    />
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
                <h4 style={{ textAlign: "center" }}>Discharge Total</h4>
              </div>
              {/* Chart */}
              <ResponsiveContainer width="100%" height={400}>
                <BarChart
                  data={dischargeBarData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="f20" fill="#8884d8" />
                  <Bar dataKey="f40" fill="#82ca9d" />
                  <Bar dataKey="e20" fill="#ffc658" />
                  <Bar dataKey="e40" fill="#ff8042" />
                </BarChart>
              </ResponsiveContainer>
              <h4 style={{ textAlign: "center" }}>Discharge</h4>
            </div>
          </Col>
          <Col span={12}>
            <div style={{ position: "relative" }}>
              <div style={{ width: "100%" }}>
                <ResponsiveContainer width="100%" height={350}>
                  <PieChart>
                    <defs>
                      <linearGradient
                        id="gradientF20"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#8884d8" />
                        <stop offset="100%" stopColor="#4A90E2" />
                      </linearGradient>
                      <linearGradient
                        id="gradient40DC"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#82ca9d" />
                        <stop offset="100%" stopColor="#3AB795" />
                      </linearGradient>
                      <linearGradient
                        id="gradient40HC"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#ffc658" />
                        <stop offset="100%" stopColor="#FFA500" />
                      </linearGradient>
                      <linearGradient
                        id="gradient45F"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#d88484" />
                        <stop offset="100%" stopColor="#FF4500" />
                      </linearGradient>
                      <linearGradient
                        id="gradient20Ref"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#8dd1e1" />
                        <stop offset="100%" stopColor="#00CED1" />
                      </linearGradient>
                      <linearGradient
                        id="gradient40Ref"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#a4de6c" />
                        <stop offset="100%" stopColor="#32CD32" />
                      </linearGradient>
                    </defs>
                    <Pie
                      dataKey="value"
                      data={loadingPieData}
                      cx="50%"
                      cy="50%"
                      outerRadius={120}
                      fill="#8884d8"
                      stroke="#fff"
                      label
                    ></Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
                <h4 style={{ textAlign: "center" }}>Loading Total</h4>
              </div>
              {/* Chart */}
              <ResponsiveContainer width="100%" height={400}>
                <BarChart
                  data={loadingBarData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="f20" fill="#8884d8" />
                  <Bar dataKey="f40" fill="#82ca9d" />
                  <Bar dataKey="e20" fill="#ffc658" />
                  <Bar dataKey="e40" fill="#ff8042" />
                </BarChart>
              </ResponsiveContainer>
              <h4 style={{ textAlign: "center" }}>Loading</h4>
            </div>
          </Col>
        </Row>
      ) : toggleViewMode === "doc" ? (
        // Table
        <AgGridComponent
          rowData={rowData}
          columnDefs={columnDefs}
          maxRowsVisible={12}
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
              }; // Gán lớp CSS cho dòng "TỔNG"
            }
            if (params.data.thietbi === "TỔNG") {
              return {
                display: "none",
              };
            }
            return "";
          }}
          showSearch={false}
          inputSearchProps={{
            id: "filter-text-box",
            placeholder: ("Tìm kiếm..."),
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
                console.log("Changing mode to: ", newMode);
                setToggleViewMode(newMode);
              }}
              type="checkbox"
              className="checkbox"
            />
            <div className="knob">
              <span>
                {toggleViewMode === "chart" ? (
                  <FaChartBar color="white" />
                ) : (
                  <GrDocumentText color="white" />
                )}
              </span>
            </div>
            <div className="btn-bg"></div>
          </div>
        </div>
      </div>
    </>
  );
};
export default Total;
