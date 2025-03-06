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
import { toast } from "react-toastify";
import { getDaoChuyenNoiBoTotal } from "@/services/rp/api";
export interface General {
  id?: string;
  equipment: string;
  F20: number;
  F40: number;
  E20: number;
  E40: number;
  total: number;
}

function General({
  filter,
  onSubmit,
  activeTabKey,
}: {
  filter: any;
  onSubmit: number;
  activeTabKey: string;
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
          { field: "F20", headerName: "20'F", editable: false },
          { field: "F40", headerName: "40'F", editable: false },
          { field: "E20", headerName: "20'E", editable: false },
          { field: "E40", headerName: "40'E", editable: false },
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
      F20: 10,
      F40: 5,
      E20: 8,
      E40: 2,
      total: 25,
    },
    {
      id: "2",
      equipment: "KM02",
      F20: 7,
      F40: 3,
      E20: 6,
      E40: 1,
      total: 17,
    },
    {
      id: "3",
      equipment: "KM03",
      F20: 12,
      F40: 4,
      E20: 10,
      E40: 3,
      total: 29,
    },
    {
      id: "4",
      equipment: "KM04",
      F20: 5,
      F40: 2,
      E20: 4,
      E40: 1,
      total: 12,
    },
    {
      id: "5",
      equipment: "KM05",
      F20: 8,
      F40: 6,
      E20: 7,
      E40: 2,
      total: 23,
    },
    {
      id: "6",
      equipment: "KM06",
      F20: 15,
      F40: 7,
      E20: 12,
      E40: 4,
      total: 38,
    },
    {
      id: "7",
      equipment: "KM07",
      F20: 6,
      F40: 3,
      E20: 5,
      E40: 2,
      total: 16,
    },
    {
      id: "8",
      equipment: "KM08",
      F20: 9,
      F40: 4,
      E20: 8,
      E40: 3,
      total: 24,
    },
    {
      id: "9",
      equipment: "KM09",
      F20: 11,
      F40: 5,
      E20: 9,
      E40: 3,
      total: 28,
    },
  ]);

  const fetchData = useCallback(async () => {
    if (!filter.fromDate || !filter.toDate) {
      toast.warning("Please select date");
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
        if (allData.length === 0) {
          toast.warning(mes("nofind"));
        } else {
          toast.success(mes("successs"));
        }
      } catch (error: any) {
        toast.error(error.response.data.message);
      }
    }
  }, [filter, mes]);

  useEffect(() => {
    if (onSubmit > 0 && activeTabKey === "1") {
      fetchData();
    }
  }, [onSubmit, fetchData, activeTabKey]);

  const totalRow = rowData.reduce(
    (acc, curr) => {
      acc.F20 += curr.F20 || 0;
      acc.F40 += curr.F40 || 0;
      acc.E20 += curr.E20 || 0;
      acc.E40 += curr.E40 || 0;
      acc.total += curr.total || 0;
      return acc;
    },
    { id: "11", equipment: "TOTAL", F20: 0, F40: 0, E20: 0, E40: 0, total: 0 }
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
              <Bar dataKey="F20" fill="#8884d8" name="20'F" />
              <Bar dataKey="F40" fill="#82ca9d" name="40'F" />
              <Bar dataKey="E20" fill="#ffc658" name="20'E" />
              <Bar dataKey="E40" fill="#d88484" name="40'E" />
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
              F20: rowData.reduce((acc, row) => acc + row.F20, 0),
              F40: rowData.reduce((acc, row) => acc + row.F40, 0),
              E20: rowData.reduce((acc, row) => acc + row.E20, 0),
              E40: rowData.reduce((acc, row) => acc + row.E40, 0),
              total: rowData.reduce((acc, row) => acc + row.total, 0),
            },
          ]}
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
