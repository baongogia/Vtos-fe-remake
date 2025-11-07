/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CareaSelect from "@/components/basicUI/CapiSelect/AreaSelect";
import CYardSelect from "@/components/basicUI/CapiSelect/YardSelect";
import CDeliveryPortSelect from "@/components/basicUI/CapiSelect/DeliveryPortSelect";
import { Button, Col, Form, Row } from "antd";
import React, { useEffect, useState } from "react";
import {
  AiOutlineSearch,
  AiOutlineArrowUp,
  AiOutlineArrowDown,
} from "react-icons/ai";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
  LabelList,
} from "recharts";
import "./index.scss";

interface KPICard {
  title: string;
  value: number;
  change: number;
  isPositive: boolean;
}

interface MonthlyData {
  month: string;
  value: number;
}

interface PieData {
  name: string;
  value: number;
}

interface HorizontalBarData {
  name: string;
  value1: number;
  value2: number;
}

function ContainerDeliveryProgressReport() {
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const [kpiData, setKpiData] = useState<KPICard[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [pieData, setPieData] = useState<PieData[]>([]);
  const [horizontalBarData, setHorizontalBarData] = useState<
    HorizontalBarData[]
  >([]);

  // Checkbox states
  const [isoCheckboxes, setIsoCheckboxes] = useState({
    all: true,
    "20": true,
    "40": true,
    "45": true,
  });

  const [attributeCheckboxes, setAttributeCheckboxes] = useState({
    all: true,
    cold: true,
    dry: true,
    emptyCold: true,
    emptyDry: true,
  });

  const [solutionCheckboxes, setSolutionCheckboxes] = useState({
    all: true,
    road: true,
    barge: true,
  });

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Mock data initialization
  useEffect(() => {
    if (isClient) {
      // KPI Data
      const mockKpiData: KPICard[] = [
        {
          title: "Sản lượng Container Giao",
          value: 10532,
          change: 20.1,
          isPositive: true,
        },
        {
          title: "TB thời gian Container Giao",
          value: 1.52,
          change: 20.1,
          isPositive: true,
        },
        {
          title: "Sản lượng TB Container Giao",
          value: 0.79,
          change: 20.1,
          isPositive: true,
        },
        {
          title: "Sản lượng Container Nhận",
          value: 16324,
          change: 15.9,
          isPositive: false,
        },
        {
          title: "TB thời gian Container Nhận",
          value: 1.73,
          change: 15.9,
          isPositive: true,
        },
        {
          title: "Sản lượng TB Container Nhận",
          value: 1.01,
          change: 15.9,
          isPositive: false,
        },
      ];
      setKpiData(mockKpiData);

      // Monthly Bar Chart Data
      const mockMonthlyData: MonthlyData[] = [
        { month: "Jan", value: 2.3 },
        { month: "Feb", value: 3.1 },
        { month: "Mar", value: 4.0 },
        { month: "Apr", value: 10.1 },
        { month: "May", value: 4.0 },
        { month: "Jun", value: 3.6 },
        { month: "Jul", value: 3.2 },
        { month: "Aug", value: 2.3 },
        { month: "Sep", value: 1.4 },
        { month: "Oct", value: 0.8 },
        { month: "Nov", value: 0.5 },
        { month: "Dec", value: 0.2 },
      ];
      setMonthlyData(mockMonthlyData);

      // Pie Chart Data
      const mockPieData: PieData[] = [
        { name: "Giao", value: 59 },
        { name: "Nhận", value: 41 },
      ];
      setPieData(mockPieData);

      // Horizontal Bar Chart Data
      const mockHorizontalBarData: HorizontalBarData[] = [
        { name: "MAE", value1: 279, value2: 125 },
        { name: "MSC", value1: 175, value2: 98 },
        { name: "CMA", value1: 145, value2: 78 },
        { name: "OGL", value1: 162, value2: 68 },
        { name: "HMM", value1: 112, value2: 66 },
      ];
      setHorizontalBarData(mockHorizontalBarData);
    }
  }, [isClient]);

  const handleQuery = () => {
    const values = form.getFieldsValue();
    // TODO: Fetch data from API with filters
    console.log("Query with filters:", values);
  };

  const handleIsoChange = (key: keyof typeof isoCheckboxes) => {
    if (key === "all") {
      const newValue = !isoCheckboxes.all;
      setIsoCheckboxes({
        all: newValue,
        "20": newValue,
        "40": newValue,
        "45": newValue,
      });
    } else {
      const updated = {
        ...isoCheckboxes,
        [key]: !isoCheckboxes[key],
        all: false,
      };
      if (updated["20"] && updated["40"] && updated["45"]) {
        updated.all = true;
      }
      setIsoCheckboxes(updated);
    }
  };

  const handleAttributeChange = (key: keyof typeof attributeCheckboxes) => {
    if (key === "all") {
      const newValue = !attributeCheckboxes.all;
      setAttributeCheckboxes({
        all: newValue,
        cold: newValue,
        dry: newValue,
        emptyCold: newValue,
        emptyDry: newValue,
      });
    } else {
      const updated = {
        ...attributeCheckboxes,
        [key]: !attributeCheckboxes[key],
        all: false,
      };
      if (
        updated.cold &&
        updated.dry &&
        updated.emptyCold &&
        updated.emptyDry
      ) {
        updated.all = true;
      }
      setAttributeCheckboxes(updated);
    }
  };

  const handleSolutionChange = (key: keyof typeof solutionCheckboxes) => {
    if (key === "all") {
      const newValue = !solutionCheckboxes.all;
      setSolutionCheckboxes({
        all: newValue,
        road: newValue,
        barge: newValue,
      });
    } else {
      const updated = {
        ...solutionCheckboxes,
        [key]: !solutionCheckboxes[key],
        all: false,
      };
      if (updated.road && updated.barge) {
        updated.all = true;
      }
      setSolutionCheckboxes(updated);
    }
  };

  const PIE_COLORS = ["#5DC9EF", "#82ca9d"];

  if (!isClient) {
    return null;
  }

  return (
    <div className="container-delivery-progress-report">
      {/* KPI Cards Section */}
      <div className="kpi-cards-section">
        <Row gutter={[16, 16]}>
          {kpiData.map((kpi, index) => (
            <Col xs={24} sm={12} md={8} key={index}>
              <div className="kpi-card">
                <div className="kpi-content">
                  <div className="kpi-info">
                    <h3 className="kpi-title">{kpi.title}</h3>
                    <div className="kpi-value">
                      {kpi.value.toLocaleString("vi-VN")}
                    </div>
                    <div
                      className={`kpi-change ${
                        kpi.isPositive ? "positive" : "negative"
                      }`}
                    >
                      {kpi.isPositive ? (
                        <AiOutlineArrowUp className="change-icon" />
                      ) : (
                        <AiOutlineArrowDown className="change-icon" />
                      )}
                      <span>{Math.abs(kpi.change)}%</span>
                    </div>
                  </div>
                  <div className="kpi-icon">
                    <div className="icon-circle"></div>
                  </div>
                </div>
              </div>
            </Col>
          ))}
        </Row>
      </div>

      {/* Main Content Section */}
      <LayoutContent
        layoutType={2}
        option={{ sizeAdjust: [3, 7] }}
        content1={
          <div className="filter-section">
            <h2 className="filter-title">Bộ lọc</h2>
            <Form form={form} onFinish={handleQuery} layout="vertical">
              <Row gutter={[12, 12]}>
                <Col span={12}>
                  <Form.Item name="port" style={{ marginBottom: 0 }}>
                    <CDeliveryPortSelect
                      label="Chọn cảng"
                      placeholder="Chọn cảng"
                      style={{ width: "100%" }}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="operator" style={{ marginBottom: 0 }}>
                    <CoperatorSelect
                      label="Chủ khai thác"
                      placeholder="Chọn chủ khai thác"
                      style={{ width: "100%" }}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="area" style={{ marginBottom: 0 }}>
                    <CareaSelect
                      label="Khu vực"
                      placeholder="Chọn khu vực"
                      style={{ width: "100%" }}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="yard" style={{ marginBottom: 0 }}>
                    <CYardSelect
                      label="Bãi chức năng"
                      placeholder="Chọn bãi chức năng"
                      style={{ width: "100%" }}
                    />
                  </Form.Item>
                </Col>

                {/* ISO Checkboxes */}
                <Col span={24}>
                  <div className="checkbox-group">
                    <div className="checkbox-label">ISO</div>
                    <div className="checkbox-items">
                      <CcheckBox
                        className="custom-checkbox"
                        checked={isoCheckboxes.all}
                        onChange={() => handleIsoChange("all")}
                      >
                        Tất cả
                      </CcheckBox>
                      <CcheckBox
                        className="custom-checkbox"
                        checked={isoCheckboxes["20"]}
                        onChange={() => handleIsoChange("20")}
                      >
                        20&apos;
                      </CcheckBox>
                      <CcheckBox
                        className="custom-checkbox"
                        checked={isoCheckboxes["40"]}
                        onChange={() => handleIsoChange("40")}
                      >
                        40&apos;
                      </CcheckBox>
                      <CcheckBox
                        className="custom-checkbox"
                        checked={isoCheckboxes["45"]}
                        onChange={() => handleIsoChange("45")}
                      >
                        45&apos;
                      </CcheckBox>
                    </div>
                  </div>
                </Col>

                {/* Attribute Checkboxes */}
                <Col span={24}>
                  <div className="checkbox-group">
                    <div className="checkbox-label">Thuộc tính</div>
                    <div className="checkbox-items">
                      <CcheckBox
                        className="custom-checkbox"
                        checked={attributeCheckboxes.all}
                        onChange={() => handleAttributeChange("all")}
                      >
                        Tất cả
                      </CcheckBox>
                      <CcheckBox
                        className="custom-checkbox"
                        checked={attributeCheckboxes.cold}
                        onChange={() => handleAttributeChange("cold")}
                      >
                        Lạnh
                      </CcheckBox>
                      <CcheckBox
                        className="custom-checkbox"
                        checked={attributeCheckboxes.dry}
                        onChange={() => handleAttributeChange("dry")}
                      >
                        Khô
                      </CcheckBox>
                      <CcheckBox
                        className="custom-checkbox"
                        checked={attributeCheckboxes.emptyCold}
                        onChange={() => handleAttributeChange("emptyCold")}
                      >
                        Rỗng lạnh
                      </CcheckBox>
                      <CcheckBox
                        className="custom-checkbox"
                        checked={attributeCheckboxes.emptyDry}
                        onChange={() => handleAttributeChange("emptyDry")}
                      >
                        Rỗng khô
                      </CcheckBox>
                    </div>
                  </div>
                </Col>

                {/* Solution Checkboxes */}
                <Col span={24}>
                  <div className="checkbox-group">
                    <div className="checkbox-label">Phương án</div>
                    <div className="checkbox-items">
                      <CcheckBox
                        className="custom-checkbox"
                        checked={solutionCheckboxes.all}
                        onChange={() => handleSolutionChange("all")}
                      >
                        Tất cả
                      </CcheckBox>
                      <CcheckBox
                        className="custom-checkbox"
                        checked={solutionCheckboxes.road}
                        onChange={() => handleSolutionChange("road")}
                      >
                        Đường bộ
                      </CcheckBox>
                      <CcheckBox
                        className="custom-checkbox"
                        checked={solutionCheckboxes.barge}
                        onChange={() => handleSolutionChange("barge")}
                      >
                        Sà Lan
                      </CcheckBox>
                    </div>
                  </div>
                </Col>

                <Col span={24}>
                  <Form.Item style={{ margin: 0, marginTop: 12 }}>
                    <Button
                      type="primary"
                      htmlType="submit"
                      className="btn-query"
                      style={{
                        width: "100%",
                        height: "36px",
                        backgroundColor: "#5DC9EF",
                        borderColor: "#5DC9EF",
                        borderRadius: "4px",
                        fontWeight: "bold",
                      }}
                    >
                      <AiOutlineSearch size={18} />
                      Tra cứu
                    </Button>
                  </Form.Item>
                </Col>
              </Row>
            </Form>

            {/* Pie Chart */}
            <div className="pie-chart-container">
              <h3 className="chart-title">Tỷ trọng sản lượng giao nhận</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ name, value }) => `${name}: ${value}%`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        }
        content2={
          <div className="charts-section">
            {/* Monthly Bar Chart */}
            <div className="chart-container">
              <h3 className="chart-title">
                Biến động sản lượng giao nhận Container
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={monthlyData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#5DC9EF" name="Sản lượng (%)">
                    <LabelList
                      dataKey="value"
                      position="top"
                      formatter={(value: number) => `${value}%`}
                      style={{ fontSize: 12, fill: "#666" }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Horizontal Bar Chart */}
            <div className="chart-container" style={{ marginTop: 16 }}>
              <h3 className="chart-title">Sản lượng theo chủ khai thác</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={horizontalBarData}
                  layout="vertical"
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={80} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value1" stackId="a" fill="#5DC9EF" name="Giao">
                    <LabelList
                      dataKey="value1"
                      position="center"
                      style={{ fontSize: 12, fill: "#fff", fontWeight: "bold" }}
                    />
                  </Bar>
                  <Bar dataKey="value2" stackId="a" fill="#82ca9d" name="Nhận">
                    <LabelList
                      dataKey="value2"
                      position="center"
                      style={{ fontSize: 12, fill: "#fff", fontWeight: "bold" }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        }
      />
    </div>
  );
}

export default ContainerDeliveryProgressReport;
