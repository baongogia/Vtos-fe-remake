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
import CradioGroup from "@/components/basicUI/CradioGroup";
import { showWarning } from "@/hooks/useNotification";
dayjs.extend(utc);
function ContainerLoadingUnloadingProductivityReportBarge() {
  const t = useTranslations("ContainerLoadingUnloadingProductivityReportBarge");
  const mes = useTranslations("HandleNotion");
  const [selectedRadioDate, setSelectedRadioDate] = useState("month");
  const [fullData, setFullData] = useState<any>({});
  const [filter, setFilter] = useState<any>({});
  const [form] = Form.useForm();
  const [submitCount, setSubmitCount] = useState(0);
  console.log(submitCount);

  const onFinish = (values: any) => {
    const { fromDate, toDate } = getRangeByDateType(values, selectedRadioDate); // Lấy giá trị trước

    if (!fromDate || !toDate) {
      // Kiểm tra giá trị sau khi lấy
      showWarning(mes("warning.selectDate"));
      return;
    }

    console.log("Received values of form: ", values);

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
            setFullData={setFullData}
          />
        </>
      ),
    },
  ];

  const handleRadioChangeDate = (value: any) => {
    setSelectedRadioDate(value);
  };

  const getRangeByDateType = (values: any, selectedRadioDate: string) => {
    let fromDate: string | undefined;
    let toDate: string | undefined;

    if (selectedRadioDate === "month") {
      const fromMonth = values.monthForm;
      const toMonth = values.monthTo;
      const currentYear = dayjs().year();

      if (fromMonth && toMonth) {
        fromDate = dayjs(`${currentYear}-${fromMonth}-01`)
          .startOf("month")
          .toISOString();
        toDate = dayjs(`${currentYear}-${toMonth}-01`)
          .endOf("month")
          .toISOString();
      }
    }

    if (selectedRadioDate === "quy") {
      const quy = values.quy;
      const year = values.yearQuy?.year();

      const quyThang: Record<1 | 2 | 3 | 4, { from: number; to: number }> = {
        1: { from: 1, to: 3 },
        2: { from: 4, to: 6 },
        3: { from: 7, to: 9 },
        4: { from: 10, to: 12 },
      };

      if (quy && year && [1, 2, 3, 4].includes(quy)) {
        const quyKey = quy as 1 | 2 | 3 | 4;
        const fromMonth = quyThang[quyKey].from;
        const toMonth = quyThang[quyKey].to;

        fromDate = dayjs(`${year}-${fromMonth}-01`)
          .startOf("month")
          .toISOString();
        toDate = dayjs(`${year}-${toMonth}-01`).endOf("month").toISOString();
      }
    }

    if (selectedRadioDate === "year") {
      const yearFrom = values.yearFrom?.year();
      const yearTo = values.yearTo?.year();

      if (yearFrom && yearTo) {
        fromDate = dayjs(`${yearFrom}-01-01`).startOf("year").toISOString();
        toDate = dayjs(`${yearTo}-12-31`).endOf("year").toISOString();
      }
    }

    if (selectedRadioDate === "day") {
      const fromDateValue = values.fromDate;
      const toDateValue = values.toDate;

      if (fromDateValue && toDateValue) {
        fromDate = dayjs(fromDateValue).toISOString();
        toDate = dayjs(toDateValue).toISOString();
      }
    }

    return { fromDate, toDate };
  };
  return (
    <LayoutContent
      layoutType={9}
      content1={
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
              <Row gutter={12}>
                <Col span={24}>
                  <Form.Item style={{ margin: 0 }} name="selectedShip">
                    <InputShip onSelectShip={handleSelectShip} />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    style={{
                      marginTop: "12px",
                      marginBottom: "0",
                      width: "100%",
                    }}
                    name="cargoTypeName"
                  >
                    <CcargoTypeSelect label={t("cargoType")} />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    style={{
                      marginTop: "12px",
                      marginBottom: "0",
                      width: "100%",
                    }}
                    name="fe"
                  >
                    <CFESelect label={t("fe")} />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    style={{
                      marginTop: "12px",
                      marginBottom: "0",
                      width: "100%",
                    }}
                    name="isLocal"
                  >
                    <CLFSelect label={t("domesticForeign")} />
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
                          <Form.Item name="monthForm" style={{ margin: 0 }}>
                            <Cselect
                              label={t("selectMonth")}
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
                              label={t("selectMonth")}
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
                              label={t("selectYear")}
                              picker="year"
                              style={{ width: "100%", height: "36px" }}
                            />
                          </Form.Item>
                        </Col>

                        <Col span={12}>
                          <Form.Item name="yearTo" style={{ margin: 0 }}>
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
                <Col span={24}>
                  <Form.Item style={{ margin: 0 }} name="sizeType">
                    <CSizeMultiSelect label={t("size")} />
                  </Form.Item>
                </Col>

                <Col
                  span={24}
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <strong
                    style={{
                      marginTop: "12px",
                      marginBottom: "0",
                      marginRight: "12px",
                    }}
                  >
                    {t("direction")}:
                  </strong>
                  <Form.Item
                    style={{ marginTop: "12px", marginBottom: "0" }}
                    name="rdOin"
                  >
                    <CradioGroup
                      options={[
                        { label: "ALL", value: "ALL" },
                        { label: "IN", value: "IN" },
                        { label: "OUT", value: "OUT" },
                      ]}
                      onChange={(e) => {
                        const selectedValue = e.target.value;
                        form.setFieldsValue({ rdOin: selectedValue }); // Lưu giá trị vào form
                        console.log(
                          "RDOIN CHECKK",
                          form.getFieldValue("rdOin")
                        ); // Debug giá trị
                      }}
                      defaultValue="ALL"
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Col>

            <Col span={8}>
              <Row gutter={12}>
                <Col span={24}>
                  <Form.Item style={{ margin: 0 }} name="operationCode">
                    <CoperatorSelect
                      isOpr
                      style={{ width: "100%", height: "36px" }}
                      label={t("operator")}
                    />
                  </Form.Item>
                </Col>

                <Col span={24}>
                  <Form.Item
                    style={{
                      marginTop: "12px",
                      marginBottom: "0",
                      width: "100%",
                    }}
                    name="deliverType"
                  >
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

                <Col span={24}>
                  <Form.Item
                    style={{
                      marginTop: "12px",
                      marginBottom: "12px",
                      width: "100%",
                    }}
                    name="cntrClassCd"
                  >
                    <CntrClassSelect
                      label={t("direction")} //Hướng
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>

                <Col
                  span={24}
                  style={{ display: "flex", justifyContent: "end" }}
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
            </Col>
          </Row>
        </Form>
      }
      content2={<Tabs defaultActiveKey="1" items={items}></Tabs>}
      content3={
        <Row gutter={[12, 12]}>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>20 F: {fullData?.sum20f ?? 0}</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>40 F: {fullData?.sum40f ?? 0}</p>
          </Col>
          <Col span={6}>
            <p style={{ fontWeight: 600 }}>45 F: {fullData?.sum45f ?? 0}</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>
              {t("totalContainers")}: {fullData?.totalContainers ?? 0}
            </p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>20 E: {fullData?.sum20e ?? 0}</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>40 E: {fullData?.sum40e ?? 0}</p>
          </Col>
          <Col span={6}>
            <p style={{ fontWeight: 600 }}>45 E: {fullData?.sum45e ?? 0}</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>
              {t("totalTEU")}: {fullData?.totalTeu ?? 0}
            </p>
          </Col>
          <Col
            style={{
              display: "flex",
              justifyContent: "flex-end",
            }}
            span={24}
          >
            <p style={{ fontWeight: 600 }}>
              {t("totalWeight")}: {fullData?.totalWeight ?? 0}
            </p>
          </Col>
        </Row>
      }
    />
  );
}

export default ContainerLoadingUnloadingProductivityReportBarge;
