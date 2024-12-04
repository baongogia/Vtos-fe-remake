/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { Col, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useMemo, useState } from "react";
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
  shipKey: string;
}
const Total: React.FC<TotalProps> = ({ shipKey }) => {
  console.log(shipKey);
  const t = useTranslations("ContainerThroughputReportVesselToTal");
  const [toggleViewMode, setToggleViewMode] = useState("chart");
  const columnDefs = [
    {
      headerName: t("shipVoy"), //Tàu chuyến
      field: "shipVoy",
    },
    { headerName: t("bd"), field: "bd" }, //BD
    { headerName: t("port"), field: "port" }, //PORT
    { headerName: t("work"), field: "work" }, //Tác nghiệp

    {
      headerName: t("ShipYard"), //Tàu Bãi
      children: [
        {
          width: "60px",
          headerName: "20'",
          children: [
            {
              width: "100px",
              headerName: "LD",
              field: "ld2",
            },
            {
              width: "100px",
              headerName: "DG",
              field: "dg2",
            },
            {
              width: "100px",
              headerName: "OG",
              field: "og2",
            },
            {
              width: "100px",
              headerName: "MT",
              field: "mt2",
            },
          ],
        },
        {
          headerName: "40'",
          children: [
            {
              width: "100px",
              headerName: "LD",
              field: "ld4",
            },
            {
              width: "100px",
              headerName: "DG",
              field: "dg4",
            },
            {
              width: "100px",
              headerName: "OG",
              field: "og4",
            },
            {
              width: "100px",
              headerName: "MT",
              field: "mt4",
            },
          ],
        },
        {
          headerName: "45'",
          children: [
            {
              width: "100px",
              headerName: "LD",
              field: "ld45",
            },
            {
              width: "100px",
              headerName: "DG",
              field: "dg45",
            },
            {
              width: "100px",
              headerName: "OG",
              field: "og45",
            },
            {
              width: "100px",
              headerName: "MT",
              field: "mt45",
            },
          ],
        },
      ],
    },
    {
      headerName: t("ShipXALAN"), //Tàu Xà Lan Ô TÔ
      children: [
        {
          headerName: "20'",
          children: [
            {
              width: "100px",
              headerName: "LD",
              field: "ld2X",
            },
            { width: "100px", headerName: "DG", field: "dg2X" },
            { width: "100px", headerName: "OG", field: "og2X" },
            {
              width: "100px",
              headerName: "MT",
              field: "mt2X",
            },
          ],
        },
        {
          headerName: "40'",
          children: [
            {
              width: "100px",
              headerName: "LD",
              field: "ld4X",
            },
            { width: "100px", headerName: "DG", field: "dg4X" },
            { width: "100px", headerName: "OG", field: "og4X" },
            {
              width: "100px",
              headerName: "MT",
              field: "mt4X",
            },
          ],
        },
        {
          headerName: "45'",
          children: [
            {
              width: "100px",
              headerName: "LD",
              field: "ld45X",
            },
            { width: "100px", headerName: "DG", field: "dg45X" },
            { width: "100px", headerName: "OG", field: "og45X" },
            {
              width: "100px",
              headerName: "MT",
              field: "mt45X",
            },
          ],
        },
      ],
    },
    {
      headerName: t("Total"), //Total
      children: [
        {
          width: "100px",
          headerName: "unit",
          field: "unit",
        },
        { width: "100px", headerName: "Teu", field: "teu" },
        { width: "100px", headerName: "Ton", field: "ton" },
      ],
    },
  ];
  const rowData = [
    {
      shipVoy: "Voyage 1",
      bd: "BD1",
      port: "Port A",
      work: "Work 1",
      ld2: 10,
      dg2: 5,
      og2: 3,
      mt2: 7,
      ld4: 20,
      dg4: 10,
      og4: 8,
      mt4: 15,
      ld45: 30,
      dg45: 15,
      og45: 12,
      mt45: 22,
      ld2X: 12,
      dg2X: 6,
      og2X: 4,
      mt2X: 8,
      ld4X: 22,
      dg4X: 12,
      og4X: 10,
      mt4X: 18,
      ld45X: 32,
      dg45X: 17,
      og45X: 14,
      mt45X: 25,
      unit: 150,
      teu: 100,
      ton: 200,
    },
    {
      shipVoy: "Voyage 2",
      bd: "BD2",
      port: "Port B",
      work: "Work 2",
      ld2: 12,
      dg2: 6,
      og2: 4,
      mt2: 8,
      ld4: 22,
      dg4: 11,
      og4: 9,
      mt4: 17,
      ld45: 33,
      dg45: 16,
      og45: 13,
      mt45: 24,
      ld2X: 14,
      dg2X: 7,
      og2X: 5,
      mt2X: 9,
      ld4X: 24,
      dg4X: 13,
      og4X: 11,
      mt4X: 18,
      ld45X: 35,
      dg45X: 18,
      og45X: 15,
      mt45X: 27,
      unit: 160,
      teu: 105,
      ton: 210,
    },
    {
      shipVoy: "Voyage 3",
      bd: "BD3",
      port: "Port C",
      work: "Work 3",
      ld2: 14,
      dg2: 7,
      og2: 5,
      mt2: 9,
      ld4: 24,
      dg4: 12,
      og4: 10,
      mt4: 19,
      ld45: 36,
      dg45: 18,
      og45: 15,
      mt45: 26,
      ld2X: 16,
      dg2X: 8,
      og2X: 6,
      mt2X: 10,
      ld4X: 26,
      dg4X: 14,
      og4X: 12,
      mt4X: 20,
      ld45X: 38,
      dg45X: 19,
      og45X: 16,
      mt45X: 29,
      unit: 170,
      teu: 110,
      ton: 220,
    },
    {
      shipVoy: "Voyage 4",
      bd: "BD4",
      port: "Port D",
      work: "Work 4",
      ld2: 16,
      dg2: 8,
      og2: 6,
      mt2: 10,
      ld4: 26,
      dg4: 13,
      og4: 11,
      mt4: 21,
      ld45: 38,
      dg45: 19,
      og45: 16,
      mt45: 28,
      ld2X: 18,
      dg2X: 9,
      og2X: 7,
      mt2X: 11,
      ld4X: 28,
      dg4X: 15,
      og4X: 13,
      mt4X: 22,
      ld45X: 40,
      dg45X: 20,
      og45X: 17,
      mt45X: 31,
      unit: 180,
      teu: 115,
      ton: 230,
    },
    {
      shipVoy: "Voyage 5",
      bd: "BD5",
      port: "Port E",
      work: "Work 5",
      ld2: 18,
      dg2: 9,
      og2: 7,
      mt2: 11,
      ld4: 28,
      dg4: 14,
      og4: 12,
      mt4: 23,
      ld45: 40,
      dg45: 20,
      og45: 17,
      mt45: 30,
      ld2X: 20,
      dg2X: 10,
      og2X: 8,
      mt2X: 12,
      ld4X: 30,
      dg4X: 16,
      og4X: 14,
      mt4X: 24,
      ld45X: 42,
      dg45X: 21,
      og45X: 18,
      mt45X: 33,
      unit: 190,
      teu: 120,
      ton: 240,
    },
    {
      shipVoy: "TỔNG", // Tổng hợp
      bd: "",
      port: "",
      work: "",
      ld2: 70, // Tổng LD
      dg2: 35, // Tổng DG
      og2: 25, // Tổng OG
      mt2: 55, // Tổng MT
      ld4: 120, // Tổng LD
      dg4: 60, // Tổng DG
      og4: 45, // Tổng OG
      mt4: 106, // Tổng MT
      ld45: 180, // Tổng LD
      dg45: 90, // Tổng DG
      og45: 75, // Tổng OG
      mt45: 140, // Tổng MT
      ld2X: 80, // Tổng LD Xà lan
      dg2X: 40, // Tổng DG Xà lan
      og2X: 30, // Tổng OG Xà lan
      mt2X: 60, // Tổng MT Xà lan
      ld4X: 130, // Tổng LD Xà lan
      dg4X: 70, // Tổng DG Xà lan
      og4X: 55, // Tổng OG Xà lan
      mt4X: 98, // Tổng MT Xà lan
      ld45X: 170, // Tổng LD Xà lan
      dg45X: 85, // Tổng DG Xà lan
      og45X: 70, // Tổng OG Xà lan
      mt45X: 120, // Tổng MT Xà lan
      unit: 850, // Tổng đơn vị
      teu: 550, // Tổng TEU
      ton: 1050, // Tổng ton
    },
  ];

  const totalItem = rowData.filter((item) => item.shipVoy !== "TỔNG");

  const pinnedBottomRowData = useMemo(() => {
    // Lọc dữ liệu có "thietbi" = "TỔNG" để pin vào đầu bảng
    return rowData.filter((row) => row.shipVoy === "TỔNG");
  }, [rowData]);
  const convertData = (data: any) => {
    const result = [
      {
        name: "VSL-CY",
        f20: data[0].ld2,
        f40: data[0].mt2,
        e20: data[0].ld4,
        e40: data[0].mt4,
      },
      {
        name: "SHIPSIDE",
        f20: data[0].ld2S,
        f40: data[0].mt2S,
        e20: data[0].ld4S,
        e40: data[0].mt4S,
      },
    ];

    return result;
  };

  const data = convertData(pinnedBottomRowData);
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
                      data={[
                        {
                          name: "20",
                          value: pinnedBottomRowData[0].unit,
                          fill: "url(#gradientF20)",
                        },
                        {
                          name: "20HC",
                          value: pinnedBottomRowData[0].teu,
                          fill: "url(#gradient40DC)",
                        },
                        {
                          name: "40",
                          value: pinnedBottomRowData[0].ton,
                          fill: "url(#gradient40HC)",
                        },
                      ]}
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
                <h4 style={{ textAlign: "center" }}>Discharge Total</h4>
              </div>
              {/* Chart */}
              <ResponsiveContainer width="100%" height={400}>
                <BarChart
                  data={data}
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
                      data={[
                        {
                          name: "20",
                          value: pinnedBottomRowData[0].unit,
                          fill: "url(#gradientF20)",
                        },
                        {
                          name: "20HC",
                          value: pinnedBottomRowData[0].teu,
                          fill: "url(#gradient40DC)",
                        },
                        {
                          name: "40",
                          value: pinnedBottomRowData[0].ton,
                          fill: "url(#gradient40HC)",
                        },
                      ]}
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
                  data={data}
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
