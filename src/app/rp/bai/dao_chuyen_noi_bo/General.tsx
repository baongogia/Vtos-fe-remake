/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./style.scss";
import { FaChartBar } from "react-icons/fa";
import { GrDocumentText } from "react-icons/gr";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Brush,
} from "recharts";
import { getDaoChuyenNoiBoTotal } from "@/services/rp/api";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
export interface General {
  id?: string;
  equipment: string;
  daoChuyen20F: number;
  daoChuyen40F: number;
  daoChuyen20E: number;
  daoChuyen40E: number;
  total: number;
}

interface SumCont {
  sum20f: number;
  sum20e: number;
  sum40f: number;
  sum40e: number;
  sum45f: number;
  sum45e: number;
  totalContainers: number;
  totalTeu: number;
  totalWeight: number;
}

function General({
  filter,
  onSubmit,
  activeTabKey,
  setFullData,
}: {
  filter: any;
  onSubmit: number;
  activeTabKey: string;
  setFullData: (data: SumCont) => void;  // Sửa lại kiểu dữ liệu
}) {
  const t = useTranslations("General");
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [toggleViewMode, setToggleViewMode] = useState("chart");
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "equipment", headerName: t("equipment"), editable: false },
      {
        field: "equipment",
        headerName: t("switchOperation"),
        editable: false,
        children: [
          { field: "daoChuyen20F", headerName: "20'F", editable: false },
          { field: "daoChuyen40F", headerName: "40'F", editable: false },
          { field: "daoChuyen20E", headerName: "20'E", editable: false },
          { field: "daoChuyen40E", headerName: "40'E", editable: false },
        ],
      },
      { field: "total", headerName: t("total"), editable: false },
    ],
    [t]
  );
  const [rowData, setRowData] = useState<General[]>([
    {
      id: "1",
      equipment: "KM01",
      daoChuyen20F: 10,
      daoChuyen40F: 5,
      daoChuyen20E: 8,
      daoChuyen40E: 2,
      total: 25,
    },
    {
      id: "2",
      equipment: "KM02",
      daoChuyen20F: 7,
      daoChuyen40F: 3,
      daoChuyen20E: 6,
      daoChuyen40E: 1,
      total: 17,
    },
    {
      id: "3",
      equipment: "KM03",
      daoChuyen20F: 12,
      daoChuyen40F: 4,
      daoChuyen20E: 10,
      daoChuyen40E: 3,
      total: 29,
    },
    {
      id: "4",
      equipment: "KM04",
      daoChuyen20F: 5,
      daoChuyen40F: 2,
      daoChuyen20E: 4,
      daoChuyen40E: 1,
      total: 12,
    },
    {
      id: "5",
      equipment: "KM05",
      daoChuyen20F: 8,
      daoChuyen40F: 6,
      daoChuyen20E: 7,
      daoChuyen40E: 2,
      total: 23,
    },
    {
      id: "6",
      equipment: "KM06",
      daoChuyen20F: 15,
      daoChuyen40F: 7,
      daoChuyen20E: 12,
      daoChuyen40E: 4,
      total: 38,
    },
    {
      id: "7",
      equipment: "KM07",
      daoChuyen20F: 6,
      daoChuyen40F: 3,
      daoChuyen20E: 5,
      daoChuyen40E: 2,
      total: 16,
    },
    {
      id: "8",
      equipment: "KM08",
      daoChuyen20F: 9,
      daoChuyen40F: 4,
      daoChuyen20E: 8,
      daoChuyen40E: 3,
      total: 24,
    },
    {
      id: "9",
      equipment: "KM09",
      daoChuyen20F: 11,
      daoChuyen40F: 5,
      daoChuyen20E: 9,
      daoChuyen40E: 3,
      total: 28,
    },
  ]);

  const fetchData = useCallback(async () => {
    if (!filter.fromDate || !filter.toDate) {
      showWarning(t("pleaseSelectDate"));
      return;
    } else {
      try {
        const response = await getDaoChuyenNoiBoTotal(
          filter.fromDate,
          filter.toDate,
          filter.operationCode,
          filter.isoSztp,
          filter.status,
          filter.upVehicle
        );
        const allData = response.data.data;
        setRowData(allData);
        setFullData(response.data.sumCont);

        if (allData.length === 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
      } catch (error: any) {
        showError(error.response.data.message);
      }
    }
  }, [filter, mes]);

  useEffect(() => {
    if (onSubmit > 0 && activeTabKey === "2") {
      fetchData();
    }
  }, [onSubmit, fetchData, activeTabKey]);

  const totalRow = rowData.reduce(
    (acc, curr) => {
      acc.daoChuyen20F += curr.daoChuyen20F || 0;
      acc.daoChuyen40F += curr.daoChuyen40F || 0;
      acc.daoChuyen20E += curr.daoChuyen20E || 0;
      acc.daoChuyen40E += curr.daoChuyen40E || 0;
      acc.total += curr.total || 0;
      return acc;
    },
    { id: "11", equipment: "TOTAL", daoChuyen20F: 0, daoChuyen40F: 0, daoChuyen20E: 0, daoChuyen40E: 0, total: 0 }
  );

  const rowDataWithTotal = [...rowData, totalRow];

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <>
      {toggleViewMode === "chart" ? (
        // Chart
        <div style={{ position: "relative" }}>
          <ResponsiveContainer width="100%" height={700}>
            <BarChart
              data={rowDataWithTotal}
              margin={{
                top: 20,
                right: 30,
                left: 20,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="equipment" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="daoChuyen20F" fill="#8884d8" name="20'F" />
              <Bar dataKey="daoChuyen40F" fill="#82ca9d" name="40'F" />
              <Bar dataKey="daoChuyen20E" fill="#ffc658" name="20'E" />
              <Bar dataKey="daoChuyen40E" fill="#d88484" name="40'E" />
              <Bar dataKey="total" name="Total" fill="#00C49F" />

              <Brush
                dataKey="equipment"
                height={30}
                stroke="#8884d8"
                travellerWidth={10}
                startIndex={0}
                endIndex={5}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : toggleViewMode === "doc" ? (
        // Table
        <AgGridComponent
          rowData={rowData}
          columnDefs={columnDefs}
          gridRef={gridRef}
          maxRowsVisible={12}
          columnFlex={1}
          pinnedBottomRowData={[
            {
              equipment: "TOTAL",
              daoChuyen20F: rowData.reduce((acc, row) => acc + row.daoChuyen20F, 0),
              daoChuyen40F: rowData.reduce((acc, row) => acc + row.daoChuyen40F, 0),
              daoChuyen20E: rowData.reduce((acc, row) => acc + row.daoChuyen20E, 0),
              daoChuyen40E: rowData.reduce((acc, row) => acc + row.daoChuyen40E, 0),
              total: rowData.reduce((acc, row) => acc + row.total, 0),
            },
          ]}
          showSearch={true}
          inputSearchProps={{
            id: "filter-text-box",
            placeholder: t("search"),
            onInput: onFilterTextBoxChanged,
          }}
        />
      ) : null}

      <div className="toggle-button-container">
        <div className="toggle-button gd">
          <div className="btn btn-rect" id="custom-switch">
            <input
              onClick={() => {
                const newMode = toggleViewMode === "chart" ? "doc" : "chart";
                console.log("Changing mode to: ", newMode);
                setToggleViewMode(newMode);
              }}
              title="Switch view mode"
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

export default General;
