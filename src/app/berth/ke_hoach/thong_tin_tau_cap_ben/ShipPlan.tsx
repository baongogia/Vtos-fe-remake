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
import { getVesselPlan, updateShipPlan } from "@/services/berth/api";
import { Button, Col, Divider, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import "./index.scss";
import { SaveOutlined } from "@ant-design/icons";

interface ShipPlanProps {
  shipKey: string;
}

const ShipPlan: React.FC<ShipPlanProps> = ({ shipKey }) => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ShipArrivalInformation");
  const [form] = Form.useForm();
  const [vesselScheduleID, setVesselScheduleID] = useState("");
  const [oprCD, setOprCD] = useState("");
  const [isFormValid, setIsFormValid] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await getVesselPlan(shipKey);
      const data = res.data;
      setVesselScheduleID(data.id);
      setOprCD(data.oprCD);
      console.log("id " + vesselScheduleID + "-" + "oprCD " + oprCD);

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

  const handleSave = async () => {
    try {
      const formData = form.getFieldsValue();
      // const vermassId = vermassID;
      // const cntrDetailId = cntrDetailID;
      if (vesselScheduleID) {
        await updateShipPlan(vesselScheduleID, {
          ...formData,
          imVoy: formData.imVoy,
          exVoy: formData.exVoy,
          laneCD: formData.laneCD,
          outLane: formData.outLane,
          berthNo: formData.berthNo,
          alongside: formData.alongside,
          oprCD: oprCD,
          agency: formData.agency,
          topTier: formData.topTier,
          fromPos: formData.fromPos,
          loadQty: formData.loadQty,
          bbQty: formData.bbQty,
          disQty: formData.disQty,
          shiftQty: formData.shiftQty,
          tsQty: formData.tsQty,
          yardOpen: formData.yardOpen,
          yardClose: formData.yardClose,
          btr: formData.btr,
          eta: formData.eta,
          etb: formData.etb,
          etw: formData.etw,
          etc: formData.etc,
          ata: formData.ata,
          atw: formData.atw,
          berthDate: formData.berthDate,
          atc: formData.atc,
          atd: formData.atd,
          atcd: formData.atcd,
          atwl: formData.atwl,
          etd: formData.etd,
          pilotOff: formData.pilotOff,
          pilotOn: formData.pilotOn,
          gpcm: formData.gpcm,
          fromGpcm: formData.fromGpcm,
          toGpcm: formData.toGpcm,
          remark: formData.remark,
          terminalCD: formData.terminalCD,
        });

        await toast.success(mes("success.updateInfor"));
      } else {
        toast.error(mes("error.undefineUpdateID"));
      }
    } catch (error: any) {
      toast.error(
        mes("error.updateInfor") + (error.response?.data || error.message)
      );
    }
  };

  const handleFormChange = () => {
    const hasErrors = form.getFieldsError().some(({ errors }) => errors.length);
    const isTouched = form.isFieldsTouched(false);
    setIsFormValid(!hasErrors && isTouched);
  };

  useEffect(() => {
    if (shipKey) {
      fetchData();
    }
  }, [shipKey, fetchData]);

  return (
    <div 
    className="shipArrivalInformation_area" 
    style={{ display: "flex", flexDirection: "column", gap: 16 }}
    >
      <Form
        form={form}
        name="validateOnly"
        layout="vertical"
        className="antd-form"
        onValuesChange={handleFormChange}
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
        <div className="antd-form__save">
          <Button
            // className="!border-none !w-[103px] !h[40px] !text-white !font-semibold !text-lg"
            onClick={handleSave}
            htmlType="submit"
            disabled={!isFormValid}
          >
            <span>
              <SaveOutlined />
            </span>
            {t("save")}
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default ShipPlan;
