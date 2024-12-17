import Cselect from "@/components/basicUI/Cselect";
import { Col, Row } from "antd";
import { useTranslations } from "next-intl";
import React from "react";

export default function DockPlan() {
  const t = useTranslations("ShipArrivalInformation");
  return (
    <>
      <Row gutter={[12, 12]}>
        <Col style={{ fontWeight: 600 }} span={24}>
          {t("Inbound")}
        </Col>
        <Col span={12}>
          <Cselect className="full" label={t("DelayReason")} />
        </Col>
        <Col span={12}>
          <Cselect className="full" label={t("Anchor")} />
        </Col>
        <Col span={12}>
          <Cselect className="full" label={"ATA"} />
        </Col>
        <Col span={12}>
          <Cselect className="full" label={"ATB"} />
        </Col>
        <Col span={12}>
          <Cselect className="full" label={"ATW"} />
        </Col>
        <Col span={12}>
          <Cselect className="full" label={"ATCD"} />
        </Col>
      </Row>
      <div className="" style={{ display: "flex", gap: 12, marginTop: 12 }}>
        <Row style={{ width: "51%" }} gutter={[12, 12]}>
          <Col style={{ fontWeight: 600 }} span={24}>
            {t("Outbound")}
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("DelayReason")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("Anchor")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={"ATD"} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={"ATWL"} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={"ATC"} />
          </Col>
        </Row>
        <Row style={{ width: "51%" }} gutter={[12, 12]}>
          <Col style={{ fontWeight: 600 }} span={24}>
            {t("GateTime")}
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("FirstGateInTime")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("LastGateInTime")} />
          </Col>
          <Col span={24}>
            <div className="" style={{ height: 36 }}></div>
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("FirstGateOutTime")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("LastGateOutTime")} />
          </Col>
        </Row>
      </div>
    </>
  );
}
