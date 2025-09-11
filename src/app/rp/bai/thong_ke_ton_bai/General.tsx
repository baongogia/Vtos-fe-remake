/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import "./index.scss";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { FaChartBar } from "react-icons/fa";
import { GrDocumentText } from "react-icons/gr";
import { getYardInventoryStatisticsTotal } from "@/services/rp/api";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  ColumnsToolPanelModule,
  MenuModule,
]);
interface SidebarOptions {
  blockArea: string;
  operationCd: string;
  contClass: string;
  shipK: string;
  carType: string;
  contCond: string;
  pod: string;
  portCd: string;
}

interface FormValues {
  dateTime: Date;
  storageDay?: number;
  shipKey?: string;
  block?: string[];
  area?: string[];
  transist?: string;
  terminalCode?: string;
  isoSizeType?: string[];
  cargoType?: string[];
  containerClass?: string;
  operationCode?: string;
  fe?: string;
  cjModeCode?: string;
  isLocal?: string;
  contCondition?: string[];
  portCode?: string;
  fpod?: string;
}

interface DetailProps {
  filter: FormValues;
  activeTabKey: string;
}

function General({ filter, activeTabKey }: DetailProps) {
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("YardInventoryStatistics_General");
  const [toggleViewMode, setToggleViewMode] = useState("chart");
  const mes = useTranslations("HandleNotion");
  const [rowData, setRowData] = useState<any[]>([]);

  const [sidebarOptions, setSidebarOptions] = useState<SidebarOptions>({
    blockArea: "0",
    operationCd: "1",
    contClass: "1",
    shipK: "1",
    carType: "1",
    contCond: "1",
    pod: "1",
    portCd: "1",
  });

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
                      updatedOptions[colId as keyof SidebarOptions] =
                        columnState.hide ? "0" : "1";
                    }
                  }
                });

                console.log("Updated Sidebar Options:", updatedOptions); // Debug log
                return updatedOptions; // Trả về object mới để React cập nhật state
              });
            },
          },
        },
      ],
    };
  }, [t, sidebarOptions]);

  const fetchDataCus = useCallback(
    async (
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
      fpod?: string
    ) => {
      try {
        const searchFilter: any = [];
        const res = await getYardInventoryStatisticsTotal(
          searchFilter,
          dateTime,
          storageDay,
          shipKey,
          block,
          area,
          transist,
          terminalCode,
          isoSizeType,
          cargoType,
          containerClass,
          operationCode,
          fe,
          cjModeCode,
          isLocal,
          contCondition,
          portCode,
          fpod
        );
        const allData = res.data;

        if (allData.length > 0) {
          setRowData(allData);
          showSuccess(mes("successs"));
        } else {
          setRowData([]);
          showWarning(mes("nofind"));
        }
      } catch (error: any) {
        const msg =
          error?.response?.data?.message ??
          error?.response?.data ??
          error?.message ??
          JSON.stringify(error);
        showError(msg);
      }
    },
    [mes]
  );

  useEffect(() => {
    if (!filter) return;
    console.log("filter", filter);

    if (activeTabKey === "2") {
      fetchDataCus(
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
        filter.fpod
      );
    }
  }, [filter, activeTabKey, fetchDataCus, sidebarOptions]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "blockArea",
        headerName: t("blockArea"),
        editable: false,
        // hide: sidebarOptions.blockArea !== "1"
      },
      { field: "operationCode", headerName: t("operator"), editable: false },
      { field: "containerClass", headerName: t("class"), editable: false },
      { field: "shipKey", headerName: t("shipVoy"), editable: false },
      { field: "cargoType", headerName: t("cargoType"), editable: false },
      { field: "contCondition", headerName: t("cntrStatus"), editable: false },
      { field: "pod", headerName: t("pod"), editable: false },
      { field: "portCode", headerName: t("portcd"), editable: false }, // Cảng xếp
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
          { field: "dry20f", headerName: "20'", minWidth: 80 },
          { field: "dry40f", headerName: "40'", minWidth: 80 },
          { field: "reefer20f", headerName: "20'RF", minWidth: 80 },
          { field: "reefer40f", headerName: "40'RF", minWidth: 80 },
        ],
      },
      {
        headerName: t("empty"),
        children: [
          { field: "dry20e", headerName: "20'", minWidth: 80 },
          { field: "dry40e", headerName: "40'", minWidth: 80 },
          { field: "reefer20e", headerName: "20'RF", minWidth: 80 },
          { field: "reefer40e", headerName: "40'RF", minWidth: 80 },
        ],
      },
      {
        headerName: t("fullTotal"),
        children: [
          { field: "totalBoxFull", headerName: "BOX", minWidth: 80 },
          { field: "totalTeuFull", headerName: "TEUS", minWidth: 80 },
        ],
      },
      {
        headerName: t("emptyTotal"),
        children: [
          { field: "totalBoxEmpty", headerName: "BOX", minWidth: 80 },
          { field: "totalTeuEmpty", headerName: "TEUS", minWidth: 80 },
        ],
      },
      {
        headerName: t("total"),
        children: [
          { field: "totalBox", headerName: "BOX", minWidth: 80 },
          { field: "totalTeu", headerName: "TEUS", minWidth: 80 },
        ],
      },
    ],
    [t]
  );

  const rowDataWithTotal = useMemo(() => {
    const totals = rowData.reduce(
      (acc: any, curr: any) => {
        // dùng Number(...) để phòng trường hợp string hoặc undefined
        acc.size20 += Number(curr.size20 || 0);
        acc.size40 += Number(curr.size40 || 0);
        acc.size45 += Number(curr.size45 || 0);

        // Full containers (the grid uses these field names)
        acc.dry20f += Number(curr.dry20f || 0);
        acc.dry40f += Number(curr.dry40f || 0);
        acc.reefer20f += Number(curr.reefer20f || 0);
        acc.reefer40f += Number(curr.reefer40f || 0);

        // Empty containers
        acc.dry20e += Number(curr.dry20e || 0);
        acc.dry40e += Number(curr.dry40e || 0);
        acc.reefer20e += Number(curr.reefer20e || 0);
        acc.reefer40e += Number(curr.reefer40e || 0);

        // Totals (use same names as you used in the grid's total columns)
        acc.totalBoxFull += Number(curr.totalBoxFull || 0);
        acc.totalTeuFull += Number(curr.totalTeuFull || 0);
        acc.totalBoxEmpty += Number(curr.totalBoxEmpty || 0);
        acc.totalTeuEmpty += Number(curr.totalTeuEmpty || 0);

        acc.totalBox += Number(curr.totalBox || 0);
        acc.totalTeu += Number(curr.totalTeu || 0);

        return acc;
      },
      {
        size20: 0,
        size40: 0,
        size45: 0,
        dry20f: 0,
        dry40f: 0,
        reefer20f: 0,
        reefer40f: 0,
        dry20e: 0,
        dry40e: 0,
        reefer20e: 0,
        reefer40e: 0,
        totalBoxFull: 0,
        totalTeuFull: 0,
        totalBoxEmpty: 0,
        totalTeuEmpty: 0,
        totalBox: 0,
        totalTeu: 0,
      }
    );

    const totalsRow = {
      blockArea: "Tổng",
      operationCode: "",
      containerClass: "",
      shipKey: "",
      cargoType: "",
      contCondition: "",
      pod: "",
      portCode: "",
      size20: totals.size20,
      size40: totals.size40,
      size45: totals.size45,

      dry20f: totals.dry20f,
      dry40f: totals.dry40f,
      reefer20f: totals.reefer20f,
      reefer40f: totals.reefer40f,

      dry20e: totals.dry20e,
      dry40e: totals.dry40e,
      reefer20e: totals.reefer20e,
      reefer40e: totals.reefer40e,

      totalBoxFull: totals.totalBoxFull,
      totalTeuFull: totals.totalTeuFull,
      totalBoxEmpty: totals.totalBoxEmpty,
      totalTeuEmpty: totals.totalTeuEmpty,

      totalBox: totals.totalBox,
      totalTeu: totals.totalTeu,
    };

    return [...rowData, totalsRow];
  }, [rowData]);

  const totalsRow =
    rowDataWithTotal && rowDataWithTotal.length
      ? rowDataWithTotal[rowDataWithTotal.length - 1]
      : null;

  console.log("totalsRow", totalsRow);

  const perBlockData =
    rowDataWithTotal && rowDataWithTotal.length > 1
      ? rowDataWithTotal.slice(0, rowDataWithTotal.length - 1)
      : rowDataWithTotal || [];

  const getRowStyle = (params: any) => {
    if (params.node.rowPinned) {
      return {
        color: "red",
        fontWeight: "bold",
        fontSize: "15px",
        backgroundImage: "url('/assets/image/bg.png')",
      };
    }

    if (params.data.blockArea === "Tổng") {
      return {
        display: "none",
      };
    }

    return {};
  };

  const pinnedBottomRowData = useMemo(() => {
    return rowDataWithTotal.filter((row) => row.blockArea === "Tổng");
  }, [rowDataWithTotal]);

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
      {/* <Form
        form={form}
      style={{height: "100%"}}
      > */}
      {toggleViewMode === "chart" ? (
        <div
          style={{
            position: "relative",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", height: "50%" }}>
            <div style={{ width: "100%" }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={perBlockData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="blockArea" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="dry20e" fill="#8884d8" name="Empty 20" />
                  <Bar dataKey="dry40e" fill="#82ca9d" name="Empty 40" />
                  <Bar dataKey="reefer20e" fill="#00CED1" name="Empty 20RF" />
                  <Bar dataKey="reefer40e" fill="#FF4500" name="Empty 40RF" />
                </BarChart>
              </ResponsiveContainer>
              <h4 style={{ textAlign: "center" }}>Empty Containers</h4>
            </div>

            <div style={{ width: "100%" }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={perBlockData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="blockArea" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="dry20f" fill="#8884d8" name="Full 20" />
                  <Bar dataKey="dry40f" fill="#82ca9d" name="Full 40" />
                  <Bar dataKey="reefer20f" fill="#00CED1" name="Full 20RF" />
                  <Bar dataKey="reefer40f" fill="#FF4500" name="Full 40RF" />
                </BarChart>
              </ResponsiveContainer>
              <h4 style={{ textAlign: "center" }}>Full Containers</h4>
            </div>
          </div>

          <div
            style={{
              width: "100%",
              height: "100%",
              marginTop: 12,
              alignItems: "center",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ width: "50%", height: "100%" }}>
              <ResponsiveContainer
                className="yardInventoryStatistics_General-area-chart"
                width="100%"
                height="100%"
              >
                <BarChart data={perBlockData}>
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
            </div>
            <h4 style={{ textAlign: "center" }}>Container Sizes</h4>
          </div>
        </div>
      ) : toggleViewMode === "doc" ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            height: "100%",
          }}
        >
          <AgGridComponent
            rowData={rowDataWithTotal}
            columnDefs={columnDefs}
            gridRef={React.createRef()}
            maxRowsVisible={12}
            pinnedBottomRowData={pinnedBottomRowData}
            sideBar={sideBar}
            getRowStyle={getRowStyle}
            columnFlex={0}
            showSearch={true}
            showActionButtons={false}
          />
        </div>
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
      {/* </Form> */}
    </div>
  );
}

export default General;
