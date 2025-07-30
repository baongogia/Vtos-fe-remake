/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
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
import CRangePicker from "@/components/basicUI/CrangePicker";
dayjs.extend(utc);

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
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");

    setAllFilter({
      ...values,
      fromDate,
      toDate,
    });
    setCount((prev) => prev + 1);
  };

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("Deatil"),
      children: <Detail filter={allFilter} count={count} />,
    },
    {
      key: "2",
      label: t("Total"),
      children: <Total filter={allFilter} count={count} />,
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
            >
              <Row
                gutter={[12, 12]}
                style={{ margin: 0, width: "100%" }}
                className="container__rows"
              >
                <Col
                  className="gutter-row"
                  style={{ marginBottom: "12px", width: "20%" }}
                >
                  <Form.Item name="shipKey" style={{ margin: 0 }}>
                    <InputShip
                      style={{ width: "80% !important" }}
                      onSelectShip={handleSelectShip}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "20%" }}>
                  <Form.Item name="oprCD" style={{ margin: 0 }}>
                    <CoperatorSelect
                      isOpr
                      label={t("operator")} //Hãng khai thác
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "20%" }}>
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
                <Col className="gutter-row" style={{ width: "20%" }}>
                  <Form.Item name="status" style={{ margin: 0 }}>
                    <Cselect
                      label={t("fullEmpty")}
                      style={{ width: "100%", height: "36px" }}
                      options={[
                        { value: "F", label: t("full") },
                        { value: "E", label: t("empty") },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "20%" }}>
                  <Form.Item name="cntrClass" style={{ margin: 0 }}>
                    <CntrClassSelect
                      label={t("direction")} //Hương
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={12} style={{ margin: 0, width: "100%" }}>


                <Col style={{ width: "40%", height: "36px" }}>
                  <Form.Item
                    name="filterDateRange"
                    style={{ width: "100%" }}
                  >
                    <CRangePicker
                      placeholder={[t("fromDate"), t("toDate")]}
                      className="input-field"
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

                <Col className="gutter-row col-space" style={{ width: "20%" }}>
                  <Form.Item name="isLocal" style={{ margin: 0 }}>
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      label={t("plugDirection")} //Nội/ Ngoại
                      options={[
                        { value: null, label: "*" },
                        { value: "L", label: "Hướng Nội" },
                        { value: "F", label: "Hướng Ngoại" },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row col-space" style={{ width: "20%" }}>
                  <Form.Item name="note" style={{ margin: 0 }}>
                    <CInputLabel
                      label={t("remark")}
                      style={{
                        width: "100%",
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row col-space" style={{ width: "20%" }}>
                  <Form.Item name="cargoType" style={{ margin: 0 }}>
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      label={t("typeGoods")} //Loại hàng
                      options={[
                        { value: null, label: t("all")},
                        { value: 1, label: "OOG" },
                        { value: 2, label: "Reefer" },
                      ]}
                    />
                  </Form.Item>
                </Col>

              </Row>
              <div
                style={{
                  display: "flex",
                  width: "100%",
                  justifyContent: "flex-end",
                  paddingRight: "6px",
                }}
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
                    width: "7%",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                  }}
                >
                  {t("query")}
                </Button>
              </div>
              {/* </div> */}
              {/* </div> */}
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
