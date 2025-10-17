/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Form, Radio, Row, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import quarterOfYear from "dayjs/plugin/quarterOfYear";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import Detail from "./Detail";
import "./style.scss";
import Total from "./Total";
import CRangePicker from "@/components/basicUI/CrangePicker";
dayjs.extend(utc);
dayjs.extend(quarterOfYear);

// Define the SharedDirectory interface

function ContainerThroughputReportVessel() {
  const t = useTranslations("ContainerThroughputReportVessel");
  const [form] = Form.useForm();
  const [selectedRadioDate, setSelectedRadioDate] = useState("month");
  const [count, setCount] = useState(0);
    const [activeTabKey, setActiveTabKey] = useState("1");
  
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
      dayjs().startOf("day")
    );
    const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
      dayjs().endOf("day")
    );

  const [allFilter, setAllFilter] = useState<any>({
    shipKey: "",
    oprCode: "",
    cntrClass: "",
    fromDate: "",
    toDate: "",
    monthForm: "",
    monthTo: "",
    yearFrom: "",
    yearTo: "",
    yearQuy: "",
    quy: "",
  });
  const handleRadioChangeDate = (value: any) => {
    setSelectedRadioDate(value);
  };
  const handleSelectedShip = (ship: any) => {
    form.setFieldsValue({
      shipKey: ship.shipKey,
    });
  };

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("Total"),
      children: <Total filter={allFilter} count={count} activeTabKey={activeTabKey}/>,
    },
    {
      key: "2",
      label: t("Deatil"),
      children: (
        <Detail filter={allFilter} count={count} />
      ),
    },
  ];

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

    setAllFilter({
      shipKey: values.shipKey,
      oprCode: values.oprCode,
      cntrClass: values.cntrClass,
      fromDate,
      toDate,
      // monthForm: values.monthForm,
      // monthTo: values.monthTo,
      // yearFrom: values.yearFrom,
      // yearTo: values.yearTo,
      // yearQuy: values.yearQuy,
      // quy: values.quy,
    });
    setCount((prev) => prev + 1);
  };
  return (
    <>
      <LayoutContent
        layoutType={5}
        option={{ sizeAdjust: [3, 7] }}
        content1={
          <div className="containerThroughputReportVessel_ct1">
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
              <Row gutter={[12, 12]}>
                <Col
                  span={24}
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    flexDirection: "column",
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
                <Col className="gutter-row" span={24}>
                  <Form.Item
                    name={"shipKey"}
                    style={{ margin: 0 }}
                  >
                    <InputShip onSelectShip={handleSelectedShip} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={24}>
                  <Form.Item name="oprCode">
                    <CoperatorSelect
                      isOpr
                      label={t("operator")} //Hãng khai thác
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>

                <Col className="gutter-row" span={24}>
                  <Form.Item name="cntrClass">
                    <CntrClassSelect
                      label={t("direction")} //Hương
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
                <Col
                  span={24}
                  style={{ display: "flex", justifyContent: "center" }}
                >
                  <Button
                    htmlType="submit"
                    className="query-button"
                    icon={<AiOutlineLoading3Quarters />}
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      padding: "18px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#EFB008",
                    }}
                  >
                    {t("query")}
                  </Button>
                </Col>
              </Row>
            </Form>
          </div>
        }
        content2={
          <div className="containerThroughputReportVessel_ct2">
            <Tabs
              defaultActiveKey="1"
              items={items}
              activeKey={activeTabKey}
              tabBarStyle={{ paddingLeft: 12 }}
              onChange={(key) => {
                setActiveTabKey(key);
                // setSubmitCount(0);
              }}
            />
          </div>
        }
      />
    </>
  );
}

export default ContainerThroughputReportVessel;
