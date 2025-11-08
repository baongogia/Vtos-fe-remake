"use client";
import InputShip from "@/components/chooseShip";
import { Col, Row, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import ContainerInYard from "./ContainerInYard";

/* eslint-disable @typescript-eslint/no-explicit-any */

// Define the SharedDirectory interface

function Page() {
  const t = useTranslations("ContainerShippingList");
  const [shipData, setShipData] = useState<any>(null);
  const handleSelectShip = (selectedShip: any) => {
    console.log("ship", selectedShip);

    setShipData(selectedShip);
  };
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("containerInYard"),
      children: <ContainerInYard shipData={shipData} />,
    },
    {
      key: "2",
      label: t("temporaryLoadList"),
      children: <></>,
    },
    {
      key: "3",
      label: t("Reconcile"), // Translated key for "Đã đặt Trước"
      children: <></>,
    },
    {
      key: "4",
      label: t("finalLoadList"), // Translated key for "Danh sách tải cuối cùng"
      children: <></>,
    },
    {
      key: "5",
      label: t("summary"), // Translated key for "Danh sách tải cuối cùng"
      children: <></>,
    },
  ];
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  return (
    <div
      style={{ backgroundColor: "white", height: 150 }}
      className="chuyen-tau-div"
    >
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
        tabBarStyle={{ paddingLeft: 12 }}
      />
    </div>
  );
}

export default Page;
