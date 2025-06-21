/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { FaChartBar } from "react-icons/fa";
import { GrDocumentText } from "react-icons/gr";
import { Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import CustomPinnedRowRenderer from "./CustomPinnedRowRenderer";
import { AgGridReact } from "@ag-grid-community/react";
interface TotalWorkProps {
  shipKey: string;
}
const TotalWork: React.FC<TotalWorkProps> = ({ shipKey }) => {
  console.log(shipKey);
  const t = useTranslations("OutputWork");
  const [toggleViewMode, setToggleViewMode] = useState("chart");
  const gridRef = useRef<AgGridReact>(null);
  const columnDefs = [
    {
      headerName: t("Work"),
      field: "work",
      cellRendererSelector: (params: any) => {
        if (params.node.rowPinned) {
          return {
            component: CustomPinnedRowRenderer,
            params: {
              style: { color: "#5577CC" },
            },
          };
        } else {
          // rows that are not pinned don't use any cell renderer
          return undefined;
        }
      },
    }, //Công Việc
    {
      headerName: t("goods"), //Hàng
      children: [
        {
          headerName: "20",
          field: "haimuoi",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
        },
        {
          headerName: "20HC",
          field: "haimuoihc",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
        },
        {
          headerName: "40",
          field: "bonmuoi",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
        },
        {
          headerName: "40HC",
          field: "bonmuoiHC",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
        },
        {
          headerName: "45",
          field: "bonlam",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
        },
      ],
    },
    {
      headerName: t("tegument"), //Vỏ
      children: [
        {
          headerName: "20",
          field: "haimuoi_teg",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
        },
        {
          headerName: "20HC",
          field: "haimuoihc_teg",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
        },
        {
          headerName: "40",
          field: "bonmuoi_teg",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
        },
        {
          headerName: "40HC",
          field: "bonmuoiHC_teg",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
        },
        {
          headerName: "45",
          field: "bonlam_teg",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
        },
      ],
    },
    {
      headerName: t("totalgoods"), //TỔng hàng
      children: [
        { headerName: t("totalUnits"), field: "totalUnitG" },
        { headerName: t("totalTEUS"), field: "totalTeusG" },
      ],
    },
    {
      headerName: t("totaltegument"), //TỔng vỏ
      children: [
        { headerName: t("totalUnits"), field: "totalUnitT" },
        { headerName: t("totalTEUS"), field: "totalTeusT" },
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
  const [rowData] = useState([
    {
      work: "A",
      haimuoi: 150,
      haimuoihc: 120,
      bonmuoi: 80,
      bonmuoiHC: 75,
      bonlam: 50,
      haimuoi_teg: 45,
      haimuoihc_teg: 90,
      bonmuoi_teg: 60,
      bonmuoiHC_teg: 50,
      bonlam_teg: 35,
      totalUnitG: 1200,
      totalTeusG: 850,
      totalUnitT: 1100,
      totalTeusT: 800,
      totalUnit: 2300,
      totalTeus: 1650,
    },
    {
      work: "A",
      haimuoi: 150,
      haimuoihc: 120,
      bonmuoi: 80,
      bonmuoiHC: 75,
      bonlam: 50,
      haimuoi_teg: 45,
      haimuoihc_teg: 90,
      bonmuoi_teg: 60,
      bonmuoiHC_teg: 50,
      bonlam_teg: 35,
      totalUnitG: 1200,
      totalTeusG: 850,
      totalUnitT: 1100,
      totalTeusT: 800,
      totalUnit: 2300,
      totalTeus: 1650,
    },
    {
      work: "A",
      haimuoi: 150,
      haimuoihc: 120,
      bonmuoi: 80,
      bonmuoiHC: 75,
      bonlam: 50,
      haimuoi_teg: 45,
      haimuoihc_teg: 90,
      bonmuoi_teg: 60,
      bonmuoiHC_teg: 50,
      bonlam_teg: 35,
      totalUnitG: 1200,
      totalTeusG: 850,
      totalUnitT: 1100,
      totalTeusT: 800,
      totalUnit: 2300,
      totalTeus: 1650,
    },
    {
      work: "A",
      haimuoi: 150,
      haimuoihc: 120,
      bonmuoi: 80,
      bonmuoiHC: 75,
      bonlam: 50,
      haimuoi_teg: 45,
      haimuoihc_teg: 90,
      bonmuoi_teg: 60,
      bonmuoiHC_teg: 50,
      bonlam_teg: 35,
      totalUnitG: 1200,
      totalTeusG: 850,
      totalUnitT: 1100,
      totalTeusT: 800,
      totalUnit: 2300,
      totalTeus: 1650,
    },
    {
      work: "A",
      haimuoi: 150,
      haimuoihc: 120,
      bonmuoi: 80,
      bonmuoiHC: 75,
      bonlam: 50,
      haimuoi_teg: 45,
      haimuoihc_teg: 90,
      bonmuoi_teg: 60,
      bonmuoiHC_teg: 50,
      bonlam_teg: 35,
      totalUnitG: 1200,
      totalTeusG: 850,
      totalUnitT: 1100,
      totalTeusT: 800,
      totalUnit: 2300,
      totalTeus: 1650,
    },
    {
      work: "A",
      haimuoi: 150,
      haimuoihc: 120,
      bonmuoi: 80,
      bonmuoiHC: 75,
      bonlam: 50,
      haimuoi_teg: 45,
      haimuoihc_teg: 90,
      bonmuoi_teg: 60,
      bonmuoiHC_teg: 50,
      bonlam_teg: 35,
      totalUnitG: 1200,
      totalTeusG: 850,
      totalUnitT: 1100,
      totalTeusT: 800,
      totalUnit: 2300,
      totalTeus: 1650,
    },
    {
      work: "A",
      haimuoi: 150,
      haimuoihc: 120,
      bonmuoi: 80,
      bonmuoiHC: 75,
      bonlam: 50,
      haimuoi_teg: 45,
      haimuoihc_teg: 90,
      bonmuoi_teg: 60,
      bonmuoiHC_teg: 50,
      bonlam_teg: 35,
      totalUnitG: 1200,
      totalTeusG: 850,
      totalUnitT: 1100,
      totalTeusT: 800,
      totalUnit: 2300,
      totalTeus: 1650,
    },
    {
      work: "A",
      haimuoi: 150,
      haimuoihc: 120,
      bonmuoi: 80,
      bonmuoiHC: 75,
      bonlam: 50,
      haimuoi_teg: 45,
      haimuoihc_teg: 90,
      bonmuoi_teg: 60,
      bonmuoiHC_teg: 50,
      bonlam_teg: 35,
      totalUnitG: 1200,
      totalTeusG: 850,
      totalUnitT: 1100,
      totalTeusT: 800,
      totalUnit: 2300,
      totalTeus: 1650,
    },
    {
      work: "B",
      haimuoi: 160,
      haimuoihc: 130,
      bonmuoi: 85,
      bonmuoiHC: 90,
      bonlam: 60,
      haimuoi_teg: 50,
      haimuoihc_teg: 95,
      bonmuoi_teg: 65,
      bonmuoiHC_teg: 70,
      bonlam_teg: 40,
      totalUnitG: 1300,
      totalTeusG: 900,
      totalUnitT: 1150,
      totalTeusT: 820,
      totalUnit: 2450,
      totalTeus: 1720,
    },
    {
      work: "C",
      haimuoi: 140,
      haimuoihc: 110,
      bonmuoi: 70,
      bonmuoiHC: 85,
      bonlam: 55,
      haimuoi_teg: 40,
      haimuoihc_teg: 80,
      bonmuoi_teg: 60,
      bonmuoiHC_teg: 50,
      bonlam_teg: 38,
      totalUnitG: 1200,
      totalTeusG: 850,
      totalUnitT: 1050,
      totalTeusT: 760,
      totalUnit: 2250,
      totalTeus: 1610,
    },
    {
      work: "D",
      haimuoi: 170,
      haimuoihc: 140,
      bonmuoi: 90,
      bonmuoiHC: 100,
      bonlam: 65,
      haimuoi_teg: 55,
      haimuoihc_teg: 95,
      bonmuoi_teg: 70,
      bonmuoiHC_teg: 85,
      bonlam_teg: 48,
      totalUnitG: 1400,
      totalTeusG: 950,
      totalUnitT: 1100,
      totalTeusT: 850,
      totalUnit: 2500,
      totalTeus: 1800,
    },
    {
      work: "E",
      haimuoi: 160,
      haimuoihc: 125,
      bonmuoi: 95,
      bonmuoiHC: 80,
      bonlam: 60,
      haimuoi_teg: 50,
      haimuoihc_teg: 90,
      bonmuoi_teg: 65,
      bonmuoiHC_teg: 75,
      bonlam_teg: 42,
      totalUnitG: 1350,
      totalTeusG: 900,
      totalUnitT: 1150,
      totalTeusT: 820,
      totalUnit: 2500,
      totalTeus: 1720,
    },
    {
      work: "TỔNG",
      haimuoi: 780, // Các giá trị TỔNG đã tính sẵn
      haimuoihc: 625,
      bonmuoi: 420,
      bonmuoiHC: 430,
      bonlam: 295,
      haimuoi_teg: 240,
      haimuoihc_teg: 455,
      bonmuoi_teg: 320,
      bonlam_teg: 330,
      bonmuoiHC_teg: 203,
      totalUnitG: 7450,
      totalTeusG: 5350,
      totalUnitT: 5850,
      totalTeusT: 4130,
      totalUnit: 13300,
      totalTeus: 9480,
    },
  ]);
  const totalItem = rowData.filter((item) => item.work !== "TỔNG");

  const pinnedBottomRowData = useMemo(() => {
    // Lọc dữ liệu có "thietbi" = "TỔNG" để pin vào đầu bảng
    return rowData.filter((row) => row.work === "TỔNG");
  }, [rowData]);

  //     const result = [
  //       {
  //         name: "Nhập tàu",
  //         f20: data[0].iSf20,
  //         f40: data[0].iSf40,
  //         e20: data[0].iSe20,
  //         e40: data[0].iSe40,
  //       },
  //       {
  //         name: "Xuất tàu",
  //         f20: data[0].eSf20,
  //         f40: data[0].eSf40,
  //         e20: data[0].eSe20,
  //         e40: data[0].eSe40,
  //       },
  //       {
  //         name: "Nhập Bãi",
  //         f20: data[0].iYf20,
  //         f40: data[0].iYf40,
  //         e20: data[0].iYe20,
  //         e40: data[0].iYe40,
  //       },
  //       {
  //         name: "Xuất Bãi",
  //         f20: data[0].eYf20,
  //         f40: data[0].eYf40,
  //         e20: data[0].eYe20,
  //         e40: data[0].eYe40,
  //       },
  //       {
  //         name: "Pv rút ruột",
  //         f20: data[0].pGf20,
  //         f40: data[0].pGf40,
  //         e20: data[0].pGe20,
  //         e40: data[0].pGe40,
  //       },
  //       {
  //         name: "PV đóng hàng",
  //         f20: data[0].pSf20,
  //         f40: data[0].pSf40,
  //         e20: data[0].pSe20,
  //         e40: data[0].pSe40,
  //       },
  //       {
  //         name: "Dọn dẹp",
  //         f20: data[0].cf20,
  //         f40: data[0].cf40,
  //         e20: data[0].ce20,
  //         e40: data[0].ce40,
  //       },
  //       {
  //         name: "Chuyển giao",
  //         f20: data[0].tFf20,
  //         f40: data[0].tFf40,
  //         e20: data[0].tFe20,
  //         e40: data[0].tFe40,
  //       },
  //       {
  //         name: "Kiểm hóa/Hun trùng/Giám định",
  //         f20: data[0].iDEf20,
  //         f40: data[0].iDEf40,
  //         e20: data[0].iDEe20,
  //         e40: data[0].iDEe40,
  //       },
  //     ];

  //     return result;
  //   };

  //   const data = convertData(pinnedBottomRowData);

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
          <div style={{ position: "relative" }}>
            {/* Chart */}
            <div style={{ display: "flex" }} className="">
              <div style={{ width: "50%" }}>
                {/* Biểu đồ Hàng */}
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
                          value: pinnedBottomRowData[0].haimuoi,
                          fill: "url(#gradientF20)",
                        },
                        {
                          name: "20HC",
                          value: pinnedBottomRowData[0].haimuoihc,
                          fill: "url(#gradient40DC)",
                        },
                        {
                          name: "40",
                          value: pinnedBottomRowData[0].bonmuoi,
                          fill: "url(#gradient40HC)",
                        },
                        {
                          name: "40HC",
                          value: pinnedBottomRowData[0].bonmuoiHC,
                          fill: "url(#gradient45F)",
                        },
                        {
                          name: "45",
                          value: pinnedBottomRowData[0].bonlam,
                          fill: "url(#gradient20Ref)",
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
                <h4 style={{ textAlign: "center" }}>Hàng</h4>
              </div>

              {/* Biểu đồ Vỏ*/}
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
                          name: "20",
                          value: pinnedBottomRowData[0].haimuoi_teg,
                          fill: "url(#gradientF20)",
                        },
                        {
                          name: "20HC",
                          value: pinnedBottomRowData[0].haimuoihc_teg,
                          fill: "url(#gradient40DC)",
                        },
                        {
                          name: "40",
                          value: pinnedBottomRowData[0].bonmuoi_teg,
                          fill: "url(#gradient40HC)",
                        },
                        {
                          name: "40HC",
                          value: pinnedBottomRowData[0].bonmuoiHC_teg,
                          fill: "url(#gradient45F)",
                        },
                        {
                          name: "45",
                          value: pinnedBottomRowData[0].bonlam_teg,
                          fill: "url(#gradient20Ref)",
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
                <h4 style={{ textAlign: "center" }}>Vỏ</h4>
              </div>
            </div>
            <div style={{ display: "flex" }} className="">
              {/* Biểu đồ Tổng Hàng TEUS và BOX */}
              <div style={{ width: "30%" }}>
                <ResponsiveContainer width="100%" height={330}>
                  <PieChart>
                    <defs>
                      <linearGradient
                        id="gradientUnit"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#FFA07A" />
                        <stop offset="100%" stopColor="#FF4500" />
                      </linearGradient>
                      <linearGradient
                        id="gradientTEUS"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#20B2AA" />
                        <stop offset="100%" stopColor="#008080" />
                      </linearGradient>
                    </defs>
                    <Pie
                      dataKey="value"
                      data={[
                        {
                          name: "Tổng Hàng BOX",
                          value: pinnedBottomRowData[0].totalUnitG,
                          fill: "url(#gradientUnit)",
                        },
                        {
                          name: "Tổng Hàng TEUS",
                          value: pinnedBottomRowData[0].totalTeusG,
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
                <h4 style={{ textAlign: "center" }}>Tổng Hàng</h4>
              </div>
              {/* Biểu đồ Tổng Vỏ TEUS và BOX */}
              <div style={{ width: "40%" }}>
                <ResponsiveContainer width="100%" height={330}>
                  <PieChart>
                    <defs>
                      <linearGradient
                        id="gradientUnit"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#FFA07A" />
                        <stop offset="100%" stopColor="#FF4500" />
                      </linearGradient>
                      <linearGradient
                        id="gradientTEUS"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#20B2AA" />
                        <stop offset="100%" stopColor="#008080" />
                      </linearGradient>
                    </defs>
                    <Pie
                      dataKey="value"
                      data={[
                        {
                          name: "Tổng Vỏ BOX",
                          value: pinnedBottomRowData[0].totalUnitT,
                          fill: "url(#gradientUnit)",
                        },
                        {
                          name: "Tổng Vỏ TEUS",
                          value: pinnedBottomRowData[0].totalTeusT,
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
                <h4 style={{ textAlign: "center" }}>Tổng Vỏ</h4>
              </div>
              {/* Biểu đồ Tổng TEUS và Unit */}
              <div style={{ width: "30%" }}>
                <ResponsiveContainer width="100%" height={330}>
                  <PieChart>
                    <defs>
                      <linearGradient
                        id="gradientUnit"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#FFA07A" />
                        <stop offset="100%" stopColor="#FF4500" />
                      </linearGradient>
                      <linearGradient
                        id="gradientTEUS"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#20B2AA" />
                        <stop offset="100%" stopColor="#008080" />
                      </linearGradient>
                    </defs>
                    <Pie
                      dataKey="value"
                      data={[
                        {
                          name: "Tổng BOX",
                          value: pinnedBottomRowData[0].totalUnit,
                          fill: "url(#gradientUnit)",
                        },
                        {
                          name: "Tổng TEUS",
                          value: pinnedBottomRowData[0].totalTeus,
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
                <h4 style={{ textAlign: "center" }}>Tổng BOX và TEUS</h4>
              </div>
            </div>
          </div>
        </>
      ) : toggleViewMode === "doc" ? (
        // Table
        <AgGridComponent
          rowData={totalItem}
          columnDefs={columnDefs}
          maxRowsVisible={9}
          columnFlex={0}
          gridRef={React.createRef()}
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
export default TotalWork;
