/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import InputPayer from "@/components/choosePayer";
import InputShip from "@/components/chooseShip";
import InputBarge from "@/components/chooseBarge";
import AttachedServicesGrid from "@/components/AttachedServicesGrid";
import {
  FileTextOutlined,
  HomeOutlined,
} from "@ant-design/icons";
import { Card, Col, Form, Row } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, { useState, useImperativeHandle, forwardRef } from "react";
import type { CheckboxChangeEvent } from "antd/es/checkbox";

interface FilterProps {
  setSelectedShipKey: (key: string) => void;
}

// Add ref type
export interface FilterRef {
  submitForm: () => void;
  getFormValues: () => any;
  validateForm: () => Promise<boolean>;
}

const Filter = forwardRef<FilterRef, FilterProps>(({ setSelectedShipKey }, ref) => {
  const t = useTranslations("UnloadCont");
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [payerName, setPayerName] = useState("");
  const [payerAddress, setPayerAddress] = useState("");
  const [showBargeInput, setShowBargeInput] = useState(false);
  const [showAttachedServices, setShowAttachedServices] = useState(false);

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
    setPayerAddress(payer?.address || "");
  };

  const handleClearPayer = () => {
    form.setFieldsValue({ 
      paymentObject: "",
      paymentObjectName: "",
      address: ""
    });
    setPayerName("");
    setPayerAddress("");
  };

  const handleSelectBarge = (barge: any) => {
    const info = barge?.name ? `${barge?.code}/${barge?.year}/${barge?.trip}` : "";
    form.setFieldsValue({
      bargeInfo: info,
      bargeCode: barge?.code,
      bargeName: barge?.name,
      bargeYear: barge?.year,
      bargeTrip: barge?.trip,
    });
  };

  const handleBargeCheckboxChange = (e: CheckboxChangeEvent) => {
    const checked = e.target.checked;
    setShowBargeInput(checked);
    if (!checked) {
      // Reset barge data when uncheck
      form.setFieldsValue({
        bargeInfo: "",
        bargeCode: "",
        bargeName: "",
        bargeYear: "",
        bargeTrip: ""
      });
    }
  };

  const handleAttachedServiceChange = (e: CheckboxChangeEvent) => {
    const checked = e.target.checked;
    setShowAttachedServices(checked);
  };

  const displayPayerName = payerName?.trim() ? payerName : `${t("paymentObjectName")}`;
  const displayPayerAddress = payerAddress?.trim() ? payerAddress : `${t("address")}`;

  // Expose form methods through ref
  useImperativeHandle(ref, () => ({
    submitForm: () => {
      form.submit();
    },
    getFormValues: () => {
      return form.getFieldsValue();
    },
    validateForm: async () => {
      try {
        await form.validateFields();
        return true;
      } catch (error: any) {
        console.log("Form validation error:", error);
        return false;
      }
    },
  }));

  return (
    <>
      <Form form={form} layout="vertical" className="order-form">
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
                        <Form.Item 
                          name="shipKey" 
                          rules={[{ required: true, message: mes("warning.selectShipFirst") }]}
                        >
                          <InputShip
                            style={{ width: "100%", height: 36 }}
                            onSelectShip={handleSelectShip}
                          />
                        </Form.Item>
                      </Col>
          <Col xs={24} sm={12} md={6} lg={6}>
            <Form.Item name="attachService" valuePropName="checked">
              <CcheckBox onChange={handleAttachedServiceChange}>{t("attachService")}</CcheckBox>
            </Form.Item>
          </Col>
        </Row>
                  {showAttachedServices ? (
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={12} lg={12}>
                <div 
                  style={{
                    transition: 'all 0.3s ease-in-out',
                    transform: showAttachedServices ? 'translateX(0)' : 'translateX(-100%)',
                    opacity: showAttachedServices ? 1 : 0
                  }}
                >
                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12} md={12} lg={12}>
                      <Form.Item name="method">
                        <Cselect
                          options={methodOptions}
                          label={t("method")}
                          defaultValue="HA_BAI_XUAT_TAU"
                        />
                      </Form.Item>
                    </Col>
                                                  <Col xs={24} sm={12} md={12} lg={12}>
                                <Form.Item 
                                  name="shipper" 
                                  rules={[{ required: true, message: t("Filter.shipperRequired") }]}
                                >
                                  <CInputLabel label={t("shipper")} />
                                </Form.Item>
                              </Col>
                  </Row>
                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12} md={12} lg={12}>
                      <Form.Item name="idPhone">
                        <CInputLabel label={t("idPhone")} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={12} lg={12}>
                      <Form.Item name="representativeName">
                        <CInputLabel label={t("representativeName")} />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12} md={12} lg={12}>
                      <Form.Item name="email">
                        <CInputLabel label={t("email")} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={12} lg={12}>
                      <Form.Item name="note">
                        <CInputLabel label={t("note")} />
                      </Form.Item>
                    </Col>
                  </Row>
                </div>
                              <Row gutter={[16, 16]} style={{ marginBottom: 0 }}>
                  <Col xs={24} sm={12} md={6} lg={6}>
                    <Form.Item name="barge" valuePropName="checked" style={{ marginBottom: 8 }}>
                      <CcheckBox onChange={handleBargeCheckboxChange}>{t("barge")}</CcheckBox>
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={18} lg={18}>
                    <Form.Item name="bargeInfo" style={{ marginBottom: 8 }}>
                      <InputBarge onSelectBarge={handleSelectBarge} disabled={!showBargeInput} />
                    </Form.Item>
                  </Col>
                </Row>
              <Card
                style={{
                  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                  borderRadius: 8,
                  marginTop: 12,
                }}
              >
                <Row gutter={16}>
                  <Col xs={24} sm={24} md={24} lg={24}>
                    <Form.Item
                      name="paymentObject"
                      rules={[
                        { required: true, message: t("Filter.paymentObjectRequired") },
                      ]}
                    >
                      <InputPayer
                        onSelectPayer={handleSelectPayer}
                        onClear={handleClearPayer}
                        value={payerName}
                      />
                    </Form.Item>
                    <Form.Item name="paymentMethod" required>
                      <Cselect
                        label={t("paymentMethod")}
                        options={paymentMethodOptions}
                        defaultValue="THU_NGAY"
                      />
                    </Form.Item>
                    <Form.Item>
                      <div
                        className="info-text-container"
                        style={{
                          minHeight: 36,
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        <FileTextOutlined style={{ color: "#1890ff" }} />
                        <span>{displayPayerName}</span>
                      </div>
                    </Form.Item>
                    <Form.Item>
                      <div
                        className="info-text-container"
                        style={{
                          minHeight: 36,
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        <HomeOutlined style={{ color: "#1890ff" }} />
                        <span>{displayPayerAddress}</span>
                      </div>
                    </Form.Item>
                  </Col>
                </Row>
              </Card>
            </Col>
                          <Col xs={24} sm={12} md={12} lg={12}>
                <div 
                  style={{
                    transition: 'all 0.3s ease-in-out',
                    transform: showAttachedServices ? 'translateX(0)' : 'translateX(100%)',
                    opacity: showAttachedServices ? 1 : 0
                  }}
                >
                  <AttachedServicesGrid isVisible={showAttachedServices} />
                </div>
              </Col>
          </Row>
        ) : (
          <>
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
                            <Form.Item 
                              name="shipper" 
                              rules={[{ required: true, message: t("Filter.shipperRequired") }]}
                            >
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
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={12} lg={12}>
                <Form.Item name="note">
                  <CInputLabel label={t("note")} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} md={12} lg={12}>
                <Row gutter={[16, 16]} style={{ marginBottom: 0 }}>
                  <Col xs={24} sm={12} md={6} lg={6}>
                    <Form.Item name="barge" valuePropName="checked" style={{ marginBottom: 0 }}>
                      <CcheckBox onChange={handleBargeCheckboxChange}>{t("barge")}</CcheckBox>
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={18} lg={18}>
                    <Form.Item name="bargeInfo" style={{ marginBottom: 0 }}>
                      <InputBarge onSelectBarge={handleSelectBarge} disabled={!showBargeInput} />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>
            </Row>
          </>
                  )}
          
          {/* Card cho trường hợp chưa tick attachService */}
          {!showAttachedServices && (
            <Card
              style={{
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                borderRadius: 8,
                marginTop: 12,
              }}
            >
              <Col span={24}>
                <Row gutter={16} className="order-form-row">
                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item
                      name="paymentObject"
                      rules={[
                        { required: true, message: t("paymentObjectRequired") },
                      ]}
                    >
                      <InputPayer
                        onSelectPayer={handleSelectPayer}
                        onClear={handleClearPayer}
                        value={payerName}
                      />
                    </Form.Item>
                    <Form.Item name="paymentMethod" required>
                      <Cselect
                        label={t("paymentMethod")}
                        options={paymentMethodOptions}
                        defaultValue="THU_NGAY"
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} sm={12} md={12} lg={12}>
                    <Form.Item>
                      <div
                        className="info-text-container"
                        style={{
                          minHeight: 36,
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        <FileTextOutlined style={{ color: "#1890ff" }} />
                        <span>{displayPayerName}</span>
                      </div>
                    </Form.Item>
                    <Form.Item>
                      <div
                        className="info-text-container"
                        style={{
                          minHeight: 36,
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        <HomeOutlined style={{ color: "#1890ff" }} />
                        <span>{displayPayerAddress}</span>
                      </div>
                    </Form.Item>
                  </Col>
                </Row>
              </Col>
            </Card>
          )}
      </Form>
    </>
  );
});

Filter.displayName = "Filter";
export default Filter;
