/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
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
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
dayjs.extend(utc);

// Define the SharedDirectory interface

function ContainerThroughputReportPort() {
  const t = useTranslations("ContainerThroughputReportPort");
  const [form] = Form.useForm();
  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({
      shipKey: selectedShip.shipKey || null,
    });
  };
  const [count, setCount] = useState(0);
    const [shipKeySelected, setShipKeySelected] = useState("");

  const [allFilter, setAllFilter] = useState<any>({});
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
    dayjs().startOf("day")
  );
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
    dayjs().endOf("day")
  );

  const onFinish = (values: any) => {
    const fromDate = startDate ? dayjs(startDate).toISOString() : "";
    const toDate = endDate ? dayjs(endDate).toISOString() : "";

    setAllFilter({
      ...values,
      fromDate,
      toDate,
      shipKey: shipKeySelected,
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
        layoutType={5}
        option={{ sizeAdjust: [3, 7] }}
        content1={
          <>
            <Form
              form={form}
              onFinish={onFinish}
              className="from-quey"
              layout="vertical"
              initialValues={{
                filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
              }}
            >
              <Row
                gutter={[12, 12]}
                style={{ margin: 0, width: "100%" }}
                className="container__rows"
              >
                <Col span={24} style={{ height: "36px" }}>
                  <Form.Item name="filterDateRange" style={{ width: "100%" }}>
                    <CRangePicker
                      label={[t("fromDate"), t("toDate")]}
                      placeholder={["", ""]}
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
                <Col
                  className="gutter-row"
                  span={24}
                >
                  <Form.Item name="shipKey" style={{ margin: 0 }}>
                    <InputShip
                      onSelectShip={handleSelectShip}
                      allowClear
                      onChange={(s: any) => setShipKeySelected(s)}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={24}>
                  <Form.Item name="oprCD" style={{ margin: 0 }}>
                    <CoperatorSelect
                      isOpr
                      label={t("operator")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={24}>
                  <Form.Item name="isoSztp" style={{ margin: 0 }}>
                    <Cselect
                      label={t("isoSize")} 
                      style={{ width: "100%", height: "36px" }}
                      options={[
                        { value: null, label: "*" },
                        { value: "20", label: "20" },
                        { value: "40", label: "40" },
                        { value: "45", label: "45" },
                      ]}
                      allowClear
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={24}>
                  <Form.Item name="status" style={{ margin: 0 }}>
                    <CFESelect
                      label={t("fullEmpty")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={24}>
                  <Form.Item name="cntrClass" style={{ margin: 0 }}>
                    <CntrClassSelect
                      label={t("direction")} 
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row col-space" span={24}>
                  <Form.Item name="isLocal" style={{ margin: 0 }}>
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      label={t("plugDirection")} 
                      options={[
                        { value: null, label: "*" },
                        { value: "L", label: "Hướng Nội" },
                        { value: "F", label: "Hướng Ngoại" },
                      ]}
                      allowClear
                    />
                  </Form.Item>
                </Col>
                {/* <Col className="gutter-row col-space" span={24}>
                  <Form.Item name="note" style={{ margin: 0 }}>
                    <CInputLabel
                      label={t("remark")}
                      style={{
                        width: "100%",
                      }}
                    />
                  </Form.Item>
                </Col> */}
                <Col className="gutter-row col-space" span={24}>
                  <Form.Item name="cargoType" style={{ margin: 0 }}>
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      label={t("typeGoods")} 
                      options={[
                        { value: null, label: t("all") },
                        { value: 1, label: "OOG" },
                        { value: 2, label: "Reefer" },
                      ]}
                      allowClear
                    />
                  </Form.Item>
                </Col>
                <Col span={24} style={{ textAlign: "center" }}>
                  <Button
                    htmlType="submit"
                    className="btn-query"
                    style={{
                      padding: "17px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      textAlign: "center",
                      color: "#EFB008",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("query")}
                  </Button>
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

export default ContainerThroughputReportPort;
