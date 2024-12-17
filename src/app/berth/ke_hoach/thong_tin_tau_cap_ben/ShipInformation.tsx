import CInputLabel from "@/components/basicUI/CInputLabel";
import { Col, Divider, Row } from "antd";
import { useTranslations } from "next-intl";
import React from "react";

export default function ShipInformation() {
  const t = useTranslations("ShipArrivalInformation");
  return (
    <Row gutter={[12, 12]}>
      <Col span={12}>
        <CInputLabel label={t("ShippingLine")} />
      </Col>
      <Col span={12}>
        <CInputLabel label={t("Vessel")} />
      </Col>
      <Col span={24}>
        <Divider style={{ margin: 0 }} />
      </Col>
      <Col style={{ position: "relative" }} span={12}>
        <div className="subinput">m</div>
        <CInputLabel className="full" label={"LOA"} />
      </Col>
      <Col span={12}>
        <CInputLabel label={t("MaxTiersOnDeck")} />
      </Col>
      <Col style={{ position: "relative" }} span={12}>
        <div className="subinput">m</div>
        <CInputLabel className="full" label={"LBP"} />
      </Col>
      <Col style={{ position: "relative" }} span={12}>
        <div className="subinput">m</div>
        <CInputLabel className="full" label={t("AntennaHeight")} />
      </Col>
      <Col style={{ position: "relative" }} span={12}>
        <div className="subinput">m</div>
        <CInputLabel className="full" label={t("Width")} />
      </Col>
      <Col style={{ position: "relative" }} span={12}>
        <div className="subinput">m</div>
        <CInputLabel className="full" label={t("Depth")} />
      </Col>
      <Col span={24}>
        <CInputLabel label={t("CraneAlongSide")} />
      </Col>
    </Row>
  );
}
