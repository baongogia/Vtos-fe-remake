"use client";
import LayoutContent from "@/components/layoutContent";
import { Col, Row, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import FinalLoadList from "./FinalLoadList";
import TemporaryLoadList from "./TemporaryLoadList";
import PreBooked from "./PreBooked";
import InputShip from "@/components/chooseShip";
import { useState } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */

// Define the SharedDirectory interface

function ContainerShippingList() {
  const t = useTranslations("ContainerShippingList");
  const [shipKey, setShipKey] = useState("");
  const [activeTabKey, setActiveTabKey] = useState("1");
  const handleTabChange = (key: any) => {
    setActiveTabKey(key);
  };
  const handleSelectShip = (selectedShip: any) => {
    setShipKey(selectedShip.shipKey);
  };
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("temporaryLoadList"),
      children: (
        <TemporaryLoadList shipKey={shipKey} activeTabKey={activeTabKey} />
      ),
    },
    {
      key: "2",
      label: t("preBooked"), // Translated key for "Đã đặt Trước"
      children: <PreBooked shipKey={shipKey} activeTabKey={activeTabKey} />,
    },
    {
      key: "3",
      label: t("finalLoadList"), // Translated key for "Danh sách tải cuối cùng"
      children: <FinalLoadList shipKey={shipKey} activeTabKey={activeTabKey} />,
    },
  ];
  return (
    <>
      <LayoutContent
        layoutType={4}
        content1={
          <>
            <Row className="gutter-row">
              <Col className="" span={5}>
                <InputShip onSelectShip={handleSelectShip} />
              </Col>
            </Row>
            <Tabs
              defaultActiveKey="1"
              items={items}
              onChange={handleTabChange}
            />
          </>
        }
        content2={
          <div
            style={{ display: "flex", flexDirection: "column", gap: "24px" }}
            className=""
          >
            <div
              className=""
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>20F: </b>0
                </span>
                <span>
                  <b>20F: </b>0
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>40F: </b>0
                </span>
                <span>
                  <b>40F: </b>0
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>45F: </b>0
                </span>
                <span>
                  <b>45F: </b>0
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  textAlign: "left",
                  gap: "16px",
                }}
              >
                <span>
                  <b>{t("totalcont")}: </b>0.0000
                </span>
                <span
                  style={{
                    textAlign: "left",
                  }}
                >
                  <b>{t("totalteu")}: </b>0.0000
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "2px",
              }}
              className=""
            >
              <b> {t("totalweight")}</b>:0
            </div>
          </div>
        }
      />
    </>
  );
}

export default ContainerShippingList;
