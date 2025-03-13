/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Row } from "antd";
import "./index.scss";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "@ag-grid-community/styles/ag-grid.css";
import "@ag-grid-community/styles/ag-theme-quartz.css";
import { ClientSideRowModelModule } from "@ag-grid-community/client-side-row-model";
import { ModuleRegistry } from "@ag-grid-community/core";
import { ColumnsToolPanelModule } from "@ag-grid-enterprise/column-tool-panel";
// import { FiltersToolPanelModule } from "@ag-grid-enterprise/filter-tool-panel";
import { MenuModule } from "@ag-grid-enterprise/menu";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { FaChartBar } from "react-icons/fa";
import { GrDocumentText } from "react-icons/gr";
import { toast } from "react-toastify";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { getYardInventoryStatisticsTotal } from "@/services/rp/api";

ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  ColumnsToolPanelModule,
  // FiltersToolPanelModule,
  MenuModule,
  // SetFilterModule,
]);

// export interface General {
//   blockArea: string; // Khu vực
//   oprID: string; // Mã operator
//   class: string; // Lớp
//   shipVoy: string; // Chuyến tàu
//   cargoType: string; // Loại hàng hóa
//   cntrStatus: string; // Trạng thái container
//   pod: string; // Điểm đến (Port of Discharge)
//   portcd: string; // Cảng xếp

//   // Dữ liệu kích thước
//   size20: number;
//   size40: number;
//   size45: number;

//   // Dữ liệu full container
//   f20: number;
//   f40: number;
//   f20rf: number;
//   f40rf: number;

//   // Dữ liệu empty container
//   e20: number;
//   e40: number;
//   e20rf: number;
//   e40rf: number;

//   // Tổng cộng full container
//   fullTotalBOX: number;
//   fullTotalTEUS: number;

//   // Tổng cộng empty container
//   emptyTotalBOX: number;
//   emptyTotalTEUS: number;

//   totalBOX: number;
//   totalTEUS: number;
// }

interface SidebarOptions {
  blockArea: string,
  operationCd: string,
  contClass: string,
  shipK: string,
  carType: string,
  contCond: string,
  pod: string,
  portCd: string,
}

interface FormValues {
  // shipKeyFromForm?: string;
  dateTime: Date,
  storageDay?: number,
  shipKey?: string,
  block?: string[],
  area?: string[],
  transist?: string,
  terminalCode?: string,
  isoSizeType?: string[],
  cargoType?: string[],
  containerClass?: string,
  operationCode?: string,
  fe?: string,
  cjModeCode?: string,
  isLocal?: string,
  contCondition?: string[],
  portCode?: string,
  fpod?: string,
  // sidebarOpts?: SidebarOptions
}

interface DetailProps {
  filter: FormValues;
  // onSubmit: number;
  activeTabKey: string;
}

function General({ filter, activeTabKey }: DetailProps) {
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("YardInventoryStatistics_General");
  const [toggleViewMode, setToggleViewMode] = useState("chart");
  const mes = useTranslations("HandleNotion");
  const [rowData, setRowData] = useState<any[]>([]);
  const [form] = Form.useForm();

  const [sidebarOptions, setSidebarOptions] = useState<SidebarOptions>(
    {
    blockArea: "0",
    operationCd: "1",
    contClass: "1",
    shipK: "1",
    carType: "1",
    contCond: "1",
    pod: "1",
    portCd: "1",
  }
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
            suppressPivotMode: true,
            suppressRowGroups: true,
            suppressValues: true,
            suppressPivot: true,
            suppressColumnFilter: true,
            suppressColumnSelectAll: false,
            suppressColumnExpandAll: false,
            contractColumnSelection: false,
            checkboxSelection: true, // Hiện checkbox cho từng cột
            columnDefs: Object.keys(sidebarOptions).map((col) => ({
              field: col,
              headerName: t(col),
              hide: sidebarOptions[col as keyof SidebarOptions] === "0",
              headerCheckboxSelection: true, // Hiện checkbox ở tiêu đề
              checkboxSelection: true, // Hiện checkbox trên mỗi dòng
            })),
            onColumnsChanged: (params: any) => {
              setSidebarOptions((prev) => {
                // Sao chép state hiện tại
                const updatedOptions: SidebarOptions = { ...prev };
            
                // Lấy danh sách cột từ Grid API
                const columnStates = params.columnApi.getColumnState();
            
                columnStates.forEach((columnState: any) => {
                  const colId = columnState.colId;
                  if (colId in updatedOptions) {
                    // Cập nhật giá trị trong sidebarOptions theo trạng thái hide của cột
                    if (colId in updatedOptions) {
                      updatedOptions[colId as keyof SidebarOptions] = columnState.hide ? "0" : "1";
                    }
                  }
                });
            
                console.log("Updated Sidebar Options:", updatedOptions); // Debug log
                return updatedOptions; // Trả về object mới để React cập nhật state
              });
            }
                          
          },
        },
      ],
    };
  }, [t, sidebarOptions]);

  

  const fetchDataCus = useCallback(async (
    searchFilter: any[],
    // blockArea: string,
    // operationCd: string,
    // contClass: string,
    // shipK: string,
    // carType: string,
    // contCond: string,
    // pod: string,
    // portCd: string,
    dateTime: Date,
    storageDay?: number,
    shipKey?: string,
    block?: string[],
    area?: string[],
    transist?: string,
    terminalCode?: string,
    isoSizeType?: string[],
    cargoType?: string[],
    containerClass?: string,
    operationCode?: string,
    fe?: string,
    cjModeCode?: string,
    isLocal?: string,
    contCondition?: string[],
    portCode?: string,
    fpod?: string,
    sidebarOpts?: typeof sidebarOptions

    // filter: FormValues
  ) => {
    if (!searchFilter.some((f: any) => f.key === "shipKey")) {
      if (!toast.isActive("selectShipFirst")) {
        toast.warning(mes("warning.selectShipFirst"), {
          toastId: "selectShipFirst",
        });
      }
      return;
    }
    console.log("sidebarOpts", sidebarOpts);
    

    try {
      const res = await getYardInventoryStatisticsTotal(
        searchFilter,
        sidebarOpts?.blockArea || "",
        sidebarOpts?.operationCd || "",
        sidebarOpts?.contClass || "",
        sidebarOpts?.shipK || "",
        sidebarOpts?.carType || "",
        sidebarOpts?.contCond || "",
        sidebarOpts?.pod || "",
        sidebarOpts?.portCd || "",
        // ...sidebarOptions,
        dateTime,
        storageDay || undefined,
        shipKey || undefined,
        block || undefined,
        area || undefined,
        transist || undefined,
        terminalCode || undefined,
        isoSizeType || undefined,
        cargoType || undefined,
        containerClass || undefined,
        operationCode || undefined,
        fe || undefined,
        cjModeCode || undefined,
        isLocal || undefined,
        contCondition || undefined,
        portCode || undefined,
        fpod || undefined,
        // { ...sidebarParams }
      );
      // setRowData(res.data.data);
      if (res.data && res.data?.data) {
        setRowData(res.data.data);
      } else {
        console.error("🚨 API response is missing data:", res);
      }
    } catch (error: any) {
      toast.error(error.response?.data || "Error fetching data");
    }
  }, [sidebarOptions]);

  

  const onFinish = () => {
    if (!filter) return;
    // const dateTime = values.dateTime;

    console.log("🚀 shipKey updated:", filter.shipKey);
    console.log("🚀 Calling fetchDataCus");

    const searchFilter = Object.entries(filter)
      .filter(([, value]) => value !== undefined && value !== "")
      .map(([key, value]) => ({ key, type: FilterOperationType.IContains, value }));

    // if (shipKey) {
    //   searchFilter.push({ key: "shipKey", type: FilterOperationType.Like, value: filter.shipKey });
    // }

    if (activeTabKey === "2") {
      fetchDataCus(
        searchFilter,
        // values.blockArea,
        // values.operationCd,
        // values.contClass,
        // values.shipK,
        // values.carType,
        // values.contCond,
        // values.pod,
        // values.portCd,
        // ...sidebarOptions,
        filter.dateTime,
        filter.storageDay,
        filter.shipKey,
        filter.block,
        filter.area,
        filter.transist,
        filter.terminalCode,
        filter.isoSizeType,
        filter.cargoType,
        filter.containerClass,
        filter.operationCode,
        filter.fe,
        filter.cjModeCode,
        filter.isLocal,
        filter.contCondition,
        filter.portCode,
        filter.fpod,
        sidebarOptions,
      );
    }
  };


  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "blockArea",
        headerName: t("blockArea"),
        editable: false,
        // hide: sidebarOptions.blockArea !== "1"
      },
      { field: "operationCode", headerName: t("operator"), editable: false },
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
          { field: "f20", headerName: "20'", minWidth: 80 },
          { field: "f40", headerName: "40'", minWidth: 80 },
          { field: "f20rf", headerName: "20'RF", minWidth: 80 },
          { field: "f40rf", headerName: "40'RF", minWidth: 80 },
        ],
      },
      {
        headerName: t("empty"),
        children: [
          { field: "e20", headerName: "20'", minWidth: 80 },
          { field: "e40", headerName: "40'", minWidth: 80 },
          { field: "e20rf", headerName: "20'RF", minWidth: 80 },
          { field: "e40rf", headerName: "40'RF", minWidth: 80 },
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
      {
        headerName: t("total"),
        children: [
          { field: "totalBOX", headerName: "BOX", minWidth: 80 },
          { field: "totalTEUS", headerName: "TEUS", minWidth: 80 },
        ],
      },
    ],
    [t, sidebarOptions]
  );

  const rowDataWithTotal = useMemo(() => {
    const totals = rowData.reduce(
      (acc, curr) => {
        acc.size20 += curr.size20;
        acc.size40 += curr.size40;
        acc.size45 += curr.size45;

        acc.f20 += curr.f20;
        acc.f40 += curr.f40;
        acc.f20rf += curr.f20rf;
        acc.f40rf += curr.f40rf;

        acc.e20 += curr.e20;
        acc.e40 += curr.e40;
        acc.e20rf += curr.e20rf;
        acc.e40rf += curr.e40rf;

        acc.fullTotalBOX += curr.fullTotalBOX;
        acc.fullTotalTEUS += curr.fullTotalTEUS;
        acc.emptyTotalBOX += curr.emptyTotalBOX;
        acc.emptyTotalTEUS += curr.emptyTotalTEUS;

        acc.totalBOX += curr.totalBOX;
        acc.totalTEUS += curr.totalTEUS;

        return acc;
      },
      {
        size20: 0,
        size40: 0,
        size45: 0,
        f20: 0,
        f40: 0,
        f20rf: 0,
        f40rf: 0,
        e20: 0,
        e20rf: 0,
        e40: 0,
        e40rf: 0,
        fullTotalBOX: 0,
        fullTotalTEUS: 0,
        emptyTotalBOX: 0,
        emptyTotalTEUS: 0,
        totalBOX: 0,
        totalTEUS: 0,
      }
    );

    return [
      ...rowData,
      {
        blockArea: "",
        oprID: "",
        class: "",
        shipVoy: "",
        cargoType: "",
        cntrStatus: "",
        pod: "",
        portcd: "",
        size20: totals.size20,
        size40: totals.size40,
        size45: totals.size45,
        f20: totals.f20,
        f40: totals.f40,
        f20rf: totals.f20rf,
        f40rf: totals.f40rf,
        e20: totals.e20,
        e40: totals.e40,
        e20rf: totals.e20rf,
        e40rf: totals.e40rf,
        fullTotalBOX: totals.fullTotalBOX,
        fullTotalTEUS: totals.fullTotalTEUS,
        emptyTotalBOX: totals.emptyTotalBOX,
        emptyTotalTEUS: totals.emptyTotalTEUS,
        totalBOX: totals.totalBOX,
        totalTEUS: totals.totalTEUS,
      },
    ];
  }, [rowData]);

  const getRowStyle = (params: any) => {
    if (params.node.rowPinned) {
      return {
        color: "red", 
        fontWeight: "bold",
        fontSize: "25px",
        backgroundImage: "url('/assets/image/bg.png')",
      };
    }

    if (params.data.solution === "Tổng") {
      return {
        display: "none", 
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
    <div className="yardInventoryStatistics_General-area">
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <Form
              form={form}
              onFinish={onFinish}
            >
              {toggleViewMode === "chart" ? (
                <Row gutter={16}>
                  <Col span={8}>
                    <div style={{ position: "relative" }}>
                      <div style={{ width: "100%" }}>
                        <ResponsiveContainer width="100%" height={450}>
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
                                  name: "Total BOX",
                                  value:
                                    rowDataWithTotal[rowDataWithTotal.length - 1]
                                      .totalBOX,
                                  fill: "url(#gradientF20)",
                                },
                                {
                                  name: "Total TEUS",
                                  value:
                                    rowDataWithTotal[rowDataWithTotal.length - 1]
                                      .totalTEUS,
                                  fill: "url(#gradient40DC)",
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
                        <h4 style={{ textAlign: "center" }}>Total Containers</h4>
                      </div>
                      {/* Chart */}
                      <ResponsiveContainer width="100%" height={450}>
                        <BarChart data={rowDataWithTotal}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="blockArea" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="size20" fill="#8884d8" name="Size 20" />
                          <Bar dataKey="size40" fill="#82ca9d" name="Size 40" />
                          <Bar dataKey="size45" fill="#ffc658" name="Size 45" />
                        </BarChart>
                      </ResponsiveContainer>
                      <h4 style={{ textAlign: "center" }}>Container Sizes</h4>
                    </div>
                  </Col>
                  <Col span={8}>
                    <div style={{ position: "relative" }}>
                      <div style={{ width: "100%" }}>
                        <ResponsiveContainer width="100%" height={450}>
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
                                  name: "Full BOX",
                                  value:
                                    rowDataWithTotal[rowDataWithTotal.length - 1]
                                      .fullTotalBOX,
                                  fill: "url(#gradientF20)",
                                },
                                {
                                  name: "Full TEUS",
                                  value:
                                    rowDataWithTotal[rowDataWithTotal.length - 1]
                                      .fullTotalTEUS,
                                  fill: "url(#gradient40DC)",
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
                        <h4 style={{ textAlign: "center" }}>
                          Full Containers Total
                        </h4>
                      </div>
                      {/* Chart */}
                      <ResponsiveContainer width="100%" height={450}>
                        <BarChart data={rowDataWithTotal}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="blockArea" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="f20" fill="#8884d8" name="Full 20" />
                          <Bar dataKey="f40" fill="#82ca9d" name="Full 40" />
                          <Bar dataKey="f20rf" fill="#00CED1" name="Full 20RF" />
                          <Bar dataKey="f40rf" fill="#FF4500" name="Full 40RF" />
                        </BarChart>
                      </ResponsiveContainer>
                      <h4 style={{ textAlign: "center" }}>Full Containers</h4>
                    </div>
                  </Col>
                  <Col span={8}>
                    <div style={{ position: "relative" }}>
                      <div style={{ width: "100%" }}>
                        <ResponsiveContainer width="100%" height={450}>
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
                                  name: "Empty BOX",
                                  value:
                                    rowDataWithTotal[rowDataWithTotal.length - 1]
                                      .emptyTotalBOX,
                                  fill: "url(#gradientF20)",
                                },
                                {
                                  name: "Empty TEUS",
                                  value:
                                    rowDataWithTotal[rowDataWithTotal.length - 1]
                                      .emptyTotalTEUS,
                                  fill: "url(#gradient40DC)",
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
                        <h4 style={{ textAlign: "center" }}>
                          Empty Containers Total
                        </h4>
                      </div>
                      {/* Chart */}
                      <ResponsiveContainer width="100%" height={450}>
                        <BarChart data={rowDataWithTotal}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="blockArea" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="e20" fill="#8884d8" name="Empty 20" />
                          <Bar dataKey="e40" fill="#82ca9d" name="Empty 40" />
                          <Bar dataKey="e20rf" fill="#00CED1" name="Empty 20RF" />
                          <Bar dataKey="e40rf" fill="#FF4500" name="Empty 40RF" />
                        </BarChart>
                      </ResponsiveContainer>
                      <h4 style={{ textAlign: "center" }}>Empty Containers</h4>
                    </div>
                  </Col>
                </Row>
              ) : toggleViewMode === "doc" ? (
                <>
                  {/* Table */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      marginTop: "-30px",
                    }}
                    className=""
                  >
                    {/* Button */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        margin: "12px 0px",
                      }}
                    >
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
                          htmlType="submit"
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
                    <AgGridComponent
                      key={JSON.stringify(sidebarOptions)} // Tạo key động để ép re-render khi sidebarOptions thay đổi
                      rowData={rowData}
                      columnDefs={columnDefs}
                      gridRef={React.createRef()}
                      maxRowsVisible={12}
                      // pinnedBottomRowData={pinnedBottomRowData}
                      sideBar={sideBar}
                      getRowStyle={getRowStyle}
                    // columnFlex={1}
                    />
                  </div>
                </>
              ) : null}

              {/* ToggleButton */}
              <div className="toggle-button-container">
                <div className="toggle-button gd">
                  <div className="btn btn-rect" id="custom-switch">
                    <input
                      onClick={() => {
                        const newMode =
                          toggleViewMode === "chart" ? "doc" : "chart";
                        console.log("Changing mode to: ", newMode);
                        setToggleViewMode(newMode);
                      }}
                      // onChange={() => toggleSidebarOption(option as keyof typeof sidebarOptions)}

                      type="checkbox"
                      className="checkbox"
                      aria-label="Toggle View Mode"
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
            </Form>
          </>
        }
      />
    </div>
  );
}

export default General;
