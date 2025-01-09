/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CdatePicker from "@/components/basicUI/CdatePicker";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Radio, Row } from "antd";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
dayjs.extend(utc);

interface Chassis {
  date: Date;
  ship: string;
  F20: string;
  E20: string;
  F40: string;
  E40: string;
  total: string;
}

function ChassisProductivity() {
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [selectedRadio, setSelectedRadio] = useState("dateRange");
  const t = useTranslations("ChassisProductivity");
  const handleRadioChange = (value: string) => {
    setSelectedRadio(value);
  };
  const [rowData] = useState<Chassis[]>([
    {
      date: new Date(),
      ship: "TANCANG VICTORY",
      F20: "16",
      E20: "",
      F40: "",
      E40: "",
      total: "16",
    },
    {
      date: new Date(),
      ship: "TANCANG VICTORY",
      F20: "7",
      E20: "10",
      F40: "",
      E40: "10",
      total: "37",
    },
    {
      date: new Date(),
      ship: "TANCANG VICTORY",
      F20: "",
      E20: "8",
      F40: "15",
      E40: "5",
      total: "28",
    },
  ]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "date", headerName: t("date") },
      { field: "ship", headerName: t("ship") },
      {
        headerName: t("quantity"),
        children: [
          { field: "F20", headerName: "20F" },
          { field: "E20", headerName: "20E" },
          { field: "F40", headerName: "40F" },
          { field: "E40", headerName: "40E" },
        ],
      },
      { field: "total", headerName: t("total") },
    ],
    [t]
  );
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
        layoutType={3}
        content1={
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: "-12px",
              }}
            >
              {/* Select */}
              <Form
                initialValues={{
                  fromDate: dayjs().startOf("day"), // Giá trị mặc định cho 'fromDate'
                  toDate: dayjs().endOf("day"), // Giá trị mặc định cho 'toDate'
                  year: dayjs().utc(),
                }}
              >
                <Row
                  style={{
                    marginTop: "12px",
                    display: "flex",
                    justifyContent: "space-between",
                    height: "57px",
                  }}
                >
                  <Col
                    style={{ transform: "translateX(20px)", width: "27.7%" }}
                  >
                    <InputShip />
                  </Col>
                </Row>
                <div className="container" style={{ maxWidth: "1950px" }}>
                  <div className="container__section1">
                    <Row gutter={12} className="container__rows">
                      <Col className="gutter-row" span={1}>
                        <div className="container__radio">
                          <Radio
                            checked={selectedRadio === "dateRange"}
                            onChange={() => handleRadioChange("dateRange")}
                          />
                        </div>
                      </Col>
                      <Col className="gutter-row" span={11}>
                        <Form.Item
                          style={{ margin: 0 }}
                          name="fromDate"
                          rules={[
                            ({ getFieldValue }) => ({
                              validator(_, value) {
                                const endDate = getFieldValue("toDate");
                                if (
                                  !value ||
                                  !dayjs(value).isValid() ||
                                  dayjs(value).isBefore(endDate)
                                ) {
                                  return Promise.resolve();
                                }
                                return Promise.reject(
                                  new Error(
                                    "Ngày vào không thể lớn hơn ngày ra"
                                  )
                                );
                              },
                            }),
                          ]}
                        >
                          <CdatePicker
                            placeholder="Date"
                            label="Từ ngày"
                            showTime
                            style={{ width: "100%", height: "36px" }}
                            disabled={selectedRadio !== "dateRange"}
                            format="YYYY-MM-DD HH:mm:ss"
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" span={11}>
                        <Form.Item
                          style={{ margin: 0 }}
                          name="toDate"
                          rules={[
                            ({ getFieldValue }) => ({
                              validator(_, value) {
                                const startDate = getFieldValue("fromDate");
                                if (
                                  !value ||
                                  !dayjs(value).isValid() ||
                                  dayjs(value).isAfter(startDate)
                                ) {
                                  return Promise.resolve();
                                }
                                return Promise.reject(
                                  new Error("Ngày ra không thể bé hơn ngày vào")
                                );
                              },
                            }),
                          ]}
                        >
                          <CdatePicker
                            placeholder="Date"
                            showTime
                            label="Đến ngày"
                            defaultValue={dayjs()}
                            style={{ width: "100%", height: "36px" }}
                            disabled={selectedRadio !== "dateRange"}
                            format="YYYY-MM-DD HH:mm:ss"
                          />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={12}>
                      <Col className="gutter-row" span={1}>
                        <div className="container__radio">
                          <Radio
                            checked={selectedRadio === "monthYear"}
                            onChange={() => handleRadioChange("monthYear")}
                          />
                        </div>
                      </Col>
                      <Col className="gutter-row" span={11}>
                        <Form.Item name="month" style={{ margin: 0 }}>
                          <Cselect
                            label="Chọn tháng"
                            style={{ width: "100%", height: "36px" }}
                            showSearch
                            disabled={selectedRadio !== "monthYear"}
                            options={[
                              { value: 1, label: "Tháng 1" },
                              { value: 2, label: "Tháng 2" },
                              { value: 3, label: "Tháng 3" },
                              { value: 4, label: "Tháng 4" },
                              { value: 5, label: "Tháng 5" },
                              { value: 6, label: "Tháng 6" },
                              { value: 7, label: "Tháng 7" },
                              { value: 8, label: "Tháng 8" },
                              { value: 9, label: "Tháng 9" },
                              { value: 10, label: "Tháng 10" },
                              { value: 11, label: "Tháng 11" },
                              { value: 12, label: "Tháng 12" },
                            ]}
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" span={11}>
                        <Form.Item name="year" style={{ margin: 0 }}>
                          <CdatePicker
                            placeholder="Năm"
                            label="Chọn năm"
                            picker="year"
                            disabled={selectedRadio !== "monthYear"}
                            style={{ width: "100%", height: "36px" }}
                          />
                        </Form.Item>
                      </Col>
                    </Row>
                  </div>

                  <div className="container__section2">
                    <Row gutter={12} className="rows">
                      <Col className="gutter-row" span={6}>
                        <Form.Item style={{ margin: 0 }}>
                          <Cselect
                            label={t("isoSztp")}
                            style={{
                              width: "100%",
                              height: "36px",
                            }}
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" span={6}>
                        <Form.Item style={{ margin: 0 }}>
                          <Cselect
                            label={t("cargoType")}
                            style={{
                              width: "100%",
                              height: "36px",
                            }}
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" span={6}>
                        <Form.Item style={{ margin: 0 }}>
                          <Cselect
                            label={t("jobType")}
                            style={{
                              width: "100%",
                              height: "36px",
                            }}
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" span={6}>
                        <Form.Item style={{ margin: 0 }}>
                          <Cselect
                            label={t("status")}
                            style={{
                              width: "100%",
                              height: "36px",
                            }}
                            options={[
                              { label: "F", value: "F" },
                              {
                                label: "E",
                                value: "E",
                              },
                            ]}
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row col-space" span={6}>
                        <Form.Item style={{ margin: 0 }}>
                          <Cselect
                            mode="multiple"
                            style={{ width: "100%", height: "36px" }}
                            label={t("direction")}
                            options={[
                              { value: "All", label: "Chọn tất cả" },
                              { value: "HC", label: "HC : Hạ container" },
                              { value: "VC", label: "VC : Vào cổng" },
                              { value: "DT", label: "DT : Dỡ tàu" },
                              {
                                value: "SI",
                                label: "SI : Plugin for Stuffing",
                              },
                              { value: "PI", label: "PI : Plugin for PTI" },
                              {
                                value: "CI",
                                label: "CI : Plugin for Pre-cool",
                              },
                              {
                                value: "BI",
                                label: "BI : Plugin for PTI and Pre-cool",
                              },
                            ]}
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row col-space" span={6}>
                        <Form.Item style={{ margin: 0 }}>
                          <Cselect
                            label={t("oprCD")}
                            style={{
                              width: "100%",
                              height: "36px",
                            }}
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row col-space" span={6}>
                        <Form.Item style={{ margin: 0 }}>
                          <Cselect
                            label={t("deliveryMethod")}
                            style={{
                              width: "100%",
                              height: "36px",
                            }}
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row col-space" span={6}>
                        <Button
                          className="btn-query"
                          type="default"
                          style={{
                            padding: "18px",
                            border: "1px solid #EFB008",
                            borderRadius: "4px",
                            fontWeight: "bold",
                            width: "100%",
                            backgroundColor: "white",
                            color: "#EFB008",
                            whiteSpace: "nowrap",
                            flexShrink: 0,
                          }}
                        >
                          <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                        </Button>
                      </Col>
                    </Row>
                  </div>
                </div>
              </Form>
            </div>
          </>
        }
        content2={
          <>
            {/* Search */}
            <div style={{ display: "flex", marginBottom: "12px" }}>
              <InputSearch placeholder={t("search")} />
            </div>
            {/* Table */}
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={12}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
}

export default ChassisProductivity;
