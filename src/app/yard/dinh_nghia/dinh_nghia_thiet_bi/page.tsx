"use client";
import React from "react";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { Col, Row } from "antd";
import { useTranslations } from "next-intl";
import CInputLabel from "@/components/basicUI/CInputLabel";
export default function EquipmetDefine() {
  const t = useTranslations("EquipmetDefine");
  return (
    <LayoutContent
      layoutType={1}
      content1={
        <>
          <Row gutter={[12, 24]}>
            <Col span={12}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("port_code")}
              />
            </Col>
            <Col span={12}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("equipment_group")}
              />
            </Col>
            <Col span={12}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("equipment_code")}
              />
            </Col>
            <Col span={12}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("max_lifting_capacity")}
              />
            </Col>

            <Col style={{ position: "relative" }} span={12}>
              <CInputLabel
                style={{ width: "100%", height: 36 }}
                label={t("productivity")}
              />
              <div
                className=""
                style={{
                  position: "absolute",
                  width: 100,
                  height: 35,
                  borderTopRightRadius: 8,
                  borderBottomRightRadius: 8,
                  right: 5,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  top: 0,
                  backgroundColor: "#E2E8F0",
                  color: "#999999",
                }}
              >
                {t("ctn")}
              </div>
            </Col>

            <Col span={12}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("equipment_name")}
              />
            </Col>

            <Col span={12}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("passtier")}
              />
            </Col>

            <Col span={12}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("max_job")}
              />
            </Col>

            <Col span={12}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("bay_direction")}
              />
            </Col>
            <Col span={12}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("row_direction")}
              />
            </Col>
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
        </>
      }
    />
  );
}
