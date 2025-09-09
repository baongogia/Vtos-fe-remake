/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { FaChartBar } from "react-icons/fa";
import { GrDocumentText } from "react-icons/gr";
import { useTranslations } from "next-intl";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { getGateInOut_Total } from "@/services/rp/api";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { SumCont } from "./page";
import ContReport from "./ContReport";


function Total({
  filter,
  onSubmit,
  activeTabKey,
  fullData,
}: {
  filter: any;
  onSubmit: number;
  activeTabKey: string;
  fullData?: SumCont;
}) {
  const t = useTranslations("GateInOut");
  const [toggleViewMode, setToggleViewMode] = useState("chart");
  const [rowData, setRowData] = useState<any[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("operator"), field: "oprCD" },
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
          { headerName: "20F", field: "_20fo" },
          { headerName: "40DC F", field: "_40fo_dc" },
          { headerName: "40HC F", field: "_40fo_hc" },
          { headerName: "45F", field: "_45fo" },
          { headerName: "20E", field: "_20eo" },
          { headerName: "40DC E", field: "_40eo_dc" },
          { headerName: "40HC E", field: "_40eo_hc" },
          { headerName: "45E", field: "_45eo" },
          { headerName: "20Ref", field: "_20foref" },
          { headerName: "40Ref", field: "_40foref" },
          { headerName: t("unit"), field: "unito" },
          { headerName: t("TEUS"), field: "teuso" },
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

      let allData = response?.data;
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

  // compute totals reliably using numbers
  const totals = Array.isArray(rowData) && rowData.length > 0
    ? rowData.reduce(
      (acc, curr) => ({
        _20fi: acc._20fi + safeNum(curr._20fi),
        _40fi_dc: acc._40fi_dc + safeNum(curr._40fi_dc),
        _40fi_hc: acc._40fi_hc + safeNum(curr._40fi_hc),
        _45fi: acc._45fi + safeNum(curr._45fi),
        _20ei: acc._20ei + safeNum(curr._20ei),
        _40ei_dc: acc._40ei_dc + safeNum(curr._40ei_dc),
        _40ei_hc: acc._40ei_hc + safeNum(curr._40ei_hc),
        _45ei: acc._45ei + safeNum(curr._45ei),
        _20firef: acc._20firef + safeNum(curr._20firef),
        _40firef: acc._40firef + safeNum(curr._40firef),
        uniti: acc.uniti + safeNum(curr.uniti),
        teusi: acc.teusi + safeNum(curr.teusi),

        _20fo: acc._20fo + safeNum(curr._20fo),
        _40fo_dc: acc._40fo_dc + safeNum(curr._40fo_dc),
        _40fo_hc: acc._40fo_hc + safeNum(curr._40fo_hc),
        _45fo: acc._45fo + safeNum(curr._45fo),
        _20eo: acc._20eo + safeNum(curr._20eo),
        _40eo_dc: acc._40eo_dc + safeNum(curr._40eo_dc),
        _40eo_hc: acc._40eo_hc + safeNum(curr._40eo_hc),
        _45eo: acc._45eo + safeNum(curr._45eo),
        _20foref: acc._20foref + safeNum(curr._20foref),
        _40foref: acc._40foref + safeNum(curr._40foref),
        unito: acc.unito + safeNum(curr.unito),
        teuso: acc.teuso + safeNum(curr.teuso),

        unitio: acc.unitio + safeNum(curr.unitio),
        teusio: acc.teusio + safeNum(curr.teusio),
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

  const totalItem = rowData.filter((item) => item.oprCD !== "Tổng");
  const pinnedBottomRowData = useMemo(() => rowData.filter((row) => row.oprCD === "Tổng"), [rowData]);

  // Prepare pie data with simple HEX fills (reliable)
  const pieChartData = {
    vaoCong: [
      { name: "20F", value: safeNum(totals._20fi), fill: "#8884d8" },
      { name: "40DC", value: safeNum(totals._40fi_dc), fill: "#82ca9d" },
      { name: "40HC", value: safeNum(totals._40fi_hc), fill: "#ffc658" },
      { name: "45F", value: safeNum(totals._45fi), fill: "#ff8042" },
      { name: "20Ref", value: safeNum(totals._20firef), fill: "#8dd1e1" },
      { name: "40Ref", value: safeNum(totals._40firef), fill: "#a4de6c" },
    ],
    raCong: [
      { name: "20F", value: safeNum(totals._20fo), fill: "#8884d8" },
      { name: "40DC", value: safeNum(totals._40fo_dc), fill: "#82ca9d" },
      { name: "40HC", value: safeNum(totals._40fo_hc), fill: "#ffc658" },
      { name: "45F", value: safeNum(totals._45fo), fill: "#ff8042" },
      { name: "20Ref", value: safeNum(totals._20foref), fill: "#8dd1e1" },
      { name: "40Ref", value: safeNum(totals._40foref), fill: "#a4de6c" },
    ],
    tongTEUSUnit: [
      { name: "Tổng Unit", value: safeNum(totals.unitio), fill: "#FFA07A" },
      { name: "Tổng TEUS", value: safeNum(totals.teusio), fill: "#20B2AA" },
    ],
  };

  const renderPieChart = (data: any[], title: string) => (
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
          >
            {data.map((entry: any, idx: number) => (
              <Cell key={`cell-${idx}`} fill={entry.fill} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
      <h4 style={{ textAlign: "center" }}>{title}</h4>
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
        <div style={{ position: "relative" }}>
          <div style={{ display: "flex" }}>
            {renderPieChart(pieChartData.vaoCong, "Vào Cổng")}
            {renderPieChart(pieChartData.raCong, "Ra Cổng")}
          </div>
          <div style={{ width: "100%", marginTop: 8 }}>
            <div style={{ display: "flex", justifyContent: "center" }}>
              {renderPieChart(pieChartData.tongTEUSUnit, "Tổng Unit và TEUS")}
            </div>
          </div>
        </div>
      ) : toggleViewMode === "doc" ? (
        <>
          <AgGridComponent
            rowData={totalItem}
            columnDefs={columnDefs}
            maxRowsVisible={12}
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
