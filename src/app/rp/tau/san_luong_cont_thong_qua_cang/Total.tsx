/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { getContainerThroughputReportPort } from "@/services/rp/api";
import { Col, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { FaChartBar } from "react-icons/fa";
import { GrDocumentText } from "react-icons/gr";
import { toast } from "react-toastify";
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
  console.log("filter", filter);

  const t = useTranslations("ContainerThroughputReportPortTotal");
  const [toggleViewMode, setToggleViewMode] = useState("chart");
  const [rowData, setRowData] = useState<any[]>([]);
  const [dischargePieData, setDischargePieData] = useState<PieChartData[]>([]);
const [dischargeBarData, setDischargeBarData] = useState<BarChartData[]>([]);

const [loadingPieData, setLoadingPieData] = useState<PieChartData[]>([]);
const [loadingBarData, setLoadingBarData] = useState<BarChartData[]>([]);

  
  const columnDefs = [
    {
      headerName: t("vessel"), //vessel
      field: "vessel",
    }, //Thiết bị
    { headerName: t("voy"), field: "voy" }, //voy
    { headerName: t("arr"), field: "arr" }, //arr
    { headerName: t("dep"), field: "dep" }, //dep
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
                  field: "ld2",
                },
                {
                  headerName: "MT",
                  field: "mt2",
                },
              ],
            },
            {
              headerName: "40'",
              children: [
                {
                  headerName: "LD",
                  field: "ld4",
                },
                {
                  headerName: "MT",
                  field: "mt4",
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
                  field: "ld2S",
                },
                {
                  headerName: "MT",
                  field: "mt2S",
                },
              ],
            },
            {
              headerName: "40'",
              children: [
                {
                  headerName: "LD",
                  field: "ld4S",
                },
                {
                  headerName: "MT",
                  field: "mt4S",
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
              field: "unit",
            },
            {
              headerName: "Teu",
              field: "teu",
            },
            {
              headerName: "Ton",
              field: "ton",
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
                  field: "ld2VL",
                },
                {
                  headerName: "MT",
                  field: "mt2VL",
                },
              ],
            },
            {
              headerName: "40'",
              children: [
                {
                  headerName: "LD",
                  field: "ld4VL",
                },
                {
                  headerName: "MT",
                  field: "mt4VL",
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
                  field: "ld2SL",
                },
                {
                  headerName: "MT",
                  field: "mt2SL",
                },
              ],
            },
            {
              headerName: "40'",
              children: [
                {
                  headerName: "LD",
                  field: "ld4SL",
                },
                {
                  headerName: "MT",
                  field: "mt4SL",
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
              field: "unitL",
            },
            {
              headerName: "Teu",
              field: "teuL",
            },
            {
              headerName: "Ton",
              field: "tonL",
            },
          ],
        },
      ],
    },
  ];
  // const [rowData, setRowData] = useState([
  //   // Các item trước đó
  //   {
  //     vessel: "Vessel 1",
  //     voy: "Voy 1",
  //     arr: "2024-01-01",
  //     dep: "2024-01-03",
  //     berth: "B1",
  //     ld2: 100,
  //     mt2: 200,
  //     ld4: 150,
  //     mt4: 250,
  //     ld2S: 120,
  //     mt2S: 220,
  //     ld4S: 160,
  //     mt4S: 270,
  //     unit: 1000,
  //     teu: 500,
  //     ton: 2000,
  //     ld2VL: 130,
  //     mt2VL: 230,
  //     ld4VL: 180,
  //     mt4VL: 280,
  //     ld2SL: 140,
  //     mt2SL: 240,
  //     ld4SL: 190,
  //     mt4SL: 290,
  //     unitL: 1100,
  //     teuL: 520,
  //     tonL: 2100,
  //   },
  //   {
  //     vessel: "Vessel 1",
  //     voy: "Voy 1",
  //     arr: "2024-01-01",
  //     dep: "2024-01-03",
  //     berth: "B1",
  //     ld2: 100,
  //     mt2: 200,
  //     ld4: 150,
  //     mt4: 250,
  //     ld2S: 120,
  //     mt2S: 220,
  //     ld4S: 160,
  //     mt4S: 270,
  //     unit: 1000,
  //     teu: 500,
  //     ton: 2000,
  //     ld2VL: 130,
  //     mt2VL: 230,
  //     ld4VL: 180,
  //     mt4VL: 280,
  //     ld2SL: 140,
  //     mt2SL: 240,
  //     ld4SL: 190,
  //     mt4SL: 290,
  //     unitL: 1100,
  //     teuL: 520,
  //     tonL: 2100,
  //   },
  //   {
  //     vessel: "Vessel 1",
  //     voy: "Voy 1",
  //     arr: "2024-01-01",
  //     dep: "2024-01-03",
  //     berth: "B1",
  //     ld2: 100,
  //     mt2: 200,
  //     ld4: 150,
  //     mt4: 250,
  //     ld2S: 120,
  //     mt2S: 220,
  //     ld4S: 160,
  //     mt4S: 270,
  //     unit: 1000,
  //     teu: 500,
  //     ton: 2000,
  //     ld2VL: 130,
  //     mt2VL: 230,
  //     ld4VL: 180,
  //     mt4VL: 280,
  //     ld2SL: 140,
  //     mt2SL: 240,
  //     ld4SL: 190,
  //     mt4SL: 290,
  //     unitL: 1100,
  //     teuL: 520,
  //     tonL: 2100,
  //   },
  //   {
  //     vessel: "Vessel 1",
  //     voy: "Voy 1",
  //     arr: "2024-01-01",
  //     dep: "2024-01-03",
  //     berth: "B1",
  //     ld2: 100,
  //     mt2: 200,
  //     ld4: 150,
  //     mt4: 250,
  //     ld2S: 120,
  //     mt2S: 220,
  //     ld4S: 160,
  //     mt4S: 270,
  //     unit: 1000,
  //     teu: 500,
  //     ton: 2000,
  //     ld2VL: 130,
  //     mt2VL: 230,
  //     ld4VL: 180,
  //     mt4VL: 280,
  //     ld2SL: 140,
  //     mt2SL: 240,
  //     ld4SL: 190,
  //     mt4SL: 290,
  //     unitL: 1100,
  //     teuL: 520,
  //     tonL: 2100,
  //   },
  //   {
  //     vessel: "Vessel 1",
  //     voy: "Voy 1",
  //     arr: "2024-01-01",
  //     dep: "2024-01-03",
  //     berth: "B1",
  //     ld2: 100,
  //     mt2: 200,
  //     ld4: 150,
  //     mt4: 250,
  //     ld2S: 120,
  //     mt2S: 220,
  //     ld4S: 160,
  //     mt4S: 270,
  //     unit: 1000,
  //     teu: 500,
  //     ton: 2000,
  //     ld2VL: 130,
  //     mt2VL: 230,
  //     ld4VL: 180,
  //     mt4VL: 280,
  //     ld2SL: 140,
  //     mt2SL: 240,
  //     ld4SL: 190,
  //     mt4SL: 290,
  //     unitL: 1100,
  //     teuL: 520,
  //     tonL: 2100,
  //   },
  //   {
  //     vessel: "Vessel 1",
  //     voy: "Voy 1",
  //     arr: "2024-01-01",
  //     dep: "2024-01-03",
  //     berth: "B1",
  //     ld2: 100,
  //     mt2: 200,
  //     ld4: 150,
  //     mt4: 250,
  //     ld2S: 120,
  //     mt2S: 220,
  //     ld4S: 160,
  //     mt4S: 270,
  //     unit: 1000,
  //     teu: 500,
  //     ton: 2000,
  //     ld2VL: 130,
  //     mt2VL: 230,
  //     ld4VL: 180,
  //     mt4VL: 280,
  //     ld2SL: 140,
  //     mt2SL: 240,
  //     ld4SL: 190,
  //     mt4SL: 290,
  //     unitL: 1100,
  //     teuL: 520,
  //     tonL: 2100,
  //   },
  //   {
  //     vessel: "Vessel 1",
  //     voy: "Voy 1",
  //     arr: "2024-01-01",
  //     dep: "2024-01-03",
  //     berth: "B1",
  //     ld2: 100,
  //     mt2: 200,
  //     ld4: 150,
  //     mt4: 250,
  //     ld2S: 120,
  //     mt2S: 220,
  //     ld4S: 160,
  //     mt4S: 270,
  //     unit: 1000,
  //     teu: 500,
  //     ton: 2000,
  //     ld2VL: 130,
  //     mt2VL: 230,
  //     ld4VL: 180,
  //     mt4VL: 280,
  //     ld2SL: 140,
  //     mt2SL: 240,
  //     ld4SL: 190,
  //     mt4SL: 290,
  //     unitL: 1100,
  //     teuL: 520,
  //     tonL: 2100,
  //   },
  //   {
  //     vessel: "Vessel 2",
  //     voy: "Voy 2",
  //     arr: "2024-02-01",
  //     dep: "2024-02-03",
  //     berth: "B2",
  //     ld2: 120,
  //     mt2: 220,
  //     ld4: 170,
  //     mt4: 270,
  //     ld2S: 130,
  //     mt2S: 230,
  //     ld4S: 180,
  //     mt4S: 290,
  //     unit: 1100,
  //     teu: 510,
  //     ton: 2050,
  //     ld2VL: 140,
  //     mt2VL: 240,
  //     ld4VL: 190,
  //     mt4VL: 300,
  //     ld2SL: 150,
  //     mt2SL: 250,
  //     ld4SL: 200,
  //     mt4SL: 310,
  //     unitL: 1200,
  //     teuL: 530,
  //     tonL: 2150,
  //   },
  //   {
  //     vessel: "Vessel 3",
  //     voy: "Voy 3",
  //     arr: "2024-03-01",
  //     dep: "2024-03-03",
  //     berth: "B3",
  //     ld2: 110,
  //     mt2: 210,
  //     ld4: 160,
  //     mt4: 260,
  //     ld2S: 125,
  //     mt2S: 225,
  //     ld4S: 175,
  //     mt4S: 285,
  //     unit: 1050,
  //     teu: 505,
  //     ton: 2025,
  //     ld2VL: 135,
  //     mt2VL: 235,
  //     ld4VL: 185,
  //     mt4VL: 295,
  //     ld2SL: 145,
  //     mt2SL: 245,
  //     ld4SL: 195,
  //     mt4SL: 305,
  //     unitL: 1150,
  //     teuL: 515,
  //     tonL: 2100,
  //   },
  //   {
  //     vessel: "Vessel 4",
  //     voy: "Voy 4",
  //     arr: "2024-04-01",
  //     dep: "2024-04-03",
  //     berth: "B4",
  //     ld2: 130,
  //     mt2: 230,
  //     ld4: 180,
  //     mt4: 290,
  //     ld2S: 140,
  //     mt2S: 240,
  //     ld4S: 190,
  //     mt4S: 300,
  //     unit: 1150,
  //     teu: 520,
  //     ton: 2100,
  //     ld2VL: 150,
  //     mt2VL: 250,
  //     ld4VL: 200,
  //     mt4VL: 310,
  //     ld2SL: 160,
  //     mt2SL: 260,
  //     ld4SL: 210,
  //     mt4SL: 320,
  //     unitL: 1250,
  //     teuL: 540,
  //     tonL: 2200,
  //   },
  //   {
  //     vessel: "Vessel 5",
  //     voy: "Voy 5",
  //     arr: "2024-05-01",
  //     dep: "2024-05-03",
  //     berth: "B5",
  //     ld2: 140,
  //     mt2: 240,
  //     ld4: 190,
  //     mt4: 300,
  //     ld2S: 150,
  //     mt2S: 250,
  //     ld4S: 200,
  //     mt4S: 310,
  //     unit: 1200,
  //     teu: 530,
  //     ton: 2150,
  //     ld2VL: 160,
  //     mt2VL: 260,
  //     ld4VL: 210,
  //     mt4VL: 320,
  //     ld2SL: 170,
  //     mt2SL: 270,
  //     ld4SL: 220,
  //     mt4SL: 330,
  //     unitL: 1300,
  //     teuL: 550,
  //     tonL: 2300,
  //   },
  //   // Tổng hợp các giá trị
  //   {
  //     vessel: "TỔNG",
  //     voy: "",
  //     arr: "",
  //     dep: "",
  //     berth: "",
  //     ld2: 600, // Tổng các giá trị ld2
  //     mt2: 1140, // Tổng các giá trị mt2
  //     ld4: 830, // Tổng các giá trị ld4
  //     mt4: 1370, // Tổng các giá trị mt4
  //     ld2S: 645, // Tổng các giá trị ld2S
  //     mt2S: 1165, // Tổng các giá trị mt2S
  //     ld4S: 885, // Tổng các giá trị ld4S
  //     mt4S: 1455, // Tổng các giá trị mt4S
  //     unit: 5450, // Tổng các giá trị unit
  //     teu: 2615, // Tổng các giá trị Teu
  //     ton: 10525, // Tổng các giá trị Ton
  //     ld2VL: 735, // Tổng các giá trị ld2VL
  //     mt2VL: 1235, // Tổng các giá trị mt2VL
  //     ld4VL: 935, // Tổng các giá trị ld4VL
  //     mt4VL: 1505, // Tổng các giá trị mt4VL
  //     ld2SL: 765, // Tổng các giá trị ld2SL
  //     mt2SL: 1275, // Tổng các giá trị mt2SL
  //     ld4SL: 975, // Tổng các giá trị ld4SL
  //     mt4SL: 1535, // Tổng các giá trị mt4SL
  //     unitL: 6200, // Tổng các giá trị unitL
  //     teuL: 2655, // Tổng các giá trị teuL
  //     tonL: 10755, // Tổng các giá trị tonL
  //   },
  // ]);

  // Chuyển dữ liệu BarChart cho CY và SHIPSIDE (Discharge hoặc Loading)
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
      name: "20",
      value: data[`${mode}_unit`],
      fill: "url(#gradientF20)",
    },
    {
      name: "20HC",
      value: data[`${mode}_teu`],
      fill: "url(#gradient40DC)",
    },
    {
      name: "40",
      value: data[`${mode}_ton`],
      fill: "url(#gradient40HC)",
    },
  ];
};


  const fetchData = React.useCallback(async () => {
    if (!filter) {
      toast.warning("Không có dữ liệu");
      return;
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
      const allData = response.data.data;
      setRowData(allData);

      const totalRow = allData.find((item: any) => item.vessel === "TỔNG");
    if (totalRow) {
      setDischargePieData(convertPieChartData(totalRow, "ds"));
      setDischargeBarData(convertBarChartData(totalRow, "ds"));

      setLoadingPieData(convertPieChartData(totalRow, "ld"));
      setLoadingBarData(convertBarChartData(totalRow, "ld"));
    }

      toast.success("Lấy dữ liệu thành công");
    } catch (error: any) {
      toast.error(error?.message);
    }
  }, [filter]);

  useEffect(() => {
    if (count ? count > 1 : "") {
      fetchData();
    }
  }, [count, fetchData, filter]);

  const totalItem = rowData?.filter((item) => item.vessel !== "TỔNG");
  // const pinnedBottomRowData = useMemo(() => {
  //   // Lọc dữ liệu có "thietbi" = "TỔNG" để pin vào đầu bảng
  //   return rowData?.filter((row) => row.vessel === "TỔNG");
  // }, [rowData]);

  // const convertData = (data: any) => {
  //   if (data) {
  //     const result = [
  //       {
  //         name: "VSL-CY",
  //         f20: data[0].ld2,
  //         f40: data[0].mt2,
  //         e20: data[0].ld4,
  //         e40: data[0].mt4,
  //       },
  //       {
  //         name: "SHIPSIDE",
  //         f20: data[0].ld2S,
  //         f40: data[0].mt2S,
  //         e20: data[0].ld4S,
  //         e40: data[0].mt4S,
  //       },
  //     ];
  //     return result;
  //   } else {
  //     return [];
  //   }
  // };

  // const data = convertData(pinnedBottomRowData);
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
          rowData={totalItem}
          columnDefs={columnDefs}
          maxRowsVisible={12}
          columnFlex={0}
          gridRef={React.createRef()}
          headerHeight={36}
          // pinnedBottomRowData={pinnedBottomRowData}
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
