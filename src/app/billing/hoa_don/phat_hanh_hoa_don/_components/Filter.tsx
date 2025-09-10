/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import Cselect from "@/components/basicUI/Cselect";
import CTextAreaLabel from "@/components/basicUI/CTextArea";
import { Card, Col, Divider, Form, Row } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { forwardRef, useEffect, useImperativeHandle } from "react";
import { IoSearchOutline } from "react-icons/io5";

// Add ref type
export interface FilterRef {
  submitForm: () => void;
  getFormValues: () => any;
  validateForm: () => Promise<boolean>;
  resetForm: () => void;
}

const Filter = forwardRef<FilterRef, object>((_, ref) => {
  const t = useTranslations("UnloadCont");
  const [form] = Form.useForm();

  useEffect(() => {
    if (!form) return;

    const timer = setInterval(() => {
      form.setFieldValue("invDate", dayjs());
    }, 1000);

    return () => clearInterval(timer); // cleanup khi unmount
  }, [form]);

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
    },
  }));

  return (
    <>
      <Form
        form={form}
        layout="vertical"
        className="order-form"
        initialValues={{}}
      >
        <Card
          className="order-info-card"
          title={"Phát hành hoá đơn"}
          headStyle={{
            background:
              "linear-gradient(to right, rgb(13, 71, 161), rgb(30, 136, 229))",
            textAlign: "center",
            textTransform: "uppercase",
            fontSize: "16px",
            fontWeight: "bold",
            color: "white", // White text for better contrast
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
                <>
                  <Col span={24}>
                    <Form.Item
                      name="date"
                      style={{ margin: 0 }}
                      initialValue={[
                        dayjs().startOf("day"), // Giá trị mặc định: 00:00 ngày hiện tại
                        dayjs().endOf("day"), // Giá trị mặc định: 23:59 ngày hiện tại
                      ]}
                    >
                      <CRangePicker
                        // label={t("fromDate")}
                        label={[t("fromDate"), t("toDate")]}
                        placeholder={["", ""]}
                        style={{ width: "100%", height: "36px" }}
                        onChange={(dates) => {
                          if (dates?.[0] && dates[1]) {
                            // Lấy giá trị fromDate và toDate dưới dạng ISO string
                            const fromDate = dates[0].toISOString();
                            const toDate = dates[1].toISOString();
                            form.setFieldsValue({
                              fromDate,
                              toDate,
                            });
                            return;
                          }
                          form.setFieldsValue({
                            fromDate: undefined,
                            toDate: undefined,
                          });
                        }}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="paymentType">
                      <Cselect
                        label="Hình thức thanh toán"
                        options={[
                          {
                            label: "Thu ngay",
                            value: "cas",
                          },
                          { label: "Thu sau", value: "cre" },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="moneyType">
                      <Cselect
                        label={"Loại tiền"}
                        options={[
                          {
                            label: "VND",
                            value: "vnd",
                          },
                          { label: "USD", value: "usd" },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item name="createdBy">
                      <CInputLabel label="Người lập phiếu" />
                    </Form.Item>
                  </Col>
                </>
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
                Phương thức
              </Divider>
            </Col>
            <Col span={24}>
              {/* Col 2 */}
              <Row gutter={6}>
                <>
                  <Col span={12}>
                    <Form.Item name="paymentMethod">
                      <Cselect label="Phương thức thanh toán" options={[]} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="invDate">
                      <CdatePicker
                        label="Ngày lập hóa đơn"
                        format="DD/MM/YYYY HH:mm:ss"
                        showTime
                        disabled
                        style={{ width: "100%", height: 36 }}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item name="cusID">
                      <CInputLabel
                        label="ĐTTT"
                        placeholder="ĐTTT"
                        allowClear
                        onPressEnter={() => {}}
                        suffix={
                          <IoSearchOutline
                            size={20}
                            style={{ color: "#EFB008", cursor: "pointer" }}
                            onClick={() => {}}
                          />
                        }
                      />
                    </Form.Item>
                  </Col>
                </>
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
                Thông tin hoá đơn
              </Divider>
            </Col>
            <Col span={24}>
              {/* Col 2 */}
              <Row gutter={6}>
                <>
                  <Col span={24}>
                    <Form.Item name="invType">
                      <Cselect
                        label="Loại hóa đơn"
                        options={[
                          { label: "Tiền VND", value: "vnd" },
                          { label: "Tiền USD", value: "usd" },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item name="remark">
                      <CTextAreaLabel label="" placeholder="Diễn giải" />
                    </Form.Item>
                  </Col>
                </>
              </Row>
            </Col>
          </Row>
        </Card>
      </Form>
    </>
  );
});

Filter.displayName = "Filter";
export default Filter;
