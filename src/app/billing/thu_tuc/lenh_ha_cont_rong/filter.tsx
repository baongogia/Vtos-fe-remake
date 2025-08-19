/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import InputBarge from "@/components/chooseBarge";
import { Card, Col, Form, Row, Divider } from "antd";
import type { CheckboxChangeEvent } from "antd/es/checkbox";
import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import dayjs from "dayjs";
import { ContainerData } from "@/model/billing/containerData";
import { useTranslations } from "next-intl";

interface FilterProps {
  excludedIds?: string[];
  setContainerListData?: React.Dispatch<React.SetStateAction<ContainerData[]>>;
  onPaymentTypeChange?: (paymentType: string) => void;
  disabled?: boolean;
}

// Add ref type
export interface FilterRef {
  submitForm: () => void;
  getFormValues: () => any;
  validateForm: () => Promise<boolean>;
  resetForm: () => void;
}

const Filter = forwardRef<FilterRef, FilterProps>(
  ({ disabled = false }, ref) => {
    const t = useTranslations("UnloadCont");
    const [form] = Form.useForm();
    const [showBargeInput, setShowBargeInput] = useState(false);
    const [shipperValue, setShipperValue] = useState("");

    const portTransferOptions = [
      { value: "", label: "--" },
      { value: "YES", label: "Có" },
      { value: "NO", label: "Không" },
    ];

    // Đồng bộ giá trị shipper từ form với state
    useEffect(() => {
      const shipperFieldValue = form.getFieldValue("shipper");
      if (shipperFieldValue && shipperFieldValue !== shipperValue) {
        setShipperValue(shipperFieldValue);
      }
    }, [form]);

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
      resetForm: () => {
        form.resetFields();
        setShipperValue("");
      },
    }));

    // Add form submit handler
    const handleFormSubmit = (values: any) => {
      console.log("Form submitted with values:", values);
      // Handle form submission logic here
    };

    return (
      <>
        <Form
          form={form}
          layout="vertical"
          className="order-form"
          onFinish={handleFormSubmit}
          initialValues={{
            orderDate: dayjs("2025-08-15 21:28:12"),
            deadline: dayjs("2025-08-15 23:59:59"),
            paymentMethod: "THU_NGAY",
            portTransfer: ""
          }}
          disabled={disabled}
        >

          <Card
            className="order-info-card"
            title="Thông tin lệnh - Hạ container rỗng"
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
                  <Col span={24}>
                    <Form.Item name="deliveryOrder">
                      <CInputLabel label={t("deliveryOrder")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      name="orderDate"
                      rules={[
                        { required: true, message: t("orderDate") },
                      ]}
                    >
                      <CdatePicker
                        allowClear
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
                      name="deadline"
                      rules={[
                        { required: true, message: t("Cutofftime") },
                      ]}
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
                  <Col span={12}>
                    <Form.Item
                      name="bookingNo"
                    // rules={[
                    //   {
                    //     required: true,
                    //     message: t("bookingNo"),
                    //   },
                    // ]}
                    >
                      <CInputLabel
                        label={
                          <>
                            {t("bookingNo")}{" "}
                            {/* <span style={{ color: "red", marginLeft: "4px" }}>
                              *
                            </span> */}
                          </>
                        }
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="portTransfer">
                      <Cselect
                        label={t("portTransfer")}
                        options={portTransferOptions}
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
                      name="shipper"
                      rules={[
                        { required: true, message: t("requiredShipper") },
                      ]}
                    >
                      <CInputLabel
                        label={
                          <>
                            {t("shipper")}{" "}
                            <span style={{ color: "red", marginLeft: "4px" }}>
                              *
                            </span>
                          </>
                        }
                        value={shipperValue}
                        onChange={handleShipperChange}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="representativeName">
                      <CInputLabel label={t("representativeName")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="idPhone">
                      <CInputLabel label={t("idPhone")} />
                    </Form.Item>
                  </Col>

                  <Col span={12}>
                    <Form.Item name="email">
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
                <Divider
                  style={{
                    color: "orange",
                    fontWeight: "bold",
                    borderColor: "orange",
                  }}
                >
                  {t("transportMethod")}
                </Divider>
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