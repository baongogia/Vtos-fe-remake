/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import Cselect from "@/components/basicUI/Cselect";
import CTextAreaLabel from "@/components/basicUI/CTextArea";
import InputPayer from "@/components/choosePayer";
import { showSuccess } from "@/hooks/useNotification";
import { PayerData } from "@/model/billing/payerData";
import { Button, Card, Col, Divider, Form, Row } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

interface FormValues {
  cusType?: string;
  cusCD?: string;
  cusName?: string;
  vatCD?: string;
  httt?: string;
}

export interface FilterRef {
  setFilter: (filter: FormValues) => void;
  setFilterAction: React.Dispatch<React.SetStateAction<boolean>>;
}

function Filter({ setFilter, setFilterAction }: FilterRef) {
  const t = useTranslations("UnloadCont");
  const [form] = Form.useForm();
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
    dayjs().startOf("day")
  );
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
    dayjs().endOf("day")
  );
  const [selectedPayer, setSelectedPayer] = useState<PayerData | null>(null);

  const onFinish = (values: FormValues) => {
    const newFilter = { ...values };
    setFilterAction(true);
    setFilter(newFilter);
    console.log("newFilter", newFilter);
  };

  const handleSelectPayer = (payer: PayerData) => {
    form.setFieldsValue({
      paymentObject: payer?.cusCD,
      paymentObjectName: payer?.cusName,
      address: payer?.address,
    });
    // setPaymentType(payer?.paymentType === "Thu sau" ? "C" : "M");
    setSelectedPayer(payer);
    // setShowFeeGrid(true);

    // if (onPayerSelected) {
    //   onPayerSelected(payer);
    //   onPaymentTypeChanged?.(payer?.paymentType === "Thu sau" ? "C" : "M");
    // }

    showSuccess(t("paymentObjectSelected"));
  };

  // useEffect(() => {
  //   if (!form) return;

  //   const timer = setInterval(() => {
  //     form.setFieldValue("invDate", dayjs());
  //   }, 1000);

  //   return () => clearInterval(timer); // cleanup khi unmount
  // }, [form]);

  // // Expose form methods through ref
  // useImperativeHandle(ref, () => ({
  //   submitForm: () => {
  //     form.submit();
  //   },
  //   getFormValues: () => {
  //     return form.getFieldsValue();
  //   },
  //   validateForm: async () => {
  //     try {
  //       await form.validateFields();
  //       return true;
  //     } catch (error: any) {
  //       console.log("Form validation error:", error);
  //       return false;
  //     }
  //   },
  //   resetForm: () => {
  //     form.resetFields();
  //   },
  // }));

  return (
    <>
      <Form
        form={form}
        layout="vertical"
        className="order-form"
        onFinish={onFinish}
        initialValues={{
          filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
          invDate: dayjs(),
        }}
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
          <Row gutter={12} className="order-form-row">
            {/* Col 1 */}
            <Col span={24}>
              {/* Col 2 */}
              <Row gutter={12}>
                <>
                  <Col span={24}>
                    <Form.Item name="filterDateRange" style={{ width: "100%" }}>
                      <CRangePicker
                        label={[t("fromDate"), t("toDate")]}
                        placeholder={["", ""]}
                        style={{ width: "100%", height: "36px" }}
                        format={"DD/MM/YYYY HH:mm:ss"}
                        value={
                          startDate && endDate ? [startDate, endDate] : null
                        }
                        onChange={(dates) => {
                          if (dates && dates[0] && dates[1]) {
                            setStartDate(dates[0]);
                            setEndDate(dates[1]);
                          } else {
                            setStartDate(null);
                            setEndDate(null);
                          }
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
              <Row gutter={12}>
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
                    <Form.Item name="paymentObject">
                      <InputPayer
                        onSelectPayer={handleSelectPayer}
                        value={
                          selectedPayer
                            ? (selectedPayer as PayerData).cusCD || ""
                            : ""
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
              <Row gutter={12}>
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
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <Button
                className="btn-query"
                htmlType="submit"
                style={{
                  padding: "18px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  color: "#EFB008",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  // width: "100%"
                }}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("query")}
              </Button>
            </div>
          </Row>
        </Card>
      </Form>
    </>
  );
}

export default Filter;
