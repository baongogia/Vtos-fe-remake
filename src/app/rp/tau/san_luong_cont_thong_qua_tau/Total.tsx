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
interface TotalProps {
  filter?: {
    fromDate: string;
    toDate: string;
    cntrClass: string;
    shipKey: string;
    oprCode: string;
  };
  count?: number;
}
const Total: React.FC<TotalProps> = ({ filter, count }) => {
  const t = useTranslations("ContainerThroughputReportVesselToTal");
  const mes = useTranslations("HandleNotion");
  const [toggleViewMode, setToggleViewMode] = useState("chart");
  const [rowData, setRowData] = useState<any[]>([]);
  const gridRef = useRef<AgGridReact>(null);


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

  // const [rowData, setRowData] = useState([
  //   {
  //     shipVoy: "Voyage 1",
  //     bd: "BD1",
  //     port: "Port A",
  //     work: "Work 1",
  //     ld2: 10,
  //     dg2: 5,
  //     og2: 3,
  //     mt2: 7,
  //     ld4: 20,
  //     dg4: 10,
  //     og4: 8,
  //     mt4: 15,
  //     ld45: 30,
  //     dg45: 15,
  //     og45: 12,
  //     mt45: 22,
  //     ld2X: 12,
  //     dg2X: 6,
  //     og2X: 4,
  //     mt2X: 8,
  //     ld4X: 22,
  //     dg4X: 12,
  //     og4X: 10,
  //     mt4X: 18,
  //     ld45X: 32,
  //     dg45X: 17,
  //     og45X: 14,
  //     mt45X: 25,
  //     unit: 150,
  //     teu: 100,
  //     ton: 200,
  //   },
  //   {
  //     shipVoy: "Voyage 2",
  //     bd: "BD2",
  //     port: "Port B",
  //     work: "Work 2",
  //     ld2: 12,
  //     dg2: 6,
  //     og2: 4,
  //     mt2: 8,
  //     ld4: 22,
  //     dg4: 11,
  //     og4: 9,
  //     mt4: 17,
  //     ld45: 33,
  //     dg45: 16,
  //     og45: 13,
  //     mt45: 24,
  //     ld2X: 14,
  //     dg2X: 7,
  //     og2X: 5,
  //     mt2X: 9,
  //     ld4X: 24,
  //     dg4X: 13,
  //     og4X: 11,
  //     mt4X: 18,
  //     ld45X: 35,
  //     dg45X: 18,
  //     og45X: 15,
  //     mt45X: 27,
  //     unit: 160,
  //     teu: 105,
  //     ton: 210,
  //   },
  //   {
  //     shipVoy: "Voyage 3",
  //     bd: "BD3",
  //     port: "Port C",
  //     work: "Work 3",
  //     ld2: 14,
  //     dg2: 7,
  //     og2: 5,
  //     mt2: 9,
  //     ld4: 24,
  //     dg4: 12,
  //     og4: 10,
  //     mt4: 19,
  //     ld45: 36,
  //     dg45: 18,
  //     og45: 15,
  //     mt45: 26,
  //     ld2X: 16,
  //     dg2X: 8,
  //     og2X: 6,
  //     mt2X: 10,
  //     ld4X: 26,
  //     dg4X: 14,
  //     og4X: 12,
  //     mt4X: 20,
  //     ld45X: 38,
  //     dg45X: 19,
  //     og45X: 16,
  //     mt45X: 29,
  //     unit: 170,
  //     teu: 110,
  //     ton: 220,
  //   },
  //   {
  //     shipVoy: "Voyage 4",
  //     bd: "BD4",
  //     port: "Port D",
  //     work: "Work 4",
  //     ld2: 16,
  //     dg2: 8,
  //     og2: 6,
  //     mt2: 10,
  //     ld4: 26,
  //     dg4: 13,
  //     og4: 11,
  //     mt4: 21,
  //     ld45: 38,
  //     dg45: 19,
  //     og45: 16,
  //     mt45: 28,
  //     ld2X: 18,
  //     dg2X: 9,
  //     og2X: 7,
  //     mt2X: 11,
  //     ld4X: 28,
  //     dg4X: 15,
  //     og4X: 13,
  //     mt4X: 22,
  //     ld45X: 40,
  //     dg45X: 20,
  //     og45X: 17,
  //     mt45X: 31,
  //     unit: 180,
  //     teu: 115,
  //     ton: 230,
  //   },
  //   {
  //     shipVoy: "Voyage 5",
  //     bd: "BD5",
  //     port: "Port E",
  //     work: "Work 5",
  //     ld2: 18,
  //     dg2: 9,
  //     og2: 7,
  //     mt2: 11,
  //     ld4: 28,
  //     dg4: 14,
  //     og4: 12,
  //     mt4: 23,
  //     ld45: 40,
  //     dg45: 20,
  //     og45: 17,
  //     mt45: 30,
  //     ld2X: 20,
  //     dg2X: 10,
  //     og2X: 8,
  //     mt2X: 12,
  //     ld4X: 30,
  //     dg4X: 16,
  //     og4X: 14,
  //     mt4X: 24,
  //     ld45X: 42,
  //     dg45X: 21,
  //     og45X: 18,
  //     mt45X: 33,
  //     unit: 190,
  //     teu: 120,
  //     ton: 240,
  //   },
  //   {
  //     shipVoy: "TỔNG",
  //     bd: "",
  //     port: "",
  //     work: "",
  //     ld2: 70,
  //     dg2: 35,
  //     og2: 25,
  //     mt2: 55,
  //     ld4: 120,
  //     dg4: 60,
  //     og4: 45,
  //     mt4: 106,
  //     ld45: 180,
  //     dg45: 90,
  //     og45: 75,
  //     mt45: 140,
  //     ld2X: 80,
  //     dg2X: 40,
  //     og2X: 30,
  //     mt2X: 60,
  //     ld4X: 130,
  //     dg4X: 70,
  //     og4X: 55,
  //     mt4X: 98,
  //     ld45X: 170,
  //     dg45X: 85,
  //     og45X: 70,
  //     mt45X: 120,
  //     unit: 850,
  //     teu: 550,
  //     ton: 1050,
  //   },
  // ]);

  const totalItem = useMemo(
    () => rowData.filter((item) => item.shipVoy !== "TỔNG"),
    [rowData]
  );

  const COLORS: { [key: string]: string } = {
    "Tàu Bãi": "#8884d8",
    "Tàu Xà Lan Ô TÔ": "#82ca9d",
    Tổng: "#ffc658",
  };

  const TotalChart = ({ rowData }: { rowData: any[] }) => {
    const totalData = useMemo(
      () => rowData.find((item) => item.shipVoy === "TỔNG"),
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
    return rowData.filter((row) => row.shipVoy === "TỔNG");
  }, [rowData]);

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

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    if (count ? count > 0 : "") {
      fetchData();
    }
  }, [count, fetchData]);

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
          gridRef={React.createRef()}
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
