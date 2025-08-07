/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import InputPayer from "@/components/choosePayer";
import InputShip from "@/components/chooseShip";
import InputBarge from "@/components/chooseBarge";
import {
  FileTextOutlined,
  HomeOutlined,
} from "@ant-design/icons";
import { Card, Col, Form, Row } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import type { CheckboxChangeEvent } from "antd/es/checkbox";

interface FilterProps {
  setSelectedShipKey: (key: string) => void;
}

export default function Filter({ setSelectedShipKey }: FilterProps) {
  const t = useTranslations("UnloadCont");
  const [form] = Form.useForm();
  const [payerName, setPayerName] = useState("");
  const [showBargeInput, setShowBargeInput] = useState(false);
  const [bargeName, setBargeName] = useState("");
  
  const methodOptions = [
    { value: "HA_BAI_XUAT_TAU", label: t("methodOptions.unloadYard") },
    { value: "HA_TRUC_TIEP", label: t("methodOptions.directUnload") },
    { value: "HA_BAI_KHAC", label: t("methodOptions.otherYard") },
  ];

  const paymentMethodOptions = [
    { value: "THU_NGAY", label: t("paymentMethodOptions.collectImmediately") },
    { value: "TRA_SAU", label: t("paymentMethodOptions.payLater") },
  ];

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
    setSelectedShipKey(selectedShip.shipKey);
  };

  const handleSelectPayer = (payer: any) => {
    form.setFieldsValue({ 
      paymentObject: payer?.code,
      paymentObjectName: payer?.name,
      address: payer?.address
    });
    setPayerName(payer?.name || "");
  };

  const handleSelectBarge = (barge: any) => {
    form.setFieldsValue({ 
      bargeCode: barge?.code,
      bargeName: barge?.name,
      bargeYear: barge?.year,
      bargeTrip: barge?.trip
    });
    setBargeName(barge?.name || "");
  };

  const handleBargeCheckboxChange = (e: CheckboxChangeEvent) => {
    const checked = e.target.checked;
    setShowBargeInput(checked);
    if (!checked) {
      // Reset barge data when uncheck
      form.setFieldsValue({ 
        bargeCode: "",
        bargeName: "",
        bargeYear: "",
        bargeTrip: ""
      });
      setBargeName("");
    }
  };

  return (
    <Card className="order-info-card" title={t("orderInfo")}>
      <Form form={form} layout="vertical" className="order-form">
        {/* Row 1 */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6} lg={6}>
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
          <Col xs={24} sm={12} md={6} lg={6}>
            <Form.Item name="shipKey" required>
              <InputShip
                style={{ width: "100%", height: 36 }}
                onSelectShip={handleSelectShip}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6} lg={6}>
            <Form.Item name="attachService" valuePropName="checked">
              <CcheckBox>{t("attachService")}</CcheckBox>
            </Form.Item>
          </Col>
        </Row>

        {/* Row 2 */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6} lg={6}>
            <Form.Item name="method">
              <Cselect
                options={methodOptions}
                label={t("method")}
                defaultValue="HA_BAI_XUAT_TAU"
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6} lg={6}>
            <Form.Item name="shipper" required>
              <CInputLabel label={t("shipper")} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={12} lg={12}>
            <div className="representative-section">
              <Row gutter={[8, 8]}>
                <Col xs={24} sm={8} md={8} lg={8}>
                  <Form.Item name="idPhone">
                    <CInputLabel label={t("idPhone")} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={8} md={8} lg={8}>
                  <Form.Item name="representativeName">
                    <CInputLabel label={t("representativeName")} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={8} md={8} lg={8}>
                  <Form.Item name="email">
                    <CInputLabel label={t("email")} />
                  </Form.Item>
                </Col>
              </Row>
            </div>
          </Col>
        </Row>

        {/* Row 3 */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={12} lg={12}>
            <Form.Item name="note">
              <CInputLabel label={t("note")} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={12} lg={12}>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={6} lg={6}>
                <Form.Item name="barge" valuePropName="checked">
                  <CcheckBox onChange={handleBargeCheckboxChange}>{t("barge")}</CcheckBox>
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} md={18} lg={18}>
                <Form.Item name="bargeCode">
                  <InputBarge onSelectBarge={handleSelectBarge} value={bargeName} disabled={!showBargeInput} />
                </Form.Item>
              </Col>
            </Row>
          </Col>
        </Row>

        {/* Row 4 */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6} lg={6}>
            <Form.Item name="paymentObject">
              <InputPayer onSelectPayer={handleSelectPayer} value={payerName} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6} lg={6}>
            <div className="info-text-container">
              <FileTextOutlined style={{ color: "#1890ff" }} />
              <span>{t("paymentObjectName")}</span>
            </div>
          </Col>
          <Col xs={24} sm={12} md={6} lg={6}>
            <Form.Item name="paymentMethod" required>
              <Cselect
                options={paymentMethodOptions}
                defaultValue="THU_NGAY"
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6} lg={6}>
            <div className="info-text-container">
              <HomeOutlined style={{ color: "#1890ff" }} />
              <span>{t("address")}</span>
            </div>
          </Col>
        </Row>
      </Form>
    </Card>
  );
}
