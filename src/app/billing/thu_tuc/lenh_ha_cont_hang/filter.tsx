/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import InputBarge from "@/components/chooseBarge";
import InputShip from "@/components/chooseShip";
import { Card, Col, Divider, Form, Row } from "antd";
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
          <Card
            className="order-info-card"
            title="Thông tin lệnh - Hạ container hàng"
            headStyle={{
              background:
                "linear-gradient(to right, rgb(13, 71, 161), rgb(30, 136, 229))",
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
                <Row gutter={16}>
                  <Col span={24}>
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
              </Col>
              <Col span={24}>
                <Divider
                  style={{
                    color: "orange",
                    fontWeight: "bold",
                    borderColor: "orange",
                  }}
                >
                  Thông tin chủ hàng
                </Divider>
              </Col>
              <Col span={24}>
                <Row gutter={16}>
                  <Col span={24}>
                    <Form.Item name="idPhone">
                      <CInputLabel label={t("idPhone")} />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item name="representativeName">
                      <CInputLabel label={t("representativeName")} />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item name="email">
                      <CInputLabel label={t("email")} />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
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
                          </>
                        }
                        value={shipperValue}
                        onChange={handleShipperChange}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item name="solution">
                      <Cselect label="Phương án" />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item name="note">
                      <CInputLabel label={t("note")} />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Divider
                      style={{
                        color: "orange",
                        fontWeight: "bold",
                        borderColor: "orange",
                      }}
                    >
                      Phương thức vận chuyển
                    </Divider>
                  </Col>
                  <Col span={6}>
                    <Form.Item name="barge" valuePropName="checked">
                      <CcheckBox onChange={handleBargeCheckboxChange}>
                        {t("barge")}
                      </CcheckBox>
                    </Form.Item>
                  </Col>
                  <Col span={18}>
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
          </Card>
        </Form>
      </>
    );
  }
);

Filter.displayName = "Filter";
export default Filter;
