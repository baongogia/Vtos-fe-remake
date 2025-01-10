"use client";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import {
  Card,
  Checkbox,
  Col,
  DatePicker,
  Row,
  Switch,
  Tabs,
  TabsProps,
} from "antd";
import { RangePickerProps } from "antd/es/date-picker";
import { DatePickerProps } from "antd/lib";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import "./style.scss";
import Total from "./Total";
import Details from "./Details";

function GateInOut() {
  const t = useTranslations("GateInOut");
  const [selectedMethod, setSelectedMethod] = useState<"IN" | "OUT">("IN");
  const onOk = (
    value: DatePickerProps["value"] | RangePickerProps["value"]
  ) => {
    console.log("onOk: ", value);
  };

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("Total"),
      children: <Total />,
    },
    {
      key: "2",
      label: t("details"),
      children: (
        <>
          <Details />
        </>
      ),
    },
  ];
  return (
    <LayoutContent
      layoutType={10}
      content1={
        <Row gutter={[12, 12]}>
          <Col span={8}>
            <InputShip />
          </Col>

          <Col span={6}>
            <Row gutter={12}>
              <Col span={24}>
                <Col
                  style={{
                    position: "relative",
                    borderRadius: 8,
                    cursor: "pointer",
                  }}
                  span={24}
                >
                  <div style={{ width: "100%", height: 36 }} className="">
                    <div
                      onClick={() => setSelectedMethod("IN")}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "50%",
                        height: 36,
                        backgroundColor:
                          selectedMethod === "IN" ? "#5DC9EF" : "#fff",
                        borderTopLeftRadius: 8,
                        borderBottomLeftRadius: 8,
                        display: "flex",
                        fontWeight: 600,
                        justifyContent: "center",
                        border: "1px solid #ccc",
                        alignItems: "center",
                        color: selectedMethod === "IN" ? "#fff" : "#ccc",
                      }}
                    >
                      {t("enterGate")}
                    </div>
                    <div
                      onClick={() => setSelectedMethod("OUT")}
                      style={{
                        position: "absolute",
                        top: 0,
                        right: 0,
                        width: "50%",
                        height: 36,
                        border: "1px solid #ccc",
                        backgroundColor:
                          selectedMethod === "OUT" ? "#5DC9EF" : "#fff",
                        borderTopRightRadius: 8,
                        borderBottomRightRadius: 8,
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        fontWeight: 600,
                        color: selectedMethod === "OUT" ? "#fff" : "#ccc",
                      }}
                    >
                      {t("exitGate")}
                    </div>
                  </div>
                </Col>
              </Col>
            </Row>
          </Col>

          <Col span={8}>
            <DatePicker.RangePicker
              showTime={{ format: "HH:mm" }}
              format="YYYY-MM-DD HH:mm"
              onChange={(dateString) => {
                console.log("Formatted Selected Time: ", dateString);
              }}
              onOk={onOk}
              style={{ width: "100%", height: "36px" }}
            />
          </Col>

          <Col
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 12,
              fontWeight: 600,
            }}
            span={2}
          >
            <p>{t("orderOverdue")}</p>
            <Switch
              style={{
                border: "1.5px solid #5dc9ef",
              }}
            />
          </Col>
        </Row>
      }
      content2={
        <Row
          style={{ display: "flex", justifyContent: "center" }}
          gutter={[12, 12]}
        >
          <Col span={24}>
            <Cselect className="full" label={t("operator")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("direction")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("plan")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("vehicle")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("deliveryMethod")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("cargoType")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("domesticOrForeign")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("size")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("F/E")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("status")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("transshipmentPort")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("deliveryPort")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("paymentMethod")} />
          </Col>
          <Card
            style={{
              width: "97%",
              borderColor: "#5dc9ef",
              borderWidth: 2,
              maxHeight: 200,
              overflowY: "auto",
            }}
          >
            <Row gutter={[12, 12]}>
              <Col span={24}>
                <Checkbox className="custom-checkbox">
                  {t("loadCargo")}
                </Checkbox>
              </Col>
              <Col span={24}>
                <Checkbox className="custom-checkbox">
                  {t("unloadCargo")}
                </Checkbox>
              </Col>
              <Col span={24}>
                <Checkbox className="custom-checkbox">{t("exclude")}</Checkbox>
              </Col>
            </Row>
          </Card>
        </Row>
      }
      content3={
        <>
          <Tabs defaultActiveKey="1" items={items}></Tabs>
        </>
      }
      content4={
        <Row gutter={[12, 12]}>
          <Col span={4}>
            <p style={{ fontWeight: 600 }}>20 F: 1</p>
          </Col>
          <Col span={4}>
            <p style={{ fontWeight: 600 }}>40 F: 0</p>
          </Col>
          <Col span={4}>
            <p style={{ fontWeight: 600 }}>45 F: 0</p>
          </Col>
          <Col span={4}>
            <p style={{ fontWeight: 600 }}>20 F RF: 0</p>
          </Col>{" "}
          <Col span={6}>
            <p style={{ fontWeight: 600 }}>40 F RF: 0</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>{t("totalContainers")}: 75</p>
          </Col>
          <Col span={4}>
            <p style={{ fontWeight: 600 }}>20 E: 1</p>
          </Col>
          <Col span={4}>
            <p style={{ fontWeight: 600 }}>40 E: 1</p>
          </Col>
          <Col span={4}>
            <p style={{ fontWeight: 600 }}>45 E: 1</p>
          </Col>
          <Col span={4}>
            <p style={{ fontWeight: 600 }}>20 E RF: 0</p>
          </Col>{" "}
          <Col span={6}>
            <p style={{ fontWeight: 600 }}>40 E RF: 0</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>{t("totalTEU")}: 776</p>
          </Col>
          <Col
            style={{
              display: "flex",
              width: "100%",
              justifyContent: "flex-end",
            }}
          >
            <p style={{ fontWeight: 600 }}>{t("totalWeight")}: 3.64</p>
          </Col>
        </Row>
      }
    />
  );
}

export default GateInOut;
