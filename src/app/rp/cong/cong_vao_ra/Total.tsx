import AgGridComponent from "@/components/basicUI/cTableAG";
import React, { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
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
        { headerName: "20E", field: "e20" },
        { headerName: "40DC E", field: "e40dc" },
        { headerName: "40HC E", field: "e40hc" },
        { headerName: "45E", field: "e45" },
        { headerName: "20Ref", field: "ref20" },
        { headerName: "40Ref", field: "ref40" },
        { headerName: t("unit"), field: "unit" },
        { headerName: t("TEUS"), field: "teus" },
      ],
    },
    {
      headerName: t("exitGateOrBarge"),
      children: [
        { headerName: "20F", field: "f20" },
        { headerName: "40DC F", field: "f40dc" },
        { headerName: "40HC F", field: "f40hc" },
        { headerName: "45F", field: "f45" },
        { headerName: "20E", field: "e20" },
        { headerName: "40DC E", field: "e40dc" },
        { headerName: "40HC E", field: "e40hc" },
        { headerName: "45E", field: "e45" },
        { headerName: "20Ref", field: "ref20" },
        { headerName: "40Ref", field: "ref40" },
        { headerName: t("unit"), field: "unit" },
        { headerName: t("TEUS"), field: "teus" },
      ],
    },

    {
      headerName: t("total"),
      children: [
        { headerName: t("unit"), field: "tongUnit" },
        { headerName: t("TEUS"), field: "tongTeus" },
      ],
    },
  ];
  const rowData = [
    {
      hangKhaiThac: "HMM",
      f20: 150,
      f40dc: 80,
      f40hc: 120,
      f45: 60,
      e20: 45,
      e40dc: 75,
      e40hc: 90,
      e45: 50,
      ref20: 30,
      ref40: 25,
      unit: 705,
      teus: 765,
      tongUnit: 710,
      tongTeus: 770,
    },
    {
      hangKhaiThac: "LTS",
      f20: 120,
      f40dc: 70,
      f40hc: 100,
      f45: 50,
      e20: 40,
      e40dc: 65,
      e40hc: 85,
      e45: 55,
      ref20: 20,
      ref40: 30,
      unit: 635,
      teus: 695,
      tongUnit: 640,
      tongTeus: 700,
    },
    {
      hangKhaiThac: "MSK",
      f20: 180,
      f40dc: 90,
      f40hc: 150,
      f45: 70,
      e20: 55,
      e40dc: 85,
      e40hc: 95,
      e45: 60,
      ref20: 40,
      ref40: 35,
      unit: 830,
      teus: 890,
      tongUnit: 835,
      tongTeus: 895,
    },
    {
      hangKhaiThac: "ONE",
      f20: 200,
      f40dc: 110,
      f40hc: 170,
      f45: 90,
      e20: 60,
      e40dc: 100,
      e40hc: 115,
      e45: 70,
      ref20: 50,
      ref40: 40,
      unit: 995,
      teus: 1050,
      tongUnit: 1000,
      tongTeus: 1055,
    },
    {
      hangKhaiThac: "SML",
      f20: 160,
      f40dc: 85,
      f40hc: 140,
      f45: 65,
      e20: 50,
      e40dc: 80,
      e40hc: 90,
      e45: 55,
      ref20: 35,
      ref40: 30,
      unit: 765,
      teus: 820,
      tongUnit: 770,
      tongTeus: 825,
    },
    {
      hangKhaiThac: "YML",
      f20: 170,
      f40dc: 95,
      f40hc: 145,
      f45: 75,
      e20: 55,
      e40dc: 90,
      e40hc: 105,
      e45: 65,
      ref20: 45,
      ref40: 40,
      unit: 845,
      teus: 905,
      tongUnit: 850,
      tongTeus: 910,
    },
    {
      hangKhaiThac: "Tổng",
      f20: 1040,
      f40dc: 530,
      f40hc: 825,
      f45: 410,
      e20: 305,
      e40dc: 495,
      e40hc: 580,
      e45: 355,
      ref20: 220,
      ref40: 200,
      unit: 4720,
      teus: 4960,
      tongUnit: 4750,
      tongTeus: 5000,
    },
  ];
  return (
    <>
      {toggleViewMode === "chart" ? (
        <div style={{ position: "relative" }}>
          {/* Chart */}
          <ResponsiveContainer width="100%" height={700}>
            <BarChart
              data={rowData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hangKhaiThac" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="f20" fill="#8884d8" name="20F" barSize={30} />
              <Bar dataKey="f40dc" fill="#82ca9d" name="40DC F" barSize={30} />
              <Bar dataKey="f40hc" fill="#ffc658" name="40HC F" barSize={30} />
              <Bar dataKey="f45" fill="#ff7f50" name="45F" barSize={30} />
              <Bar dataKey="e20" fill="#8884d8" name="20E" barSize={30} />
              <Bar dataKey="e40dc" fill="#a4de6c" name="40DC E" barSize={30} />
              <Bar dataKey="e40hc" fill="#d0ed57" name="40HC E" barSize={30} />
              <Bar dataKey="unit" fill="#8884d8" name="Unit" barSize={30} />
              <Bar dataKey="teus" fill="#ff9f50" name="TEUS" barSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : toggleViewMode === "doc" ? (
        // Table
        <AgGridComponent
          rowData={rowData}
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
