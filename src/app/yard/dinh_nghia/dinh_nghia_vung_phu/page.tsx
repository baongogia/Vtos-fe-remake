"use client";
import React from "react";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { Col, Divider, Row } from "antd";
import { useTranslations } from "next-intl";
import Cbutton from "@/components/basicUI/Cbutton";

export default function SubAreaDefine() {
  const t = useTranslations("SubAreaDefine");
  return (
    <LayoutContent
      layoutType={1}
      content1={
        <>
          <Row gutter={[12, 12]}>
            <Col span={12}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("port_code")}
              />
            </Col>
            <Col span={12}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("area")}
              />
            </Col>

            <Col
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                position: "relative",
              }}
              span={24}
            >
              <Divider style={{ margin: "12px 0", color: "black" }} />
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 12,
                  gap: 8,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    backgroundColor: "white",
                    fontWeight: 600,
                    paddingRight: 8,
                  }}
                  className=""
                >
                  {t("sub_area_info")}
                </div>
              </div>
            </Col>
            <Col span={12}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("purpose_of_use")}
              />
            </Col>
            <Col style={{ position: "relative" }} span={12}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("capacity")}
              />
              <div
                style={{
                  position: "absolute",
                  top: 10,
                  right: 40,
                  fontWeight: 600,
                }}
                className=""
              >
                Teu
              </div>
            </Col>
            <Col span={12}>
              <Cselect style={{ width: "100%", height: 36 }} label={"HAGS"} />
            </Col>
            <Col span={12}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("rotate_angle")}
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
