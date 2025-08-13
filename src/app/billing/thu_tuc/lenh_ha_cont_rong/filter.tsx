/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AttachedServicesGrid from "@/components/AttachedServicesGrid";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import InputBarge from "@/components/chooseBarge";
import InputPayer from "@/components/choosePayer";
import { Card, Col, Form, Row } from "antd";
import { CheckboxChangeEvent } from "antd/lib";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { FileTextOutlined, HomeOutlined } from "@ant-design/icons";

interface FilterProps {
  setSelectedOwner: (key: string) => void;
  setSelectedPayer: (payer: string) => void;
}

export interface FilterRef {
  submitForm: () => void;
  getFormValues: () => any;
  validateForm: () => Promise<boolean>;
}

const Filter = forwardRef<FilterRef, FilterProps>(({ setSelectedOwner, setSelectedPayer }, ref) => {
  const t = useTranslations("UnloadCont");
  const [form] = Form.useForm();
  const [showBargeInput, setShowBargeInput] = useState(false);
  const [hasAttachedService, setHasAttachedService] = useState(false);
  const [payerName, setPayerName] = useState("");
  const [payerAddress, setPayerAddress] = useState("");
  const paymentMethodOptions = [
    { value: "THU_NGAY", label: t("paymentMethodOptions.collectImmediately") },
    { value: "TRA_SAU", label: t("paymentMethodOptions.payLater") },
  ];
  const [ownerValue, setOwnerValue] = useState("");


  useEffect(() => {
    const ownerFieldValue = form.getFieldValue('shipper');
    if (ownerFieldValue && ownerFieldValue !== ownerValue) {
      setOwnerValue(ownerFieldValue);
      setSelectedOwner(ownerFieldValue);
    }
  }, [form, setSelectedOwner]);

  const handleSelectPayer = (payer: any) => {
    form.setFieldsValue({
      paymentObject: payer?.cusCD,
      paymentObjectName: payer?.cusName,
      address: payer?.address,
    });

    Filter.displayName = "Filter";
    setPayerName(payer?.cusName || "");
    setPayerAddress(payer?.address || "");
    setSelectedPayer(payer?.cusCD || "");
  };

  const handleClearPayer = () => {
    form.setFieldsValue({
      paymentObject: "",
      paymentObjectName: "",
      address: ""
    });
    setPayerName("");
    setPayerAddress("");
    setSelectedPayer("");
  };

  const handleSelectBarge = (barge: any) => {
    form.setFieldsValue({
      bargeInfo: barge?.bargeName
        ? `${barge?.bargeName}/${barge?.bargeYear}/${barge?.bargeVoy}`
        : "",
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

  const handleAttachedServiceChange = (e: CheckboxChangeEvent) => {
    const checked = e.target.checked;
    setHasAttachedService(checked);
  };
  const displayPayerName = payerName ? payerName : `${t("paymentObjectName")}`;
  const displayPayerAddress = payerAddress?.trim()
    ? payerAddress
    : `${t("address")}`;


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
        <Card className="order-info-card">
          {/* Layout */}
          <Row gutter={16} className="order-form-row">
            <Col span={24}>
              <Row gutter={16}>
                <Col span={8}>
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
                <Col span={8}>
                  <Form.Item name="deliveryOrder">
                    <CInputLabel label="D/O" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="hasAttachedService" valuePropName="checked">
                    <CcheckBox onChange={handleAttachedServiceChange}>
                      {" "}
                      Đính kèm dịch vụ
                    </CcheckBox>
                  </Form.Item>
                </Col>
              </Row>
            </Col>
            {/* Col 1 */}
            <Col span={8}>
              <Row>
                <Col span={24}>
                  <Form.Item
                    name="cutoffTime"
                    rules={[
                      { required: true, message: t("cutoffTimeRequired") },
                    ]}
                  >
                    <CdatePicker
                      allowClear
                      label={t("Cutofftime")}
                      style={{ width: "100%", height: 36 }}
                      defaultValue={dayjs("2025-08-01 11:29:12")}
                      showTime
                      format="DD/MM/YYYY HH:mm:ss"
                    />
                  </Form.Item>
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
            <Col span={8}>
              {/* Col 2 */}
              <Row gutter={16}>
                <Col span={24}>
                  <Form.Item name="billOfLading">
                    <CInputLabel label="Số vận đơn" />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item name="cargoOwner">
                    <CInputLabel label="Chủ hàng" />
                  </Form.Item>
                </Col>
              </Row>
            </Col>

            <Col span={8}>
              {/* Col 3 */}
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item name="idNumber">
                    <CInputLabel label="Số CMND" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="representativeName">
                    <CInputLabel label="Tên người đại diện" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="email">
                    <CInputLabel label="Địa chỉ Email" />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item name="note">
                    <CInputLabel label="Ghi chú" />
                  </Form.Item>
                </Col>
              </Row>
            </Col>
            {hasAttachedService && (
              <Col span={24}>
                <AttachedServicesGrid isVisible={hasAttachedService} />
              </Col>
            )}
          </Row>
        </Card>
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
                <Form.Item name="paymentObject" 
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
                    label="HTTT"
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
      </Form>
    </>
  );
});

Filter.displayName = "Filter";
export default Filter;