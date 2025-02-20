/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { getVessel } from "@/services/om/api";
import { getWeightGrouping } from "@/services/yard/api";
import { Col, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useState } from "react";

export default function WeightGrouping() {
  const t = useTranslations("WeightGrouping");
  const [selectedSize, setSelectedSize] = useState<"20" | "40">("20");
  const [trip, setTrip] = useState<{ value: string; label: string }[]>([]);
  const [vessel, setVessel] = useState<{ value: string; label: string }[]>([]);
  const getOptions = async () => {
    const trip = await getWeightGrouping();
    setTrip(
      trip.data.map((item: any) => {
        return { value: item.laneCD, label: item.laneCD };
      })
    );
    const vessel = await getVessel();
    setVessel(
      vessel.data.data.map((item: any) => {
        return { value: item.shipCD, label: item.shipName };
      })
    );
  };
  React.useEffect(() => {
    getOptions();
  }, []);
  const pick = (title: string, backgroundColor: string, haveBoder: boolean) => {
    return (
      <div
        style={{
          width: "100%",
          height: 36,
          display: "flex",
          justifyContent: "center",
          borderRadius: 8,
          backgroundColor: backgroundColor,
          alignItems: "center",
          fontWeight: 600,
          border: haveBoder ? "1px solid #ccc" : "none",
        }}
      >
        {title}
      </div>
    );
  };
  return (
    <LayoutContent
      layoutType={1}
      content1={
        <Row gutter={[12, 12]}>
          <Col span={10}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("journey")}
              options={trip}
            />
          </Col>
          <Col
            style={{
              position: "relative",
              borderRadius: 8,
              boxShadow: "1px 1px 6px rgba(0, 0, 0, 0.3)",
              cursor: "pointer",
            }}
            span={4}
          >
            <div
              onClick={() => setSelectedSize("20")}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "50%",
                height: 37,
                backgroundColor: selectedSize === "20" ? "#5DC9EF" : "#fff",
                borderTopLeftRadius: 8,
                borderBottomLeftRadius: 8,
                display: "flex",
                fontWeight: 600,
                justifyContent: "center",
                alignItems: "center",
                color: selectedSize === "20" ? "#fff" : "#ccc",
              }}
              className=""
            >
              {"20'"}
            </div>
            <div
              onClick={() => setSelectedSize("40")}
              style={{
                position: "absolute",
                top: 0,
                right: "0",
                width: "50%",
                height: 36,
                backgroundColor: selectedSize === "40" ? "#5DC9EF" : "#fff",
                borderTopRightRadius: 8,
                borderBottomRightRadius: 8,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontWeight: 600,
                color: selectedSize === "40" ? "#fff" : "#ccc",
              }}
            >
              {"40'"}
            </div>
          </Col>
          <Col span={10}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("vessel")}
              options={vessel}
            />
          </Col>

          <Col span={6}>{pick(`${t("weight_tons")}`, "#B9E7F8", false)}</Col>
          <Col span={9}>{pick(`${t("from")}`, "#B9E7F8", false)}</Col>
          <Col span={9}>{pick(`${t("to")}`, "#B9E7F8", false)}</Col>

          <Col span={6}>{pick(`${t("super_light")}`, "#E8F7FD", false)}</Col>
          <Col span={9}>{pick(`${"0"}`, "#ECEDEE", false)}</Col>
          <Col span={9}>{pick(`${"0"}`, "#FFFFFF", true)}</Col>

          <Col span={6}>{pick(`${t("light")}`, "#E8F7FD", false)}</Col>
          <Col span={9}>{pick(`${"0"}`, "#FFFFFF", true)}</Col>
          <Col span={9}>{pick(`${"0"}`, "#FFFFFF", true)}</Col>

          <Col span={6}>{pick(`${t("medium")}`, "#E8F7FD", false)}</Col>
          <Col span={9}>{pick(`${"0"}`, "#FFFFFF", true)}</Col>
          <Col span={9}>{pick(`${"0"}`, "#FFFFFF", true)}</Col>

          <Col span={6}>{pick(`${t("heavy")}`, "#E8F7FD", false)}</Col>
          <Col span={9}>{pick(`${"0"}`, "#FFFFFF", true)}</Col>
          <Col span={9}>{pick(`${"0"}`, "#FFFFFF", true)}</Col>

          <Col span={6}>{pick(`${t("super_heavy")}`, "#E8F7FD", false)}</Col>
          <Col span={9}>{pick(`${"0"}`, "#FFFFFF", true)}</Col>
          <Col span={9}>{pick(`${"999999"}`, "#ECEDEE", true)}</Col>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              width: "100%",
              marginRight: 6,
            }}
            className=""
          >
            <Cbutton
              style={{
                textTransform: "uppercase",
                letterSpacing: "1px",
                padding: "0 24px",
              }}
              origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
            >
              {t("reset")}
            </Cbutton>
          </div>
        </Row>
      }
    />
  );
}
