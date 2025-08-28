/* eslint-disable @typescript-eslint/no-explicit-any */
import Cselect from "@/components/basicUI/Cselect";
import { getVesselPlan, updateShipPlan } from "@/services/berth/api";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";
import { SaveOutlined } from "@ant-design/icons";
import CdatePicker from "@/components/basicUI/CdatePicker";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import dayjs from "dayjs";

interface DockPlanProps {
  shipKey: string;
  operator: string;
}

// export default function DockPlan() {
const DockPlan: React.FC<DockPlanProps> = ({ shipKey, operator }) => {
  const t = useTranslations("ShipArrivalInformation");
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [vesselScheduleID, setVesselScheduleID] = useState("");
  // const [oprCD, setOprCD] = useState("");
  const [imVoy, setImVoy] = useState("");
  const [exVoy, setExVoy] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const res = await getVesselPlan(shipKey);
      const data = res.data;
      setVesselScheduleID(data.id);
      // setOprCD(data.oprCD);
      setImVoy(data.imVoy);
      setExVoy(data.exVoy);
      const formattedData = {
        ...data,
        ata: data.ata ? dayjs(data.ata) : undefined,
        berthDate: data.berthDate ? dayjs(data.berthDate) : undefined,
        atw: data.atw ? dayjs(data.atw) : undefined,
        atcd: data.atcd ? dayjs(data.atcd) : undefined,
        topTier: data.topTier === null || data.topTier === "null" ? "0" : data.topTier,
        disQty: data.disQty === null || data.disQty === "null" ? "0" : data.disQty,
        loadQty: data.loadQty === null || data.loadQty === "null" ? "0" : data.loadQty,
        shiftQty: data.shiftQty === null || data.shiftQty === "null" ? "0" : data.shiftQty,
        bbQty: data.bbQty === null || data.bbQty === "null" ? "0" : data.bbQty,
        tsQty: data.tsQty === null || data.tsQty === "null" ? "0" : data.tsQty,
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
  }, [shipKey]);

  const handleSave = async () => {
    try {
      const formData = form.getFieldsValue();
      // const vermassId = vermassID;
      // const cntrDetailId = cntrDetailID;
      if (vesselScheduleID) {
        await updateShipPlan(vesselScheduleID, {
          ...formData,
          imVoy: imVoy,
          exVoy: exVoy,
          laneCD: formData.laneCD,
          outLane: formData.outLane,
          berthNo: formData.berthNo,
          alongside: formData.alongside,
          oprCD: operator,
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

  // const handleFormChange = () => {
  //   const hasErrors = form.getFieldsError().some(({ errors }) => errors.length);
  //   const isTouched = form.isFieldsTouched(false);
  //   setIsFormValid(!hasErrors && isTouched);
  // };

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
      // onValuesChange={handleFormChange}
      >
        <Row gutter={[12, 12]}>
          <Col style={{ fontWeight: 600 }} span={24}>
            {t("Inbound")}
          </Col>
          <Col span={12}>
            <Form.Item name="" style={{ margin: 0 }}>
              <Cselect className="full" label={t("DelayReason")} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="" style={{ margin: 0 }}>
              <Cselect className="full" label={t("Anchor")} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="ata" style={{ margin: 0 }}>
              <CdatePicker
                className="full"
                format="YYYY-MM-DD HH:mm:ss"
                label={"ATA"}
                showTime
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="berthDate" style={{ margin: 0 }}>
              <CdatePicker
                className="full"
                format="YYYY-MM-DD HH:mm:ss"
                label={"ATB"}
                showTime
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="atw" style={{ margin: 0 }}>
              <CdatePicker
                className="full"
                format="YYYY-MM-DD HH:mm:ss"
                label={"ATW"}
                showTime
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="atcd" style={{ margin: 0 }}>
              <CdatePicker
                className="full"
                format="YYYY-MM-DD HH:mm:ss"
                label={"ATCD"}
                showTime
              />
            </Form.Item>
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
              <Form.Item name="atd" style={{ margin: 0 }}>
                <CdatePicker
                  className="full"
                  format="YYYY-MM-DD HH:mm:ss"
                  label={"ATD"}
                  showTime
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="atwl" style={{ margin: 0 }}>
                <CdatePicker
                  className="full"
                  format="YYYY-MM-DD HH:mm:ss"
                  label={"ATWL"}
                  showTime
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="atc" style={{ margin: 0 }}>
                <CdatePicker
                  className="full"
                  format="YYYY-MM-DD HH:mm:ss"
                  label={"ATC"}
                  showTime
                />
              </Form.Item>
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
        <div className="antd-form__save">
          <Button
            onClick={handleSave}
            htmlType="submit"
          // disabled={!isFormValid}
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
}
export default DockPlan;