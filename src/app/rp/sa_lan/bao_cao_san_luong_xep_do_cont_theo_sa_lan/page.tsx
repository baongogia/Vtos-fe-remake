"use client";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, DatePicker, Radio, Row, Tabs, TabsProps } from "antd";
import { useTranslations } from "next-intl";
import React from "react";
import "./style.scss";
import { DatePickerProps } from "antd/lib";
import { RangePickerProps } from "antd/es/date-picker";
import Cselect from "@/components/basicUI/Cselect";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import Total from "./Total";
import Details from "./Details";

function ContainerLoadingUnloadingProductivityReportBarge() {
  const t = useTranslations("ContainerLoadingUnloadingProductivityReportBarge");
  const onOk = (
    value: DatePickerProps["value"] | RangePickerProps["value"]
  ) => {
    console.log("onOk: ", value);
  };

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("total"),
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
      layoutType={9}
      content1={
        <Row
          style={{ display: "flex", alignItems: "center" }}
          gutter={[12, 12]}
        >
          <Col span={7}>
            <InputShip />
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
            style={{ display: "flex", alignItems: "center", gap: 12 }}
            span={9}
          >
            <Radio className="custom-radio">{t("month")}</Radio>
            <Radio className="custom-radio">{t("quarter")}</Radio>
            <Radio className="custom-radio">{t("year")}</Radio>
            <Radio className="custom-radio">{t("day")}</Radio>
            <div className="">
              <h4>{t("direction")}</h4>
            </div>
            <Radio className="custom-radio">{t("all")}</Radio>
            <Radio className="custom-radio">{t("import")}</Radio>
            <Radio className="custom-radio">{t("export")}</Radio>
          </Col>
          <Col span={6}>
            <Cselect className="full" label={t("operator")} />
          </Col>
          <Col span={6}>
            <Cselect className="full" label={t("direction")} />
          </Col>
          <Col span={6}>
            <Cselect className="full" label={t("cargoType")} />
          </Col>
          <Col span={6}>
            <Cselect className="full" label={t("size")} />
          </Col>
          <Col span={8}>
            <Cselect className="full" label={t("domesticForeign")} />
          </Col>
          <Col span={6}>
            <Cselect className="full" label={t("fe")} />
          </Col>
          <Col span={8}>
            <Cselect className="full" label={t("receivingPort")} />
          </Col>
          <Col span={2}>
            <Button
              className="btn-query"
              type="default"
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
