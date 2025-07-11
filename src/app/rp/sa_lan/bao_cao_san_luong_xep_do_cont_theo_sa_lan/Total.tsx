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

interface DetailsProps {
  filter: any;
  onSubmit: number;
}
export default function Total({ filter, onSubmit }: DetailsProps) {
  const t = useTranslations("ContainerLoadingUnloadingProductivityReportBarge");
  const mes = useTranslations("HandleNotion");
  const [toggleViewMode, setToggleViewMode] = useState("chart");
  const gridRef = useRef<AgGridReact>(null);
  const columnDefs = [
    { headerName: t("bargeVoyage"), field: "bargeVoyage" },
    { headerName: t("portDelivery"), field: "portDelivery" },
    { headerName: t("note"), field: "note" },
    {
      headerName: t("importBarge"),
      children: [
        {
          headerName: "20'",
          field: "import20",
        },
        {
          headerName: "40'",
          field: "import40",
        },
        {
          headerName: "45'",
          field: "import45",
        },
        {
          headerName: "20'RF",
          field: "import20RF",
        },
        {
          headerName: "40'RF",
          field: "import40RF",
        },
        {
          headerName: t("unit"),
          field: "importUnit",
        },
        {
          headerName: t("teus"),
          field: "importTeus",
        },
      ],
    },
    {
      headerName: t("exportBarge"),
      children: [
        {
          headerName: "20'",
          field: "export20",
        },
        {
          headerName: "40'",
          field: "export40",
        },
        {
          headerName: "45'",
          field: "export45",
        },
        {
          headerName: "20'RF",
          field: "export20RF",
        },
        {
          headerName: "40'RF",
          field: "export40RF",
        },
        {
          headerName: t("unit"),
          field: "exportUnit",
        },
        {
          headerName: t("teus"),
          field: "exportTeus",
        },
      ],
    },
    {
      headerName: t("empty"),
      children: [
        {
          headerName: "20'",
          field: "totalFull20",
        },
        {
          headerName: "40'",
          field: "totalFull40",
        },
        {
          headerName: "45'",
          field: "totalFull45",
        },
        {
          headerName: t("unit"),
          field: "totalFullUnit",
        },
        {
          headerName: t("teus"),
          field: "totalFullTeus",
        },
      ],
    },
    {
      headerName: t("totall"),
      children: [
        {
          headerName: t("full"),
          children: [
            {
              headerName: "20'",
              field: "totalFull20",
            },
            {
              headerName: "40'",
              field: "totalFull40",
            },
            {
              headerName: "45'",
              field: "totalFull45",
            },
            {
              headerName: "20'RF",
              field: "totalFull20RF",
            },
            {
              headerName: "40'RF",
              field: "totalFull40RF",
            },
          ],
        },
        {
          headerName: t("empty"),
          children: [
            {
              headerName: "20'",
              field: "totalEmpty20",
            },
            {
              headerName: "40'",
              field: "totalEmpty40",
            },
            {
              headerName: "45'",
              field: "totalEmpty45",
            },
          ],
        },
      ],
    },
    {
      headerName: t("unit"),
      field: "totalFullUnit",
    },
    {
      headerName: t("teus"),
      field: "totalFullTeus",
    },
  ];
  const rowData = [
    {
      bargeVoyage: "SA LAN LE - STORAGE/CN/CX",
      portDelivery: "CN",
      note: "Regular Operation",
      import20: 120,
      import40: 80,
      import45: 10,
      import20RF: 5,
      import40RF: 2,
      importUnit: 217,
      importTeus: 237,
      export20: 110,
      export40: 70,
      export45: 5,
      export20RF: 4,
      export40RF: 1,
      exportUnit: 190,
      exportTeus: 205,
      totalFull20: 230,
      totalFull40: 150,
      totalFull45: 15,
      totalFull20RF: 9,
      totalFull40RF: 3,
      totalFullUnit: 427,
      totalFullTeus: 442,
      totalEmpty20: 10,
      totalEmpty40: 20,
      totalEmpty45: 5,
      totalEmptyUnit: 35,
      totalEmptyTeus: 40,
    },
    {
      bargeVoyage: "SA LAN WEST - STORAGE/HCM/CX",
      portDelivery: "HCM",
      note: "Special Case",
      import20: 100,
      import40: 70,
      import45: 5,
      import20RF: 3,
      import40RF: 1,
      importUnit: 179,
      importTeus: 193,
      export20: 90,
      export40: 60,
      export45: 4,
      export20RF: 2,
      export40RF: 0,
      exportUnit: 156,
      exportTeus: 170,
      totalFull20: 190,
      totalFull40: 130,
      totalFull45: 9,
      totalFull20RF: 5,
      totalFull40RF: 1,
      totalFullUnit: 336,
      totalFullTeus: 363,
      totalEmpty20: 7,
      totalEmpty40: 15,
      totalEmpty45: 2,
      totalEmptyUnit: 24,
      totalEmptyTeus: 28,
    },
    {
      bargeVoyage: "SA LAN NORTH - STORAGE/DN/CX",
      portDelivery: "DN",
      note: "Urgent Case",
      import20: 150,
      import40: 100,
      import45: 20,
      import20RF: 7,
      import40RF: 4,
      importUnit: 281,
      importTeus: 321,
      export20: 140,
      export40: 90,
      export45: 15,
      export20RF: 6,
      export40RF: 2,
      exportUnit: 253,
      exportTeus: 293,
      totalFull20: 290,
      totalFull40: 190,
      totalFull45: 35,
      totalFull20RF: 13,
      totalFull40RF: 6,
      totalFullUnit: 524,
      totalFullTeus: 614,
      totalEmpty20: 10,
      totalEmpty40: 25,
      totalEmpty45: 10,
      totalEmptyUnit: 45,
      totalEmptyTeus: 60,
    },
    {
      bargeVoyage: "SA LAN EAST - STORAGE/HP/CX",
      portDelivery: "HP",
      note: "Seasonal Operation",
      import20: 200,
      import40: 140,
      import45: 30,
      import20RF: 10,
      import40RF: 5,
      importUnit: 385,
      importTeus: 445,
      export20: 190,
      export40: 130,
      export45: 25,
      export20RF: 9,
      export40RF: 4,
      exportUnit: 358,
      exportTeus: 418,
      totalFull20: 390,
      totalFull40: 270,
      totalFull45: 55,
      totalFull20RF: 19,
      totalFull40RF: 9,
      totalFullUnit: 743,
      totalFullTeus: 863,
      totalEmpty20: 15,
      totalEmpty40: 35,
      totalEmpty45: 10,
      totalEmptyUnit: 60,
      totalEmptyTeus: 85,
    },
    {
      bargeVoyage: "SA LAN SOUTH - STORAGE/VT/CX",
      portDelivery: "VT",
      note: "Regular Operation",
      import20: 180,
      import40: 120,
      import45: 25,
      import20RF: 8,
      import40RF: 3,
      importUnit: 336,
      importTeus: 396,
      export20: 170,
      export40: 110,
      export45: 20,
      export20RF: 7,
      export40RF: 2,
      exportUnit: 309,
      exportTeus: 369,
      totalFull20: 350,
      totalFull40: 230,
      totalFull45: 45,
      totalFull20RF: 15,
      totalFull40RF: 5,
      totalFullUnit: 645,
      totalFullTeus: 765,
      totalEmpty20: 10,
      totalEmpty40: 20,
      totalEmpty45: 5,
      totalEmptyUnit: 35,
      totalEmptyTeus: 45,
    },
    {
      bargeVoyage: "SA LAN CENTRAL - STORAGE/CN/CX",
      portDelivery: "CN",
      note: "Overflow",
      import20: 170,
      import40: 130,
      import45: 15,
      import20RF: 5,
      import40RF: 2,
      importUnit: 322,
      importTeus: 372,
      export20: 160,
      export40: 120,
      export45: 12,
      export20RF: 6,
      export40RF: 1,
      exportUnit: 299,
      exportTeus: 349,
      totalFull20: 330,
      totalFull40: 250,
      totalFull45: 27,
      totalFull20RF: 11,
      totalFull40RF: 3,
      totalFullUnit: 618,
      totalFullTeus: 721,
      totalEmpty20: 8,
      totalEmpty40: 15,
      totalEmpty45: 3,
      totalEmptyUnit: 26,
      totalEmptyTeus: 31,
    },
    {
      bargeVoyage: "SA LAN SPECIAL - STORAGE/HCM/CX",
      portDelivery: "HCM",
      note: "Special Handling",
      import20: 130,
      import40: 90,
      import45: 8,
      import20RF: 2,
      import40RF: 1,
      importUnit: 231,
      importTeus: 251,
      export20: 120,
      export40: 80,
      export45: 6,
      export20RF: 3,
      export40RF: 0,
      exportUnit: 209,
      exportTeus: 229,
      totalFull20: 250,
      totalFull40: 170,
      totalFull45: 14,
      totalFull20RF: 5,
      totalFull40RF: 1,
      totalFullUnit: 425,
      totalFullTeus: 480,
      totalEmpty20: 6,
      totalEmpty40: 10,
      totalEmpty45: 2,
      totalEmptyUnit: 18,
      totalEmptyTeus: 22,
    },
    {
      bargeVoyage: "SA LAN TEST - STORAGE/DN/CX",
      portDelivery: "DN",
      note: "Testing Phase",
      import20: 80,
      import40: 60,
      import45: 5,
      import20RF: 1,
      import40RF: 0,
      importUnit: 146,
      importTeus: 156,
      export20: 75,
      export40: 55,
      export45: 4,
      export20RF: 0,
      export40RF: 0,
      exportUnit: 134,
      exportTeus: 144,
      totalFull20: 155,
      totalFull40: 115,
      totalFull45: 9,
      totalFull20RF: 1,
      totalFull40RF: 0,
      totalFullUnit: 280,
      totalFullTeus: 300,
      totalEmpty20: 4,
      totalEmpty40: 5,
      totalEmpty45: 1,
      totalEmptyUnit: 10,
      totalEmptyTeus: 12,
    },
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
        const allData = res.data.data;
        console.log(" Total ~ allData:", allData);
        showInfo(mes("successs"));
      } catch (error: any) {
        showError(error.message);
      }
    },
    []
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
  // Calculate totals for each field
  const totalRow = rowData.reduce(
    (acc, curr) => {
      acc.import20 += curr.import20 || 0;
      acc.import40 += curr.import40 || 0;
      acc.import45 += curr.import45 || 0;
      acc.import20RF += curr.import20RF || 0;
      acc.import40RF += curr.import40RF || 0;
      acc.importUnit += curr.importUnit || 0;
      acc.importTeus += curr.importTeus || 0;
      acc.export20 += curr.export20 || 0;
      acc.export40 += curr.export40 || 0;
      acc.export45 += curr.export45 || 0;
      acc.export20RF += curr.export20RF || 0;
      acc.export40RF += curr.export40RF || 0;
      acc.exportUnit += curr.exportUnit || 0;
      acc.exportTeus += curr.exportTeus || 0;
      acc.totalFull20 += curr.totalFull20 || 0;
      acc.totalFull40 += curr.totalFull40 || 0;
      acc.totalFull45 += curr.totalFull45 || 0;
      acc.totalFull20RF += curr.totalFull20RF || 0;
      acc.totalFull40RF += curr.totalFull40RF || 0;
      acc.totalFullUnit += curr.totalFullUnit || 0;
      acc.totalFullTeus += curr.totalFullTeus || 0;
      acc.totalEmpty20 += curr.totalEmpty20 || 0;
      acc.totalEmpty40 += curr.totalEmpty40 || 0;
      acc.totalEmpty45 += curr.totalEmpty45 || 0;
      acc.totalEmptyUnit += curr.totalEmptyUnit || 0;
      acc.totalEmptyTeus += curr.totalEmptyTeus || 0;
      return acc;
    },
    {
      bargeVoyage: "Tổng",
      portDelivery: "",
      note: "",
      import20: 0,
      import40: 0,
      import45: 0,
      import20RF: 0,
      import40RF: 0,
      importUnit: 0,
      importTeus: 0,
      export20: 0,
      export40: 0,
      export45: 0,
      export20RF: 0,
      export40RF: 0,
      exportUnit: 0,
      exportTeus: 0,
      totalFull20: 0,
      totalFull40: 0,
      totalFull45: 0,
      totalFull20RF: 0,
      totalFull40RF: 0,
      totalFullUnit: 0,
      totalFullTeus: 0,
      totalEmpty20: 0,
      totalEmpty40: 0,
      totalEmpty45: 0,
      totalEmptyUnit: 0,
      totalEmptyTeus: 0,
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
    { name: "Import 20'", value: totalRow.import20, category: "Hàng Nhập" },
    { name: "Import 40'", value: totalRow.import40, category: "Hàng Nhập" },
    { name: "Import 45'", value: totalRow.import45, category: "Hàng Nhập" },
    { name: "Import 20RF", value: totalRow.import20RF, category: "Hàng Nhập" },
    { name: "Import 40RF", value: totalRow.import40RF, category: "Hàng Nhập" },

    // Hàng Xuất (Export)
    { name: "Export 20'", value: totalRow.export20, category: "Hàng Xuất" },
    { name: "Export 40'", value: totalRow.export40, category: "Hàng Xuất" },
    { name: "Export 45'", value: totalRow.export45, category: "Hàng Xuất" },
    { name: "Export 20RF", value: totalRow.export20RF, category: "Hàng Xuất" },
    { name: "Export 40RF", value: totalRow.export40RF, category: "Hàng Xuất" },

    // Hàng Đầy (Full)
    { name: "Full 20'", value: totalRow.totalFull20, category: "Hàng Đầy" },
    { name: "Full 40'", value: totalRow.totalFull40, category: "Hàng Đầy" },
    { name: "Full 45'", value: totalRow.totalFull45, category: "Hàng Đầy" },
    { name: "Full 20RF", value: totalRow.totalFull20RF, category: "Hàng Đầy" },
    { name: "Full 40RF", value: totalRow.totalFull40RF, category: "Hàng Đầy" },

    // Hàng Rỗng (Empty)
    { name: "Empty 20'", value: totalRow.totalEmpty20, category: "Hàng Rỗng" },
    { name: "Empty 40'", value: totalRow.totalEmpty40, category: "Hàng Rỗng" },
    { name: "Empty 45'", value: totalRow.totalEmpty45, category: "Hàng Rỗng" },

    // Tổng Unit và TEU
    { name: "Total Unit", value: totalRow.totalFullUnit, category: "Tổng" },
    { name: "Total TEU", value: totalRow.totalFullTeus, category: "Tổng" },
  ];

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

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
        // Table
        <AgGridComponent
          rowData={rowData}
          columnDefs={columnDefs}
          maxRowsVisible={42}
          pinnedBottomRowData={[totalRow]}
          headerHeight={36}
          columnFlex={0}
          gridRef={React.createRef()}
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
