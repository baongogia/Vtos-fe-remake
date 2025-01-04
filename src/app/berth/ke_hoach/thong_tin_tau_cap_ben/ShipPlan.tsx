/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CberthSelect from "@/components/basicUI/CapiSelect/BerthSelect";
import CLaneSelect from "@/components/basicUI/CapiSelect/LaneSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import CTextAreaLabel from "@/components/basicUI/CTextArea";
import { getVesselPlan } from "@/services/berth/api";
import { Col, Divider, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect } from "react";
import { toast } from "react-toastify";
import "./index.scss";

interface ShipPlanProps {
  shipKey: string;
}

const ShipPlan: React.FC<ShipPlanProps> = ({ shipKey }) => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ShipArrivalInformation");
  // const [ship, setShip] = useState<dtoShipPlan | undefined>(undefined);
  const [form] = Form.useForm();
  const fetchData = useCallback(async () => {
    try {
      const res = await getVesselPlan(shipKey);
      const data = res.data;
      form.setFieldsValue(data);
      if (data <= 0) {
        toast.warning(mes("nofind"));
      } else {
        toast.success(mes("successs"));
      }
    } catch (error) {
      console.log(error);
    }
  }, [shipKey]);

  useEffect(() => {
    if (shipKey) {
      fetchData();
    }
  }, [shipKey, fetchData]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Form
        form={form}
        name="validateOnly"
        layout="vertical"
        className="antd-form"
      >
        <div style={{ display: "flex", gap: 16 }}>
          <Row gutter={[12, 12]} style={{ width: "50%" }}>
            <Col style={{ fontWeight: 600 }} span={24}>
              {t("Inbound")}
            </Col>
            <Col span={24}>
              <Form.Item name="laneCD" style={{ margin: 0 }}>
                <CLaneSelect className="full" label={t("Journey")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="imVoy" style={{ margin: 0 }}>
                <CInputLabel label={t("Voyage")} className="full" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item style={{ margin: 0 }}>
                <CportFpodSelect
                  className="full"
                  label={t("Destination Port")}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={[12, 12]} style={{ width: "51%" }}>
            <Col style={{ fontWeight: 600 }} span={24}>
              {t("Outbound")}
            </Col>
            <Col span={24}>
              <Form.Item name="outLane" style={{ margin: 0 }}>
                <CLaneSelect className="full" label={t("Journey")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="exVoy" style={{ margin: 0 }}>
                <CInputLabel className="full" label={t("Voyage")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item style={{ margin: 0 }}>
                <CPodSelect className="full" label={t("Discharge Port")} />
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
              <Col style={{ fontWeight: 600, marginTop: 12 }} span={24}>
                {t("Container Info")}
              </Col>
              <Col span={24}>
                <Form.Item name="berthNo" style={{ margin: 0 }}>
                  <CberthSelect className="full" label={t("Dock")} />
                </Form.Item>
              </Col>
              <Col style={{ position: "relative" }} span={24}>
                <div className="subinput">m</div>
                <Form.Item name="fromPos" style={{ margin: 0 }}>
                  <CInputLabel className="full" label={"POS"} />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="alongside" style={{ margin: 0 }}>
                  <Cselect
                    className="full"
                    label={"A/S"}
                    options={[
                      { value: "P", label: "P" },
                      { value: "S", label: "S" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col style={{ position: "relative" }} span={24}>
                <div className="subinput">Tier</div>
                <Form.Item name="topTier" style={{ margin: 0 }}>
                  <CInputLabel className="full" label={"Top Tier"} />
                </Form.Item>
              </Col>
              <Col style={{ position: "relative" }} span={24}>
                <div className="subinput">m</div>
                <Form.Item name="chuaco" style={{ margin: 0 }}>
                  <CInputLabel className="full" label={"Bow Pos"} />
                </Form.Item>
              </Col>
            </Row>
          </div>

          <div style={{ width: "33%" }}>
            <Row gutter={[12, 12]}>
              <Col style={{ fontWeight: 600, marginTop: 12 }} span={24}>
                {t("Container Oty")}
              </Col>
              <Col span={24}>
                <Form.Item name="loadQty" style={{ margin: 0 }}>
                  <CInputLabel className="full" label={"Load"} />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="bbQty" style={{ margin: 0 }}>
                  <CInputLabel className="full" label={"BB"} />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="disQty" style={{ margin: 0 }}>
                  <CInputLabel className="full" label={"Dish"} />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="shiftQty" style={{ margin: 0 }}>
                  <CInputLabel className="full" label={"Shift"} />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="tsQty" style={{ margin: 0 }}>
                  <CInputLabel className="full" label={"T/S"} />
                </Form.Item>
              </Col>
            </Row>
          </div>

          <div style={{ width: "33%" }}>
            <Row gutter={[12, 12]}>
              <Col style={{ fontWeight: 600, marginTop: 12 }} span={24}>
                {t("Schedule")}
              </Col>
              <Col span={12}>
                <Form.Item name="yardOpen" style={{ margin: 0 }}>
                  <CdatePicker
                    placeholder="YOT"
                    className="full"
                    label="YOT"
                    format="YYYY-MM-DD HH:mm:ss"
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="etw" style={{ margin: 0 }}>
                  <CdatePicker
                    label="ETW"
                    placeholder="ETW"
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="yardClose" style={{ margin: 0 }}>
                  <CdatePicker
                    label="YCT"
                    className="full"
                    placeholder="YCT"
                    format="YYYY-MM-DD HH:mm:ss"
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="etc" style={{ margin: 0 }}>
                  <CdatePicker
                    label="ETC"
                    placeholder="ETC"
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="btr" style={{ margin: 0 }}>
                  <CdatePicker
                    label={"ICD CT"}
                    className="full"
                    placeholder={"ICD CT"}
                    format="YYYY-MM-DD HH:mm:ss"
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="etd" style={{ margin: 0 }}>
                  <CdatePicker
                    label="ETD"
                    placeholder="ETD"
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="eta" style={{ margin: 0 }}>
                  <CdatePicker
                    label="ETA"
                    placeholder="ETA"
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item style={{ margin: 0 }}>
                  <CInputLabel className="full" label={t("Tugboat")} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="etb" style={{ margin: 0 }}>
                  <CdatePicker
                    placeholder="ETB"
                    label="ETB"
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="agency" style={{ margin: 0 }}>
                  <Cselect className="full" label={t("Agency")} />
                </Form.Item>
              </Col>
            </Row>
          </div>
        </div>

        <Row style={{ marginTop: 12 }}>
          <Col span={24}>
            <Divider style={{ margin: 0 }} />
          </Col>
        </Row>

        <Row gutter={[12, 12]} style={{ marginTop: 12 }}>
          <Col span={8}>
            <Form.Item name="gpcm" style={{ margin: 0 }}>
              <CInputLabel label="GPCM" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="fromGpcm" style={{ margin: 0 }}>
              <CdatePicker
                placeholder={t("from")}
                format="YYYY-MM-DD HH:mm:ss"
                label={t("from")}
                style={{ width: "100%", height: "36px" }}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="toGpcm" style={{ margin: 0 }}>
              <CdatePicker
                placeholder={t("to")}
                format="YYYY-MM-DD HH:mm:ss"
                label={t("to")}
                style={{ width: "100%", height: "36px" }}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="remark" style={{ margin: 0 }}>
              <CTextAreaLabel
                style={{
                  width: "100%",
                  minHeight: 80,
                  padding: 8,
                }}
                label={t("note")}
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </div>
  );
};

export default ShipPlan;
