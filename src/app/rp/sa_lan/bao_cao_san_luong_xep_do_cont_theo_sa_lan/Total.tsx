/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { FaChartBar } from "react-icons/fa";
import { GrDocumentText } from "react-icons/gr";
import { useTranslations } from "next-intl";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getBaoCaoSanLuongXepDoContTheoSaLanAll } from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { showError, showInfo } from "@/hooks/useNotification";
import ContReport from "@/components/report/ContReport";

interface DetailsProps {
  filter: any;
  onSubmit: number;
}

interface SumCount {
  sum20f: number;
  sum20e: number;
  sum40f: number;
  sum40e: number;
  sum45f: number;
  sum45e: number;
  totalContainers: number;
  totalTeu: number;
  totalWeight: number;
  [key: string]: any;
}

export default function Total({ filter, onSubmit }: DetailsProps) {
  const t = useTranslations("ContainerLoadingUnloadingProductivityReportBarge");
  const mes = useTranslations("HandleNotion");
  const [toggleViewMode, setToggleViewMode] = useState("chart");
  const gridRef = useRef<AgGridReact>(null);
  const [fullData, setFullData] = useState<SumCount>({
    sum20f: 0,
    sum20e: 0,
    sum40f: 0,
    sum40e: 0,
    sum45f: 0,
    sum45e: 0,
    totalContainers: 0,
    totalTeu: 0,
    totalWeight: 0,
  });
  const [rowData, setRowData] = useState<any[]>([]);

  const columnDefs = [
    { headerName: t("bargeVoyage") || "Barge/Voy", field: "barge_voy" },
    { headerName: t("portDelivery") || "Terminal", field: "terminal_cd" },
    { headerName: t("note") || "Note", field: "note" },
    {
      headerName: t("importBarge") || "Import",
      children: [
        { headerName: "20'", field: "i20" },
        { headerName: "40'", field: "i40" },
        { headerName: "45'", field: "i45" },
        { headerName: "20'RF", field: "i20rf" },
        { headerName: "40'RF", field: "i40rf" },
        { headerName: t("unit") || "Unit", field: "uniti" },
        { headerName: t("teus") || "TEUS", field: "teusi" },
      ],
    },
    {
      headerName: t("exportBarge") || "Export",
      children: [
        { headerName: "20'", field: "e20" },
        { headerName: "40'", field: "e40" },
        { headerName: "45'", field: "e45" },
        { headerName: "20'RF", field: "e20rf" },
        { headerName: "40'RF", field: "e40rf" },
        { headerName: t("unit") || "Unit", field: "unite" },
        { headerName: t("teus") || "TEUS", field: "teuse" },
      ],
    },
    {
      headerName: t("empty") || "Empty",
      children: [
        { headerName: "20'", field: "ee20" },
        { headerName: "40'", field: "ee40" },
        { headerName: "45'", field: "ee45" },
        { headerName: t("unit") || "Unit", field: "unitee" },
        { headerName: t("teus") || "TEUS", field: "teusee" },
      ],
    },
    {
      headerName: t("totall") || "Total",
      children: [
        {
          headerName: t("full") || "Full",
          children: [
            { headerName: "20'", field: "tie20" },
            { headerName: "40'", field: "tie40" },
            { headerName: "45'", field: "tie45" },
            { headerName: "20'RF", field: "tie20rf" },
            { headerName: "40'RF", field: "tie40rf" },
          ],
        },
        {
          headerName: t("empty") || "Empty",
          children: [
            { headerName: "20'", field: "tee20" },
            { headerName: "40'", field: "tee40" },
            { headerName: "45'", field: "tee45" },
          ],
        },
      ],
    },
    { headerName: t("unit") || "Unit", field: "unitieee" },
    { headerName: t("teus") || "TEUS", field: "teustieee" },
  ];

  const fetchData = React.useCallback(
    async (
      operationCode: string,
      cntrClassCd: string,
      cargoTypeName: string,
      sizeType: string,
      isLocal: string,
      fe: string,
      terminalCode: string,
      deliverType: string,
      shipKey: string,
      rdOin: string,
      fromDate: string,
      toDate: string,
      cbQuy: string
    ) => {
      try {
        const res = await getBaoCaoSanLuongXepDoContTheoSaLanAll(
          operationCode,
          cntrClassCd,
          cargoTypeName,
          sizeType,
          isLocal,
          fe,
          terminalCode,
          deliverType,
          shipKey,
          rdOin,
          fromDate,
          toDate,
          cbQuy
        );

        // API assumed to return { data: { data: [...], sumCount: {...} } }
        const allData = res.data || [];
        const sumCount = res.data.sumCount || {};

        // Ensure fields types are consistent (strings in your format); convert numbers to strings if necessary
        const normalized = allData.map((r: any) => {
          // convert undefined to "0" for numeric fields, keep strings as-is
          const norm: any = { ...r };
          const numericFields = [
            "i20",
            "i40",
            "i45",
            "i20rf",
            "i40rf",
            "uniti",
            "teusi",
            "e20",
            "e40",
            "e45",
            "e20rf",
            "e40rf",
            "unite",
            "teuse",
            "ee20",
            "ee40",
            "ee45",
            "unitee",
            "teusee",
            "tie20",
            "tie40",
            "tie45",
            "tie20rf",
            "tie40rf",
            "tee20",
            "tee40",
            "tee45",
            "unitieee",
            "teustieee",
          ];
          numericFields.forEach((k) => {
            if (norm[k] === undefined || norm[k] === null || norm[k] === "") {
              norm[k] = "0";
            } else {
              // keep string representation if already string, else convert to string
              norm[k] = typeof norm[k] === "string" ? norm[k] : String(norm[k]);
            }
          });
          // ensure required text fields exist
          norm.bargeVoy = norm.bargeVoy ?? "";
          norm.terminalCode = norm.terminalCode ?? "";
          norm.note = norm.note ?? "";
          return norm;
        });

        setRowData(normalized);
        // map sumCount to fullData - expecting numeric values
        setFullData({
          sum20f: Number(sumCount.sum20f || 0),
          sum20e: Number(sumCount.sum20e || 0),
          sum40f: Number(sumCount.sum40f || 0),
          sum40e: Number(sumCount.sum40e || 0),
          sum45f: Number(sumCount.sum45f || 0),
          sum45e: Number(sumCount.sum45e || 0),
          totalContainers: Number(sumCount.totalContainers || 0),
          totalTeu: Number(sumCount.totalTeu || 0),
          totalWeight: Number(sumCount.totalWeight || 0),
          ...sumCount,
        });
        showInfo(mes("successs"));
      } catch (error: any) {
        showError(error.message || "Fetch error");
      }
    },
    [mes]
  );

  useEffect(() => {
    if (onSubmit > 0) {
      fetchData(
        filter.operationCode,
        filter.cntrClassCd,
        filter.cargoTypeName,
        filter.sizeType,
        filter.isLocal,
        filter.fe,
        filter.terminalCode,
        filter.deliverType,
        filter.selectedShip,
        filter.rdOin,
        filter.fromDate,
        filter.toDate,
        ""
      );
    }
  }, [onSubmit, fetchData, filter]);

  // Calculate totals for each field (convert string values to number safely)
  const toNum = (v: any) => {
    if (v === undefined || v === null || v === "") return 0;
    const n = Number(String(v).replace(/,/g, ""));
    return Number.isFinite(n) ? n : 0;
  };

  const totalRow = rowData.reduce(
    (acc, curr) => {
      acc.i20 += toNum(curr.i20);
      acc.i40 += toNum(curr.i40);
      acc.i45 += toNum(curr.i45);
      acc.i20rf += toNum(curr.i20rf);
      acc.i40rf += toNum(curr.i40rf);
      acc.uniti += toNum(curr.uniti);
      acc.teusi += toNum(curr.teusi);

      acc.e20 += toNum(curr.e20);
      acc.e40 += toNum(curr.e40);
      acc.e45 += toNum(curr.e45);
      acc.e20rf += toNum(curr.e20rf);
      acc.e40rf += toNum(curr.e40rf);
      acc.unite += toNum(curr.unite);
      acc.teuse += toNum(curr.teuse);

      acc.ee20 += toNum(curr.ee20);
      acc.ee40 += toNum(curr.ee40);
      acc.ee45 += toNum(curr.ee45);
      acc.unitee += toNum(curr.unitee);
      acc.teusee += toNum(curr.teusee);

      acc.tie20 += toNum(curr.tie20);
      acc.tie40 += toNum(curr.tie40);
      acc.tie45 += toNum(curr.tie45);
      acc.tie20rf += toNum(curr.tie20rf);
      acc.tie40rf += toNum(curr.tie40rf);

      acc.tee20 += toNum(curr.tee20);
      acc.tee40 += toNum(curr.tee40);
      acc.tee45 += toNum(curr.tee45);

      acc.unitieee += toNum(curr.unitieee);
      acc.teustieee += toNum(curr.teustieee);
      return acc;
    },
    {
      bargeVoy: "Tổng",
      terminalCode: "",
      note: "",
      i20: 0,
      i40: 0,
      i45: 0,
      i20rf: 0,
      i40rf: 0,
      uniti: 0,
      teusi: 0,
      e20: 0,
      e40: 0,
      e45: 0,
      e20rf: 0,
      e40rf: 0,
      unite: 0,
      teuse: 0,
      ee20: 0,
      ee40: 0,
      ee45: 0,
      unitee: 0,
      teusee: 0,
      tie20: 0,
      tie40: 0,
      tie45: 0,
      tie20rf: 0,
      tie40rf: 0,
      tee20: 0,
      tee40: 0,
      tee45: 0,
      unitieee: 0,
      teustieee: 0,
    }
  );

  const COLORS: { [key: string]: string } = {
    "Hàng Nhập": "#8884d8",
    "Hàng Xuất": "#82ca9d",
    "Hàng Đầy": "#ffc658",
    "Hàng Rỗng": "#ff8042",
    Tổng: "#a4de6c",
  };

  const chartData = [
    // Hàng Nhập (Import)
    { name: "Import 20'", value: totalRow.i20, category: "Hàng Nhập" },
    { name: "Import 40'", value: totalRow.i40, category: "Hàng Nhập" },
    { name: "Import 45'", value: totalRow.i45, category: "Hàng Nhập" },
    { name: "Import 20RF", value: totalRow.i20rf, category: "Hàng Nhập" },
    { name: "Import 40RF", value: totalRow.i40rf, category: "Hàng Nhập" },

    // Hàng Xuất (Export)
    { name: "Export 20'", value: totalRow.e20, category: "Hàng Xuất" },
    { name: "Export 40'", value: totalRow.e40, category: "Hàng Xuất" },
    { name: "Export 45'", value: totalRow.e45, category: "Hàng Xuất" },
    { name: "Export 20RF", value: totalRow.e20rf, category: "Hàng Xuất" },
    { name: "Export 40RF", value: totalRow.e40rf, category: "Hàng Xuất" },

    // Hàng Đầy (Full) -> fields tie*
    { name: "Full 20'", value: totalRow.tie20, category: "Hàng Đầy" },
    { name: "Full 40'", value: totalRow.tie40, category: "Hàng Đầy" },
    { name: "Full 45'", value: totalRow.tie45, category: "Hàng Đầy" },
    { name: "Full 20RF", value: totalRow.tie20rf, category: "Hàng Đầy" },
    { name: "Full 40RF", value: totalRow.tie40rf, category: "Hàng Đầy" },

    // Hàng Rỗng (Empty) -> tee*
    { name: "Empty 20'", value: totalRow.tee20, category: "Hàng Rỗng" },
    { name: "Empty 40'", value: totalRow.tee40, category: "Hàng Rỗng" },
    { name: "Empty 45'", value: totalRow.tee45, category: "Hàng Rỗng" },

    // Tổng Unit và TEU
    { name: "Total Unit", value: totalRow.unitieee, category: "Tổng" },
    { name: "Total TEU", value: totalRow.teustieee, category: "Tổng" },
  ];

const onFilterTextBoxChanged = useCallback(() => { gridRef.current!.api.setGridOption( "quickFilterText", (document.getElementById("filter-text-box") as HTMLInputElement).value ); }, []);

  return (
    <>
      {toggleViewMode === "chart" ? (
        <div style={{ position: "relative" }}>
          {/* Chart */}
          <ResponsiveContainer width="100%" height={650}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend
                payload={[
                  {
                    value: "Hàng Nhập",
                    type: "square",
                    color: COLORS["Hàng Nhập"],
                  },
                  {
                    value: "Hàng Xuất",
                    type: "square",
                    color: COLORS["Hàng Xuất"],
                  },
                  {
                    value: "Hàng",
                    type: "square",
                    color: COLORS["Hàng Đầy"],
                  },
                  {
                    value: "Rỗng",
                    type: "square",
                    color: COLORS["Hàng Rỗng"],
                  },
                  { value: "Tổng", type: "square", color: COLORS["Tổng"] },
                ]}
              />
              <Bar dataKey="value" name="Tổng Giá Trị">
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[entry.category as keyof typeof COLORS]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : toggleViewMode === "doc" ? (
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={42}
            pinnedBottomRowData={[totalRow]}
            headerHeight={36}
            columnFlex={0}
            gridRef={gridRef}
            showSearch={true}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: "Tìm kiếm...",
              onInput: onFilterTextBoxChanged,
            }}
          />
          <ContReport fullData={fullData} hiddenItems={["20r", "40r", "45r"]} />
        </>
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
