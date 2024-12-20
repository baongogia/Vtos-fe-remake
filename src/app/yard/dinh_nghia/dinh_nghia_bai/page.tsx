"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { Col, Divider, Row } from "antd";
import { useTranslations } from "next-intl";
import { HiOutlinePencilAlt } from "react-icons/hi";
import React, { useState } from "react";
interface Block {
  id: number;
  block: string;
  capacity: string;
  yardId: string; //mã cảng
  fac: string; //thiết bị bốc xếp
  mxBay: string;
  mxRow: string;
  mxTier: string;
}
export default function YardDefine() {
  const t = useTranslations("YardDefine");
  const [block] = useState<Block[]>([]);
  console.log(block);

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <>
          <Row gutter={[12, 12]}>
            <Col span={6}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={"Block"}
                options={[
                  { value: null, label: "*" },
                  { value: "A1", label: "A1" },
                  { value: "A2", label: "A2" },
                  { value: "A3", label: "A3" },
                  { value: "A4", label: "A4" },
                  { value: "A5", label: "A5" },
                  { value: "A6", label: "A6" },
                  { value: "A7", label: "A7" },
                ]}
              />
            </Col>
            <Col span={6}>
              <Cselect
                disabled
                style={{ width: "100%", height: 36 }}
                label={t("capacity")}
              />
            </Col>
            <Col span={6}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("rotate_angle")}
              />
            </Col>
            <Col span={6}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("port_code")}
              />
            </Col>
            <Col span={24}>
              <Divider style={{ margin: 0, color: "black" }} />
            </Col>
            <Col span={8}>
              <Cselect style={{ width: "100%", height: 36 }} label={"Bay"} />
            </Col>
            <Col span={8}>
              <Cselect style={{ width: "100%", height: 36 }} label={"Row"} />
            </Col>
            <Col span={8}>
              <Cselect style={{ width: "100%", height: 36 }} label={"Tier"} />
            </Col>
            <Col span={12}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("handling_equipment")}
              />
            </Col>
            <Col
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                position: "relative",
              }}
              span={12}
            >
              <Divider style={{ margin: 0, color: "black" }} />
              <Cbutton
                style={{
                  position: "absolute",
                  right: 80,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 12,
                  gap: 8,
                }}
                origin={{
                  bgcolor: "white",
                  color: "#5DC9EF",
                  border: "1px solid #5DC9EF",
                  hoverBgColor: "#5DC9EF",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    backgroundColor: "white",
                  }}
                  className=""
                >
                  <HiOutlinePencilAlt size={20} />
                  {t("blockDesign")}
                </div>
              </Cbutton>
            </Col>
            <Col span={12}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("device")}
              />
            </Col>
            <Col span={12}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("device_direction")}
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
