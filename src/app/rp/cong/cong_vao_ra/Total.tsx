import AgGridComponent from "@/components/basicUI/cTableAG";
import React, { useState } from "react";
import { Tooltip, Legend, ResponsiveContainer, PieChart, Pie } from "recharts";
import { FaChartBar } from "react-icons/fa";
import { GrDocumentText } from "react-icons/gr";
import { useTranslations } from "next-intl";
export default function Total() {
  const t = useTranslations("GateInOut");
  const [toggleViewMode, setToggleViewMode] = useState("chart");
  const columnDefs = [
    { headerName: t("operator"), field: "hangKhaiThac" },
    {
      headerName: t("enterGateOrBarge"),
      children: [
        { headerName: "20F", field: "f20" },
        { headerName: "40DC F", field: "f40dc" },
        { headerName: "40HC F", field: "f40hc" },
        { headerName: "45F", field: "f45" },
        { headerName: "20Ref", field: "ref20" },
        { headerName: "40Ref", field: "ref40" },
        { headerName: t("unit"), field: "unit" },
        { headerName: t("TEUS"), field: "teus" },
      ],
    },
    {
      headerName: t("exitGateOrBarge"),
      children: [
        { headerName: "20E", field: "e20" },
        { headerName: "40DC E", field: "e40dc" },
        { headerName: "40HC E", field: "e40hc" },
        { headerName: "45E", field: "e45" },
        { headerName: "20Ref", field: "eref20" },
        { headerName: "40Ref", field: "eref40" },
        { headerName: t("unit"), field: "eunit" },
        { headerName: t("TEUS"), field: "eteus" },
      ],
    },
    {
      headerName: t("total"),
      children: [
        { headerName: t("totalUnits"), field: "totalUnit" },
        { headerName: t("totalTEUS"), field: "totalTeus" },
      ],
    },
  ];

  const rowData = [
    {
      hangKhaiThac: "HMM",
      f20: 15,
      f40dc: 8,
      f40hc: 12,
      f45: 6,
      ref20: 3,
      ref40: 2,
      unit: 46,
      teus: 49,
      e20: 4,
      e40dc: 7,
      e40hc: 9,
      e45: 5,
      eref20: 3,
      eref40: 2,
      eunit: 31,
      eteus: 33,
    },
    {
      hangKhaiThac: "LTS",
      f20: 12,
      f40dc: 7,
      f40hc: 10,
      f45: 5,
      ref20: 2,
      ref40: 3,
      unit: 39,
      teus: 42,
      e20: 4,
      e40dc: 6,
      e40hc: 8,
      e45: 5,
      eref20: 2,
      eref40: 3,
      eunit: 28,
      eteus: 30,
    },
    {
      hangKhaiThac: "MSK",
      f20: 18,
      f40dc: 9,
      f40hc: 15,
      f45: 7,
      ref20: 4,
      ref40: 3,
      unit: 56,
      teus: 61,
      e20: 6,
      e40dc: 8,
      e40hc: 10,
      e45: 6,
      eref20: 4,
      eref40: 3,
      eunit: 37,
      eteus: 39,
    },
    {
      hangKhaiThac: "ONE",
      f20: 20,
      f40dc: 11,
      f40hc: 17,
      f45: 9,
      ref20: 5,
      ref40: 4,
      unit: 66,
      teus: 71,
      e20: 7,
      e40dc: 10,
      e40hc: 12,
      e45: 7,
      eref20: 5,
      eref40: 4,
      eunit: 46,
      eteus: 50,
    },
    {
      hangKhaiThac: "PEL",
      f20: 13,
      f40dc: 6,
      f40hc: 11,
      f45: 5,
      ref20: 3,
      ref40: 2,
      unit: 40,
      teus: 43,
      e20: 3,
      e40dc: 5,
      e40hc: 7,
      e45: 4,
      eref20: 3,
      eref40: 2,
      eunit: 24,
      eteus: 26,
    },
    {
      hangKhaiThac: "POC",
      f20: 14,
      f40dc: 7,
      f40hc: 13,
      f45: 6,
      ref20: 4,
      ref40: 3,
      unit: 47,
      teus: 51,
      e20: 5,
      e40dc: 7,
      e40hc: 9,
      e45: 5,
      eref20: 4,
      eref40: 3,
      eunit: 32,
      eteus: 34,
    },
    {
      hangKhaiThac: "SML",
      f20: 17,
      f40dc: 9,
      f40hc: 14,
      f45: 7,
      ref20: 5,
      ref40: 4,
      unit: 56,
      teus: 60,
      e20: 6,
      e40dc: 9,
      e40hc: 11,
      e45: 7,
      eref20: 5,
      eref40: 4,
      eunit: 42,
      eteus: 46,
    },
    {
      hangKhaiThac: "SOC",
      f20: 11,
      f40dc: 5,
      f40hc: 9,
      f45: 4,
      ref20: 2,
      ref40: 2,
      unit: 33,
      teus: 35,
      e20: 2,
      e40dc: 4,
      e40hc: 6,
      e45: 4,
      eref20: 2,
      eref40: 2,
      eunit: 21,
      eteus: 23,
    },
    {
      hangKhaiThac: "YML",
      f20: 16,
      f40dc: 8,
      f40hc: 13,
      f45: 7,
      ref20: 4,
      ref40: 3,
      unit: 52,
      teus: 56,
      e20: 5,
      e40dc: 8,
      e40hc: 10,
      e45: 6,
      eref20: 4,
      eref40: 3,
      eunit: 38,
      eteus: 41,
    },
    {
      hangKhaiThac: "ZIM",
      f20: 9,
      f40dc: 4,
      f40hc: 7,
      f45: 4,
      ref20: 2,
      ref40: 1,
      unit: 27,
      teus: 29,
      e20: 2,
      e40dc: 3,
      e40hc: 5,
      e45: 3,
      eref20: 2,
      eref40: 1,
      eunit: 15,
      eteus: 16,
    },
  ];

  const totals = rowData.reduce(
    (acc, curr) => {
      acc.f20 += curr.f20 || 0;
      acc.f40dc += curr.f40dc || 0;
      acc.f40hc += curr.f40hc || 0;
      acc.f45 += curr.f45 || 0;
      acc.ref20 += curr.ref20 || 0;
      acc.ref40 += curr.ref40 || 0;
      acc.e20 += curr.e20 || 0;
      acc.e40dc += curr.e40dc || 0;
      acc.e40hc += curr.e40hc || 0;
      acc.e45 += curr.e45 || 0;
      acc.eref20 += curr.eref20 || 0;
      acc.eref40 += curr.eref40 || 0;
      acc.totalUnit += (curr.unit || 0) + (curr.eunit || 0);
      acc.totalTeus += (curr.teus || 0) + (curr.eteus || 0);
      return acc;
    },
    {
      f20: 0,
      f40dc: 0,
      f40hc: 0,
      f45: 0,
      ref20: 0,
      ref40: 0,
      e20: 0,
      e40dc: 0,
      e40hc: 0,
      e45: 0,
      eref20: 0,
      eref40: 0,
      totalUnit: 0,
      totalTeus: 0,
    }
  );

  const rowDataWithTotal = [
    ...rowData,
    {
      hangKhaiThac: "Tổng",
      ...totals,
    },
  ];
  return (
    <>
      {toggleViewMode === "chart" ? (
        <div style={{ position: "relative" }}>
          {/* Chart */}
          <div style={{ display: "flex" }} className="">
            <div style={{ width: "50%" }}>
              {/* Biểu đồ Vào Cổng */}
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
                        name: "20F",
                        value: totals.f20,
                        fill: "url(#gradientF20)",
                      },
                      {
                        name: "40DC",
                        value: totals.f40dc,
                        fill: "url(#gradient40DC)",
                      },
                      {
                        name: "40HC",
                        value: totals.f40hc,
                        fill: "url(#gradient40HC)",
                      },
                      {
                        name: "45F",
                        value: totals.f45,
                        fill: "url(#gradient45F)",
                      },
                      {
                        name: "20Ref",
                        value: totals.ref20,
                        fill: "url(#gradient20Ref)",
                      },
                      {
                        name: "40Ref",
                        value: totals.ref40,
                        fill: "url(#gradient40Ref)",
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
              <h4 style={{ textAlign: "center" }}>Vào Cổng</h4>
            </div>

            {/* Biểu đồ Ra Cổng */}
            <div style={{ width: "50%" }}>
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
                        name: "20E",
                        value: totals.e20,
                        fill: "url(#gradientF20)",
                      },
                      {
                        name: "40DC",
                        value: totals.e40dc,
                        fill: "url(#gradient40DC)",
                      },
                      {
                        name: "40HC",
                        value: totals.e40hc,
                        fill: "url(#gradient40HC)",
                      },
                      {
                        name: "45E",
                        value: totals.e45,
                        fill: "url(#gradient45F)",
                      },
                      {
                        name: "20Ref",
                        value: totals.eref20,
                        fill: "url(#gradient20Ref)",
                      },
                      {
                        name: "40Ref",
                        value: totals.eref40,
                        fill: "url(#gradient40Ref)",
                      },
                    ]}
                    cx="50%"
                    cy="50%"
                    outerRadius={120}
                    fill="#82ca9d"
                    stroke="#fff"
                    label
                  ></Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              <h4 style={{ textAlign: "center" }}>Ra Cổng</h4>
            </div>
          </div>

          {/* Biểu đồ Tổng TEUS và Unit */}
          <div style={{ width: "100%" }}>
            <ResponsiveContainer width="100%" height={330}>
              <PieChart>
                <defs>
                  <linearGradient id="gradientUnit" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFA07A" />
                    <stop offset="100%" stopColor="#FF4500" />
                  </linearGradient>
                  <linearGradient id="gradientTEUS" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#20B2AA" />
                    <stop offset="100%" stopColor="#008080" />
                  </linearGradient>
                </defs>
                <Pie
                  dataKey="value"
                  data={[
                    {
                      name: "Tổng Unit",
                      value: totals.totalUnit,
                      fill: "url(#gradientUnit)",
                    },
                    {
                      name: "Tổng TEUS",
                      value: totals.totalTeus,
                      fill: "url(#gradientTEUS)",
                    },
                  ]}
                  cx="50%"
                  cy="50%"
                  stroke="#fff"
                  outerRadius={120}
                  label
                ></Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
            <h4 style={{ textAlign: "center" }}>Tổng Unit và TEUS</h4>
          </div>
        </div>
      ) : toggleViewMode === "doc" ? (
        // Table
        <AgGridComponent
          rowData={rowDataWithTotal}
          columnDefs={columnDefs}
          maxRowsVisible={12}
          columnFlex={0}
          gridRef={React.createRef()}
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
}
