/* eslint-disable @typescript-eslint/no-explicit-any */
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import Cselect from "@/components/basicUI/Cselect";
import { showSuccess } from "@/hooks/useNotification";
import { getDropdownTariffCodes } from "@/services/billing/api";
import { getMauBieuCuoc } from "@/services/selectTableApi";
import { Button, Col, Form, Row } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { FilterProps, FilterRef, FormValues } from "./indexProp";

const Filter = forwardRef<FilterRef, FilterProps>(
  ({ onFinish, onValueData, onReset }, ref) => {
    const mes = useTranslations("HandleNotion");
    const t = useTranslations("mauBieuCuoc");
    const [form] = Form.useForm<FormValues>();
    const [templateOptions, setTemplateOptions] = useState<
      { label: string; value: string }[]
    >([]);
    const [templateData, setTemplateData] = useState<any[]>([]);

    const fetchFilter = useCallback(async () => {
      try {
        const resTariff = await getDropdownTariffCodes();
        const res = await getMauBieuCuoc();

        const optionsrTariff = (resTariff?.data?.data || []).map(
          (item: any) => ({
            label: item.label,
            value: item.value,
            description: item.description,
          })
        );
        const opptions = res.data.data.map((item: any) => ({
          label: (item.tariffTemplate || "").replace("NA", "").trim() || "",
          value: (item.tariffTemplate || "").replace("NA", "").trim() || "",
        }));
        onValueData(optionsrTariff);
        setTemplateData(res.data.data || []);
        setTemplateOptions(opptions);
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
          console.log("Selecting template:", value);
          console.log("Available templates:", templateData);

          const parts = value.split("-");
          if (value && parts.length >= 3) {
            const parsedStartDate = dayjs(parts[0].trim(), "DD/MM/YYYY");
            const parsedEndDate = dayjs(parts[1].trim(), "DD/MM/YYYY");
            form.setFieldsValue({
              startDate: parsedStartDate.toISOString(),
              endDate: parsedEndDate.toISOString(),
              dateRange: [parsedStartDate, parsedEndDate],
              reference: parts.slice(2).join("-").trim() || "",
              template: value,
            });
            showSuccess(mes("success.successLoaded"));
            onReset?.();
          }
        } else {
          form.setFieldsValue({
            dateRange: undefined,
            reference: "",
            startDate: null,
            endDate: null,
            template: "",
          });
          onReset?.();
        }
      },
      [templateData, form, mes, onReset]
    );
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
            <Col span={8}>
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
            <Col span={8}>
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
                  format={"DD/MM/YYYY HH:mm:ss"}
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

            <Col span={6}>
              <Form.Item name="reference">
                <CInputLabel
                  label={t("thamChieu")}
                  style={{ width: "100%", height: 36 }}
                />
              </Form.Item>
            </Col>

            <Col span={2} style={{ textAlign: "right" }}>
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
