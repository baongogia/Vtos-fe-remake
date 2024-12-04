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
import { useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "@ag-grid-community/styles/ag-grid.css";
import "@ag-grid-community/styles/ag-theme-quartz.css";
import { ClientSideRowModelModule } from "@ag-grid-community/client-side-row-model";
import { ModuleRegistry } from "@ag-grid-community/core";
import { ColumnsToolPanelModule } from "@ag-grid-enterprise/column-tool-panel";
// import { FiltersToolPanelModule } from "@ag-grid-enterprise/filter-tool-panel";
import { MenuModule } from "@ag-grid-enterprise/menu";
// import { SetFilterModule } from "@ag-grid-enterprise/set-filter";
ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  ColumnsToolPanelModule,
  // FiltersToolPanelModule,
  MenuModule,
  // SetFilterModule,
]);

export interface General {
  blockArea: string; // Khu vực
  oprID: string; // Mã operator
  class: string; // Lớp
  shipVoy: string; // Chuyến tàu
  cargoType: string; // Loại hàng hóa
  cntrStatus: string; // Trạng thái container
  pod: string; // Điểm đến (Port of Discharge)
  portcd: string; // Cảng xếp

  // Dữ liệu kích thước
  size20: number;
  size40: number;
  size45: number;

  // Dữ liệu full container
  full20: number;
  full40: number;
  full20rf: number;
  full40rf: number;

  // Dữ liệu empty container
  empty20: number;
  empty40: number;
  empty20rf: number;
  empty40rf: number;

  // Tổng cộng full container
  fullTotalBOX: number;
  fullTotalTEUS: number;

  // Tổng cộng empty container
  emptyTotalBOX: number;
  emptyTotalTEUS: number;
}


function General() {
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("YardInventoryStatistics_General");
  const [rowData] = useState<General[]>(
    Array.from({ length: 10 }, (_, index) => ({
      blockArea: `Block ${String.fromCharCode(65 + index % 26)}`, // A-Z lặp lại
      oprID: `OPR${100 + index}`,
      class: `Class ${index + 1}`,
      shipVoy: `Voy${String(index).padStart(3, "0")}`,
      cargoType: index % 2 === 0 ? "Dry" : "Reefer",
      cntrStatus: index % 2 === 0 ? "Loaded" : "Empty",
      pod: index % 2 === 0 ? "HCM" : "VND",
      portcd: index % 2 === 0 ? "SGN" : "HAN",

      size20: Math.floor(Math.random() * 50),
      size40: Math.floor(Math.random() * 30),
      size45: Math.floor(Math.random() * 10),

      full20: Math.floor(Math.random() * 50),
      full40: Math.floor(Math.random() * 30),
      full20rf: Math.floor(Math.random() * 10),
      full40rf: Math.floor(Math.random() * 10),

      empty20: Math.floor(Math.random() * 20),
      empty40: Math.floor(Math.random() * 15),
      empty20rf: Math.floor(Math.random() * 5),
      empty40rf: Math.floor(Math.random() * 5),

      fullTotalBOX: Math.floor(Math.random() * 100),
      fullTotalTEUS: Math.floor(Math.random() * 200),

      emptyTotalBOX: Math.floor(Math.random() * 50),
      emptyTotalTEUS: Math.floor(Math.random() * 100),
    }))
  );

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "blockArea", headerName: t("blockArea"), editable: false },
      { field: "oprID", headerName: t("operator"), editable: false },
      { field: "class", headerName: t("class"), editable: false },
      { field: "shipVoy", headerName: t("shipVoy"), editable: false },
      { field: "cargoType", headerName: t("cargoType"), editable: false },
      { field: "cntrStatus", headerName: t("cntrStatus"), editable: false },
      { field: "pod", headerName: t("pod"), editable: false },
      { field: "portcd", headerName: t("portcd"), editable: false }, // Cảng xếp
      {
        headerName: t("size"),
        children: [
          { field: "size20", headerName: "20'", minWidth: 80 },
          { field: "size40", headerName: "40'", minWidth: 80 },
          { field: "size45", headerName: "45'", minWidth: 80 },
        ],
      },
      {
        headerName: t("full"),
        children: [
          { field: "full20", headerName: "20'", minWidth: 80 },
          { field: "full40", headerName: "40'", minWidth: 80 },
          { field: "full20rf", headerName: "20'RF", minWidth: 80 },
          { field: "full40rf", headerName: "40'RF", minWidth: 80 },
        ],
      },
      {
        headerName: t("empty"),
        children: [
          { field: "empty20", headerName: "20'", minWidth: 80 },
          { field: "empty40", headerName: "40'", minWidth: 80 },
          { field: "empty20rf", headerName: "20'RF", minWidth: 80 },
          { field: "empty40rf", headerName: "40'RF", minWidth: 80 },
        ],
      },
      {
        headerName: t("fullTotal"),
        children: [
          { field: "fullTotalBOX", headerName: "BOX", minWidth: 80 },
          { field: "fullTotalTEUS", headerName: "TEUS", minWidth: 80 },
        ],
      },
      {
        headerName: t("emptyTotal"),
        children: [
          { field: "emptyTotalBOX", headerName: "BOX", minWidth: 80 },
          { field: "emptyTotalTEUS", headerName: "TEUS", minWidth: 80 },
        ],
      },
    ],
    [t]
  );

  const sideBar = useMemo(() => {
    return {
      toolPanels: [
        {
          id: "columns",
          labelDefault: t("categorizing"),
          labelKey: "columns",
          iconKey: "columns",
          toolPanel: "agColumnsToolPanel",
          toolPanelParams: {
            suppressPivotMode: true, // Vô hiệu hóa Pivot Mode
            suppressRowGroups: false, // Nếu bạn muốn ẩn Row Groups, set true
            suppressValues: true, // Nếu bạn muốn ẩn Values, set true
            suppressPivot: true, // Ẩn tùy chọn Pivot
          },
        },
      ],
    };
  }, [t]);
  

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
                rowData={rowData}
                columnDefs={columnDefs}
                gridRef={gridRef}
                maxRowsVisible={12}
                sideBar={sideBar}
                // columnFlex={1}
              />
            </div>
          </>
        }
      />
    </div>
  );
}

export default General;
