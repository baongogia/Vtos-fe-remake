/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import InputBarge from "@/components/chooseBarge";
import InputPayer from "@/components/choosePayer";
import { PayerData } from "@/model/billing/payerData";
import { Card, Col, Divider, Form, Radio, Row } from "antd";
import { CheckboxChangeEvent } from "antd/lib";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { forwardRef, useImperativeHandle, useState } from "react";
import { getPayerType } from "../_utils/utils";
import { FilterProps } from "./indexProp";

// Add ref type
export interface FilterRef {
  submitForm: () => void;
  getFormValues: () => any;
  validateForm: () => Promise<boolean>;
  resetForm: () => void;
  handleCreateNewOrder: () => void;
  getPayerInfo: () => { payer: PayerData | null; paymentType: string };
}

const Filter = forwardRef<FilterRef, FilterProps>(
  ({ disabled = false }, ref) => {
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
      console.log("Selected payer:", payer);

      setPaymentType(payer?.paymentType === "Thu sau" ? "C" : "M");
      setSelectedPayer(payer);

      // if (onPayerSelected) {
      //   onPayerSelected(payer);
      //   onPaymentTypeChanged?.(payer?.paymentType === "Thu sau" ? "C" : "M");
      // }

      // showSuccess(t("paymentObjectSelected"));
    };

    // Add a function to handle reopening the payer selection
    // const handleReopenPayerSelection = () => {
    //   setSelectedPayer(null);
    //   form.resetFields(["paymentObject", "paymentObjectName", "address"]);
    // };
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
          // Add additional payer information for easier access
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
          disabled={disabled}
          initialValues={{
            bargeCd: "",
            bargeName: "",
            bargeYear: "",
            bargeTrip: "",
            orderDate: dayjs(),
            returnDeadline: dayjs(),
            cutoffTime: dayjs().endOf("day"),
            freeTimeForContainer: dayjs().add(3, "day").endOf("day"),
          }}
        >
          <Card
            className="order-info-card"
            title={t("titleContEmpty")}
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
            bodyStyle={{
              padding: "24px 5px !important",
            }}
          >
            {/* Layout */}
            <Row gutter={16} className="order-form-row">
              {/* Col 1 */}
              <Col span={24}>
                {/* Col 2 */}
                <Row gutter={6}>
                  <Col span={12}>
                    <Form.Item name="deliveryOrder">
                      <CInputLabel label={t("deliveryOrder")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="blNo">
                      <CInputLabel label={<>{t("blNo")} </>} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      name="orderDate"
                      rules={[{ required: true, message: t("orderDate") }]}
                    >
                      <CdatePicker
                        allowClear
                        disabled
                        label={
                          <>
                            {t("orderDate")}
                            {/* <span style={{ color: "red", marginLeft: "4px" }}>
                              *
                            </span> */}
                          </>
                        }
                        style={{ width: "100%", height: 36 }}
                        showTime
                        format="DD/MM/YYYY HH:mm:ss"
                        disabledDate={(current) =>
                          current && current < dayjs().startOf("day")
                        }
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      name="cutoffTime"
                      rules={[{ required: true, message: t("Cutofftime") }]}
                    >
                      <CdatePicker
                        allowClear
                        label={
                          <>
                            {t("Cutofftime")}
                            <span style={{ color: "red", marginLeft: "4px" }}>
                              *
                            </span>
                          </>
                        }
                        style={{ width: "100%", height: 36 }}
                        showTime
                        format="DD/MM/YYYY HH:mm:ss"
                        disabledDate={(current) =>
                          current && current < dayjs().startOf("day")
                        }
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
                        // valueMain={}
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
