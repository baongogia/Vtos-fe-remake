/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaChartBar } from "react-icons/fa";
import { GrDocumentText } from "react-icons/gr";
import { Bar, BarChart, CartesianGrid, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import CustomPinnedRowRenderer from "./CustomPinnedRowRenderer";
import { AgGridReact } from "@ag-grid-community/react";
import { getMechanicalEquipment_TotalWork } from "@/services/rp/api";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import ContReport from "@/components/report/ContReport";
import { SumCont } from "./page";

function TotalWork({
  filter,
  onSubmit,
  activeTabKey,
  // fullData,
}: {
  filter: any;
  onSubmit: number;
  activeTabKey: string;
  // fullData?: SumCont;
}) {
  const t = useTranslations("OutputWork");
  const [toggleViewMode, setToggleViewMode] = useState("doc");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const mes = useTranslations("HandleNotion");
  const [fullData, setFullData] = useState<SumCont>({});

  const fetchData = useCallback(async () => {
    if (!filter.fromDate || !filter.toDate) {
      showWarning(t("pleaseSelectDate"));
      return;
    } else {
      try {
        const response = await getMechanicalEquipment_TotalWork(
          filter.timeCriteria,
          filter.fromDate,
          filter.toDate,
          filter.mechanicalType,
          filter.mechanicalValue,
          filter.shift,
          filter.cntrNo,
          filter.workerCode,
          filter.jobType || undefined,
          filter.containerClass,
          filter.shipKey
        );
        const allData = response.data;
        const rows = Array.isArray(allData)
          ? allData
          : Array.isArray(allData?.rows)
            ? allData.rows
            : Array.isArray(allData?.data)
              ? allData.data
              : []; // fallback an toàn

        setRowData(rows);
        setFullData(response.data.sumCont);

        if (allData.length === 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
      } catch (error: any) {
        const msg =
          error?.response?.data?.message ??
          error?.response?.data ??
          error?.message ??
          JSON.stringify(error);
        showError(msg);
      }
    }
  }, [filter, mes, t]);


  const columnDefs = [
    {
      headerName: t("Work"),
      field: "jobType",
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
      editable: false
    }, //Công Việc
    {
      headerName: t("goods"), //Hàng
      children: [
        {
          headerName: "20",
          field: "c20f",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
          editable: false
        },
        {
          headerName: "20HC",
          field: "c20fhc",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
          editable: false
        },
        {
          headerName: "40",
          field: "c40f",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
          editable: false
        },
        {
          headerName: "40HC",
          field: "c40fhc",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
          editable: false
        },
        {
          headerName: "45",
          field: "c45f",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
          editable: false
        },
      ],
    },
    {
      headerName: t("tegument"), //Vỏ
      children: [
        {
          headerName: "20",
          field: "c20e",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
          editable: false
        },
        {
          headerName: "20HC",
          field: "c20ehc",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
          editable: false
        },
        {
          headerName: "40",
          field: "c40e",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
          editable: false
        },
        {
          headerName: "40HC",
          field: "c40ehc",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
          editable: false
        },
        {
          headerName: "45",
          field: "c45e",
          cellStyle: {
            textAlign: "right", // Căn lề trái cho số
          },
          editable: false
        },
      ],
    },
    {
      headerName: t("totalgoods"), //TỔng hàng
      children: [
        { headerName: t("totalUnits"), field: "boxf", editable: false },
        { headerName: t("totalTEUS"), field: "teusf", editable: false },
      ],
    },
    {
      headerName: t("totaltegument"), //TỔng vỏ
      children: [
        { headerName: t("totalUnits"), field: "boxe", editable: false },
        { headerName: t("totalTEUS"), field: "teuse", editable: false },
      ],
    },
    {
      headerName: t("total"),
      children: [
        { headerName: t("totalUnits"), field: "boxfe", editable: false },
        { headerName: t("totalTEUS"), field: "teusfe", editable: false },
      ],
    },
  ];

  const safeRowData = Array.isArray(rowData) ? rowData : [];

  const totalItem = useMemo(() => safeRowData.filter((item) => item?.jobType !== "Tổng"), [safeRowData]);

  const pinnedBottomRowData = useMemo(
    () => safeRowData.filter((row) => row?.jobType === "Tổng"),
    [safeRowData]
  );

  const row = pinnedBottomRowData && pinnedBottomRowData.length > 0 ? pinnedBottomRowData[0] : null;

  // đặt vào trong component TotalStaff (trước khi dùng)
  const safeNum = (v: any): number => {
    if (v === null || v === undefined) return 0;
    // nếu là string, loại bỏ dấu phẩy phân hàng nghìn và trim
    if (typeof v === "string") {
      const cleaned = v.replace(/,/g, "").trim();
      const n = Number(cleaned);
      return Number.isFinite(n) ? n : 0;
    }
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };

  const pieGoodsData = [
    { name: "20", value: safeNum(row?.c20f), fill: "url(#gradientF20)" },
    { name: "20HC", value: safeNum(row?.c20fhc), fill: "url(#gradient40DC)" },
    { name: "40", value: safeNum(row?.c40f), fill: "url(#gradient40HC)" },
    { name: "40HC", value: safeNum(row?.c40fhc), fill: "url(#gradient45F)" },
    { name: "45", value: safeNum(row?.c45f), fill: "url(#gradient20Ref)" },
  ];

  const data = useMemo(() => {
    const safeRowData = Array.isArray(rowData) ? rowData : [];
    const items = safeRowData.filter((r) => r?.jobType !== "Tổng");

    return items.map((item) => ({
      jobType: item?.jobType ?? "-",
      // try total columns first, otherwise fall back to per-goods/per-tegument columns
      units: safeNum(item?.boxfe ?? item?.boxf ?? item?.boxe),
      teus: safeNum(item?.teusfe ?? item?.teusf ?? item?.teuse),
    }));
  }, [rowData]);

  useEffect(() => {
    if (onSubmit > 3 && activeTabKey === "4") {
      fetchData();
    }
  }, [onSubmit, fetchData, activeTabKey]);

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
                      data={pieGoodsData}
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
                          value: safeNum(row?.c20e),
                          fill: "url(#gradientF20)",
                        },
                        {
                          name: "20HC",
                          value: safeNum(row?.c20ehc),
                          fill: "url(#gradient40DC)",
                        },
                        {
                          name: "40",
                          value: safeNum(row?.c40e),
                          fill: "url(#gradient40HC)",
                        },
                        {
                          name: "40HC",
                          value: safeNum(row?.c40ehc),
                          fill: "url(#gradient45F)",
                        },
                        {
                          name: "45",
                          value: safeNum(row?.c45e),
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
            <div style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center", marginTop: "20px" }}>
              <ResponsiveContainer width="50%" height={330}>
                <BarChart data={data} margin={{ top: 20, right: 16, left: 8, bottom: 80 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="jobType"
                    angle={-35}
                    textAnchor="end"
                    interval={0}
                    height={60}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis />
                  <Tooltip
                    formatter={(value: any) => {
                      // format tooltip numbers with thousand separators
                      if (typeof value === "number") return new Intl.NumberFormat().format(value);
                      return value;
                    }}
                  />
                  <Legend />


                  {/* stacked bars: one bar with stackId so each bar is split in two colors */}
                  <Bar dataKey="units" stackId="a" name="Tổng số lượng" fill="#5577CC" />
                  <Bar dataKey="teus" stackId="a" name="Tổng TEUS" fill="#FF8A65" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            {/* <div style={{ display: "flex" }} className="">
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
                          value: safeNum(row?.boxf),
                          fill: "url(#gradientUnit)",
                        },
                        {
                          name: "Tổng Hàng TEUS",
                          value: safeNum(row?.teusf),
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
                          value: safeNum(row?.boxe),
                          fill: "url(#gradientUnit)",
                        },
                        {
                          name: "Tổng Vỏ TEUS",
                          value: safeNum(row?.teuse),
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
                          value: safeNum(row?.boxfe),
                          fill: "url(#gradientUnit)",
                        },
                        {
                          name: "Tổng TEUS",
                          value: safeNum(row?.teusfe),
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
            </div> */}
          </div>
        </>
      ) : toggleViewMode === "doc" ? (
        <>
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
              if (params.data.thietbi === "Tổng") {
                return {
                  display: "none",
                };
              }
              return "";
            }}
            showSearch={true}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: ("Tìm kiếm..."),
              onInput: onFilterTextBoxChanged,
            }}
          />
          <ContReport
            fullData={fullData}
            hiddenItems={["20r", "40r", "45r"]}
          />
        </>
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
