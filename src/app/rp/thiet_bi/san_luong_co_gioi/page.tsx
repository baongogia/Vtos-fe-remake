/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import InputShip from "@/components/chooseShip";
import { Button, Col, Form, Radio, Row, Tabs } from "antd";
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
import CRangePicker from "@/components/basicUI/CrangePicker";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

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
  const [filter, setFilter] = useState<any>({});
  const [submitCount, setSubmitCount] = useState(0);
  const [activeTabKey, setActiveTabKey] = useState("1");
  // const [fullData, setFullData] = useState<any>({});

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("Deatil"),
      children: (
        <Detail
          filter={filter}
          onSubmit={submitCount}
          activeTabKey={activeTabKey}
          // setFullData={setFullData}
        />
      ),
    },
    {
      key: "2",
      label: t("Total"),
      children: (
        <Total
          // filter={filter}
          // onSubmit={submitCount}
          // activeTabKey={activeTabKey}
          shipKey={shipKey}
        />
      ),
    },
    {
      key: "3",
      label: t("TotalStaff"),
      children: (
        <TotalStaff
          // filter={filter}
          // onSubmit={submitCount}
          // activeTabKey={activeTabKey}
          shipKey={shipKey}
        />
      ),
    },
    {
      key: "4",
      label: t("TotalWork"),
      children: (
        <TotalWork
          // filter={filter}
          // onSubmit={submitCount}
          // activeTabKey={activeTabKey}
          shipKey={shipKey}
        />
      ),
    },
  ];

  const onFinish = (values: any) => {
    const { dateRange, ...filteredValues } = values;
    const fromDate = dateRange ? dateRange[0].toISOString() : null;
    const toDate = dateRange ? dateRange[1].toISOString() : null;

    // Xác định jobType theo selectedRadio
    let jobType = null;
    if (selectedRadio === "cautau") jobType = "CT";
    if (selectedRadio === "xenang") jobType = "XN";
    if (selectedRadio === "xedaukeo") jobType = "XDK";

    setFilter({
      ...filteredValues,
      fromDate,
      toDate,
      jobType, // Thêm jobType vào filter
    });

    setSubmitCount((prev) => prev + 1);
  };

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
              onFinish={onFinish}
              className="filter-area"
              layout="vertical"
              initialValues={{
                fromDate: dayjs().startOf("day").toISOString(),
                toDate: dayjs().endOf("day").toISOString(),
                year: dayjs().utc(),
                fromCaDate: dayjs().startOf("day"), // Giá trị mặc định cho 'fromDate'
                toCaDate: dayjs().endOf("day"), // Giá trị mặc định cho 'toDate'
              }}
            >
              <Row className="gutter-row" gutter={[12, 12]}>
                <Col
                  style={{
                    // padding: 12,
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                  }}
                  span={4}
                >
                  <Form.Item name="shipKey" style={{ margin: 0 }}>
                    <InputShip onSelectShip={handleSelectShip} />
                  </Form.Item>
                  <Form.Item name="cntrNo" style={{ margin: 0 }}>
                    <CInputLabel label={t("searchContainer")} />
                  </Form.Item>
                </Col>
                <Col
                  style={{
                    // padding: 12,
                    display: "flex",
                    flexDirection: "column",
                  }}
                  span={10}
                >
                  <Row gutter={12} className="container__rows">
                    <Col
                      className="gutter-row"
                      span={1}
                      style={{ alignContent: "center" }}
                    >
                      <Form.Item name="CT">
                        <Radio
                          checked={selectedRadio === "cautau"}
                          onChange={() => handleRadioChange("cautau")}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={7}>
                      <Form.Item name="cautau" style={{ margin: 0 }}>
                        <Cselect
                          label={t("crane")}
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                          disabled={selectedRadio !== "cautau"}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={1}>
                      <Form.Item name="XN">
                        <Radio
                          checked={selectedRadio === "xenang"}
                          onChange={() => handleRadioChange("xenang")}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={7}>
                      <Form.Item name="xenang" style={{ margin: 0 }}>
                        <Cselect
                          label={t("forklift")}
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                          disabled={selectedRadio !== "xenang"}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={1}>
                      <Form.Item name="XDK">
                        <Radio
                          checked={selectedRadio === "xedaukeo"}
                          onChange={() => handleRadioChange("xedaukeo")}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={7}>
                      <Form.Item name="xedaukeo" style={{ margin: 0 }}>
                        <Cselect
                          label={t("truck")}
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                          disabled={selectedRadio !== "xedaukeo"}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Row gutter={12} className="container__rows">
                    <Col span={8}>
                      <Form.Item name="teamStaff" style={{ margin: 0 }}>
                        <Cselect
                          label={t("workTeam")}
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
                      <Form.Item name="phuongan" style={{ margin: 0 }}>
                        <Cselect
                          label={t("plan")}
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                          options={[
                            { value: 1, label: t("month1") },
                            { value: 2, label: t("month2") },
                            { value: 3, label: t("month3") },
                            { value: 4, label: t("month4") },
                            { value: 5, label: t("month5") },
                            { value: 6, label: t("month6") },
                            { value: 7, label: t("month7") },
                            { value: 8, label: t("month8") },
                            { value: 9, label: t("month9") },
                            { value: 10, label: t("month10") },
                            { value: 11, label: t("month11") },
                            { value: 12, label: t("month12") },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="cntrClass" style={{ margin: 0 }}>
                        <CntrClassSelect
                          label={t("direction")}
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
                    // padding: 12,
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Row
                    style={{ alignContent: "center", height: "36px" }}
                    gutter={12}
                    className="container__rows"
                  >
                    <Col
                      style={{
                        width: "26%",
                        marginTop: "0px",
                        alignContent: "center",
                      }}
                    >
                      <Radio
                        checked={selectedRadioDate === "monthYear"}
                        onChange={() => handleRadioChangeDate("monthYear")}
                      />
                      <label>{t("selectMonthYear")}</label>
                    </Col>

                    <Col style={{ width: "28%", alignContent: "center" }}>
                      <Radio
                        checked={selectedRadioDate === "dateRange"}
                        onChange={() => handleRadioChangeDate("dateRange")}
                      />
                      <label>{t("selectDateRange")}</label>
                    </Col>

                    <Col style={{ width: "28%", alignContent: "center" }}>
                      <Radio
                        checked={selectedRadioDate === "caDateRange"}
                        onChange={() => handleRadioChangeDate("caDateRange")}
                      />
                      <label>{t("selectShiftDate")}</label>
                    </Col>
                    <Col className="gutter-row" style={{ width: "18%" }}>
                      <Button
                        className="btn-query"
                        type="default"
                        htmlType="submit"
                        style={{
                          // padding: "18px",
                          border: "1px solid #EFB008",
                          borderRadius: "4px",
                          width: "100%",
                          fontWeight: "bold",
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

                  <Row gutter={12} className="container__rows">
                    {selectedRadioDate === "monthYear" && (
                      <>
                        <Col span={12}>
                          <Form.Item name="month" style={{ margin: 0 }}>
                            <Cselect
                              label={t("selectMonth")}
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
                          <Form.Item name="year" style={{ margin: 0 }}>
                            <CdatePicker
                              placeholder="Năm"
                              label={t("selectYear")}
                              picker="year"
                              style={{ width: "100%", height: "36px" }}
                            />
                          </Form.Item>
                        </Col>
                      </>
                    )}

                    {selectedRadioDate === "dateRange" && (
                      <>
                        {/* <Col span={12}>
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
                        </Col> */}

                        <Col span={24}>
                          <Form.Item name="dateRange" style={{ margin: 0 }}>
                            <CRangePicker
                              placeholder={[t("fromDate"), t("toDate")]}
                              className="input-field"
                              showTime
                              defaultValue={[
                                dayjs().startOf("day"),
                                dayjs().endOf("day"),
                              ]}
                              format="YYYY-MM-DD HH:mm:ss"
                              onChange={(dates) => {
                                if (dates && dates[0] && dates[1]) {
                                  // Lấy giá trị fromDate và toDate dưới dạng ISO string
                                  const fromDate = dates[0].toISOString();
                                  const toDate = dates[1].toISOString();
                                  // Cập nhật lại giá trị form với ngày đã chuyển đổi
                                  form.setFieldsValue({
                                    fromDate,
                                    toDate,
                                  });
                                }
                              }}
                              style={{ width: "100%", height: "36px" }}
                            />
                          </Form.Item>
                        </Col>
                      </>
                    )}

                    {selectedRadioDate === "caDateRange" && (
                      <>
                        <Col span={6}>
                          <Form.Item name="caDateRange" style={{ margin: 0 }}>
                            <Cselect
                              label={t("shift")}
                              style={{ width: "100%", height: "36px" }}
                              showSearch
                              options={[
                                { value: 1, label: t("shift1") },
                                { value: 2, label: t("shift2") },
                                { value: 3, label: t("shift3") },
                              ]}
                            />
                          </Form.Item>
                        </Col>
                        {/* <Col span={9}>
                          <Form.Item name="fromCaDate" style={{ margin: 0 }}>
                            <CdatePicker
                              placeholder="Từ ngày"
                              label="Từ ngày"
                              style={{ width: "100%", height: "36px" }}
                              format="YYYY-MM-DD"
                            />
                          </Form.Item>
                        </Col>
                        <Col span={9}>
                          <Form.Item name="toCaDate" style={{ margin: 0 }}>
                            <CdatePicker
                              placeholder="Đến ngày"
                              label="Đến ngày"
                              defaultValue={dayjs()}
                              style={{ width: "100%", height: "36px" }}
                              format="YYYY-MM-DD"
                            />
                          </Form.Item>
                        </Col> */}
                        <Col span={18}>
                          <Form.Item name="dateRange" style={{ margin: 0 }}>
                            <CRangePicker
                              placeholder={[t("fromDate"), t("toDate")]}
                              className="input-field"
                              showTime
                              defaultValue={[
                                dayjs().startOf("day"),
                                dayjs().endOf("day"),
                              ]}
                              format="YYYY-MM-DD"
                              onChange={(dates) => {
                                if (dates && dates[0] && dates[1]) {
                                  // Lấy giá trị fromDate và toDate dưới dạng ISO string
                                  const fromDate = dates[0].toISOString();
                                  const toDate = dates[1].toISOString();
                                  // Cập nhật lại giá trị form với ngày đã chuyển đổi
                                  form.setFieldsValue({
                                    fromDate,
                                    toDate,
                                  });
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
              activeKey={activeTabKey}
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

export default MechanicalEquipmentProductivity;
