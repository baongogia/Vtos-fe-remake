"use client";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Form, Row, Tabs } from "antd";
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

function ContainerThroughputReportPort() {
  const t = useTranslations("ContainerThroughputReportPort");
  const [form] = Form.useForm();
  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({
      shipKey: selectedShip.shipKey,
    });
  };
  const [count, setCount] = useState(0);
  const [allFilter, setAllFilter] = useState<any>({});
  const onFinish = (values: any) => {
    setAllFilter({
      ...values,
      fromDate: values.fromDate?.toISOString(),
      toDate: values.toDate?.toISOString(),
    });
    setCount((prev) => prev + 1);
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
  return (
    <>
      <LayoutContent
        layoutType={3}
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
                year: dayjs().utc(),
              }}
            >
              <div className="container" style={{ maxWidth: "1950px" }}>
                <div className="container__section1">
                  <Row
                    gutter={12}
                    style={{ margin: 0 }}
                    className="container__rows"
                  >
                    <Col
                      className="gutter-row"
                      span={23}
                      style={{ marginBottom: "12px" }}
                    >
                      <Form.Item name="shipKey" style={{ margin: 0 }}>
                        <InputShip
                          style={{ width: "80% !important" }}
                          onSelectShip={handleSelectShip}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <Form.Item
                        name="fromDate"
                        style={{ margin: 0 }}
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
                          format="YYYY-MM-DD HH:mm:ss"
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </div>
                <div
                  style={{ transform: "translateX(-12px)" }}
                  className="container__section2"
                >
                  <Row gutter={12} className="rows">
                    <Col className="gutter-row" span={6}>
                      <Form.Item name="oprCD" style={{ margin: 0 }}>
                        <CoperatorSelect
                          isOpr
                          label={t("operator")} //Hãng khai thác
                          style={{ width: "100%", height: "36px" }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={6}>
                      <Form.Item name="isoSztp" style={{ margin: 0 }}>
                        <Cselect
                          label={t("isoSize")} //Kichs thước ISO
                          style={{ width: "100%", height: "36px" }}
                          options={[
                            { value: null, label: "*" },
                            { value: "20", label: "20" },
                            { value: "40", label: "40" },
                            { value: "45", label: "45" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={6}>
                      <Form.Item name="status" style={{ margin: 0 }}>
                        <Cselect
                          label="Full/Empty"
                          style={{ width: "100%", height: "36px" }}
                          options={[
                            { value: "F", label: "Full" },
                            { value: "E", label: "Empty" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={6}>
                      <Form.Item name="cntrClass" style={{ margin: 0 }}>
                        <CntrClassSelect
                          label={t("direction")} //Hương
                          style={{ width: "100%", height: "36px" }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row col-space" span={7}>
                      <Form.Item name="isLocal" style={{ margin: 0 }}>
                        <Cselect
                          style={{ width: "100%", height: "36px" }}
                          label={t("plugDirection")} //Nội/ Ngoại
                          options={[
                            { value: null, label: "Chọn tất cả" },
                            { value: 1, label: "Hướng Nội" },
                            { value: 2, label: "Hướng Ngoại" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row col-space" span={7}>
                      <Form.Item name="note" style={{ margin: 0 }}>
                        <CInputLabel
                          label="Remark"
                          style={{
                            width: "100%",
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row col-space" span={7}>
                      <Form.Item name="cargoType" style={{ margin: 0 }}>
                        <Cselect
                          style={{ width: "100%", height: "36px" }}
                          label={t("typeGoods")} //Loại hàng
                          options={[
                            { value: null, label: "Chọn tất cả" },
                            { value: 1, label: "OOG" },
                            { value: 2, label: "Reefer" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col
                      className="gutter-row"
                      span={3}
                      style={{ display: "flex", justifyContent: "end" }}
                    >
                      <Button
                        htmlType="submit"
                        className="query-button"
                        icon={<AiOutlineLoading3Quarters />}
                        style={{
                          display: "flex",
                          justifyContent: "center",
                          marginTop: "12px",
                          padding: "18px",
                          width: "100%",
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
                </div>
              </div>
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
      />
    </>
  );
}

export default ContainerThroughputReportPort;
