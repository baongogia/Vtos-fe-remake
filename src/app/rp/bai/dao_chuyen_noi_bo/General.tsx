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
import ContReport from "@/components/report/ContReport";
import { SumCont } from "@/model/rp/dtoSumCont";
export interface General {
  id?: string;
  equNo: string;
  daoChuyen20F: number;
  daoChuyen40F: number;
  daoChuyen20E: number;
  daoChuyen40E: number;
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
  const [toggleViewMode, setToggleViewMode] = useState("doc");
  const [fullData, setFullData] = useState<SumCont>({}); // khởi tạo object rỗng ok
  const [rowData, setRowData] = useState<General[]>([]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "equNo", headerName: t("equipment"), editable: false },
      {
        headerName: t("switchOperation"),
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
  }, [filter, mes, t]);

  useEffect(() => {
    if (onSubmit > 0 && activeTabKey === "2") {
      fetchData();
    }
  }, [onSubmit, fetchData, activeTabKey]);

  const totalItem = rowData.filter((item) => item.equNo !== "Total");
  const pinnedBottomRowData = useMemo(() => rowData.filter((row) => row.equNo === "Total"), [rowData]);

  const rowDataWithTotal = [...totalItem];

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
        <>
          <AgGridComponent
            rowData={totalItem}
            columnDefs={columnDefs}
            gridRef={gridRef}
            maxRowsVisible={12}
            columnFlex={1}
            // pinnedBottomRowData={[
            //   {
            //     equipment: "TOTAL",
            //     daoChuyen20F: rowData.reduce((acc, row) => acc + row.daoChuyen20F, 0),
            //     daoChuyen40F: rowData.reduce((acc, row) => acc + row.daoChuyen40F, 0),
            //     daoChuyen20E: rowData.reduce((acc, row) => acc + row.daoChuyen20E, 0),
            //     daoChuyen40E: rowData.reduce((acc, row) => acc + row.daoChuyen40E, 0),
            //     total: rowData.reduce((acc, row) => acc + row.total, 0),
            //   },
            // ]}
            pinnedBottomRowData={pinnedBottomRowData}
            showSearch={true}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: t("search"),
              onInput: onFilterTextBoxChanged,
            }}
          />
          <ContReport
            fullData={fullData}
            hiddenItems={["20r", "40r", "45r"]}
          />
        </>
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
