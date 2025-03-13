/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import {
  Button,
  Col,
  DatePicker,
  Form,
  Radio,
  Row,
  Tabs,
  TabsProps,
} from "antd";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import "./style.scss";
import { DatePickerProps } from "antd/lib";
import { RangePickerProps } from "antd/es/date-picker";
import Cselect from "@/components/basicUI/Cselect";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import Total from "./Total";
import Details from "./Details";
import { toast } from "react-toastify";

function ContainerLoadingUnloadingProductivityReportBarge() {
  const t = useTranslations("ContainerLoadingUnloadingProductivityReportBarge");
  const onOk = (
    value: DatePickerProps["value"] | RangePickerProps["value"]
  ) => {
    console.log("onOk: ", value);
  };
  const [filter, serFilter] = useState<any>({});
  const [form] = Form.useForm();
  const [submitCount, setSubmitCount] = useState(0);
  console.log(submitCount);

  const onFinish = (values: any) => {
    if (!values.date) {
      toast.warning("Please select date range");
      return;
    } else {
      const startDate = values.date[0].toISOString();
      const endDate = values.date[1].toISOString();
      console.log("Received values of form: ", values);

      serFilter({
        ...values,
        startDate,
        endDate,
      });
      setSubmitCount((prev) => prev + 1);
    }
  };
  const handleSelectShip = (value: any) => {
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
          <Details filter={filter} onSubmit={submitCount} />
        </>
      ),
    },
  ];
  return (
    <LayoutContent
      layoutType={9}
      content1={
        <Form form={form} onFinish={onFinish}>
          <Row
            style={{ display: "flex", alignItems: "center" }}
            gutter={[12, 12]}
          >
            <Col span={7}>
              <Form.Item style={{ margin: 0 }} name="selectedShip">
                <InputShip onSelect={handleSelectShip} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item style={{ margin: 0 }} name="date">
                <DatePicker.RangePicker
                  showTime={{ format: "HH:mm" }}
                  format="YYYY-MM-DD HH:mm"
                  onChange={(dateString) => {
                    console.log("Formatted Selected Time: ", dateString);
                  }}
                  onOk={onOk}
                  style={{ width: "100%", height: "36px" }}
                />
              </Form.Item>
            </Col>
            <Col
              style={{ display: "flex", alignItems: "center", gap: 12 }}
              span={9}
            >
              <Radio className="custom-radio">{t("month")}</Radio>
              <Radio className="custom-radio">{t("quarter")}</Radio>
              <Radio className="custom-radio">{t("year")}</Radio>
              <Radio className="custom-radio">{t("day")}</Radio>
              <div>
                <h4>{t("direction")}</h4>
              </div>
              <Form.Item name="rdOin" style={{ margin: 0 }}>
                <Radio.Group>
                  <Radio value={"ALL"} className="custom-radio">
                    {t("all")}
                  </Radio>
                  <Radio value={"IN"} className="custom-radio">
                    {t("import")}
                  </Radio>
                  <Radio value={"OUT"} className="custom-radio">
                    {t("export")}
                  </Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item style={{ margin: 0 }} name="operationCode">
                <Cselect className="full" label={t("operator")} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item style={{ margin: 0 }} name="cntrClassCd">
                <Cselect className="full" label={t("direction")} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item style={{ margin: 0 }} name="cargoType">
                <Cselect className="full" label={t("cargoType")} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item style={{ margin: 0 }} name="sizeType">
                <Cselect className="full" label={t("size")} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item style={{ margin: 0 }} name="isLocal">
                <Cselect className="full" label={t("domesticForeign")} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item style={{ margin: 0 }} name="fe">
                <Cselect className="full" label={t("fe")} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item style={{ margin: 0 }} name="port">
                <Cselect className="full" label={t("receivingPort")} />
              </Form.Item>
            </Col>
            <Col span={2}>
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
        </Form>
      }
      content2={<Tabs defaultActiveKey="1" items={items}></Tabs>}
      content3={
        <Row gutter={[12, 12]}>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>20 F: 1</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>40 F: 0</p>
          </Col>
          <Col span={6}>
            <p style={{ fontWeight: 600 }}>45 F: 0</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>{t("totalContainers")}: 4</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>20 E: 1</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>40 E: 1</p>
          </Col>
          <Col span={6}>
            <p style={{ fontWeight: 600 }}>45 E: 1</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>{t("totalTEU")}: 4</p>
          </Col>
          <Col
            style={{
              display: "flex",
              justifyContent: "flex-end",
            }}
            span={24}
          >
            <p style={{ fontWeight: 600 }}>{t("totalWeight")}: 88,0</p>
          </Col>
        </Row>
      }
    />
  );
}

export default ContainerLoadingUnloadingProductivityReportBarge;
