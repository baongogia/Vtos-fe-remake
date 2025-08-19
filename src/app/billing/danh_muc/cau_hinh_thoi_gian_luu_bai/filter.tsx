/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cselect from "@/components/basicUI/Cselect";
import InputPayer from "@/components/choosePayer";
import { Card, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import { forwardRef, useImperativeHandle, useState } from "react";
import "./index.scss";
import CdatePicker from "@/components/basicUI/CdatePicker";
interface FilterProps {
  disabled?: boolean;
}

export interface FilterRef {
  submitForm: () => void;
  getFormValues: () => any;
  validateForm: () => Promise<boolean>;
  resetForm: () => void;
}

const Filter = forwardRef<FilterRef, FilterProps>(({ disabled = false }, ref) => {
  const t = useTranslations("ThoiGianLuuBai");
  const [form] = Form.useForm();
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [payerValue, setPayerValue] = useState<string | undefined>(undefined);

  const formatTemplate = (p: {
    ptnrCode?: string | null;
    shipper?: string | null;
    isLocal?: string | null; // "N"/"X" hoặc "Noi"/"Ngoai"
    applyDate?: string | null; // DD/MM/YYYY
    expireDate?: string | null; // DD/MM/YYYY
  }) => {
    const toPart = (v?: string | null) => (v && v.trim() !== "" ? v : "*");
    return [
      toPart(p.ptnrCode),
      toPart(p.shipper),
      toPart(p.isLocal),
      toPart(p.applyDate),
      toPart(p.expireDate),
    ].join("__");
  };

  const staticItems = [
    { ptnrCode: "VLC", shipper: "*", IsLocal: "*", applyDate: "31/03/2024", expireDate: "31/03/2024" },
    { ptnrCode: "VFC", shipper: "*", IsLocal: "N", applyDate: "31/03/2024", expireDate: "31/03/2024" },
    { ptnrCode: "VSL", shipper: "*", IsLocal: "L", applyDate: "31/03/2024", expireDate: "31/03/2024" },
    { ptnrCode: "TLH", shipper: "*", IsLocal: "*", applyDate: "01/12/2023", expireDate: "30/12/2023" },
  ];

  const options = [
    { value: "", label: "-- Chọn mẫu cấu hình --" },
    ...staticItems.map((it) => {
      const val = formatTemplate(it);
      return { value: val, label: val };
    }),
  ];

  useImperativeHandle(ref, () => ({
    submitForm: () => form.submit(),
    getFormValues: () => form.getFieldsValue(),
    validateForm: async () => {
      try {
        await form.validateFields();
        return true;
      } catch {
        return false;
      }
    },
    resetForm: () => {
      form.resetFields();
      setSelectedTemplate("");
    },
  }));

  return (
    <>
      <Form form={form} layout="vertical" className="order-form" disabled={disabled}>
        <Card
          className="order-info-card"
          title="Mẫu cấu hình"
          headStyle={{
            background: "linear-gradient(to right, rgb(13, 71, 161), rgb(30, 136, 229))",
            textAlign: "center",
            textTransform: "uppercase",
            fontSize: "16px",
            fontWeight: "bold",
            color: "white",
            padding: "12px",
          }}
        >
          <Row gutter={16} className="order-form-row">
            <Col span={24}>
              <span style={{ fontSize: 13, color: "#999", display: "block", margin: "2px 0 8px" }}>
                ( Hãng KT-Shipper-Nội/Ngoại-Ngày hiệu lực-Ngày hết hạn )
              </span>
              <Form.Item name="template">
                <Cselect
                  showSearch
                  label="Chọn mẫu cấu hình"
                  options={options}
                  value={selectedTemplate}
                  onChange={(val) => {
                    const v = String(val || "");
                    setSelectedTemplate(v);
                    const parts = v.split("__");
                    const [code, shipper, isLocal, apply, expire] = [
                      parts[0] || "",
                      parts[1] || "",
                      parts[2] || "",
                      parts[3] || "",
                      parts[4] || "",
                    ];
                    form.setFieldsValue({
                      ptnrCode: code === "*" ? "" : code,
                      shipper: shipper === "*" ? "" : shipper,
                      IsLocal: isLocal === "*" ? "" : isLocal,
                      applyDate: apply === "*" ? "" : apply,
                      expireDate: expire === "*" ? "" : expire,
                    });
                  }}
                />
              </Form.Item>
              <span style={{ fontSize: 13, color: "#999", display: "block", margin: "2px 0 8px" }}>
                ( Mặc định: Tất cả [*])
              </span>
            </Col>
          </Row>
          <Row gutter={16} className="order-form-row">
            <Col span={24}>
              <Form.Item name="payerName">
                <InputPayer
                  value={payerValue}
                  disabled={disabled}
                  onClear={() => {
                    setPayerValue(undefined);
                    form.setFieldsValue({ payerName: "", payerCode: "" });
                  }}
                  onSelectPayer={(payer) => {
                    const name = payer.cusName || payer.cusCD || "";
                    setPayerValue(name);
                    form.setFieldsValue({ payerName: name, payerCode: payer.cusCD });
                  }}
                />
              </Form.Item>

            </Col>
          </Row>
          <Row gutter={16} className="order-form-row">
            <Col span={24}>
              <Form.Item name="isLocal">
                <Cselect
                  showSearch
                  label= {t("isLocal")}
                  options={[
                    { value: "L", label: t("domestic") },
                    { value: "F", label: t("foreign") },
                    { value: "*", label: "*" },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
          {/* ptnrCode */}
          <Row gutter={16} className="order-form-row">
            <Col span={24}>
              <Form.Item name="operator">
                <Cselect label={t("operator")} />
              </Form.Item>
            </Col>
          </Row>

          {/* applyDate & expireDate */}
          
          <Row gutter={16} className="order-form-row">
          <Col span={12} style={{ fontWeight: 600 }}>
            <Form.Item name="applyDate">
              <CdatePicker
                format="YYYY-MM-DD HH:mm:ss"
                style={{ width: "100%", height: 36 }}
                label="Ngày hiệu lực"
                disabled
              />
            </Form.Item>
          </Col>
          <Col span={12} style={{ fontWeight: 600 }}>
            <Form.Item name="expireDate">
              <CdatePicker
                format="YYYY-MM-DD HH:mm:ss"
                style={{ width: "100%", height: 36 }}
                label= "Ngày hết hạn"
              />
            </Form.Item>
          </Col>
          </Row>
        </Card>
      </Form>
    </>
  );
});

Filter.displayName = "Filter";
export default Filter;
