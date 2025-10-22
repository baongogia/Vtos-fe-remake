/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getContainerThroughputReport } from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaChartBar } from "react-icons/fa";
import { GrDocumentText } from "react-icons/gr";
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
import "./style.scss";

  function Total({
  filter,
  count,
  activeTabKey,
  // fullData,
}: {
  filter: any;
  count: number;
  activeTabKey: string;
  // fullData?: SumCont;
}) {
  const t = useTranslations("ContainerThroughputReportVesselToTal");
  const mes = useTranslations("HandleNotion");
  const [toggleViewMode, setToggleViewMode] = useState("doc");
  const [rowData, setRowData] = useState<any[]>([]);
  const gridRef = useRef<AgGridReact>(null);

   const fetchData = React.useCallback(async () => {
    if (!filter) return;
    try {
      const response = await getContainerThroughputReport(
        filter.fromDate,
        filter.toDate,
        filter.cntrClass,
        filter.shipKey,
        filter.oprCode?.toString() || ""
      );
      const allData = response.data.data;
      setRowData(allData);
      if (allData.length === 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (error: any) {
      showError(error?.message);
    }
  }, [filter]);

    useEffect(() => {
    // if (count ? count > 0 : "") {
    //   fetchData();
    // }
    if (count > 0 && activeTabKey === "1") {
      fetchData();
    }
  }, [count, fetchData]);

  const columnDefs = [
    {
      headerName: t("shipVoy"), //Tàu chuyến
      field: "shipName",
    },
    { headerName: t("bd"), field: "berthDate" }, //BD
    { headerName: t("port"), field: "berthNo" }, //PORT
    { headerName: t("work"), field: "tacNghiep" }, //Tác nghiệp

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

  const totalItem = useMemo(
    () => rowData.filter((item) => ((item.shipName !== "TỔNG CỘNG") && (item.shipName !== "TỔNG"))),
    [rowData]
  );

  const COLORS: { [key: string]: string } = {
    "Tàu Bãi": "#8884d8",
    "Tàu Xà Lan Ô TÔ": "#82ca9d",
    Tổng: "#ffc658",
  };

  const TotalChart = ({ rowData }: { rowData: any[] }) => {
    const totalData = useMemo(
      () => rowData.find((item) => item.shipName === "TỔNG"),
      [rowData]
    );

    const chartData = [
      // Tàu Bãi
      { name: "LD 20'", value: totalData?.ld2, category: "Tàu Bãi" },
      { name: "DG 20'", value: totalData?.dg2, category: "Tàu Bãi" },
      { name: "OG 20'", value: totalData?.og2, category: "Tàu Bãi" },
      { name: "MT 20'", value: totalData?.mt2, category: "Tàu Bãi" },
      { name: "LD 40'", value: totalData?.ld4, category: "Tàu Bãi" },
      { name: "DG 40'", value: totalData?.dg4, category: "Tàu Bãi" },
      { name: "OG 40'", value: totalData?.og4, category: "Tàu Bãi" },
      { name: "MT 40'", value: totalData?.mt4, category: "Tàu Bãi" },
      { name: "LD 45'", value: totalData?.ld45, category: "Tàu Bãi" },
      { name: "DG 45'", value: totalData?.dg45, category: "Tàu Bãi" },
      { name: "OG 45'", value: totalData?.og45, category: "Tàu Bãi" },
      { name: "MT 45'", value: totalData?.mt45, category: "Tàu Bãi" },

      // Tàu Xà Lan Ô TÔ
      { name: "LD 20' X", value: totalData?.ld2X, category: "Tàu Xà Lan Ô TÔ" },
      { name: "DG 20' X", value: totalData?.dg2X, category: "Tàu Xà Lan Ô TÔ" },
      { name: "OG 20' X", value: totalData?.og2X, category: "Tàu Xà Lan Ô TÔ" },
      { name: "MT 20' X", value: totalData?.mt2X, category: "Tàu Xà Lan Ô TÔ" },
      { name: "LD 40' X", value: totalData?.ld4X, category: "Tàu Xà Lan Ô TÔ" },
      { name: "DG 40' X", value: totalData?.dg4X, category: "Tàu Xà Lan Ô TÔ" },
      { name: "OG 40' X", value: totalData?.og4X, category: "Tàu Xà Lan Ô TÔ" },
      { name: "MT 40' X", value: totalData?.mt4X, category: "Tàu Xà Lan Ô TÔ" },
      {
        name: "LD 45' X",
        value: totalData?.ld45X,
        category: "Tàu Xà Lan Ô TÔ",
      },
      {
        name: "DG 45' X",
        value: totalData?.dg45X,
        category: "Tàu Xà Lan Ô TÔ",
      },
      {
        name: "OG 45' X",
        value: totalData?.og45X,
        category: "Tàu Xà Lan Ô TÔ",
      },
      {
        name: "MT 45' X",
        value: totalData?.mt45X,
        category: "Tàu Xà Lan Ô TÔ",
      },

      // Tổng
      { name: "Unit", value: (totalData?.ds_unit + totalData?.ld_unit), category: "Tổng" },
      { name: "Teu", value: totalData?.teu, category: "Tổng" },
      { name: "Ton", value: totalData?.ton, category: "Tổng" },
    ];

    return (
      <ResponsiveContainer width="100%" height={650}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend
            payload={[
              { value: "Tàu Bãi", type: "square", color: COLORS["Tàu Bãi"] },
              {
                value: "Tàu Xà Lan Ô TÔ",
                type: "square",
                color: COLORS["Tàu Xà Lan Ô TÔ"],
              },
              { value: "Tổng", type: "square", color: COLORS["Tổng"] },
            ]}
          />
          <Bar dataKey="value" fill="#8884d8" name="value" legendType="rect">
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[entry.category as string]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    );
  };

  const pinnedBottomRowData = useMemo(() => { 
    return rowData.filter((row) => ((row.shipName === "TỔNG CỘNG") || (row.shipName === "TỔNG"))); 
  }, [rowData]);

 

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);


  return (
    <>
      {toggleViewMode === "chart" ? (
        <>
          <TotalChart rowData={rowData} />
        </>
      ) : toggleViewMode === "doc" ? (
        // Table
        <AgGridComponent
          rowData={totalItem}
          columnDefs={columnDefs}
          maxRowsVisible={12}
          columnFlex={0}
          gridRef={gridRef}
          headerHeight={36}
          pinnedBottomRowData={pinnedBottomRowData}
          // add style for pinned row
          getRowStyle={(params: any) => {
            if (params.node.rowPinned) {
              return {
                color: "red",
                fontWeight: "bold",
                fontSize: "15px",
                backgroundImage: "url('/assets/image/bg.png')",
              }; // Gán lớp CSS cho dòng "TỔNG"
            }
            // if (params.data.thietbi === "TỔNG") {
            //   return {
            //     display: "none",
            //   };
            // }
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
