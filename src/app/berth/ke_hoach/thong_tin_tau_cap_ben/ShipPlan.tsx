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
import "./index.scss";
import { SaveOutlined } from "@ant-design/icons";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import dayjs from "dayjs";
import { FormInstance } from "antd/lib";

interface ShipPlanProps {
  shipKey: string;
  operator: string;
  formPage: FormInstance;
}

const ShipPlan: React.FC<ShipPlanProps> = ({ shipKey, operator, formPage }) => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ShipArrivalInformation");
  const [form] = Form.useForm();
  const [vesselScheduleID, setVesselScheduleID] = useState("");
  const [isFormValid, setIsFormValid] = useState(false);

  const fetchData = useCallback(
    async (shipKey: string) => {
      try {
        const res = await getVesselPlan(shipKey);
        const data = res.data;
        setVesselScheduleID(data.id);
        console.log(formPage.getFieldValue("terminalCD"));

        const formattedData = {
          ...data,
          yardOpen: data.yardOpen ? dayjs(data.yardOpen) : undefined,
          etw: data.etw ? dayjs(data.etw) : undefined,
          yardClose: data.yardClose ? dayjs(data.yardClose) : undefined,
          etc: data.etc ? dayjs(data.etc) : undefined,
          btr: data.btr ? dayjs(data.btr) : undefined,
          etd: data.etd ? dayjs(data.etd) : undefined,
          eta: data.eta ? dayjs(data.eta) : undefined,
          etb: data.etb ? dayjs(data.etb) : undefined,
          ata: data.ata ? dayjs(data.ata) : undefined,
          atw: data.atw ? dayjs(data.atw) : undefined,
          berthDate: data.berthDate ? dayjs(data.berthDate) : undefined,
          atc: data.atc ? dayjs(data.atc) : undefined,
          atd: data.atd ? dayjs(data.atd) : undefined,
          atcd: data.atcd ? dayjs(data.atcd) : undefined,
          atwl: data.atwl ? dayjs(data.atwl) : undefined,
          fromGpcm: data.fromGpcm ? dayjs(data.fromGpcm) : undefined,
          toGpcm: data.toGpcm ? dayjs(data.toGpcm) : undefined,
          topTier:
            data.topTier === null || data.topTier === "null"
              ? "0"
              : data.topTier,
          disQty:
            data.disQty === null || data.disQty === "null" ? "0" : data.disQty,
          loadQty:
            data.loadQty === null || data.loadQty === "null"
              ? "0"
              : data.loadQty,
          shiftQty:
            data.shiftQty === null || data.shiftQty === "null"
              ? "0"
              : data.shiftQty,
          bbQty:
            data.bbQty === null || data.bbQty === "null" ? "0" : data.bbQty,
          tsQty:
            data.tsQty === null || data.tsQty === "null" ? "0" : data.tsQty,
        };

        form.setFieldsValue(formattedData);
        if (data <= 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
      } catch (error) {
        console.log(error);
      }
    },
    [form, formPage, mes]
  );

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
          oprCD: operator,
          agency: formData.agency,
          topTier: formData.topTier !== "" ? formData.topTier : null,
          fromPos: formData.fromPos,
          loadQty: formData.loadQty !== "" ? formData.topTier : null,
          bbQty: formData.bbQty !== "" ? formData.topTier : null,
          disQty: formData.disQty !== "" ? formData.topTier : null,
          shiftQty: formData.shiftQty !== "" ? formData.topTier : null,
          tsQty: formData.tsQty !== "" ? formData.topTier : null,
          yardOpen: formData.yardOpen ? formData.yardOpen.toISOString() : null,
          yardClose: formData.yardClose
            ? formData.yardClose.toISOString()
            : null,
          btr: formData.btr ? formData.btr.toISOString() : null,
          eta: formData.eta ? formData.eta.toISOString() : null,
          etb: formData.etb ? formData.etb.toISOString() : null,
          etw: formData.etw ? formData.etw.toISOString() : null,
          etc: formData.etc ? formData.etc.toISOString() : null,
          ata: formData.ata ? formData.ata.toISOString() : null,
          atw: formData.atw ? formData.atw.toISOString() : null,
          berthDate: formData.berthDate
            ? formData.berthDate.toISOString()
            : null,
          atc: formData.atc ? formData.atc.toISOString() : null,
          atd: formData.atd ? formData.atd.toISOString() : null,
          atcd: formData.atcd ? formData.atcd.toISOString() : null,
          atwl: formData.atwl ? formData.atwl.toISOString() : null,
          etd: formData.etd ? formData.etd.toISOString() : null,
          pilotOff: formData.pilotOff,
          pilotOn: formData.pilotOn,
          gpcm: formData.gpcm,
          fromGpcm: formData.fromGpcm ? formData.fromGpcm.toISOString() : null,
          toGpcm: formData.toGpcm ? formData.toGpcm.toISOString() : null,
          remark: formData.remark,
          terminalCD: formPage.getFieldValue
            ? formPage.getFieldValue("terminalCD")
            : undefined,
        });

        await showSuccess(mes("success.updateInfor"));
      } else {
        showError(mes("error.undefineUpdateID"));
      }
    } catch (error: any) {
      showError(
        mes("error.updateInfor") + (error.response?.data || error.message)
      );
    }
  };

  const handleFormChange = () => {
    const hasErrors = form.getFieldsError().some(({ errors }) => errors.length);
    const isTouched = form.isFieldsTouched(false);
    setIsFormValid(!hasErrors && isTouched);
  };

  const numberValidator = (_: any, value: any) => {
    if (value === undefined || value === null || value === "")
      return Promise.resolve();
    const num = Number(value);
    return Number.isFinite(num)
      ? Promise.resolve()
      : Promise.reject(new Error(t("mustNumber")));
  };

  useEffect(() => {
    if (shipKey) {
      fetchData(shipKey);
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
              <Form.Item
                name="imVoy"
                style={{ margin: 0 }}
                rules={[{ required: true, message: t("pleaseEnterImVoy") }]}
              >
                <CInputLabel
                  label={
                    <>
                      {t("imVoy")}
                      <span style={{ color: "red", marginLeft: "4px" }}>*</span>
                    </>
                  }
                  className="full"
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="" style={{ margin: 0 }}>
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
              <Form.Item
                name="exVoy"
                style={{ margin: 0 }}
                rules={[{ required: true, message: t("pleaseEnterExVoy") }]}
              >
                <CInputLabel
                  className="full"
                  label={
                    <>
                      {t("exVoy")}
                      <span style={{ color: "red", marginLeft: "4px" }}>*</span>
                    </>
                  }
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="" style={{ margin: 0 }}>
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
                <Form.Item
                  name="topTier"
                  style={{ margin: 0 }}
                  rules={[{ validator: numberValidator }]}
                >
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
                <Form.Item
                  name="loadQty"
                  style={{ margin: 0 }}
                  rules={[{ validator: numberValidator }]}
                >
                  <CInputLabel className="full" label={"Load"} />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item
                  name="bbQty"
                  style={{ margin: 0 }}
                  rules={[{ validator: numberValidator }]}
                >
                  <CInputLabel className="full" label={"BB"} />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item
                  name="disQty"
                  style={{ margin: 0 }}
                  rules={[{ validator: numberValidator }]}
                >
                  <CInputLabel className="full" label={"Dish"} />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item
                  name="shiftQty"
                  style={{ margin: 0 }}
                  rules={[{ validator: numberValidator }]}
                >
                  <CInputLabel className="full" label={"Shift"} />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item
                  name="tsQty"
                  style={{ margin: 0 }}
                  rules={[{ validator: numberValidator }]}
                >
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
                    className="full"
                    label="YOT"
                    format="YYYY-MM-DD HH:mm:ss"
                    showTime
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="etw" style={{ margin: 0 }}>
                  <CdatePicker
                    label="ETW"
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: "36px" }}
                    showTime
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="yardClose" style={{ margin: 0 }}>
                  <CdatePicker
                    label="YCT"
                    className="full"
                    format="YYYY-MM-DD HH:mm:ss"
                    showTime
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="etc" style={{ margin: 0 }}>
                  <CdatePicker
                    label="ETC"
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: "36px" }}
                    showTime
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="btr" style={{ margin: 0 }}>
                  <CdatePicker
                    label={"ICD CT"}
                    className="full"
                    format="YYYY-MM-DD HH:mm:ss"
                    showTime
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="etd" style={{ margin: 0 }}>
                  <CdatePicker
                    label="ETD"
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: "36px" }}
                    showTime
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="eta" style={{ margin: 0 }}>
                  <CdatePicker
                    label="ETA"
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: "36px" }}
                    showTime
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
                    label="ETB"
                    format="YYYY-MM-DD HH:mm:ss"
                    style={{ width: "100%", height: "36px" }}
                    showTime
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
                format="YYYY-MM-DD HH:mm:ss"
                label={t("from")}
                style={{ width: "100%", height: "36px" }}
                showTime
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="toGpcm" style={{ margin: 0 }}>
              <CdatePicker
                format="YYYY-MM-DD HH:mm:ss"
                label={t("to")}
                style={{ width: "100%", height: "36px" }}
                showTime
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
            style={{
              border: "1px solid #106754",
              backgroundColor: "#ffffff",
              color: "#106754",
            }}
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
