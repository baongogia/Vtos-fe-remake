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
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import CustomPinnedRowRenderer from "./CustomPinnedRowRenderer";
import { AgGridReact } from "@ag-grid-community/react";
import { getMechanicalEquipment_Total } from "@/services/rp/api";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import ContReport from "@/components/report/ContReport";
import dayjs from "dayjs";
import { SumCont } from "./page";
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
  const t = useTranslations("Output");
  const [toggleViewMode, setToggleViewMode] = useState("chart");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const mes = useTranslations("HandleNotion");
  // const [fullData, setFullData] = useState<any>({ sumCont: {} });

  const fetchData = useCallback(async () => {
    if (!filter.fromDate || !filter.toDate) {
      showWarning(t("pleaseSelectDate"));
      return;
    } else {
      try {
        const response = await getMechanicalEquipment_Total(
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
        setRowData(allData);
        // setFullData(response.data.sumCont);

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
      headerName: t("device"),
      field: "thietBi",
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
    },
    {
      headerName: t("Date"), field: "ngay",
      valueFormatter: (params: any) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
      },
    },
    {
      headerName: t("Total1"),
      children: [
        {
          headerName: t("importShip"), //Nhập tàu
          children: [
            {
              headerName: "20'F",
              field: "df2f",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "40'F",
              field: "df4f",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "20'E",
              field: "df2e",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "40'E",
              field: "df4e",
              cellStyle: {
                textAlign: "right",
              },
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
                textAlign: "right",
              },
            },
            {
              headerName: "40'F",
              field: "lo4f",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "20'E",
              field: "lo2e",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "40'E",
              field: "lo4e",
              cellStyle: {
                textAlign: "right",
              },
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
                textAlign: "right",
              },
            },
            {
              headerName: "40'F",
              field: "gf4f",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "20'E",
              field: "gf2e",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "40'E",
              field: "gf4e",
              cellStyle: {
                textAlign: "right",
              },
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
                textAlign: "right",
              },
            },
            {
              headerName: "40'F",
              field: "go4f",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "20'E",
              field: "go2e",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "40'E",
              field: "go4e",
              cellStyle: {
                textAlign: "right",
              },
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
                textAlign: "right",
              },
            },
            {
              headerName: "40'F",
              field: "rr4f",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "20'E",
              field: "rr2e",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "40'E",
              field: "rr4e",
              cellStyle: {
                textAlign: "right",
              },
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
                textAlign: "right",
              },
            },
            {
              headerName: "40'F",
              field: "dh4f",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "20'E",
              field: "dh2e",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "40'E",
              field: "dh4e",
              cellStyle: {
                textAlign: "right",
              },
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
                textAlign: "right",
              },
            },
            {
              headerName: "40'F",
              field: "dd4f",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "20'E",
              field: "dd2e",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "40'E",
              field: "dd4e",
              cellStyle: {
                textAlign: "right",
              },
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
                textAlign: "right",
              },
            },
            {
              headerName: "40'F",
              field: "dc4f",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "20'E",
              field: "dc2e",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "40'E",
              field: "dc4e",
              cellStyle: {
                textAlign: "right",
              },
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
                textAlign: "right",
              },
            },
            {
              headerName: "40'F",
              field: "kh4f",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "20'E",
              field: "kh2e",
              cellStyle: {
                textAlign: "right",
              },
            },
            {
              headerName: "40'E",
              field: "kh4e",
              cellStyle: {
                textAlign: "right",
              },
            },
          ],
        },
      ],
    }, //Tổng
    {
      headerName: t("total"),
      field: "total",
      cellStyle: {
        textAlign: "right",
      },
    },
  ];

  const totalItem = rowData.filter((item) => item.thietBi !== "Tổng");

  const pinnedBottomRowData = useMemo(() => {
    // Lọc dữ liệu có "thietbi" = "Tổng" để pin vào đầu bảng
    return rowData.filter((row) => row.thietBi === "Tổng");
  }, [rowData]);

  const safeNum = (v: any) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };

  const convertDataFromSingleRow = (row: any) => {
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
  };

  const makeTotalRowFromRowData = (rows: any[]) => {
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
  };

  useEffect(() => {
    if (onSubmit > 1 && activeTabKey === "2") {
      fetchData();
    }
  }, [onSubmit, fetchData, activeTabKey]);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  let chartData: any[] = [];
  if (pinnedBottomRowData && pinnedBottomRowData.length > 0) {
    chartData = convertDataFromSingleRow(pinnedBottomRowData[0]);
  } else if (fullData && Object.keys(fullData).length > 0) {
    // Nếu fullData chứa tổng (response.data.sumCont), dùng nó
    chartData = convertDataFromSingleRow(fullData);
  } else {
    const totalRow = makeTotalRowFromRowData(rowData);
    chartData = convertDataFromSingleRow(totalRow);
  }

  return (
    <>
      {toggleViewMode === "chart" ? (
        <div style={{ position: "relative" }}>
          {chartData && chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={700}>
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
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
          ) : (
            <div style={{ padding: 24, textAlign: "center" }}>{t("noDataToShow") || "Không có dữ liệu để hiển thị"}</div>
          )}
        </div>
      ) : toggleViewMode === "doc" ? (
        <>
          <AgGridComponent
            rowData={totalItem}
            columnDefs={columnDefs}
            maxRowsVisible={12}
            columnFlex={0}
            headerHeight={36}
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
export default Total;
