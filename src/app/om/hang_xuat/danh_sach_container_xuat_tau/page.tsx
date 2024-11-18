"use client";
import InputShip from "@/components/chooseShip";
import { Col, Row, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useState } from "react";
import FinalLoadList from "./FinalLoadList";
import PreBooked from "./PreBooked";
import TemporaryLoadList from "./TemporaryLoadList";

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
    <div style={{ backgroundColor: "white", height: 150 }} className="">
      <Row className="gutter-row">
        <Col style={{ padding: 12 }} className="" span={5}>
          <InputShip
            style={{ width: "90% !important" }}
            onSelectShip={handleSelectShip}
          />
        </Col>
      </Row>
      <Tabs
        defaultActiveKey="1"
        items={items}
        onChange={handleTabChange}
        tabBarStyle={{ paddingLeft: 12 }}
      />
    </div>
  );
}

export default ContainerShippingList;
