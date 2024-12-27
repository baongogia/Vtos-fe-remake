/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import { Col, Divider, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import "./index.scss";
import React, { useEffect, useState } from "react";
import { getVesselPlan } from "@/services/berth/api";
import { toast } from "react-toastify";

interface ShipPlanProps {
  shipKey: string;
}

const ShipPlan: React.FC<ShipPlanProps> = ({ shipKey }) => {
  const t = useTranslations("ShipArrivalInformation");
  const [rowData, setRowData] = useState<any>([]);
  console.log(rowData);

  const [form] = Form.useForm();
  console.log(form);

  const fetchData = async () => {
    try {
      const res = await getVesselPlan(shipKey);
      console.log(res);

      setRowData(res.data.data);
    } catch (error: any) {
      toast.error("Failed to fetch sequence", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", gap: 16 }}>
        <Row gutter={[12, 12]} style={{ width: "50%" }}>
          <Col style={{ fontWeight: 600 }} span={24}>
            {t("Inbound")}
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("Journey")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("Voyage")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("Destination Port")} />
          </Col>
        </Row>

        <Row gutter={[12, 12]} style={{ width: "51%" }}>
          <Col style={{ fontWeight: 600 }} span={24}>
            {t("Outbound")}
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("Journey")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("Voyage")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("Discharge Port")} />
          </Col>
        </Row>
      </div>

      <div
        style={{
          display: "flex",
          gap: 12,
        }}
      >
        <div style={{ width: "33%" }}>
          <Row gutter={[12, 12]}>
            <Col style={{ fontWeight: 600 }} span={24}>
              {t("Container Info")}
            </Col>
            <Col span={24}>
              <Cselect className="full" label={t("Dock")} />
            </Col>
            <Col style={{ position: "relative" }} span={24}>
              <div className="subinput">m</div>
              <CInputLabel className="full" label={"POS"} />
            </Col>
            <Col span={24}>
              <Cselect className="full" label={"A/S"} />
            </Col>
            <Col style={{ position: "relative" }} span={24}>
              <div className="subinput">Tier</div>
              <CInputLabel className="full" label={"Top Tier"} />
            </Col>
            <Col style={{ position: "relative" }} span={24}>
              <div className="subinput">m</div>
              <CInputLabel className="full" label={"Bow Pos"} />
            </Col>
          </Row>
        </div>

        <div style={{ width: "33%" }}>
          <Row gutter={[12, 12]}>
            <Col style={{ fontWeight: 600 }} span={24}>
              {t("Container Oty")}
            </Col>
            <Col span={24}>
              <Cselect className="full" label={"Load"} />
            </Col>
            <Col span={24}>
              <Cselect className="full" label={"BB"} />
            </Col>
            <Col span={24}>
              <Cselect className="full" label={"Dish"} />
            </Col>
            <Col span={24}>
              <Cselect className="full" label={"Shift"} />
            </Col>
            <Col span={24}>
              <Cselect className="full" label={"T/S"} />
            </Col>
          </Row>
        </div>

        <div style={{ width: "33%" }}>
          <Row gutter={[12, 12]}>
            <Col style={{ fontWeight: 600 }} span={24}>
              {t("Schedule")}
            </Col>
            <Col span={12}>
              <Cselect className="full" label={"YOT"} />
            </Col>
            <Col span={12}>
              <Cselect className="full" label={"ETW"} />
            </Col>
            <Col span={12}>
              <Cselect className="full" label={"YCT"} />
            </Col>
            <Col span={12}>
              <Cselect className="full" label={"ETC"} />
            </Col>
            <Col span={12}>
              <Cselect className="full" label={"ICD CT"} />
            </Col>
            <Col span={12}>
              <Cselect className="full" label={"ETD"} />
            </Col>
            <Col span={12}>
              <Cselect className="full" label={"ETA"} />
            </Col>
            <Col span={12}>
              <Cselect className="full" label={t("Tugboat")} />
            </Col>
            <Col span={12}>
              <Cselect className="full" label={"ETB"} />
            </Col>
            <Col span={12}>
              <Cselect className="full" label={t("Agency")} />
            </Col>
          </Row>
        </div>
      </div>

      <Row>
        <Col span={24}>
          <Divider style={{ margin: 0 }} />
        </Col>
      </Row>

      <Row gutter={[12, 12]}>
        <Col span={8}>
          <CInputLabel label="GPCM" />
        </Col>
        <Col span={8}>
          <CInputLabel label={t("from")} />
        </Col>
        <Col span={8}>
          <CInputLabel label={t("to")} />
        </Col>
        <Col span={24}>
          <textarea
            style={{
              width: "100%",
              minHeight: 200,
              padding: 8,
            }}
            placeholder={t("note")}
          />
        </Col>
      </Row>
    </div>
  );
};

export default ShipPlan;
