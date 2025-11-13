/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import InputBarge from "@/components/chooseBarge";
import InputPayer from "@/components/choosePayer";
import InputShip from "@/components/chooseShip";
import { PayerData } from "@/model/billing/payerData";
import { Card, Col, Divider, Form, Radio, Row } from "antd";
import { CheckboxChangeEvent } from "antd/lib";
import { useTranslations } from "next-intl";
import { forwardRef, useImperativeHandle, useState } from "react";
import { getPayerType } from "../_utils/utils";
import { FilterProps, FilterRef } from "./indexProp";
import Cselect from "@/components/basicUI/Cselect";
const Filter = forwardRef<FilterRef, FilterProps>(
  ({ setSelectedShipKey, disabled = false }, ref) => {
    const mes = useTranslations("HandleNotion");
    const t = useTranslations("UnloadCont");
    const [form] = Form.useForm();
    const [showBargeInput, setShowBargeInput] = useState(false);

    // Added state for payer functionality
    const [selectedPayer, setSelectedPayer] = useState<PayerData | null>(null);
    const [paymentType, setPaymentType] = useState<string>("C");

    const handleSelectPayer = (payer: PayerData) => {
      form.setFieldsValue({
        paymentObject: payer?.cusCD,
        paymentObjectName: payer?.cusName,
        paymentType: payer?.paymentType === "Thu sau" ? "C" : "M",
        address: payer?.address,
      });
      setPaymentType(payer?.paymentType === "Thu sau" ? "C" : "M");
      setSelectedPayer(payer);
    };

    const handleSelectBarge = (barge: any) => {
      form.setFieldsValue({
        bargeInfo: barge?.shipName
          ? `${barge?.shipName}/${barge?.shipYear}/${barge?.shipVoy}`
          : "",
        bargeCd: barge?.shipCD,
        bargeYear: barge?.shipYear,
        bargeTrip: barge?.shipVoy,
      });
    };
    const handleSelectShip = (selectedShip: any) => {
      form.setFieldsValue({
        shipKey: selectedShip.shipKey,
        laneCD: selectedShip.laneCD,
      });
      setSelectedShipKey(selectedShip.shipKey);
    };

    const handleBargeCheckboxChange = (e: CheckboxChangeEvent) => {
      const checked = e.target.checked;
      setShowBargeInput(checked);
      if (!checked) {
        // Reset barge data when uncheck
        form.setFieldsValue({
          bargeInfo: "",
          bargeCd: "",
          bargeYear: "",
          bargeTrip: "",
        });
      }
    };
    // Hàm này gọi khi tạo lệnh mới, hãy gọi setRefreshKey(prev => prev + 1)
    const handleCreateNewOrder = () => {};

    // Expose form methods through ref
    useImperativeHandle(ref, () => ({
      submitForm: () => {
        form.submit();
      },
      getFormValues: () => {
        const formValues = form.getFieldsValue();
        return {
          ...formValues,
          paymentType: paymentType,
          selectedPayer: selectedPayer,
          payerType: getPayerType(selectedPayer),
          taxCode: selectedPayer?.vatCode || "",
        };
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
      resetForm: () => {
        form.resetFields();
        setShowBargeInput(false);
        setSelectedPayer(null);
        setPaymentType("");
      },
      handleCreateNewOrder,
      getPayerInfo: () => ({
        payer: selectedPayer,
        paymentType: paymentType,
      }),
    }));

    return (
      <>
        <Form
          form={form}
          layout="vertical"
          className="order-form"
          initialValues={{ phuongan: "3/HBAI/BAI-XE/BAI-SALAN" }}
          disabled={disabled}
        >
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
            {/* Layout */}
            <Row gutter={16} className="order-form-row">
              {/* Col 1 */}
              <Col span={24}>
                {/* Col 2 */}
                <Row gutter={6}>
                  <Col span={24}>
                    <Form.Item
                      name="shipKey"
                      rules={[
                        {
                          required: true,
                          message: mes("warning.selectShipFirst"),
                        },
                      ]}
                    >
                      <InputShip
                        style={{ width: "100%", height: 36 }}
                        onSelectShip={handleSelectShip}
                        disabled={disabled}
                      />
                    </Form.Item>
                    <Form.Item name="laneCD" style={{ display: "none" }}>
                      <input type="hidden" />
                    </Form.Item>
                    <></>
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
                  {t("shipperInfo")}
                </Divider>
              </Col>
              <Col span={24}>
                {/* Col 3 */}
                <Row gutter={6}>
                  <Col span={12}>
                    <Form.Item
                      name="cargoOwner"
                      rules={[
                        { required: true, message: t("cargoOwnerRequired") },
                      ]}
                    >
                      <CInputLabel
                        label={
                          <>
                            {t("cargoOwner")}
                            <span style={{ color: "red", marginLeft: "4px" }}>
                              *
                            </span>
                          </>
                        }
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="idNumber">
                      <CInputLabel label={t("idNumber")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="representativeName">
                      <CInputLabel label={t("representativeName")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      name="email"
                      rules={[{ type: "email", message: t("emailInvalid") }]}
                    >
                      <CInputLabel label={t("email")} />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item name="note">
                      <CInputLabel label={t("note")} />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>
              <Col span={24}>
                <Row gutter={6}>
                  <Col span={24}>
                    <Form.Item name="phuongan">
                      <Cselect
                        label="Phương án"
                        defaultValue={"3/HBAI/BAI-XE/BAI-SALAN"}
                        options={[
                          {
                            value: "3/HBAI/BAI-XE/BAI-SALAN",
                            label: "Hạ bãi xuất tàu",
                          },
                          {
                            value: "4/HBAI/BAI-XE/BAI-SALAN",
                            label: "Hạ nhập chuyển cảng",
                          },
                          {
                            value: "5/HBAI/BAI-XE/BAI-SALAN",
                            label: "Hạ xuất chuyển cảng",
                          },
                          {
                            value: "3/XGTH/TAU-XE/TAU-SALAN",
                            label: "Xuất giao thẳng",
                          },
                        ]}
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
                        disabled={!showBargeInput || disabled}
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
                  Đối tượng thanh toán
                </Divider>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="paymentObject"
                  rules={[
                    {
                      required: true,
                      message: t("paymentObjectRequired"),
                    },
                  ]}
                >
                  <InputPayer
                    onSelectPayer={handleSelectPayer}
                    value={
                      selectedPayer
                        ? (selectedPayer as PayerData).cusCD || ""
                        : ""
                    }
                    disabled={disabled}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="paymentType">
                  <Radio.Group
                    options={[
                      { value: "C", label: "Thu sau" },
                      { value: "M", label: "Thu ngay" },
                    ]}
                    onChange={(e) => {
                      setPaymentType(e.target.value);
                    }}
                    defaultValue="C"
                    value={paymentType}
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                {selectedPayer && (
                  <div className="info-grid">
                    {/* <div className="info-item">
                      <span className="label">{t("taxCode")}:</span>
                      <span className="value">{selectedPayer?.vatCode}</span>
                    </div> */}

                    <div className="info-item-full">
                      <span className="label">{t("customer")}:</span>
                      <span className="value">{selectedPayer?.cusName}</span>
                    </div>

                    <div className="info-item-full">
                      <span className="label">{t("address")}:</span>
                      <span className="value">{selectedPayer?.address}</span>
                    </div>
                  </div>
                )}
              </Col>
              <Col span={12}>
                <Form.Item name="bargeCd" style={{ display: "none" }}>
                  <input type="hidden" />
                </Form.Item>
                <Form.Item name="bargeYear" style={{ display: "none" }}>
                  <input type="hidden" />
                </Form.Item>
                <Form.Item name="bargeTrip" style={{ display: "none" }}>
                  <input type="hidden" />
                </Form.Item>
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
