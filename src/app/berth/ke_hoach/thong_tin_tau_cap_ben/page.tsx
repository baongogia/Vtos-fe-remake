"use client";
import LayoutContent from "@/components/layoutContent";
import { Col, Row, Tabs, TabsProps } from "antd";
import { useTranslations } from "next-intl";
import React from "react";
import ShipPlan from "./ShipPlan";
import CraneAssignment from "./CraneAssignment";
import DockPlan from "./DockPlan";
import ShipInformation from "./ShipInformation";
import InputShip from "@/components/chooseShip";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";

function ShipArrivalInformation() {
  const t = useTranslations("ShipArrivalInformation");
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("shipPlan"),
      children: <ShipPlan />,
    },
    {
      key: "2",
      label: t("craneAssignment"),
      children: <CraneAssignment />,
    },
    {
      key: "3",
      label: t("dockPlan"),
      children: <DockPlan />,
    },
    {
      key: "4",
      label: t("shipInformation"),
      children: <ShipInformation />,
    },
  ];
  return (
    <>
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Row gutter={[12, 12]}>
              <Col span={8}>
                <InputShip />
              </Col>
              <Col span={8}>
                <CInputLabel label="User Voy" />
              </Col>
              <Col span={8}>
                <Cselect className="full" label={t("ReceivingPort")} />
              </Col>
            </Row>
          </>
        }
        content2={<Tabs defaultActiveKey="1" items={items} />}
      />
    </>
  );
}

export default ShipArrivalInformation;
