/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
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
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import CustomPinnedRowRenderer from "./CustomPinnedRowRenderer";
import { AgGridReact } from "@ag-grid-community/react";
import { SumCont } from "./page";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getMechanicalEquipment_TotalStaff } from "@/services/rp/api";
import ContReport from "@/components/report/ContReport";

function TotalStaff({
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
  const t = useTranslations("OutputStaff");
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
        const response = await getMechanicalEquipment_TotalStaff(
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
      headerName: t("staff"),
      field: "staff",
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
      editable: false,
    }, //Nhân Viên
    {
      headerName: t("totalStaff1"),
      children: [
        {
          headerName: t("importShip"), //Nhập tàu
          children: [
            {
              headerName: "20'F",
              field: "df2f",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "40'F",
              field: "df4f",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "20'E",
              field: "df2e",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "40'E",
              field: "df4e",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
          ],
        },
        {
          headerName: t("exportShip"), //Xuất tàu
          children: [
            {
              headerName: "20'F",
              field: "lo2f",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "40'F",
              field: "lo4f",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "20'E",
              field: "lo2e",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "40'E",
              field: "lo4e",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
          ],
        },
        {
          headerName: t("importYard"), //Nhập Bãi
          children: [
            {
              headerName: "20'F",
              field: "gf2f",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "40'F",
              field: "gf4f",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "20'E",
              field: "gf2e",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "40'E",
              field: "gf4e",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
          ],
        },
        {
          headerName: t("exportYard"), //Xuất Bãi
          children: [
            {
              headerName: "20'F",
              field: "go2f",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "40'F",
              field: "go4f",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "20'E",
              field: "go2e",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "40'E",
              field: "go4e",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
          ],
        },
        {
          headerName: t("PVgutted"), //Pv rút ruột
          children: [
            {
              headerName: "20'F",
              field: "rr2f",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "40'F",
              field: "rr4f",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "20'E",
              field: "rr2e",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "40'E",
              field: "rr4e",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
          ],
        },
        {
          headerName: t("PV'spackagedgoods"), //PV đóng hàng
          children: [
            {
              headerName: "20'F",
              field: "dh2f",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "40'F",
              field: "dh4f",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "20'E",
              field: "dh2e",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "40'E",
              field: "dh4e",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
          ],
        },
        {
          headerName: t("cleaned"), //dọn dẹp
          children: [
            {
              headerName: "20'F",
              field: "dd2f",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "40'F",
              field: "dd4f",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "20'E",
              field: "dd2e",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "40'E",
              field: "dd4e",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
          ],
        },
        {
          headerName: t("transferred"), //Chuyển giao
          children: [
            {
              headerName: "20'F",
              field: "dc2f",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "40'F",
              field: "dc4f",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "20'E",
              field: "dc2e",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "40'E",
              field: "dc4e",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
          ],
        },
        {
          headerName: t("inspected/disinfected/evaluated"), //Kiểm hóa/Hun trùng/Giám định
          children: [
            {
              headerName: "20'F",
              field: "kh2f",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "40'F",
              field: "kh4f",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "20'E",
              field: "kh2e",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
            {
              headerName: "40'E",
              field: "kh4e",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
              editable: false,
            },
          ],
        },
      ],
    }, //Tổng
    {
      headerName: t("total"),
      field: "total",
      cellStyle: {
        textAlign: "right", // Căn lề trái cho số
      },
      editable: false,
    },
  ];


  const safeRowData = Array.isArray(rowData) ? rowData : [];

  const totalItem = useMemo(() => safeRowData.filter((item) => item?.staff !== "Tổng"), [safeRowData]);

  const pinnedBottomRowData = useMemo(
    () => safeRowData.filter((row) => row?.staff === "Tổng"),
    [safeRowData]
  );

  const safeNum = (v: any) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };

  const convertDataFromSingleRow = useCallback((row: any) => {
    if (!row) return [];
    return [
      { name: "Nhập tàu", f20: safeNum(row.df2f), f40: safeNum(row.df4f), e20: safeNum(row.df2e), e40: safeNum(row.df4e) },
      { name: "Xuất tàu", f20: safeNum(row.lo2f), f40: safeNum(row.lo4f), e20: safeNum(row.lo2e), e40: safeNum(row.lo4e) },
      { name: "Nhập Bãi", f20: safeNum(row.gf2f), f40: safeNum(row.gf4f), e20: safeNum(row.gf2e), e40: safeNum(row.gf4e) },
      { name: "Xuất Bãi", f20: safeNum(row.go2f), f40: safeNum(row.go4f), e20: safeNum(row.go2e), e40: safeNum(row.go4e) },
      { name: "Pv rút ruột", f20: safeNum(row.rr2f), f40: safeNum(row.rr4f), e20: safeNum(row.rr2e), e40: safeNum(row.rr4e) },
      { name: "PV đóng hàng", f20: safeNum(row.dh2f), f40: safeNum(row.dh4f), e20: safeNum(row.dh2e), e40: safeNum(row.dh4e) },
      { name: "Dọn dẹp", f20: safeNum(row.dd2f), f40: safeNum(row.dd4f), e20: safeNum(row.dd2e), e40: safeNum(row.dd4e) },
      { name: "Chuyển giao", f20: safeNum(row.dc2f), f40: safeNum(row.dc4f), e20: safeNum(row.dc2e), e40: safeNum(row.dc4e) },
      { name: "Kiểm hóa/Hun trùng/Giám định", f20: safeNum(row.kh2f), f40: safeNum(row.kh4f), e20: safeNum(row.kh2e), e40: safeNum(row.kh4e) },
    ];
  }, []);

  const makeTotalRowFromRowData = useCallback((rows: any[]) => {
    if (!rows || rows.length === 0) return undefined;
    const keys = [
      "df2f", "df4f", "df2e", "df4e",
      "lo2f", "lo4f", "lo2e", "lo4e",
      "gf2f", "gf4f", "gf2e", "gf4e",
      "go2f", "go4f", "go2e", "go4e",
      "rr2f", "rr4f", "rr2e", "rr4e",
      "dh2f", "dh4f", "dh2e", "dh4e",
      "dd2f", "dd4f", "dd2e", "dd4e",
      "dc2f", "dc4f", "dc2e", "dc4e",
      "kh2f", "kh4f", "kh2e", "kh4e",
    ];
    const total: any = {};
    keys.forEach(k => {
      total[k] = rows.reduce((s, r) => s + safeNum(r?.[k]), 0);
    });
    return total;
  }, []);

  const numericKeys = [
    "df2f", "df4f", "df2e", "df4e",
    "lo2f", "lo4f", "lo2e", "lo4e",
    "gf2f", "gf4f", "gf2e", "gf4e",
    "go2f", "go4f", "go2e", "go4e",
    "rr2f", "rr4f", "rr2e", "rr4e",
    "dh2f", "dh4f", "dh2e", "dh4e",
    "dd2f", "dd4f", "dd2e", "dd4e",
    "dc2f", "dc4f", "dc2e", "dc4e",
    "kh2f", "kh4f", "kh2e", "kh4e",
  ];

  // Tổng 1 hàng (tính tất cả các field số) -> dùng để làm tổng theo nhân viên
  const sumRowValues = useCallback((row: any) => {
    if (!row) return 0;
    return numericKeys.reduce((s, k) => s + safeNum(row?.[k]), 0);
  }, [numericKeys]);

  // Dữ liệu biểu đồ theo từng nhân viên (loại chart chính ở màn "Tổng kết nhân viên")
  const chartDataByStaffPie = useMemo(() => {
    return totalItem
      .map((r) => ({ name: r.staff, value: sumRowValues(r) }))
      .filter(x => x.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [totalItem, sumRowValues]);

  // const chartDataByStaffBar = useMemo(() => {
  //   return totalItem
  //     .map((r) => ({ staff: r.staff, total: sumRowValues(r) }))
  //     .sort((a, b) => b.total - a.total);
  // }, [totalItem, sumRowValues]);

  // Fallback activity chart (theo loại công việc) - dùng safeRowDataanh Hi
  const activityChartData = useMemo(() => {
    if (pinnedBottomRowData && pinnedBottomRowData.length > 0) {
      return convertDataFromSingleRow(pinnedBottomRowData[0]);
    } else if (fullData && Object.keys(fullData).length > 0) {
      return convertDataFromSingleRow(fullData);
    } else {
      const totalRow = makeTotalRowFromRowData(safeRowData);
      return convertDataFromSingleRow(totalRow);
    }
  }, [pinnedBottomRowData, fullData, safeRowData, convertDataFromSingleRow, makeTotalRowFromRowData]);

  const PIE_COLORS = [
    "#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#00C49F",
    "#0088FE", "#FFBB28", "#FF6666", "#A4DE6C", "#D88484", "#888888"
  ];


  useEffect(() => {
    if (onSubmit > 2 && activeTabKey === "3") {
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
        <div style={{ position: "relative" }}>

          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Tooltip formatter={(value: any) => [value, "Tổng"]} />
              <Legend layout="vertical" verticalAlign="middle" align="right" />
              <Pie
                data={chartDataByStaffPie}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={120}
                innerRadius={60}
                label={({ name, value }: any) => `${name}: ${value}`}
              >
                {chartDataByStaffPie.map((entry: any, idx: number) => (
                  <Cell key={`c-${idx}`} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          <ResponsiveContainer width="100%" height={700}>
            <BarChart data={activityChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="f20" fill="#8884d8" />
              <Bar dataKey="f40" fill="#82ca9d" />
              <Bar dataKey="e20" fill="#ffc658" />
              <Bar dataKey="e40" fill="#ff8042" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : toggleViewMode === "doc" ? (
        <>
          <AgGridComponent
            rowData={totalItem}
            columnDefs={columnDefs}
            maxRowsVisible={9.3}
            columnFlex={0}
            headerHeight={36}
            gridRef={gridRef}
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
export default TotalStaff;
