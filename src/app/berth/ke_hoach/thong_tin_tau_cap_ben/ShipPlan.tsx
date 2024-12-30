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
      console.log("res" + res);

      setRowData(res.data.data);
      console.log("API Response Data:", res.data);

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
            <Form.Item name="">
              <Cselect className="full" label={t("Journey")} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="">
              <Cselect className="full" label={t("Voyage")} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="">
              <Cselect className="full" label={t("Destination Port")} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={[12, 12]} style={{ width: "51%" }}>
          <Col style={{ fontWeight: 600 }} span={24}>
            {t("Outbound")}
          </Col>
          <Col span={24}>
            <Form.Item name="">
              <Cselect className="full" label={t("Journey")} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="">
              <Cselect className="full" label={t("Voyage")} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="">
              <Cselect className="full" label={t("Discharge Port")} />
            </Form.Item>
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
              <Form.Item name="">
                <Cselect className="full" label={t("Dock")} />
              </Form.Item>
            </Col>
            <Col style={{ position: "relative" }} span={24}>
              <div className="subinput">m</div>
              <Form.Item name="">
                <CInputLabel className="full" label={"POS"} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="">
                <Cselect className="full" label={"A/S"} />
              </Form.Item>
            </Col>
            <Col style={{ position: "relative" }} span={24}>
              <div className="subinput">Tier</div>
              <Form.Item name="">
                <CInputLabel className="full" label={"Top Tier"} />
              </Form.Item>
            </Col>
            <Col style={{ position: "relative" }} span={24}>
              <div className="subinput">m</div>
              <Form.Item name="">
                <CInputLabel className="full" label={"Bow Pos"} />
              </Form.Item>
            </Col>
          </Row>
        </div>

        <div style={{ width: "33%" }}>
          <Row gutter={[12, 12]}>
            <Col style={{ fontWeight: 600 }} span={24}>
              {t("Container Oty")}
            </Col>
            <Col span={24}>
              <Form.Item name="">
                <Cselect className="full" label={"Load"} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="">
                <Cselect className="full" label={"BB"} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="">
                <Cselect className="full" label={"Dish"} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="">
                <Cselect className="full" label={"Shift"} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="">
                <Cselect className="full" label={"T/S"} />
              </Form.Item>
            </Col>
          </Row>
        </div>

        <div style={{ width: "33%" }}>
          <Row gutter={[12, 12]}>
            <Col style={{ fontWeight: 600 }} span={24}>
              {t("Schedule")}
            </Col>
            <Col span={12}>
              <Form.Item name="">
                <Cselect className="full" label={"YOT"} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="">
                <Cselect className="full" label={"ETW"} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="">
                <Cselect className="full" label={"YCT"} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="">
                <Cselect className="full" label={"ETC"} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="">
                <Cselect className="full" label={"ICD CT"} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="">
                <Cselect className="full" label={"ETD"} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="">
                <Cselect className="full" label={"ETA"} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="">
                <Cselect className="full" label={t("Tugboat")} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="">
                <Cselect className="full" label={"ETB"} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="">
                <Cselect className="full" label={t("Agency")} />
              </Form.Item>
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
          <Form.Item name="">
            <CInputLabel label="GPCM" />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item name="">
            <CInputLabel label={t("from")} />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item name="">
            <CInputLabel label={t("to")} />
          </Form.Item>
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
