/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import InputBarge from "@/components/chooseBarge";
import InputShip from "@/components/chooseShip";
import { Col, Form, Row } from "antd";
import type { CheckboxChangeEvent } from "antd/es/checkbox";
import { useTranslations } from "next-intl";
import { forwardRef, useEffect, useImperativeHandle, useState } from "react";

interface FilterProps {
  setSelectedShipKey: (key: string) => void;
  setSelectedPayer: (payer: string) => void;
  setSelectedShipper: (shipper: string) => void;
  onPaymentTypeChange: (paymentType: string) => void;
}

// Add ref type
export interface FilterRef {
  submitForm: () => void;
  getFormValues: () => any;
  validateForm: () => Promise<boolean>;
}

const Filter = forwardRef<FilterRef, FilterProps>(
  ({ setSelectedShipKey, setSelectedShipper, onPaymentTypeChange }, ref) => {
    const t = useTranslations("UnloadCont");
    const mes = useTranslations("HandleNotion");
    const [form] = Form.useForm();
    const [showBargeInput, setShowBargeInput] = useState(false);
    const [shipperValue, setShipperValue] = useState("");

    // Đồng bộ giá trị shipper từ form với state
    useEffect(() => {
      const shipperFieldValue = form.getFieldValue("shipper");
      if (shipperFieldValue && shipperFieldValue !== shipperValue) {
        setShipperValue(shipperFieldValue);
        setSelectedShipper(shipperFieldValue);
      }
    }, [form, setSelectedShipper]);

    // Tự động set paymentType khi payment method thay đổi
    useEffect(() => {
      const paymentMethodValue = form.getFieldValue("paymentMethod");
      if (paymentMethodValue === "TRA_SAU") {
        onPaymentTypeChange("THU_SAU");
      } else {
        onPaymentTypeChange("");
      }
    }, [form, onPaymentTypeChange]);

    const handleSelectShip = (selectedShip: any) => {
      form.setFieldsValue({ shipKey: selectedShip.shipKey });
      setSelectedShipKey(selectedShip.shipKey);
    };

    const handleSelectBarge = (barge: any) => {
      const info = barge?.bargeName
        ? `${barge?.bargeCd}/${barge?.bargeYear}/${barge?.bargeVoy}`
        : "";
      form.setFieldsValue({
        bargeInfo: info,
        bargeCode: barge?.bargeCd,
        bargeName: barge?.bargeName,
        bargeYear: barge?.bargeYear,
        bargeTrip: barge?.bargeVoy,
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
          bargeTrip: "",
        });
      }
    };

    const handleShipperChange = (e: any) => {
      const shipperValue = e.target.value;
      setShipperValue(shipperValue);
      setSelectedShipper(shipperValue);
    };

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
              <Form.Item
                name="shipKey"
                rules={[
                  { required: true, message: mes("warning.selectShipFirst") },
                ]}
              >
                <InputShip
                  style={{ width: "100%", height: 36 }}
                  onSelectShip={handleSelectShip}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Form.Item
                name="shipper"
                rules={[
                  { required: true, message: t("Filter.shipperRequired") },
                ]}
              >
                <CInputLabel
                  label={
                    <>
                      {t("shipper")}
                      <span style={{ color: "red", marginLeft: "4px" }}>*</span>
                    </>
                  }
                  value={shipperValue}
                  onChange={handleShipperChange}
                />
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
              <Row gutter={[0, 0]}>
                <Col xs={24} sm={4} md={4} lg={3}>
                  <Form.Item name="barge" valuePropName="checked">
                    <CcheckBox onChange={handleBargeCheckboxChange}>
                      {t("barge")}
                    </CcheckBox>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={18} md={18} lg={13}>
                  <Form.Item name="bargeInfo">
                    <InputBarge
                      onSelectBarge={handleSelectBarge}
                      disabled={!showBargeInput}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Col>
          </Row>
        </Form>
      </>
    );
  }
);

Filter.displayName = "Filter";
export default Filter;
