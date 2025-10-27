/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Form, Radio, Row, Tabs, TabsProps } from "antd";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import "./style.scss";
import Cselect from "@/components/basicUI/Cselect";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import Total from "./Total";
import Details from "./Details";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CLFSelect from "@/components/basicUI/CapiSelect/LocalForeignSelect";
import CSizeMultiSelect from "@/components/basicUI/CapiSelect/SizeMultiSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CRangePicker from "@/components/basicUI/CrangePicker";
dayjs.extend(utc);
function ContainerLoadingUnloadingProductivityReportBarge() {
  const t = useTranslations("ContainerLoadingUnloadingProductivityReportBarge");
  const [selectedRadioDate, setSelectedRadioDate] = useState("month");
  const [filter, setFilter] = useState<any>({});
  const [form] = Form.useForm();
  const [submitCount, setSubmitCount] = useState(0);
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
    dayjs().startOf("day")
  );
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
    dayjs().endOf("day")
  );
  const onFinish = (values: any) => {
    let fromDate = "";
    let toDate = "";

    if (selectedRadioDate === "month") {
      fromDate = values.monthFrom
        ? dayjs(values.monthFrom).startOf("month").toISOString()
        : "";
      toDate = values.monthTo
        ? dayjs(values.monthTo).endOf("month").toISOString()
        : "";
    } else if (selectedRadioDate === "quy") {
      const quarter = values.quy;
      const year = values.yearQuy ? dayjs(values.yearQuy).year() : dayjs().year();
      if (quarter && year) {
        fromDate = dayjs()
          .year(year)
          .quarter(quarter)
          .startOf("quarter")
          .toISOString();
        toDate = dayjs()
          .year(year)
          .quarter(quarter)
          .endOf("quarter")
          .toISOString();
      }
    } else if (selectedRadioDate === "year") {
      fromDate = values.yearFrom
        ? dayjs(values.yearFrom).startOf("year").toISOString()
        : "";
      toDate = values.yearTo
        ? dayjs(values.yearTo).endOf("year").toISOString()
        : "";

    } else {
      // Nếu chọn theo ngày (range) dùng giá trị từ state startDate / endDate
      fromDate = startDate ? dayjs(startDate).toISOString() : "";
      toDate = endDate ? dayjs(endDate).toISOString() : "";
    }

    setFilter({
      ...values,
      fromDate,
      toDate,
    });
    setSubmitCount((prev) => prev + 1);
  };

  const handleSelectShip = (value: any) => {
    console.log("Selected ship:", value.shipKey);
    form.setFieldsValue({ selectedShip: value.shipKey });
  };

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("total"),
      children: <Total filter={filter} onSubmit={submitCount} />,
    },
    {
      key: "2",
      label: t("details"),
      children: (
        <>
          <Details
            filter={filter}
            onSubmit={submitCount}
          />
        </>
      ),
    },
  ];

  const handleRadioChangeDate = (value: any) => {
    setSelectedRadioDate(value);
  };

  return (
    <div className="cntrLoadingProductReportBarge_area">
      <LayoutContent
        layoutType={5}
        option={{ sizeAdjust: [3, 7] }}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            className="from-quey"
            layout="vertical"
            initialValues={{
              filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
              monthFrom: dayjs().utc(),
              monthTo: dayjs().utc(),
              quy: 1,

              yearFrom: dayjs().utc(),
              yearTo: dayjs().utc(),
              yearQuy: dayjs().utc(),
            }}
          >
            <Row gutter={[12, 12]} className="filter_area">
              <Col
                span={24}
                style={{
                  display: "flex",
                  justifyContent: "center",
                  flexDirection: "column",
                  marginBottom: "12px",
                }}
              >
                <Row
                  gutter={12}
                  className="container__rows"
                  style={{
                    height: "36px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Col className="gutter-row" span={6}>
                    <Radio
                      checked={selectedRadioDate === "month"}
                      onChange={() => handleRadioChangeDate("month")}
                    />
                    <label>{t("month")}</label>
                  </Col>

                  <Col className="gutter-row" span={6}>
                    <Radio
                      checked={selectedRadioDate === "quy"}
                      onChange={() => handleRadioChangeDate("quy")}
                    />
                    <label>{t("quarter")}</label>
                  </Col>

                  <Col className="gutter-row" span={6}>
                    <Radio
                      checked={selectedRadioDate === "year"}
                      onChange={() => handleRadioChangeDate("year")}
                    />
                    <label>{t("year")}</label>
                  </Col>

                  <Col className="gutter-row" span={4}>
                    <Radio
                      checked={selectedRadioDate === "day"}
                      onChange={() => handleRadioChangeDate("day")}
                    />
                    <label>{t("day")}</label>
                  </Col>
                </Row>

                <Row gutter={12}>
                  {selectedRadioDate === "month" && (
                    <>
                      <Col span={12}>
                        <Form.Item name="monthFrom" style={{ margin: 0 }}>
                          <CdatePicker
                            placeholder={t("month")}
                            label={t("fromMonth")}
                            picker="month"
                            style={{ width: "100%", height: "36px" }}
                          />
                        </Form.Item>
                      </Col>

                      <Col span={12}>
                        <Form.Item name="monthTo" style={{ margin: 0 }}>
                          <CdatePicker
                            placeholder={t("month")}
                            label={t("toMonth")}
                            picker="month"
                            style={{ width: "100%", height: "36px" }}
                          />
                        </Form.Item>
                      </Col>
                    </>
                  )}
                  {selectedRadioDate === "quy" && (
                    <>
                      <Col span={12}>
                        <Form.Item name="quy" style={{ margin: 0 }}>
                          <Cselect
                            label={t("quarter")}
                            style={{ width: "100%", height: "36px" }}
                            showSearch
                            options={[
                              { value: 1, label: "1" },
                              { value: 2, label: "2" },
                              { value: 3, label: "3" },
                              { value: 4, label: "4" },
                            ]}
                          />
                        </Form.Item>
                      </Col>

                      <Col span={12}>
                        <Form.Item name="yearQuy" style={{ margin: 0 }}>
                          <CdatePicker
                            placeholder={t("year")}
                            label={t("year")}
                            picker="year"
                            style={{ width: "100%", height: "36px" }}
                          />
                        </Form.Item>
                      </Col>
                    </>
                  )}
                  {selectedRadioDate === "year" && (
                    <>
                      <Col span={12}>
                        <Form.Item name="yearFrom" style={{ margin: 0 }}>
                          <CdatePicker
                            placeholder={t("year")}
                            label={t("fromYear")}
                            picker="year"
                            style={{ width: "100%", height: "36px" }}
                          />
                        </Form.Item>
                      </Col>

                      <Col span={12}>
                        <Form.Item name="yearTo" style={{ margin: 0 }}>
                          <CdatePicker
                            placeholder={t("year")}
                            label={t("toYear")}
                            picker="year"
                            style={{ width: "100%", height: "36px" }}
                          />
                        </Form.Item>
                      </Col>
                    </>
                  )}

                  {selectedRadioDate === "day" && (
                    <>
                      <Col span={24}>
                        <Form.Item name="filterDateRange" style={{ margin: 0 }}>
                          <CRangePicker
                            label={[t("fromDate"), t("toDate")]}
                            className="input-field"
                            onChange={(dates) => {
                              if (dates && dates[0] && dates[1]) {
                                // Lấy giá trị timeIn và timeOut dưới dạng ISO string
                                setStartDate(dates[0]);
                                setEndDate(dates[1]);
                              } else {
                                setStartDate(null);
                                setEndDate(null);
                              }
                            }}
                            style={{ width: "100%", height: "36px" }}
                          />
                        </Form.Item>
                      </Col>
                    </>
                  )}
                </Row>
              </Col>

              <Col span={24} className="filter-field">
                <Form.Item style={{ margin: 0 }} name="selectedShip">
                  <InputShip onSelectShip={handleSelectShip} />
                </Form.Item>
              </Col>
              <Col span={24} className="filter-field">
                <Form.Item name="cargoTypeName">
                  <CcargoTypeSelect label={t("cargoType")} />
                </Form.Item>
              </Col>
              <Col span={24} className="filter-field">
                <Form.Item name="fe">
                  <CFESelect label={t("fe")} />
                </Form.Item>
              </Col>
              <Col span={24} className="filter-field">
                <Form.Item name="isLocal">
                  <CLFSelect label={t("domesticForeign")} />
                </Form.Item>
              </Col>
              <Col span={24} className="filter-field">
                <Form.Item style={{ margin: 0 }} name="sizeType">
                  <CSizeMultiSelect label={t("size")} />
                </Form.Item>
              </Col>

              <Col span={24} className="filter-field">
                <Form.Item
                  style={{ marginBottom: "0", width: "100%", }}
                  name="rdOin"
                >
                  <Cselect
                    label={t("direction")}
                    options={[
                      { label: "ALL", value: "ALL" },
                      { label: "IN", value: "IN" },
                      { label: "OUT", value: "OUT" },
                    ]}
                  />
                </Form.Item>
              </Col>

              <Col span={24} className="filter-field">
                <Form.Item style={{ margin: 0 }} name="operationCode">
                  <CoperatorSelect
                    isOpr
                    style={{ width: "100%", height: "36px" }}
                    label={t("operator")}
                  />
                </Form.Item>
              </Col>

              <Col span={24} className="filter-field">
                <Form.Item name="deliverType">
                  <Cselect
                    label={t("receivingPort")}
                    options={[
                      { value: null, label: "*" },
                      { value: "HBAI", label: "HBAI" },
                      { value: "TRAR", label: "TRAR" },
                      { value: "LAYN", label: "LAYN" },
                      { value: "CAPR", label: "CAPR" },
                    ]}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>

              <Col span={24} className="filter-field">
                <Form.Item name="cntrClassCd">
                  <CntrClassSelect
                    label={t("direction")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>

              <Col
                span={24}
                style={{ display: "flex", justifyContent: "center" }}
              >
                <Button
                  className="btn-query"
                  type="default"
                  htmlType="submit"
                  style={{
                    padding: "17px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    marginLeft: 20,
                    backgroundColor: "white",
                    textAlign: "center",
                    color: "#EFB008",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                </Button>
              </Col>
            </Row>
          </Form>
        }
        content2={<Tabs defaultActiveKey="1" items={items}></Tabs>}
      />
    </div>
  );
}

export default ContainerLoadingUnloadingProductivityReportBarge;
