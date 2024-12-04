/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
  Button,
} from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "@ag-grid-community/styles/ag-grid.css";
import "@ag-grid-community/styles/ag-theme-quartz.css";
import { ClientSideRowModelModule } from "@ag-grid-community/client-side-row-model";
import { ModuleRegistry } from "@ag-grid-community/core";
import { ColumnsToolPanelModule } from "@ag-grid-enterprise/column-tool-panel";
// import { FiltersToolPanelModule } from "@ag-grid-enterprise/filter-tool-panel";
import { MenuModule } from "@ag-grid-enterprise/menu";
import CustomPinnedRowRenderer from "../../thiet_bi/san_luong_co_gioi/CustomPinnedRowRenderer";
// import { SetFilterModule } from "@ag-grid-enterprise/set-filter";
ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  ColumnsToolPanelModule,
  // FiltersToolPanelModule,
  MenuModule,
  // SetFilterModule,
]);

export interface General {
  solution: string; // Phương án
  oprCD: string; // Hãng khai thác
  cargoType: string; // Loại hàng 
  fullQTY: string; // Full QTY (20/20hc/40/40hc/45)
  f20: number;
  f20hc: number;
  f40: number;
  f40hc: number;
  f45: number;
  emptyQTY: string; // Empty QTY (20/20hc/40/40hc/45)
  e20: number;
  e20hc: number;
  e40: number;
  e40hc: number;
  e45: number;
  fullTotal: string; // Tổng hàng (VAN/TEU)
  fullTotal_VAN: number;
  fullTotal_TEU: number;
  emptyTotal: string; // Tổng rỗng (VAN/TEU)
  emptyTotal_VAN: number;
  emptyTotal_TEU: number;
  total: string; // Tổng (VAN/TEU)
}


function General() {
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("YardInventoryStatistics_General");
  const [rowData] = useState<General[]>(
    Array.from({ length: 4 }, (_, index) => ({
      solution:
        index === 0
          ? "General"
          : index === 1
            ? "Total(HAC)"
            : index === 2
              ? "Total(NTAU)"
              : "GRAND TOTAL", // Phương án
      oprCD: `OPR${String(index + 1).padStart(3, "0")}`, // Hãng khai thác
      cargoType: "General", // Loại hàng

      // Full QTY (20/20hc/40/40hc/45)
      fullQTY: "1/0/1/1/0",

      // Values for f20, f20hc, f40, f40hc, f45
      f20: 1,
      f20hc: 0,
      f40: 1,
      f40hc: 1,
      f45: 0,

      // Empty QTY (20/20hc/40/40hc/45)
      emptyQTY: "0/0/0/0/0",

      // Values for e20, e20hc, e40, e40hc, e45
      e20: 0,
      e20hc: 0,
      e40: 0,
      e40hc: 0,
      e45: 0,

      // Full Total (VAN/TEU)
      fullTotal: "2/3",
      fullTotal_VAN: 2,
      fullTotal_TEU: 3,

      // Empty Total (VAN/TEU)
      emptyTotal: "0/0",
      emptyTotal_VAN: 0,
      emptyTotal_TEU: 0,

      // Total (VAN/TEU)
      total: "2/3",
    })),
  );

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "solution", headerName: t("solution"), editable: false,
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
      }, // Phương án
      { field: "oprCD", headerName: t("oprCD"), editable: false }, // Hãng khai thác
      { field: "cargoType", headerName: t("cargoType"), editable: false }, // Loại hàng
      { field: "fullQTY", headerName: t("fullQTY"), editable: false }, // Full QTY
      { field: "emptyQTY", headerName: t("emptyQTY"), editable: false }, // Empty QTY
      { field: "fullTotal", headerName: t("fullTotal"), editable: false }, // Tổng hàng
      { field: "emptyTotal", headerName: t("emptyTotal"), editable: false }, // Tổng rỗng
      { field: "total", headerName: t("total"), editable: false }, // Tổng
    ],
    [t]
  );

  const rowDataWithTotal = useMemo(() => {
    const totals = rowData.reduce(
      (acc, curr) => {
        acc.f20 += curr.f20;
        acc.f20hc += curr.f20hc;
        acc.f40 += curr.f40;
        acc.f40hc += curr.f40hc;
        acc.f45 += curr.f45;
  
        acc.e20 += curr.e20;
        acc.e20hc += curr.e20hc;
        acc.e40 += curr.e40;
        acc.e40hc += curr.e40hc;
        acc.e45 += curr.e45;
  
        acc.fullTotal_VAN += curr.fullTotal_VAN;
        acc.fullTotal_TEU += curr.fullTotal_TEU;
        acc.emptyTotal_VAN += curr.emptyTotal_VAN;
        acc.emptyTotal_TEU += curr.emptyTotal_TEU;
  
        return acc;
      },
      {
        f20: 0,
        f20hc: 0,
        f40: 0,
        f40hc: 0,
        f45: 0,
        e20: 0,
        e20hc: 0,
        e40: 0,
        e40hc: 0,
        e45: 0,
        fullTotal_VAN: 0,
        fullTotal_TEU: 0,
        emptyTotal_VAN: 0,
        emptyTotal_TEU: 0,
        total: 0,
      }
    );
  
    return [
      ...rowData,
      {
        solution: "Tổng",
        oprCD: "",
        cargoType: "",
        fullQTY: `${totals.f20}/${totals.f20hc}/${totals.f40}/${totals.f40hc}/${totals.f45}`,
        f20: totals.f20,
        f20hc: totals.f20hc,
        f40: totals.f40,
        f40hc: totals.f40hc,
        f45: totals.f45,
        emptyQTY: `${totals.e20}/${totals.e20hc}/${totals.e40}/${totals.e40hc}/${totals.e45}`,
        e20: totals.e20,
        e20hc: totals.e20hc,
        e40: totals.e40,
        e40hc: totals.e40hc,
        e45: totals.e45,
        fullTotal: `${totals.fullTotal_VAN}/${totals.fullTotal_TEU}`,
        fullTotal_VAN: totals.fullTotal_VAN,
        fullTotal_TEU: totals.fullTotal_TEU,
        emptyTotal: `${totals.emptyTotal_VAN}/${totals.emptyTotal_TEU}`,
        emptyTotal_VAN: totals.emptyTotal_VAN,
        emptyTotal_TEU: totals.emptyTotal_TEU,
        total: `${totals.fullTotal_VAN + totals.emptyTotal_VAN}/${totals.fullTotal_TEU + totals.emptyTotal_TEU}`,
      },
    ];
  }, [rowData]); // Recalculate only when `rowData` changes
  
  

  // const totalItem = rowDataWithTotal.filter((item) => item.solution !== "Tổng");

  const pinnedBottomRowData = useMemo(() => {
    // Filter row data to find the row with "solution" === "Tổng" and pin it to the bottom
    return rowDataWithTotal.filter((row) => row.solution === "Tổng");
  }, [rowDataWithTotal]);

  // Inside the grid component, modify getRowStyle
  const getRowStyle = (params: any) => {
    // Apply styles to the pinned "Tổng" row
    if (params.node.rowPinned) {
      return {
        color: "red", // Example style for pinned row
        fontWeight: "bold",
        fontSize: "25px",
        backgroundImage: "url('/assets/image/bg.png')",
      };
    }

    // Optional: Apply a style if row.solution === "Tổng"
    if (params.data.solution === "Tổng") {
      return {
        display: "none", // You can hide this row if you need, or apply different styling
      };
    }

    return {};
  };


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
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: "-30px",
              }}
              className=""
            >
              {/* Button */}
              <div style={{ display: "flex", justifyContent: "space-between", margin: "12px 0px" }}>
                <InputSearch placeholder={t("search")} />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "12px",
                  }}
                  className=""
                >
                  <Button
                    className="btn-query"
                    type="default"
                    style={{
                      padding: "18px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#EFB008",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("query")}
                  </Button>
                </div>
              </div>

              {/* Table */}
              <AgGridComponent
                rowData={rowDataWithTotal} // This is your normal row data without "Tổng" row
                columnDefs={columnDefs}
                gridRef={React.createRef()}
                maxRowsVisible={6}
                pinnedBottomRowData={pinnedBottomRowData} // This will ensure the "Tổng" row is pinned
                getRowStyle={getRowStyle} // Ensure the style is applied to pinned rows
              />
            </div>
          </>
        }
      />
    </div>
  );
}

export default General;
