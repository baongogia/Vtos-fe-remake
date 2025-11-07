/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { CellStyle, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Form, Input, Radio } from "antd";
import { FileExcelOutlined } from "@ant-design/icons";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineSearch } from "react-icons/ai";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import "./index.scss";

interface ChartData {
  time: string; // "14h 05/11"
  discharged: number;
  loaded: number;
}

interface TableRow {
  stt: number;
  line: string;
  status: "DISCHARGED" | "LOADED";
  dry20FL: number;
  dry40FL: number;
  dry45FL: number;
  ref20FL: number;
  ref40FL: number;
  ref45FL: number;
  dry20MT: number;
  dry40MT: number;
  dry45MT: number;
  ref20MT: number;
  ref40MT: number;
  ref45MT: number;
  totalContainer: number;
}

interface ShipmentDetails {
  trip: string;
  eta: string;
  ata: string;
  etb: string;
  atb: string;
  etd: string;
  atd: string;
  lane: string;
  type: string;
}

function ContainerImportExportChartPage() {
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [editableDetails, setEditableDetails] =
    useState<ShipmentDetails | null>(null);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [tableData, setTableData] = useState<TableRow[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Mock data for demo
  useEffect(() => {
    if (isClient) {
      // Mock chart data
      const mockChartData: ChartData[] = [
        { time: "14h 05/11", discharged: 45, loaded: 0 },
        { time: "15h 05/11", discharged: 52, loaded: 0 },
        { time: "16h 05/11", discharged: 38, loaded: 0 },
        { time: "17h 05/11", discharged: 78, loaded: 0 },
        { time: "18h 05/11", discharged: 35, loaded: 25 },
        { time: "19h 05/11", discharged: 28, loaded: 42 },
        { time: "20h 05/11", discharged: 18, loaded: 0 },
        { time: "21h 05/11", discharged: 0, loaded: 68 },
        { time: "22h 05/11", discharged: 0, loaded: 55 },
        { time: "23h 05/11", discharged: 0, loaded: 38 },
        { time: "00h 06/11", discharged: 0, loaded: 28 },
      ];
      setChartData(mockChartData);

      // Mock table data
      const mockTableData: TableRow[] = [
        {
          stt: 1,
          line: "ONE",
          status: "DISCHARGED",
          dry20FL: 67,
          dry40FL: 102,
          dry45FL: 0,
          ref20FL: 3,
          ref40FL: 7,
          ref45FL: 0,
          dry20MT: 14,
          dry40MT: 28,
          dry45MT: 0,
          ref20MT: 0,
          ref40MT: 67,
          ref45MT: 0,
          totalContainer: 288,
        },
        {
          stt: 2,
          line: "SIT",
          status: "DISCHARGED",
          dry20FL: 3,
          dry40FL: 2,
          dry45FL: 0,
          ref20FL: 1,
          ref40FL: 0,
          ref45FL: 0,
          dry20MT: 0,
          dry40MT: 0,
          dry45MT: 0,
          ref20MT: 0,
          ref40MT: 0,
          ref45MT: 0,
          totalContainer: 6,
        },
        {
          stt: 3,
          line: "ONE",
          status: "LOADED",
          dry20FL: 39,
          dry40FL: 142,
          dry45FL: 0,
          ref20FL: 19,
          ref40FL: 39,
          ref45FL: 0,
          dry20MT: 0,
          dry40MT: 0,
          dry45MT: 0,
          ref20MT: 0,
          ref40MT: 0,
          ref45MT: 0,
          totalContainer: 239,
        },
        {
          stt: 4,
          line: "SIT",
          status: "LOADED",
          dry20FL: 5,
          dry40FL: 11,
          dry45FL: 0,
          ref20FL: 1,
          ref40FL: 0,
          ref45FL: 0,
          dry20MT: 0,
          dry40MT: 0,
          dry45MT: 0,
          ref20MT: 0,
          ref40MT: 0,
          ref45MT: 0,
          totalContainer: 17,
        },
      ];
      setTableData(mockTableData);

      // Mock shipment details
      const mockDetails = {
        trip: "ARICA BRIDGE/265N/265N",
        eta: "05/11/2025 14:00:00",
        ata: "05/11/2025 14:45:00",
        etb: "05/11/2025 14:00:00",
        atb: "05/11/2025 14:45:00",
        etd: "06/11/2025 00:00:00",
        atd: "06/11/2025 00:30:00",
        lane: "ADH",
        type: "Tàu",
      };
      setEditableDetails(mockDetails);
    }
  }, [isClient]);

  const handleSelectShip = (selectedShipData: any) => {
    form.setFieldsValue({ shipKey: selectedShipData.shipKey });
    // TODO: Fetch shipment details from API
  };

  const handleQuery = () => {
    const shipKey = form.getFieldValue("shipKey");
    if (!shipKey) {
      // showWarning("Vui lòng chọn chuyến tàu");
      return;
    }
    // TODO: Fetch data from API
    console.log("Query with shipKey:", shipKey);
  };

  const handleStatusFilter = (e: any) => {
    setFilterStatus(e.target.value);
  };

  const onFilterTextBoxChanged = useCallback(() => {
    const searchValue =
      (document.getElementById("filter-text-box") as HTMLInputElement)?.value ||
      "";
    if (gridRef.current) {
      gridRef.current.api.setGridOption("quickFilterText", searchValue);
    }
  }, []);

  // Filter table data based on status
  const filteredTableData = useMemo(() => {
    let filtered = tableData;
    if (filterStatus !== "ALL") {
      filtered = filtered.filter((row) => row.status === filterStatus);
    }
    return filtered;
  }, [tableData, filterStatus]);

  // Calculate totals for chart legend
  const totalDischarged = useMemo(() => {
    return chartData.reduce((sum, item) => sum + item.discharged, 0);
  }, [chartData]);

  const totalLoaded = useMemo(() => {
    return chartData.reduce((sum, item) => sum + item.loaded, 0);
  }, [chartData]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { headerName: "Line", field: "line", width: 120, editable: false },
      {
        headerName: "Status",
        field: "status",
        width: 150,
        editable: false,
        cellStyle: (params: any): CellStyle => {
          if (params.value === "DISCHARGED") {
            return { color: "#00CED1", fontWeight: "bold" };
          } else if (params.value === "LOADED") {
            return { color: "#FF69B4", fontWeight: "bold" };
          }
          return {};
        },
      },
      { headerName: "20FL Dry", field: "dry20FL", width: 140, editable: false },
      { headerName: "40FL Dry", field: "dry40FL", width: 140, editable: false },
      { headerName: "45FL Dry", field: "dry45FL", width: 140, editable: false },
      { headerName: "20FL Ref", field: "ref20FL", width: 140, editable: false },
      { headerName: "40FL Ref", field: "ref40FL", width: 140, editable: false },
      { headerName: "45FL Ref", field: "ref45FL", width: 140, editable: false },
      { headerName: "20MT Dry", field: "dry20MT", width: 140, editable: false },
      { headerName: "40MT Dry", field: "dry40MT", width: 140, editable: false },
      { headerName: "45MT Dry", field: "dry45MT", width: 140, editable: false },
      { headerName: "20MT Ref", field: "ref20MT", width: 140, editable: false },
      { headerName: "40MT Ref", field: "ref40MT", width: 140, editable: false },
      { headerName: "45MT Ref", field: "ref45MT", width: 140, editable: false },
      {
        headerName: "Total Container",
        field: "totalContainer",
        width: 175,
        editable: false,
      },
    ],
    []
  );

  if (!isClient) {
    return null;
  }

  return (
    <div className="container-import-export-chart-area">
      {/* Top Section: Filter (Left) + Chart (Right) */}
      <LayoutContent
        layoutType={2}
        option={{ sizeAdjust: [3, 7] }}
        content1={
          <div className="filter-section">
            {/* Header Banner */}
            <div className="header-banner">
              <h2>Biểu đồ nhập xuất container theo chủ tàu</h2>
            </div>

            {/* Shipment Selection */}
            <Form form={form} onFinish={handleQuery} layout="vertical">
              <div className="shipment-selection">
                <Form.Item name="shipKey" style={{ marginBottom: 12 }}>
                  <InputShip onSelectShip={handleSelectShip} allowClear />
                </Form.Item>
              </div>

              {/* Shipment Details Card */}
              {editableDetails && (
                <div className="shipment-details-card">
                  <div className="detail-row">
                    <div className="detail-item">
                      <span className="detail-label">Chuyến:</span>
                      <Input
                        className="detail-value-input"
                        value={editableDetails.trip}
                        onChange={(e) =>
                          setEditableDetails({
                            ...editableDetails,
                            trip: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Lane:</span>
                      <Input
                        className="detail-value-input"
                        value={editableDetails.lane}
                        onChange={(e) =>
                          setEditableDetails({
                            ...editableDetails,
                            lane: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-item">
                      <span className="detail-label">ETA:</span>
                      <Input
                        className="detail-value-input"
                        value={editableDetails.eta}
                        onChange={(e) =>
                          setEditableDetails({
                            ...editableDetails,
                            eta: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">ATA:</span>
                      <Input
                        className="detail-value-input"
                        value={editableDetails.ata}
                        onChange={(e) =>
                          setEditableDetails({
                            ...editableDetails,
                            ata: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-item">
                      <span className="detail-label">ETB:</span>
                      <Input
                        className="detail-value-input"
                        value={editableDetails.etb}
                        onChange={(e) =>
                          setEditableDetails({
                            ...editableDetails,
                            etb: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">ATB:</span>
                      <Input
                        className="detail-value-input"
                        value={editableDetails.atb}
                        onChange={(e) =>
                          setEditableDetails({
                            ...editableDetails,
                            atb: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-item">
                      <span className="detail-label">ETD:</span>
                      <Input
                        className="detail-value-input"
                        value={editableDetails.etd}
                        onChange={(e) =>
                          setEditableDetails({
                            ...editableDetails,
                            etd: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">ATD:</span>
                      <Input
                        className="detail-value-input"
                        value={editableDetails.atd}
                        onChange={(e) =>
                          setEditableDetails({
                            ...editableDetails,
                            atd: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-item">
                      <span className="detail-label">Loại:</span>
                      <Input
                        className="detail-value-input"
                        value={editableDetails.type}
                        onChange={(e) =>
                          setEditableDetails({
                            ...editableDetails,
                            type: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="detail-item"></div>
                  </div>
                </div>
              )}

              {/* Query Button */}
              <div className="query-button-container">
                <Button
                  className="btn-query"
                  htmlType="submit"
                  type="default"
                  style={{
                    width: "100%",
                    marginTop: 12,
                    height: "36px",
                    border: "1px solid #5DC9EF",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "#5DC9EF",
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <AiOutlineSearch size={18} /> Truy vấn
                </Button>
              </div>
            </Form>
          </div>
        }
        content2={
          <div className="chart-section">
            <ResponsiveContainer width="100%" height={340}>
              <BarChart
                data={chartData}
                margin={{
                  top: 20,
                  right: 30,
                  left: 20,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="time"
                  angle={-35}
                  textAnchor="end"
                  height={80}
                  interval={0}
                />
                <YAxis
                  domain={[0, 80]}
                  ticks={[0, 10, 20, 30, 40, 50, 60, 70, 80]}
                />
                <Tooltip />
                <Legend
                  formatter={(value) => {
                    if (value === "discharged") {
                      return `Discharged (Total ${totalDischarged})`;
                    } else if (value === "loaded") {
                      return `Loaded (Total ${totalLoaded})`;
                    }
                    return value;
                  }}
                />
                <Bar
                  dataKey="discharged"
                  stackId="a"
                  fill="#00CED1"
                  name="discharged"
                />
                <Bar
                  dataKey="loaded"
                  stackId="a"
                  fill="#FF69B4"
                  name="loaded"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        }
      />

      {/* Bottom Section: Table */}
      <div className="table-section">
        {/* Search and Filter Bar */}
        <div className="table-controls">
          <div className="search-filter-row">
            <div className="search-container">
              <Input
                id="filter-text-box"
                placeholder="TÌM KIẾM"
                prefix={<AiOutlineSearch style={{ color: "#999" }} />}
                onChange={onFilterTextBoxChanged}
                style={{
                  width: "300px",
                  height: "36px",
                  borderRadius: "4px",
                }}
              />
            </div>
            <div className="radio-filter-container">
              <Radio.Group
                value={filterStatus}
                onChange={handleStatusFilter}
                style={{ display: "flex", gap: "16px" }}
              >
                <Radio value="ALL">ALL</Radio>
                <Radio value="DISCHARGED">DISCHARGED</Radio>
                <Radio value="LOADED">LOADED</Radio>
              </Radio.Group>
            </div>
            <div className="export-button-container">
              <Button
                type="primary"
                icon={<FileExcelOutlined />}
                style={{
                  backgroundColor: "#5DC9EF",
                  borderColor: "#5DC9EF",
                  height: "36px",
                  borderRadius: "4px",
                }}
              >
                Xuất Excel
              </Button>
            </div>
          </div>
        </div>

        {/* AgGrid Table */}
        <div className="table-container">
          <AgGridComponent
            rowData={filteredTableData}
            columnDefs={columnDefs}
            gridRef={gridRef}
            maxRowsVisible={12}
            columnFlex={0}
            showSearch={false}
            showExportExcel={false}
          />
        </div>
      </div>
    </div>
  );
}

export default ContainerImportExportChartPage;
