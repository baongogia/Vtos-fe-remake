"use client";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Form, Radio, Row, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import Detail from "./Detail";
import "./style.scss";
import Total from "./Total";
dayjs.extend(utc);
/* eslint-disable @typescript-eslint/no-explicit-any */

// Define the SharedDirectory interface

function ContainerThroughputReportVessel() {
  const t = useTranslations("ContainerThroughputReportVessel");
  const [form] = Form.useForm();
  const [selectedRadioDate, setSelectedRadioDate] = useState("month");
  const [count, setCount] = useState(0);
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
      children: <Total filter={allFilter} count={count} />,
    },
    {
      key: "2",
      label: t("Deatil"),
      children: <Detail filter={allFilter} count={count} />,
    },
  ];
  const onFinish = (values: any) => {
    setAllFilter({
      shipKey: values.shipKey,
      oprCode: values.oprCode,
      cntrClass: values.cntrClass,
      fromDate: values.fromDate.toISOString(),
      toDate: values.toDate.toISOString(),
      monthForm: values.monthForm,
      monthTo: values.monthTo,
      yearFrom: values.yearFrom,
      yearTo: values.yearTo,
      yearQuy: values.yearQuy,
      quy: values.quy,
    });
    setCount((prev) => prev + 1);
  };
  return (
    <>
      <LayoutContent
        layoutType={9}
        content1={
          <>
            <Form
              form={form}
              onFinish={onFinish}
              className="from-quey"
              layout="vertical"
              initialValues={{
                fromDate: dayjs().startOf("day"), // Giá trị mặc định cho 'fromDate'
                toDate: dayjs().endOf("day"), // Giá trị mặc định cho 'toDate'
                yearFrom: dayjs().utc(),
                yearTo: dayjs().utc(),
                yearQuy: dayjs().utc(),
              }}
            >
              <Row gutter={16}>
                <Col span={8}>
                  <Row gutter={12} className="container__rows">
                    <Col className="gutter-row" span={24}>
                      <Form.Item
                        name={"shipKey"}
                        style={{ margin: 0, marginBottom: 12 }}
                      >
                        <InputShip onSelectShip={handleSelectedShip} />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row col-space" span={24}>
                      <Form.Item name="Remark" style={{ margin: 0 }}>
                        <CInputLabel
                          label="Remark"
                          style={{
                            width: "100%",
                          }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>

                <Col span={8}>
                  <Row gutter={12}>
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
                          <label>Tháng</label>
                        </Col>

                        <Col className="gutter-row" span={6}>
                          <Radio
                            checked={selectedRadioDate === "quy"}
                            onChange={() => handleRadioChangeDate("quy")}
                          />
                          <label>Quý</label>
                        </Col>

                        <Col className="gutter-row" span={6}>
                          <Radio
                            checked={selectedRadioDate === "year"}
                            onChange={() => handleRadioChangeDate("year")}
                          />
                          <label>Năm</label>
                        </Col>

                        <Col className="gutter-row" span={4}>
                          <Radio
                            checked={selectedRadioDate === "day"}
                            onChange={() => handleRadioChangeDate("day")}
                          />
                          <label>Ngày</label>
                        </Col>
                      </Row>

                      <Row gutter={12} className="container__rows">
                        {selectedRadioDate === "month" && (
                          <>
                            <Col span={12}>
                              <Form.Item name="monthForm" style={{ margin: 0 }}>
                                <Cselect
                                  label="Chọn tháng"
                                  style={{ width: "100%", height: "36px" }}
                                  showSearch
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

                            <Col span={12}>
                              <Form.Item name="monthTo" style={{ margin: 0 }}>
                                <Cselect
                                  label="Chọn tháng"
                                  style={{ width: "100%", height: "36px" }}
                                  showSearch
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
                          </>
                        )}
                        {selectedRadioDate === "quy" && (
                          <>
                            <Col span={12}>
                              <Form.Item name="quy" style={{ margin: 0 }}>
                                <Cselect
                                  label="Quý"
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
                                  placeholder="Năm"
                                  label="Chọn năm"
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
                                  placeholder="Năm"
                                  label="Chọn năm"
                                  picker="year"
                                  style={{ width: "100%", height: "36px" }}
                                />
                              </Form.Item>
                            </Col>

                            <Col span={12}>
                              <Form.Item name="yearTo" style={{ margin: 0 }}>
                                <CdatePicker
                                  placeholder="Năm"
                                  label="Chọn năm"
                                  picker="year"
                                  style={{ width: "100%", height: "36px" }}
                                />
                              </Form.Item>
                            </Col>
                          </>
                        )}

                        {selectedRadioDate === "day" && (
                          <>
                            <Col span={12}>
                              <Form.Item name="fromDate" style={{ margin: 0 }}>
                                <CdatePicker
                                  placeholder="Từ ngày"
                                  label="Từ ngày"
                                  showTime
                                  style={{ width: "100%", height: "36px" }}
                                  format="YYYY-MM-DD HH:mm:ss"
                                />
                              </Form.Item>
                            </Col>

                            <Col span={12}>
                              <Form.Item name="toDate" style={{ margin: 0 }}>
                                <CdatePicker
                                  placeholder="Đến ngày"
                                  showTime
                                  label="Đến ngày"
                                  defaultValue={dayjs()}
                                  style={{ width: "100%", height: "36px" }}
                                  format="YYYY-MM-DD HH:mm:ss"
                                />
                              </Form.Item>
                            </Col>
                          </>
                        )}
                      </Row>
                    </Col>
                  </Row>
                </Col>

                <Col span={8}>
                  <Row gutter={12} className="rows">
                    <Col className="gutter-row" span={24}>
                      <Form.Item name="oprCode" style={{ marginBottom: 12 }}>
                        <CoperatorSelect
                          isOpr
                          label={t("operator")} //Hãng khai thác
                          style={{ width: "100%", height: "36px" }}
                        />
                      </Form.Item>
                    </Col>

                    <Col className="gutter-row" span={24}>
                      <Form.Item name="cntrClass" style={{ marginBottom: 12 }}>
                        <CntrClassSelect
                          label={t("direction")} //Hương
                          style={{ width: "100%", height: "36px" }}
                        />
                      </Form.Item>
                    </Col>
                    <Col
                      className="gutter-row"
                      span={24}
                      style={{ display: "flex", justifyContent: "end" }}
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
                </Col>
              </Row>
            </Form>
          </>
        }
        content2={
          <div className="equipment">
            <Tabs
              defaultActiveKey="1"
              items={items}
              tabBarStyle={{ paddingLeft: 12 }}
            />
          </div>
        }
      />
    </>
  );
}

export default ContainerThroughputReportVessel;
