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
import { dtoShipPlan } from "@/model/berth/ke_hoach/thong-tin-tau-cap-ben/shipPlan";
import CdatePicker from "@/components/basicUI/CdatePicker";

interface CraneAssignmentProps {
  shipKey: string;
}

export default function ShipPlan({ shipKey }: CraneAssignmentProps) {
  const t = useTranslations("ShipArrivalInformation");
  const mes = useTranslations("HandleNotion");
  const [ship, setShip] = useState<dtoShipPlan | undefined>();
  const [form] = Form.useForm();

  const fetchData = async (shipKey: string) => {
    try {
      const res = await getVesselPlan(shipKey);
      // const data = res.data.data;
      // setShip(data);
      // form.setFieldsValue(data[0]); // Chỉ set giá trị đầu tiên nếu có
      console.log("API Response Data:", res.data);

      if (res.data) {
        const data = res.data;
        if (!Array.isArray(data)) {
          const formattedShip = {
            imVoy: data?.imVoy,
            exVoy: data?.exVoy,
            topTier: data?.topTier,
            fromPos: data?.fromPos,
            loadQty: data?.loadQty,
            bbQty: data?.bbQty,
            disQty: data?.disQty,
            shiftQty: data?.shiftQty,
            tsQty: data?.tsQty,
            yardOpen: data?.yardOpen,
            yardClose: data?.yardOpen,
            btr: data?.btr,
            eta: data?.eta,
            etb: data?.etb,
            etw: data?.etw,
            etc: data?.etc,
            ata: data?.ata,
            atw: data?.atw,
            berthDate: data?.berthDate,
            atc: data?.atc,
            atd: data?.atd,
            atcd: data?.atcd,
            atwl: data?.atwl,
            etd: data?.etd,
            pilotOn: data?.pilotOn,
            pilotOff: data?.pilotOff,
          };
          setShip(formattedShip);
          form.setFieldsValue(formattedShip);
        } else {
          toast.error(mes("error.undefineCtn"));
        }
      } else {
        toast.error(mes("error.serverInfor"));
      }
    } catch (error: any) {
      toast.error("Failed to fetch sequence", error);
    }
  };

  useEffect(() => {
      if (shipKey) {
        fetchData(shipKey); // Trigger data fetch when shipKey changes
      }
    }, [shipKey]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Form
        form={form}
        name="validateOnly"
        layout="vertical"
        className="antd-form"
      >
          {(ship ? [ship] : [{}]).slice(0, 1).map((item, index) => (
            <>
              <div style={{ display: "flex", gap: 16 }}>
                <Row gutter={[12, 12]} style={{ width: "50%" }} key={index}>
                  <Col style={{ fontWeight: 600 }} span={24}>
                    {t("Inbound")}
                  </Col>
                  <Col span={24}>
                    <Form.Item name="">
                      <Cselect className="full" label={t("Journey")} />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item name="imVoy">
                      <CInputLabel label={t("Voyage")} className="full"/>
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item name="">
                      <Cselect className="full" label={t("Destination Port")} />
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={[12, 12]} style={{ width: "51%" }} key={index}>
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
                  <Row gutter={[12, 12]} key={index}>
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
                  <Row gutter={[12, 12]} key={index}>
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
                  <Row gutter={[12, 12]} key={index}>
                    <Col style={{ fontWeight: 600 }} span={24}>
                      {t("Schedule")}
                    </Col>
                    <Col span={12}>
                      <Form.Item name="">
                        <Cselect className="full" label={"YOT"} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="etw">
                        <CdatePicker
                          label="ETW"
                          // showTime
                          format="YYYY-MM-DD HH:mm:ss"
                          // defaultValue={dayjs()}
                          style={{ width: "100%", height: "36px" }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="">
                        <Cselect className="full" label={"YCT"} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="etc">
                        <CdatePicker
                          label="ETC"
                          // showTime
                          format="YYYY-MM-DD HH:mm:ss"
                          // defaultValue={dayjs()}
                          style={{ width: "100%", height: "36px" }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="">
                        <Cselect className="full" label={"ICD CT"} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="etd">
                        <CdatePicker
                          label="ETD"
                          // showTime
                          format="YYYY-MM-DD HH:mm:ss"
                          // defaultValue={dayjs()}
                          style={{ width: "100%", height: "36px" }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="eta">
                        <CdatePicker
                          label="ETA"
                          // showTime
                          format="YYYY-MM-DD HH:mm:ss"
                          // defaultValue={dayjs()}
                          style={{ width: "100%", height: "36px" }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="">
                        <Cselect className="full" label={t("Tugboat")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="etb">
                        <CdatePicker
                          label="ETB"
                          // showTime
                          format="YYYY-MM-DD HH:mm:ss"
                          // defaultValue={dayjs()}
                          style={{ width: "100%", height: "36px" }}
                        />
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

              <Row gutter={[12, 12]} key={index}>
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
            </>
          )
        )}
      </Form>
    </div>
  );
};