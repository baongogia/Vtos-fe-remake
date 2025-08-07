/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CdatePicker from "@/components/basicUI/CdatePicker";
import { Card, Col, Form, Row } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";

export default function Filter() {
  const t = useTranslations("UnloadCont");
  const [form] = Form.useForm();

  // const methodOptions = [
  //   { value: "HA_BAI_XUAT_TAU", label: t("methodOptions.unloadYard") },
  //   { value: "HA_TRUC_TIEP", label: t("methodOptions.directUnload") },
  //   { value: "HA_BAI_KHAC", label: t("methodOptions.otherYard") },
  // ];

  // const paymentMethodOptions = [
  //   { value: "THU_NGAY", label: t("paymentMethodOptions.collectImmediately") },
  //   { value: "TRA_SAU", label: t("paymentMethodOptions.payLater") },
  // ];

  return (
    <Card className="order-info-card" title={t("orderInfo")}>
      <Form form={form} layout="vertical" className="order-form">
        {/* Layout */}
        <Row gutter={[16, 16]}>
          {/* Col 1 */}
          <Col span={8}>
            <Row>
              <Col span={24}>
                <Form.Item name="orderDate">
                  <CdatePicker
                    label={t("orderDate")}
                    style={{ width: "100%", height: 36 }}
                    defaultValue={dayjs("2025-08-01 11:29:12")}
                    showTime
                    format="DD/MM/YYYY HH:mm:ss"
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="orderDate">
                  <CdatePicker
                    label={t("orderDate")}
                    style={{ width: "100%", height: 36 }}
                    defaultValue={dayjs("2025-08-01 11:29:12")}
                    showTime
                    format="DD/MM/YYYY HH:mm:ss"
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="orderDate">
                  <CdatePicker
                    label={t("orderDate")}
                    style={{ width: "100%", height: 36 }}
                    defaultValue={dayjs("2025-08-01 11:29:12")}
                    showTime
                    format="DD/MM/YYYY HH:mm:ss"
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="orderDate">
                  <CdatePicker
                    label={t("orderDate")}
                    style={{ width: "100%", height: 36 }}
                    defaultValue={dayjs("2025-08-01 11:29:12")}
                    showTime
                    format="DD/MM/YYYY HH:mm:ss"
                  />
                </Form.Item>
              </Col>
            </Row>
          </Col>
          <Col span={8}>
            {/* Col 2 */}
            <Row gutter={[16, 16]}></Row>
          </Col>
          <Col span={8}>
            {/* Col 3 */}
            <Row gutter={[16, 16]}></Row>
          </Col>
        </Row>
      </Form>
    </Card>
  );
}
