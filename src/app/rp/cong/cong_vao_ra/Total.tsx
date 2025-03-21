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
import { toast } from "react-toastify";
import { getGateInOut_Total } from "@/services/rp/api";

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


  // const fetchData = useCallback(async () => {
  //   if (!filter.timeIn || !filter.timeOut) {
  //     toast.warning("Please select date");
  //     return;
  //   } else {
  //     try {
  //       const response = await getGateInOut_Total(
  //         filter.timeIn,
  //         filter.timeOut,
  //         filter.chkIn,
  //         filter.chkOut,
  //         filter.operationCode,
  //         filter.cargoType,
  //         filter.cjModeCD,
  //         filter.dMethodCD,
  //         filter.isLocal,
  //         filter.isTruckBarge,
  //         filter.paymentType,
  //         filter.chkQuaHanLenh,
  //         filter.cmStatus,
  //         filter.status,
  //         filter.transistCD,
  //         filter.terminalCD,
  //         filter.isoSztp,
  //         filter.chkStuffUnStuff,
  //         filter.shipKey,
  //       );
  //       const allData = response.data.data;
  //       setRowData(allData);

  //       if (allData.length === 0) {
  //         toast.warning(mes("nofind"));
  //       } else {
  //         toast.success(mes("successs"));
  //       }
  //     } catch (error: any) {
  //       toast.error(error.response.data.message);
  //     }
  //   }
  // }, [filter, mes]);

  const fetchData = useCallback(async () => {
    if (!filter.timeIn || !filter.timeOut) {
      toast.warning("Please select date");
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
        toast.warning(mes("nofind"));
      } else {
        toast.success(mes("successs"));
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Lỗi không xác định");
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
        f20: acc.f20 + (curr.f20 || 0),
        f40dc: acc.f40dc + (curr.f40dc || 0),
        f40hc: acc.f40hc + (curr.f40hc || 0),
        f45: acc.f45 + (curr.f45 || 0),
        ref20: acc.ref20 + (curr.ref20 || 0),
        ref40: acc.ref40 + (curr.ref40 || 0),
        e20: acc.e20 + (curr.e20 || 0),
        e40dc: acc.e40dc + (curr.e40dc || 0),
        e40hc: acc.e40hc + (curr.e40hc || 0),
        e45: acc.e45 + (curr.e45 || 0),
        eref20: acc.eref20 + (curr.eref20 || 0),
        eref40: acc.eref40 + (curr.eref40 || 0),
        totalUnit: acc.totalUnit + (curr.unit || 0) + (curr.eunit || 0),
        totalTeus: acc.totalTeus + (curr.teus || 0) + (curr.eteus || 0),
      }),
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
    )
  : {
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
      { name: "20F", value: totals.f20, fill: "url(#gradientF20)" },
      { name: "40DC", value: totals.f40dc, fill: "url(#gradient40DC)" },
      { name: "40HC", value: totals.f40hc, fill: "url(#gradient40HC)" },
      { name: "45F", value: totals.f45, fill: "url(#gradient45F)" },
      { name: "20Ref", value: totals.ref20, fill: "url(#gradient20Ref)" },
      { name: "40Ref", value: totals.ref40, fill: "url(#gradient40Ref)" },
    ],
    raCong: [
      { name: "20E", value: totals.e20, fill: "url(#gradientF20)" },
      { name: "40DC", value: totals.e40dc, fill: "url(#gradient40DC)" },
      { name: "40HC", value: totals.e40hc, fill: "url(#gradient40HC)" },
      { name: "45E", value: totals.e45, fill: "url(#gradient45F)" },
      { name: "20Ref", value: totals.eref20, fill: "url(#gradient20Ref)" },
      { name: "40Ref", value: totals.eref40, fill: "url(#gradient40Ref)" },
    ],
    tongTEUSUnit: [
      { name: "Tổng Unit", value: totals.totalUnit, fill: "url(#gradientUnit)" },
      { name: "Tổng TEUS", value: totals.totalTeus, fill: "url(#gradientTEUS)" },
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
