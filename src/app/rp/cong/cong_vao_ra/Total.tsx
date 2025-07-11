/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Tooltip, Legend, ResponsiveContainer, PieChart, Pie } from "recharts";
import { FaChartBar } from "react-icons/fa";
import { GrDocumentText } from "react-icons/gr";
import { useTranslations } from "next-intl";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { getGateInOut_Total } from "@/services/rp/api";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

function Total({
  filter,
  onSubmit,
  activeTabKey,
}: {
  filter: any;
  onSubmit: number;
  activeTabKey: string;
}) {
  const t = useTranslations("GateInOut");
  const [toggleViewMode, setToggleViewMode] = useState("chart");
  const [rowData, setRowData] = useState<any[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("operator"), field: "hangKhaiThac" },
      {
        headerName: t("enterGateOrBarge"),
        children: [
          { headerName: "20F", field: "_20fi" },
          { headerName: "40DC F", field: "_40fi_dc" },
          { headerName: "40HC F", field: "_40fi_hc" },
          { headerName: "45F", field: "_45fi" },
          { headerName: "20E", field: "_20ei" },
          { headerName: "40DC E", field: "_40ei_dc" },
          { headerName: "40HC E", field: "_40ei_hc" },
          { headerName: "45E", field: "_45ei" },
          { headerName: "20Ref", field: "_20firef" },
          { headerName: "40Ref", field: "_40firef" },
          { headerName: t("unit"), field: "uniti" },
          { headerName: t("TEUS"), field: "teusi" },
        ],
      },
      {
        headerName: t("exitGateOrBarge"),
        children: [
          { headerName: "20E", field: "_20fo" },
          { headerName: "40DC E", field: "_40fo_dc" },
          { headerName: "40HC E", field: "_40fo_hc" },
          { headerName: "45F", field: "_45fo" },
          { headerName: "20E", field: "_20eo" },
          { headerName: "40DC E", field: "_40eo_dc" },
          { headerName: "40HC E", field: "_40eo_hc" },
          { headerName: "45E", field: "_45eo" },
          { headerName: "20Ref", field: "_20foref" },
          { headerName: "40Ref", field: "_40foref" },
          { headerName: t("unit"), field: "uniti" },
          { headerName: t("TEUS"), field: "teusi" },
        ],
      },
      {
        headerName: t("total"),
        children: [
          { headerName: t("totalUnits"), field: "unitio" },
          { headerName: t("totalTEUS"), field: "teusio" },
        ],
      },
    ],
    [t]
  );

  const fetchData = useCallback(async () => {
    if (!filter.timeIn || !filter.timeOut) {
      showWarning(t("pleaseSelectDate"));
      return;
    }
  
    try {
      const response = await getGateInOut_Total(
        filter.timeIn,
        filter.timeOut,
        filter.chkIn,
        filter.chkOut,
        filter.operationCode,
        filter.cargoType,
        filter.cjModeCD,
        filter.dMethodCD,
        filter.isLocal,
        filter.isTruckBarge,
        filter.paymentType,
        filter.chkQuaHanLenh,
        filter.cmStatus,
        filter.status,
        filter.transistCD,
        filter.terminalCD,
        filter.isoSztp,
        filter.chkStuffUnStuff,
        filter.shipKey,
      );
  
      let allData = response?.data?.data;
      
      // Nếu không phải mảng, gán giá trị mặc định là []
      if (!Array.isArray(allData)) {
        allData = [];
      }
  
      setRowData(allData);
  
      if (allData.length === 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (error: any) {
      showError(error.response?.data?.message || "Lỗi không xác định");
    }
  }, [filter, mes]);

  
  useEffect(() => {
    if (onSubmit > 0 && activeTabKey === "2") {
      fetchData();
    }
  }, [onSubmit, fetchData, activeTabKey]);


  const totals = Array.isArray(rowData) && rowData.length > 0
  ? rowData.reduce(
      (acc, curr) => ({
        _20fi: acc._20fi + (curr._20fi || 0),
        _40fi_dc: acc._40fi_dc + (curr._40fi_dc || 0),
        _40fi_hc: acc._40fi_hc + (curr._40fi_hc || 0),
        _45fi: acc._45fi + (curr._45fi || 0),
        _20ei: acc._20ei + (curr._20ei || 0),
        _40ei_dc: acc._40ei_dc + (curr._40ei_dc || 0),
        _40ei_hc: acc._40ei_hc + (curr._40ei_hc || 0),
        _45ei: acc._45ei + (curr._45ei || 0),
        _20firef: acc._20firef + (curr._20firef || 0),
        _40firef: acc._40firef + (curr._40firef || 0),
        uniti: acc.uniti + (curr.uniti || 0),
        teusi: acc.teusi + (curr.teusi || 0),

        _20fo: acc._20fo + (curr._20fo || 0),
        _40fo_dc: acc._40fo_dc + (curr._40fo_dc || 0),
        _40fo_hc: acc._40fo_hc + (curr._40fo_hc || 0),
        _45fo: acc._45fo + (curr._45fo || 0),
        _20eo: acc._20eo + (curr._20eo || 0),
        _40eo_dc: acc._40eo_dc + (curr._40eo_dc || 0),
        _40eo_hc: acc._40eo_hc + (curr._40eo_hc || 0),
        _45eo: acc._45eo + (curr._45eo || 0),
        _20foref: acc._20foref + (curr._20foref || 0),
        _40foref: acc._40foref + (curr._40foref || 0),
        unito: acc.unito + (curr.unito || 0),
        teuso: acc.teuso + (curr.teuso || 0),

        unitio: acc.unitio + (curr.unitio || 0),
        teusio: acc.teusio + (curr.teusio || 0),
      }),
      {
        _20fi: 0,
        _40fi_dc: 0,
        _40fi_hc: 0,
        _45fi: 0,
        _20ei: 0,
        _40ei_dc: 0,
        _40ei_hc: 0,
        _45ei: 0,
        _20firef: 0,
        _40firef: 0,
        uniti: 0,
        teusi: 0,

        _20fo: 0,
        _40fo_dc: 0,
        _40fo_hc: 0,
        _45fo: 0,
        _20eo: 0,
        _40eo_dc: 0,
        _40eo_hc: 0,
        _45eo: 0,
        _20foref: 0,
        _40foref: 0,
        unito: 0,
        teuso: 0,

        unitio: 0,
        teusio: 0,
      }
    )
  : {
      _20fi: 0,
      _40fi_dc: 0,
      _40fi_hc: 0,
      _45fi: 0,
      _20ei: 0,
      _40ei_dc: 0,
      _40ei_hc: 0,
      _45ei: 0,
      _20firef: 0,
      _40firef: 0,
      uniti: 0,
      teusi: 0,

      _20fo: 0,
      _40fo_dc: 0,
      _40fo_hc: 0,
      _45fo: 0,
      _20eo: 0,
      _40eo_dc: 0,
      _40eo_hc: 0,
      _45eo: 0,
      _20foref: 0,
      _40foref: 0,
      unito: 0,
      teuso: 0,

      unitio: 0,
      teusio: 0,
    };

  const rowDataWithTotal = [
  ...rowData,
  {
    hangKhaiThac: "Tổng",
    ...totals,
  },
];


const pieChartData = {
  vaoCong: [
    { name: "20F", value: totals._20fi, fill: "url(#gradientF20)" },
    { name: "40DC", value: totals._40fi_dc, fill: "url(#gradient40DC)" },
    { name: "40HC", value: totals._40fi_hc, fill: "url(#gradient40HC)" },
    { name: "45F", value: totals._45fi, fill: "url(#gradient45F)" },
    { name: "20Ref", value: totals._20firef, fill: "url(#gradient20Ref)" },
    { name: "40Ref", value: totals._40firef, fill: "url(#gradient40Ref)" },
  ],
  raCong: [
    { name: "20E", value: totals._20eo, fill: "url(#gradientF20)" },
    { name: "40DC", value: totals._40eo_dc, fill: "url(#gradient40DC)" },
    { name: "40HC", value: totals._40eo_hc, fill: "url(#gradient40HC)" },
    { name: "45E", value: totals._45eo, fill: "url(#gradient45F)" },
    { name: "20Ref", value: totals._20foref, fill: "url(#gradient20Ref)" },
    { name: "40Ref", value: totals._40foref, fill: "url(#gradient40Ref)" },
  ],
  tongTEUSUnit: [
    { name: "Tổng Unit", value: totals.unitio, fill: "url(#gradientUnit)" },
    { name: "Tổng TEUS", value: totals.teusio, fill: "url(#gradientTEUS)" },
  ],
};

  
  const renderPieChart = (data: any, title: any) => (
    <div style={{ width: "50%" }}>
      <ResponsiveContainer width="100%" height={350}>
        <PieChart>
          <Pie
            dataKey="value"
            data={data}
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
      <h4 style={{ textAlign: "center" }}>{title}</h4>
    </div>
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <>
      {toggleViewMode === "chart" && Array.isArray(rowData) && rowData.length > 0 ? (
        <div style={{ position: "relative" }}>
          {/* Chart */}
          <div style={{ display: "flex" }}>
      {renderPieChart(pieChartData.vaoCong, "Vào Cổng")}
      {renderPieChart(pieChartData.raCong, "Ra Cổng")}
    </div>

          {/* Biểu đồ Tổng TEUS và Unit */}
          <div style={{ width: "100%" }}>
      {renderPieChart(pieChartData.tongTEUSUnit, "Tổng Unit và TEUS")}
    </div>
        </div>
      ) : toggleViewMode === "doc" ? (
        // Table
        <AgGridComponent
          rowData={rowDataWithTotal}
          columnDefs={columnDefs}
          maxRowsVisible={12}
          columnFlex={0}
          gridRef={gridRef}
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
export default Total;
