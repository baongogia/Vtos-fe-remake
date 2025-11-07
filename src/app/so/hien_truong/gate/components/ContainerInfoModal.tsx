/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useState } from "react";
import { Button, Card, Col, Form, Modal, Row, Tooltip } from "antd";
import { useTranslations } from "next-intl";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { BsSearch } from "react-icons/bs";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { getContInforGate } from "@/services/so/api";
import { showError, showSuccess } from "@/hooks/useNotification";

const ContainerInfoModal: React.FC = () => {
  const t = useTranslations("Gate");
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();
  const [containerNo, setContainerNo] = useState("");

  const formatDateTime = (iso?: string | null) => {
    if (!iso) return "";
    const d = new Date(iso);
    const dd = d.getDate().toString().padStart(2, "0");
    const mm = (d.getMonth() + 1).toString().padStart(2, "0");
    const yyyy = d.getFullYear();
    const hh = d.getHours().toString().padStart(2, "0");
    const min = d.getMinutes().toString().padStart(2, "0");
    const ss = d.getSeconds().toString().padStart(2, "0");
    return `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss}`;
  };

  const getDetailCont = useCallback(async (cntrNo: string) => {
    try {
      const response = await getContInforGate(cntrNo);
      const allInfor = response.data;
      if (!allInfor || Object.keys(allInfor).length === 0) {
        form.resetFields();
      } else {
        const s = (v: any) => (v === null || v === undefined || v === "null" ? "" : v);
        const cleanPair = (v: any) => {
          const raw = (v ?? "").toString().trim();
          if (!raw) return "";
          const parts = raw.split("/").map((p: any) => {
            const t = (p ?? "").toString().trim();
            return t.toLowerCase() === "null" ? "" : t;
          });
          const joined = parts.join("/").replace(/\/\/+/, "/");
          return joined.replace(/^\/+|\/+$/g, "");
        };
        const newData = {
          isoSztp: s(allInfor.isoSztp),
          status: s(allInfor.status),
          location: s(allInfor.yardPosition),
          direction: s(allInfor.cntrClass),
          type: s(allInfor.isLocal),
          cmStatus: s(allInfor.cmStatus),
          solution: s(allInfor.cjModeCD),
          vessel: s(allInfor.shipValue),
          voyage: s(allInfor.voy),
          dateIn: allInfor.dateIn ? formatDateTime(allInfor.dateIn) : "",
          dateOut: allInfor.dateOut ? formatDateTime(allInfor.dateOut) : "",
          shippingLine: s(allInfor.oprCD),
          weight: s(allInfor.cmdWeight),
          temperature: s(allInfor.temperature),
          sealNumber: s(allInfor.sealNo),
          oversize: s(allInfor.oog),
          hazardous: s(allInfor.dangerous),
          contCondition: s(allInfor.contCondition),
          podFpod: cleanPair(allInfor.podFpod),
          billOfLading: s(allInfor.blNo),
          cusCD: s(allInfor.cusCD),
          bookingNumber: s(allInfor.bookingNo),
          notes: s(allInfor.note),
        } as any;
        form.setFieldsValue(newData);
        showSuccess(t("containerInfoFetched"));
      }
    } catch (error) {
      form.resetFields();
      showError(t("errorFetchingContainerInfo"));
      console.error("Error fetching container info:", error);
    }
  }, [form, t]);

  return (
    <>
      <Tooltip placement="bottom" title={t("queryContainerInfo")}>
        <Button
          size="small"
          onClick={() => setOpen(true)}
          style={{
            height: 28,
            padding: "0 8px",
            fontSize: "0.75rem",
            display: "flex",
            alignItems: "center",
            gap: 4,
            background: open
              ? "linear-gradient(135deg, #007bff, #0056b3)"
              : "linear-gradient(135deg, #e8f5e8, #c8e6c9)",
            border: "1px solid #4caf50",
            color: open ? "white" : "#2e7d32",
            boxShadow: open ? "0 2px 8px rgba(0, 123, 255, 0.3)" : undefined,
            transform: open ? "scale(1.02)" : undefined,
            transition: "all 0.3s ease",
          }}
        >
          <BsSearch style={{ width: 14, height: 14, color: open ? "white" : "#388e3c" }} />
          {/* {t("queryContainerInfo")} */}
        </Button>
      </Tooltip>

      <Modal
        open={open} 
        onCancel={() => setOpen(false)}
        footer={null}
        width="95%"
        style={{ maxWidth: 800, margin: "auto" }}
        centered
      >
        <Form form={form} layout="vertical">
          <Row gutter={[12, 12]}>
            <Row gutter={[12, 12]} className="gate-search-row">
              <Col xs={24} sm={16} md={16} lg={16}>
                <CInputLabel label={t("containerList.containerPlaceholder")} onChange={(e) => setContainerNo(e.target.value)} />
              </Col>
              <Col xs={24} sm={8} md={8} lg={8}>
                <Button
                  className="btn-query"
                  onClick={() => { getDetailCont(containerNo); }}
                  style={{ padding: 17, border: "1px solid #EFB008", borderRadius: 4, fontWeight: "bold", backgroundColor: "white", textAlign: "center", color: "#EFB008", whiteSpace: "nowrap", flexShrink: 0, width: "100%", fontSize: "1rem" }}
                >
                  <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                </Button>
              </Col>
            </Row>

            <Col span={24}>
              <Card style={{ boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)" }}>
                <Row gutter={[16, 12]}>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="isoSztp" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("size")} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="cmStatus" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("status")} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="location" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("yardPosition")} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="direction" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("direction")} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="type" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("domesticForeign")} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="status" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("fullEmpty")} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="solution" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("entrySolution")} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="vessel" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("vesselTrip")} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="voyage" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("importExportTrip")} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="dateIn" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("yardEntryDate")} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="dateOut" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("yardExitDate")} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="shippingLine" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("carrier")} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="weight" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("weight")} type="number" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="temperature" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("temperature")} type="number" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="sealNumber" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("sealNumber")} type="number" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="oversize" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("overSize")} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="hazardous" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("dangerous")} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="contCondition" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("containerStatus")} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="podFpod" style={{ marginBottom: 0 }}>
                      <CInputLabel label="POD/FPOD" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="billOfLading" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("billOfLading")} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="bookingNumber" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("bookingNumber")} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item name="cusCD" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("shipper")} />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item name="notes" style={{ marginBottom: 0 }}>
                      <CInputLabel label={t("notes")} />
                    </Form.Item>
                  </Col>
                </Row>
              </Card>
            </Col>
          </Row>
        </Form>
      </Modal>
    </>
  );
};

export default ContainerInfoModal;


