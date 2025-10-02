/* eslint-disable @typescript-eslint/no-explicit-any */
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";
import { FilterProps, FilterRef, FormValues } from "./indexProp";
import { Button, Col, Form, Row } from "antd";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import { PayerData } from "@/model/billing/payerData";
import Cselect from "@/components/basicUI/Cselect";
import { useTranslations } from "next-intl";
import { dtoTemplateHopDong } from "@/model/billing/TemplateHopDong";
import {
  getDropdownTariffCodes,
  getTemplateHopDong,
} from "@/services/billing/api";
import { getOPRMain } from "@/services/selectTableApi";
import dayjs from "dayjs";
import { showSuccess } from "@/hooks/useNotification";
import CInputLabel from "@/components/basicUI/CInputLabel";
import InputPayer from "@/components/choosePayer";
import CRangePicker from "@/components/basicUI/CrangePicker";
import InputShip from "@/components/chooseShip";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const Filter = forwardRef<FilterRef, FilterProps>(
  ({ onFinish, onValueData, onReset }, ref) => {
    const mes = useTranslations("HandleNotion");
    const t = useTranslations("mauBieuCuoc");
    const [form] = Form.useForm<FormValues>();
    const [templateOptions, setTemplateOptions] = useState<
      { label: string; value: string }[]
    >([]);
    const [templateData, setTemplateData] = useState<dtoTemplateHopDong[]>([]);
    const [operationOptions, setOperationOptions] = useState<
      { label: string; value: string }[]
    >([]);

    const fetchFilter = useCallback(async () => {
      try {
        const resTariff = await getDropdownTariffCodes();
        const operationData = await getOPRMain("opr");
        const res = await getTemplateHopDong();
        const operationOptions = operationData.data.data.map((item: any) => ({
          label: `${item.cusCD}:${item.cusName}`,
          value: item.cusCD,
        }));
        operationOptions.unshift({ label: "*", value: "*" });
        const optionsrTariff = (resTariff?.data?.data || []).map(
          (item: any) => ({
            label: item.label,
            value: item.value,
            description: item.description,
          })
        );
        const options = res.data
          .filter((item) => Boolean(Object.keys(item ?? {}).length))
          .map((item) => ({
            label: (item.templateCode || "").replace("NA", "").trim() || "",
            value: (item.templateCode || "").replace("NA", "").trim() || "",
          }));
        setOperationOptions(operationOptions);
        onValueData(optionsrTariff);
        setTemplateData(res.data);
        setTemplateOptions(options);
      } catch (error) {
        console.log("Error fetching filter data:", error);
      }
    }, [onValueData]);

    useEffect(() => {
      fetchFilter();
    }, []);
    // Handle template selection
    const handleTemplateChange = useCallback(
      (value: string) => {
        if (value) {
          // console.log("Selecting template:", value);
          const template = templateData.find(
            (t) => (t.templateCode || "").replace("NA", "").trim() === value
          );
          // console.log("Found template:", template);

          if (template) {
            const parsedStartDate = dayjs(template.applyDate);
            const parsedEndDate = dayjs(template.expireDate);
            form.setFieldsValue({
              startDate: parsedStartDate,
              endDate: parsedEndDate,
              nickName: template.nickName,
              dateRange: [parsedStartDate, parsedEndDate],
              refRmk: template.refRmk,
              payer: template.payer,
              paymentType: template.paymentType,
              operationCode: template.operationCode,
              template: value,
            });
            showSuccess(mes("success.successLoaded"));
            onReset?.();
          }
        } else {
          form.setFieldsValue({
            nickName: "",
            dateRange: undefined,
            refRmk: "",
            payer: "",
            paymentType: "",
            operationCode: "",
            startDate: null,
            endDate: null,
            template: "",
          });
          onReset?.();
        }
      },
      [templateData, form, mes, onReset]
    );
    const handleSelectShip = useCallback(
      (selectedShip: dtoVesselSchedule | null) => {
        if (selectedShip) {
          form.setFieldsValue({ lane: selectedShip.laneCD || "" });
        } else {
          // Clear lane when ship is cleared
          form.setFieldsValue({ lane: undefined });
        }
      },
      [form]
    );
    const handleSelectPayer = (payer: PayerData) => {
      form.setFieldsValue({
        payer: payer?.cusCD,
      });
    };
    useImperativeHandle(ref, () => ({
      submitForm: () => {
        form.submit();
      },
      getFormValues: () => {
        const formValues = form.getFieldsValue();
        return {
          ...formValues,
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
      },
      refetch: fetchFilter,
    }));
    return (
      <>
        {" "}
        <Form form={form} onFinish={onFinish} className="form-container">
          <Row gutter={[12, 16]}>
            <Col span={6}>
              <Form.Item name="template">
                <Cselect
                  allowClear
                  label={t("mauBieuCuocLabel")}
                  onChange={handleTemplateChange}
                  style={{ width: "100%", height: "36px" }}
                  options={templateOptions}
                />
              </Form.Item>
            </Col>

            {/* Tên hợp đồng */}
            <Col span={6}>
              <Form.Item name="nickName">
                <CInputLabel
                  label={t("tenHopDongLabel")}
                  style={{ width: "100%", height: 36 }}
                />
              </Form.Item>
            </Col>

            {/* Hãng khai thác */}
            <Col span={6}>
              <Form.Item
                name="operationCode"
                rules={[
                  { required: true, message: "Hãng khai thác là bắt buộc" },
                ]}
              >
                <Cselect
                  allowClear
                  label={
                    <>
                      {t("hangKhaiThacLabel")}
                      <span style={{ color: "red", marginLeft: "4px" }}>*</span>
                    </>
                  }
                  style={{ width: "100%", height: "36px" }}
                  options={operationOptions}
                />
              </Form.Item>
            </Col>

            {/* Đối tượng thanh toán */}
            <Col span={6}>
              <Form.Item
                name="payer"
                rules={[
                  {
                    required: true,
                    message: "Đối tượng thanh toán là bắt buộc",
                  },
                ]}
              >
                <InputPayer
                  onSelectPayer={handleSelectPayer}
                  showActionButtons={false}
                  label="Đối tượng thanh toán"
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                name="dateRange"
                rules={[
                  {
                    required: true,
                    message: `${t("ngayBatDau")} / ${t("ngayKetThuc")} ${t(
                      "required"
                    )}`,
                  },
                ]}
              >
                <CRangePicker
                  placeholder={[t("ngayBatDau"), `${t("ngayKetThuc")} *`]}
                  style={{ width: "100%", height: "36px" }}
                  format={"DD/MM/YYYY"}
                  showTime={false}
                  onChange={(dates) => {
                    if (dates && dates[0] && dates[1]) {
                      form.setFieldsValue({
                        startDate: dates[0],
                        endDate: dates[1],
                        dateRange: dates,
                      });
                    } else {
                      form.setFieldsValue({
                        startDate: null,
                        endDate: null,
                        dateRange: undefined,
                      });
                    }
                  }}
                />
              </Form.Item>
            </Col>

            {/* Hình thức thanh toán */}
            <Col span={6}>
              <Form.Item name="paymentType">
                <Cselect
                  allowClear
                  label={t("hinhThucThanhToanLabel")}
                  style={{ width: "100%", height: "36px" }}
                  options={[
                    { label: "*", value: "*" },
                    {
                      label: "Thu sau",
                      value: "C",
                    },
                    {
                      label: "Thu ngay",
                      value: "M",
                    },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="refRmk">
                <CInputLabel
                  label={t("thamChieu")}
                  style={{ width: "100%", height: 36 }}
                />
              </Form.Item>
            </Col>
            {/* Hành trình tàu */}
            <Col span={6}>
              <Form.Item
                name="lane"
                rules={[
                  { required: true, message: "Hành trình tàu là bắt buộc" },
                ]}
              >
                <InputShip
                  style={{ width: "100%", height: 36 }}
                  onSelectShip={handleSelectShip}
                  laneValue={form.getFieldValue("lane")}
                  onStarClick={() => {
                    const current = form.getFieldValue("lane");
                    form.setFieldsValue({
                      lane: current === "*" ? undefined : "*",
                    });
                  }}
                />
              </Form.Item>
            </Col>
            <Col span={24} style={{ textAlign: "right" }}>
              <Form.Item>
                <Button
                  className="query-btn"
                  type="primary"
                  style={{
                    padding: "12px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    height: "36px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                  }}
                  htmlType="submit"
                >
                  <AiOutlineLoading3Quarters
                    size={20}
                    className="loading-icon"
                  />
                  {t("truyVan")}
                </Button>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </>
    );
  }
);

Filter.displayName = "Filter";
export default Filter;
