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

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("Deatil"),
      children: (
        <Detail
          filter={filter}
          onSubmit={submitCount}
          activeTabKey={activeTabKey}
        />
      ),
    },
    {
      key: "2",
      label: t("Total"),
      children: <Total shipKey={shipKey} />,
    },
    {
      key: "3",
      label: t("TotalStaff"),
      children: <TotalStaff shipKey={shipKey} />,
    },
    {
      key: "4",
      label: t("TotalWork"),
      children: <TotalWork shipKey={shipKey} />,
    },
  ];

  const onFinish = (values: any) => {
    // values contains form fields, but we compute timeCriteria/fromDate/toDate/shift here
    let timeCriteria: "MONTH_YEAR" | "DATE_RANGE" | "SHIFT" = "DATE_RANGE";
    let fromDate: string | null = null;
    let toDate: string | null = null;
    let shift: string | undefined = undefined;

    // ---------- time range logic ----------
    if (selectedRadioDate === "monthYear") {
      timeCriteria = "MONTH_YEAR";
      // month: numeric 1-12; year: may be dayjs or number/string
      const monthVal = values.month ?? dayjs().month() + 1; // default current month (dayjs.month() is 0-index)
      const yearVal = values.year ?? dayjs();

      // get year number
      let yearNumber: number;
      if (dayjs.isDayjs(yearVal)) {
        yearNumber = yearVal.year();
      } else {
        // try parse int
        yearNumber = parseInt(yearVal, 10);
        if (Number.isNaN(yearNumber)) yearNumber = dayjs().year();
      }

      const start = dayjs(
        `${yearNumber}-${String(monthVal).padStart(2, "0")}-01`
      ).startOf("day");
      const end = start.endOf("month").endOf("day");

      fromDate = start.toISOString();
      toDate = end.toISOString();
      // shift not sent for monthYear
      shift = undefined;
    } else if (selectedRadioDate === "dateRange") {
      timeCriteria = "DATE_RANGE";
      const dr = values.dateRange;
      if (dr && dr[0] && dr[1]) {
        const start = dayjs(dr[0]).startOf("day");
        const end = dayjs(dr[1]).endOf("day");
        fromDate = start.toISOString();
        toDate = end.toISOString();
      } else {
        // fallback to today
        fromDate = dayjs().startOf("day").toISOString();
        toDate = dayjs().endOf("day").toISOString();
      }
      shift = undefined;
    } else if (selectedRadioDate === "caDateRange") {
      timeCriteria = "SHIFT";
      const dr = values.dateRange;
      if (dr && dr[0] && dr[1]) {
        const start = dayjs(dr[0]).startOf("day");
        const end = dayjs(dr[1]).endOf("day");
        fromDate = start.toISOString();
        toDate = end.toISOString();
      } else {
        fromDate = dayjs().startOf("day").toISOString();
        toDate = dayjs().endOf("day").toISOString();
      }
      // shift value is stored in form field named "caDateRange"
      shift = values.caDateRange;
    }

    // ---------- mechanical type/value logic ----------
    let mechanicalType: string | null = null;
    let mechanicalValue: any = null;

    if (selectedRadio === "cautau") {
      mechanicalType = "CAU_TAU";
      mechanicalValue = values.cautau ?? null;
    } else if (selectedRadio === "xenang") {
      mechanicalType = "XE_NANG";
      mechanicalValue = values.xenang ?? null;
    } else if (selectedRadio === "xedaukeo") {
      mechanicalType = "XE_DAU_KEO";
      mechanicalValue = values.xedaukeo ?? null;
    }

    // ---------- jobType logic (giữ nguyên như trước) ----------
    let jobType = null;
    if (selectedRadio === "cautau") jobType = "CT";
    if (selectedRadio === "xenang") jobType = "XN";
    if (selectedRadio === "xedaukeo") jobType = "XDK";

    // Build the filter object to send down
    const { ...rest } = values;
    const newFilter = {
      ...rest,
      shipKey: values.shipKey ?? undefined,
      fromDate,
      toDate,
      timeCriteria,
      shift: shift, // will be undefined when not SHIFT
      mechanicalType,
      mechanicalValue,
      jobType,
    };
    console.log("newFilter", newFilter);

    setFilter(newFilter);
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
        layoutType={5}
        option={{ sizeAdjust: [3, 7] }}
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
                fromCaDate: dayjs().startOf("day"),
                toCaDate: dayjs().endOf("day"),
                month: dayjs().month() + 1,
              }}
            >
              <Row className="gutter-row" gutter={[12, 12]}>
                <Col
                  span={24}
                  style={{ display: "flex", flexDirection: "column" }}
                >
                  <div
                    style={{
                      alignContent: "center",
                      height: "36px",
                      width: "100%",
                      display: "flex",
                      justifyContent: "center",
                    }}
                    className="container__rows"
                  >
                    <Col
                      style={{
                        width: "100%",
                        marginTop: 0,
                        alignContent: "center",
                      }}
                    >
                      <Radio
                        checked={selectedRadioDate === "monthYear"}
                        onChange={() => handleRadioChangeDate("monthYear")}
                      />
                      <label>{t("selectMonthYear")}</label>
                    </Col>

                    <Col style={{ width: "100%", alignContent: "center" }}>
                      <Radio
                        checked={selectedRadioDate === "dateRange"}
                        onChange={() => handleRadioChangeDate("dateRange")}
                      />
                      <label>{t("selectDateRange")}</label>
                    </Col>

                    <Col style={{ width: "100%", alignContent: "center" }}>
                      <Radio
                        checked={selectedRadioDate === "caDateRange"}
                        onChange={() => handleRadioChangeDate("caDateRange")}
                      />
                      <label>{t("selectShiftDate")}</label>
                    </Col>
                  </div>

                  <Row gutter={12} className="container__rows">
                    {selectedRadioDate === "monthYear" && (
                      <>
                        <Col span={12}>
                          <Form.Item name="month" style={{ margin: 0 }}>
                            <Cselect
                              label={t("selectMonth")}
                              style={{ width: "100%", height: "36px" }}
                              showSearch
                              options={[...Array(12)].map((_, i) => ({
                                value: i + 1,
                                label: `Tháng ${i + 1}`,
                              }))}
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
                                const fromDate = dates[0].toISOString();
                                const toDate = dates[1].toISOString();
                                form.setFieldsValue({ fromDate, toDate });
                              }
                            }}
                            style={{ width: "100%", height: "36px" }}
                          />
                        </Form.Item>
                      </Col>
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
                                {
                                  value: "00:00:00-04:59:59",
                                  label: t("shift1"),
                                },
                                {
                                  value: "05:00:00-09:59:59",
                                  label: t("shift2"),
                                },
                                {
                                  value: "10:00:00-15:59:59",
                                  label: t("shift3"),
                                },
                                {
                                  value: "16:00:00-19:59:59",
                                  label: t("shift4"),
                                },
                                {
                                  value: "20:00:00-23:59:59",
                                  label: t("shift5"),
                                },
                              ]}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={18}>
                          <Form.Item name="dateRange" style={{ margin: 0 }}>
                            <CRangePicker
                              placeholder={[t("fromDate"), t("toDate")]}
                              className="input-field"
                              // showTime
                              defaultValue={[
                                dayjs().startOf("day"),
                                dayjs().endOf("day"),
                              ]}
                              format="YYYY-MM-DD"
                              onChange={(dates) => {
                                if (dates && dates[0] && dates[1]) {
                                  const fromDate = dates[0].toISOString();
                                  const toDate = dates[1].toISOString();
                                  form.setFieldsValue({ fromDate, toDate });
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

                <Col span={24}>
                  <Form.Item name="shipKey" style={{ margin: 0 }}>
                    <InputShip onSelectShip={handleSelectShip} />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item name="cntrNo" style={{ margin: 0 }}>
                    <CInputLabel label={t("searchContainer")} />
                  </Form.Item>
                </Col>

                <Col span={24}>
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
                </Col>
                <Col span={24}>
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

                <Col span={24}>
                  <Form.Item name="phuongan" style={{ margin: 0 }}>
                    <Cselect
                      label={t("plan")}
                      style={{ width: "100%", height: "36px" }}
                      showSearch
                      options={[...Array(12)].map((_, i) => ({
                        value: i + 1,
                        label: t(`month${i + 1}`),
                      }))}
                    />
                  </Form.Item>
                </Col>

                <Col span={24}>
                  <Form.Item name="cntrClass" style={{ margin: 0 }}>
                    <CntrClassSelect
                      label={t("direction")}
                      style={{ width: "100%", height: "36px" }}
                      showSearch
                    />
                  </Form.Item>
                </Col>

                <div style={{ textAlign: "center" }}>
                  <Button
                    className="btn-query"
                    type="default"
                    htmlType="submit"
                    style={{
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
                </div>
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
              }}
            />
          </div>
        }
      />
    </>
  );
}

export default MechanicalEquipmentProductivity;
