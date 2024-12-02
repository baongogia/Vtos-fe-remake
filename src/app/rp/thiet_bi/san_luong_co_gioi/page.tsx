"use client";
import InputShip from "@/components/chooseShip";
import { Col, Form, Radio, Row, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useState } from "react";
import Detail from "./Detail";
import Total from "./Total";
import LayoutContent from "@/components/layoutContent";
import Cselect from "@/components/basicUI/Cselect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import utc from "dayjs/plugin/utc";
import dayjs from "dayjs";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
dayjs.extend(utc);
/* eslint-disable @typescript-eslint/no-explicit-any */

// Define the SharedDirectory interface

function MechanicalEquipmentProductivity() {
  const t = useTranslations("MechanicalEquipmentProductivity");
  const [form] = Form.useForm();
  const [shipKey, setShipKey] = useState("");
  const [selectedRadio, setSelectedRadio] = useState("cautau");
  const [selectedRadioDate, setSelectedRadioDate] = useState("monthYear");
  const handleSelectShip = (selectedShip: any) => {
    setShipKey(selectedShip.shipKey);
  };
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("Total"),
      children: <Total shipKey={shipKey} />,
    },
    {
      key: "2",
      label: t("Deatil"),
      children: <Detail shipKey={shipKey} />,
    },
  ];
  const handleRadioChange = (value: any) => {
    setSelectedRadio(value);
  };
  const handleRadioChangeDate = (value: any) => {
    setSelectedRadioDate(value);
  };
  return (
    <>
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Form
              form={form}
              onFinish={() => {}}
              className="from-quey"
              layout="vertical"
              initialValues={{
                fromDate: dayjs().startOf("day"), // Giá trị mặc định cho 'fromDate'
                toDate: dayjs().endOf("day"), // Giá trị mặc định cho 'toDate'
                year: dayjs().utc(),
                fromCaDate: dayjs().startOf("day"), // Giá trị mặc định cho 'fromDate'
                toCaDate: dayjs().endOf("day"), // Giá trị mặc định cho 'toDate'
              }}
            >
              <Row className="gutter-row">
                <Col
                  style={{
                    padding: 12,
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                  }}
                  className=""
                  span={5}
                >
                  <InputShip
                    style={{ width: "90% !important" }}
                    onSelectShip={handleSelectShip}
                  />
                  <CInputLabel
                    style={{ width: "90% !important" }}
                    label="TÌm kiếm container"
                  />
                  <Cselect
                    label="Tổ đội công nhân"
                    style={{ width: "100%", height: "36px" }}
                    showSearch
                    options={[
                      { value: null, label: "*" },
                      { value: 1, label: "THUE NGOAI" },
                      { value: 2, label: "HAI AN" },
                    ]}
                  />
                </Col>

                <Col span={19}>
                  <Row gutter={12} className="container__rows">
                    <Col className="gutter-row" span={0.7}>
                      <div>
                        <Radio
                          checked={selectedRadio === "cautau"}
                          onChange={() => handleRadioChange("cautau")}
                        />
                      </div>
                    </Col>
                    <Col className="gutter-row" span={5}>
                      <Form.Item name="cautau">
                        <Cselect
                          label="Cẩu tàu"
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                          disabled={selectedRadio !== "cautau"}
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
                    <Col className="gutter-row" span={0.7}>
                      <div>
                        <Radio
                          checked={selectedRadio === "monthYear"}
                          onChange={() => handleRadioChangeDate("monthYear")}
                        />
                      </div>
                    </Col>
                    <Col className="gutter-row" span={5}>
                      <Form.Item name="month">
                        <Cselect
                          label="Chọn tháng"
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                          disabled={selectedRadioDate !== "monthYear"}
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
                    <Col className="gutter-row" span={5}>
                      <Form.Item name="year">
                        <CdatePicker
                          placeholder="Năm"
                          label="Chọn năm"
                          picker="year"
                          disabled={selectedRadioDate !== "monthYear"}
                          style={{ width: "100%", height: "36px" }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={7}>
                      <Form.Item name="phuongan">
                        <Cselect
                          label="Phương án"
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
                  </Row>

                  <Row gutter={12}>
                    <Col className="gutter-row" span={0.7}>
                      <div className="container__radio">
                        <Radio
                          checked={selectedRadio === "xenang"}
                          onChange={() => handleRadioChange("xenang")}
                        />
                      </div>
                    </Col>
                    <Col className="gutter-row" span={5}>
                      <Form.Item name="xenang">
                        <Cselect
                          label="Xe Nâng"
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                          disabled={selectedRadio !== "xenang"}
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
                    <Col className="gutter-row" span={0.7}>
                      <div className="container__radio">
                        <Radio
                          checked={selectedRadio === "dateRange"}
                          onChange={() => handleRadioChangeDate("dateRange")}
                        />
                      </div>
                    </Col>
                    <Col className="gutter-row" span={5}>
                      <Form.Item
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
                                new Error("Ngày vào không thể lớn hơn ngày ra")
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
                          disabled={selectedRadioDate !== "dateRange"}
                          format="YYYY-MM-DD HH:mm:ss"
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={5}>
                      <Form.Item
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
                          disabled={selectedRadioDate !== "dateRange"}
                          format="YYYY-MM-DD HH:mm:ss"
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={7}>
                      <Form.Item name="cntrClass">
                        <CntrClassSelect
                          label="Hướng"
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Row gutter={12}>
                    <Col className="gutter-row" span={0.7}>
                      <div className="container__radio">
                        <Radio
                          checked={selectedRadio === "xedaukeo"}
                          onChange={() => handleRadioChange("xedaukeo")}
                        />
                      </div>
                    </Col>
                    <Col className="gutter-row" span={5}>
                      <Form.Item name="xedaukeo">
                        <Cselect
                          label="Xe đầu kéo"
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                          disabled={selectedRadio !== "xedaukeo"}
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
                    <Col className="gutter-row" span={0.7}>
                      <div className="container__radio">
                        <Radio
                          checked={selectedRadio === "caDateRange"}
                          onChange={() => handleRadioChangeDate("caDateRange")}
                        />
                      </div>
                    </Col>
                    <Col className="gutter-row" span={2}>
                      <Form.Item name="caDateRange">
                        <Cselect
                          label="Ca"
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                          disabled={selectedRadioDate !== "caDateRange"}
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
                    <Col className="gutter-row" span={4}>
                      <Form.Item
                        name="fromCaDate"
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
                                new Error("Ngày vào không thể lớn hơn ngày ra")
                              );
                            },
                          }),
                        ]}
                      >
                        <CdatePicker
                          placeholder="Date"
                          label="Từ ngày"
                          style={{ width: "100%", height: "36px" }}
                          disabled={selectedRadioDate !== "caDateRange"}
                          format="YYYY-MM-DD"
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={4}>
                      <Form.Item
                        name="toCaDate"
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
                          label="Đến ngày"
                          defaultValue={dayjs()}
                          style={{ width: "100%", height: "36px" }}
                          disabled={selectedRadioDate !== "caDateRange"}
                          format="YYYY-MM-DD"
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Form>
          </>
        }
        content2={
          <>
            <Tabs
              defaultActiveKey="1"
              items={items}
              // onChange={handleTabChange}
              tabBarStyle={{ paddingLeft: 12 }}
            />
          </>
        }
      />
    </>
  );
}

export default MechanicalEquipmentProductivity;
