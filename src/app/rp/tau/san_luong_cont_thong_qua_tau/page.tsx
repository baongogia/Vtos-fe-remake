/* eslint-disable @typescript-eslint/no-explicit-any */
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

// Define the SharedDirectory interface

function ContainerThroughputReportVessel() {
  const t = useTranslations("ContainerThroughputReportVessel");
  const [form] = Form.useForm();
  const [selectedRadioDate, setSelectedRadioDate] = useState("month");
  const [count, setCount] = useState(0);
  const [fullData, setFullData] = useState<any>({});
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
      children: (
        <Detail filter={allFilter} count={count} setFullData={setFullData} />
      ),
    },
  ];

  const getRangeByDateType = (values: any, selectedRadioDate: string) => {
    let fromDate: string | undefined;
    let toDate: string | undefined;

    if (selectedRadioDate === "month") {
      const fromMonth = values.monthForm;
      const toMonth = values.monthTo;
      const currentYear = dayjs().year(); // Hoặc lấy từ form nếu có chọn năm riêng

      if (fromMonth && toMonth) {
        fromDate = dayjs(`${currentYear}-${fromMonth}-01`)
          .startOf("month")
          .format("YYYY-MM-DD");
        toDate = dayjs(`${currentYear}-${toMonth}-01`)
          .endOf("month")
          .format("YYYY-MM-DD");
      }
    }

    if (selectedRadioDate === "quy") {
      const quy = values.quy; // quý từ 1 đến 4
      const year = values.yearQuy?.year(); // CdatePicker trả về dayjs

      const quyThang: Record<1 | 2 | 3 | 4, { from: number; to: number }> = {
        1: { from: 1, to: 3 },
        2: { from: 4, to: 6 },
        3: { from: 7, to: 9 },
        4: { from: 10, to: 12 },
      };

      if (quy && year && [1, 2, 3, 4].includes(quy)) {
        const quyKey = quy as 1 | 2 | 3 | 4; // 👈 ép kiểu rõ ràng
        const fromMonth = quyThang[quyKey].from;
        const toMonth = quyThang[quyKey].to;

        fromDate = dayjs(`${year}-${fromMonth}-01`)
          .startOf("month")
          .format("YYYY-MM-DD");
        toDate = dayjs(`${year}-${toMonth}-01`)
          .endOf("month")
          .format("YYYY-MM-DD");
      }
    }

    if (selectedRadioDate === "year") {
      const yearFrom = values.yearFrom?.year();
      const yearTo = values.yearTo?.year();

      if (yearFrom && yearTo) {
        fromDate = dayjs(`${yearFrom}-01-01`)
          .startOf("year")
          .format("YYYY-MM-DD");
        toDate = dayjs(`${yearTo}-12-31`).endOf("year").format("YYYY-MM-DD");
      }
    }

    if (selectedRadioDate === "day") {
      const fromDateValue = values.fromDate;
      const toDateValue = values.toDate;

      if (fromDateValue && toDateValue) {
        fromDate = dayjs(fromDateValue).format("YYYY-MM-DD HH:mm:ss");
        toDate = dayjs(toDateValue).format("YYYY-MM-DD HH:mm:ss");
      }
    }

    return { fromDate, toDate };
  };

  const onFinish = (values: any) => {
    const { fromDate, toDate } = getRangeByDateType(values, selectedRadioDate);

    setAllFilter({
      shipKey: values.shipKey,
      oprCode: values.oprCode,
      cntrClass: values.cntrClass,
      fromDate,
      toDate,
      monthForm: values.monthForm,
      monthTo: values.monthTo,
      yearFrom: values.yearFrom,
      yearTo: values.yearTo,
      yearQuy: values.yearQuy,
      quy: values.quy,
    });
    setCount((prev) => prev + 1);
    console.log("hehe");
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
                // fromDate: dayjs().startOf("day"), // Giá trị mặc định cho 'fromDate'
                // toDate: dayjs().endOf("day"), // Giá trị mặc định cho 'toDate'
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

                      <Row gutter={12} className="container__rows">
                        {selectedRadioDate === "month" && (
                          <>
                            <Col span={12}>
                              <Form.Item name="monthFrom" style={{ margin: 0 }}>
                                <Cselect
                                  label={t("fromMonth")}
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

                            <Col span={12}>
                              <Form.Item name="monthTo" style={{ margin: 0 }}>
                                <Cselect
                                  label={t("toMonth")}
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
                                  label={t("selectYear")}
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
                            <Col span={12}>
                              <Form.Item name="fromDate" style={{ margin: 0 }}>
                                <CdatePicker  
                                  placeholder={t("fromDate")}
                                  label={t("fromDate")}
                                  showTime
                                  style={{ width: "100%", height: "36px" }}
                                  format="YYYY-MM-DD HH:mm:ss"
                                  onChange={(dates) => {
                                    if (dates) {
                                      // const fromDate = dates.toISOString();
                                      const fromDate = dayjs(
                                        dates.toISOString()
                                      ).format("YYYY-MM-DD HH:mm:ss");
                                      // Cập nhật lại giá trị form với ngày đã chuyển đổi
                                      form.setFieldsValue({
                                        fromDate,
                                      });
                                    }
                                  }}
                                />
                              </Form.Item>
                            </Col>

                            <Col span={12}>
                              <Form.Item name="toDate" style={{ margin: 0 }}>
                                <CdatePicker
                                  placeholder={t("toDate")}
                                  showTime
                                  label={t("toDate")}
                                  defaultValue={dayjs()}
                                  style={{ width: "100%", height: "36px" }}
                                  format="YYYY-MM-DD HH:mm:ss"
                                  onChange={(dates) => {
                                    if (dates) {
                                      const toDate = dayjs(
                                        dates.toISOString()
                                      ).format("YYYY-MM-DD HH:mm:ss");
                                      // Cập nhật lại giá trị form với ngày đã chuyển đổi
                                      form.setFieldsValue({
                                        toDate,
                                      });
                                    }
                                  }}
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
        content3={
          <div
            style={{ display: "flex", flexDirection: "column", gap: "24px" }}
            className=""
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>20F:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="sum20f" initialValue={0} noStyle>
                        <span>{fullData?.sum20f ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>20E:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="sum20e" initialValue={0} noStyle>
                        <span>{fullData?.sum20e ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>40F:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="sum40f" initialValue={0} noStyle>
                        <span>{fullData?.sum40f ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>40E:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="sum40e" initialValue={0} noStyle>
                        <span>{fullData?.sum40e ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>45F:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="sum45f" initialValue={0} noStyle>
                        <span>{fullData?.sum45f ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>45E:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="sum45e" initialValue={0} noStyle>
                        <span>{fullData?.sum45e ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>20F RF:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="sum20frf" initialValue={0} noStyle>
                        <span>{fullData?.sum20frf ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>20E RF:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="sum20erf" initialValue={0} noStyle>
                        <span>{fullData?.sum20erf ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>40F RF:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="sum40frf" initialValue={0} noStyle>
                        <span>{fullData?.sum40frf ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>40E RF:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="sum40erf" initialValue={0} noStyle>
                        <span>{fullData?.sum40erf ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>{t("totalContainers")}:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item
                        name="totalContainers"
                        initialValue={0}
                        noStyle
                      >
                        <span>{fullData?.totalContainers ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>{t("totalTEU")}:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="totalTeu" initialValue={0} noStyle>
                        <span>{fullData?.totalTeu ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "2px",
              }}
              className=""
            >
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>{t("totalWeight")}:</b>
                </span>
                <span>
                  <b>
                    <Form.Item name="totalWeight" initialValue={0} noStyle>
                      <span>{fullData?.totalWeight ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </div>
          </div>
        }
      />
    </>
  );
}

export default ContainerThroughputReportVessel;
