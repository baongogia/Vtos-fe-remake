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
import "./style.scss";
import TotalStaff from "./TotalStaff";
import TotalWork from "./TotalWork";
import TotalComponent from "@/components/basicUI/Ctotal";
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
      label: t("TotalStaff"),
      children: <TotalStaff shipKey={shipKey} />,
    },
    {
      key: "3",
      label: t("TotalWork"),
      children: <TotalWork shipKey={shipKey} />,
    },
    {
      key: "4",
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
        layoutType={9}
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
                  span={4}
                >
                  <Form.Item name="shipKey">
                    <InputShip
                      style={{ width: "90% !important" }}
                      onSelectShip={handleSelectShip}
                    />
                  </Form.Item>
                  <Form.Item name="cntrNo">
                    <CInputLabel
                      style={{ width: "90% !important" }}
                      label="TÌm kiếm container"
                    />
                  </Form.Item>
                </Col>
                <Col
                  style={{
                    padding: 12,
                    display: "flex",
                    flexDirection: "column",
                  }}
                  className=""
                  span={10}
                >
                  <Row gutter={12} className="container__rows">
                    <Col className="gutter-row" span={1}>
                      <div>
                        <Radio
                          checked={selectedRadio === "cautau"}
                          onChange={() => handleRadioChange("cautau")}
                        />
                      </div>
                    </Col>
                    <Col className="gutter-row" span={7}>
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
                    <Col className="gutter-row" span={1}>
                      <div className="container__radio">
                        <Radio
                          checked={selectedRadio === "xenang"}
                          onChange={() => handleRadioChange("xenang")}
                        />
                      </div>
                    </Col>
                    <Col className="gutter-row" span={7}>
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
                    <Col className="gutter-row" span={1}>
                      <div className="container__radio">
                        <Radio
                          checked={selectedRadio === "xedaukeo"}
                          onChange={() => handleRadioChange("xedaukeo")}
                        />
                      </div>
                    </Col>
                    <Col className="gutter-row" span={7}>
                      <Form.Item name="xedaukeo">
                        <Cselect
                          label="Xe Đầu Kéo"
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
                  </Row>
                  <Row gutter={12} className="container__rows">
                    <Col span={8}>
                      <Form.Item name="teamStaff">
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
                      </Form.Item>
                    </Col>
                    <Col span={8}>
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
                    <Col span={8}>
                      <Form.Item name="cntrClass">
                        <CntrClassSelect
                          label="Hướng"
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
                <Col
                  span={10}
                  style={{
                    padding: 12,
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Row gutter={12} className="container__rows">
                    <Col className="gutter-row" span={8}>
                      <Radio
                        checked={selectedRadioDate === "monthYear"}
                        onChange={() => handleRadioChangeDate("monthYear")}
                      />
                      <label>Chọn tháng và năm</label>
                    </Col>

                    <Col className="gutter-row" span={8}>
                      <Radio
                        checked={selectedRadioDate === "dateRange"}
                        onChange={() => handleRadioChangeDate("dateRange")}
                      />
                      <label>Chọn khoảng thời gian</label>
                    </Col>

                    <Col className="gutter-row" span={8}>
                      <Radio
                        checked={selectedRadioDate === "caDateRange"}
                        onChange={() => handleRadioChangeDate("caDateRange")}
                      />
                      <label>Chọn ca và ngày</label>
                    </Col>
                  </Row>

                  <Row gutter={12} className="container__rows">
                    {selectedRadioDate === "monthYear" && (
                      <>
                        <Col span={12}>
                          <Form.Item name="month">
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
                          <Form.Item name="year">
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

                    {selectedRadioDate === "dateRange" && (
                      <>
                        <Col span={12}>
                          <Form.Item name="fromDate">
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
                          <Form.Item name="toDate">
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

                    {selectedRadioDate === "caDateRange" && (
                      <>
                        <Col span={6}>
                          <Form.Item name="caDateRange">
                            <Cselect
                              label="Ca"
                              style={{ width: "100%", height: "36px" }}
                              showSearch
                              options={[
                                { value: 1, label: "Ca 1" },
                                { value: 2, label: "Ca 2" },
                                { value: 3, label: "Ca 3" },
                              ]}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={9}>
                          <Form.Item name="fromCaDate">
                            <CdatePicker
                              placeholder="Từ ngày"
                              label="Từ ngày"
                              style={{ width: "100%", height: "36px" }}
                              format="YYYY-MM-DD"
                            />
                          </Form.Item>
                        </Col>
                        <Col span={9}>
                          <Form.Item name="toCaDate">
                            <CdatePicker
                              placeholder="Đến ngày"
                              label="Đến ngày"
                              defaultValue={dayjs()}
                              style={{ width: "100%", height: "36px" }}
                              format="YYYY-MM-DD"
                            />
                          </Form.Item>
                        </Col>
                      </>
                    )}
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
              // onChange={handleTabChange}
              tabBarStyle={{ paddingLeft: 12 }}
            />
          </div>
        }
        content3={
          <><TotalComponent/></>
        }
      />
    </>
  );
}

export default MechanicalEquipmentProductivity;
