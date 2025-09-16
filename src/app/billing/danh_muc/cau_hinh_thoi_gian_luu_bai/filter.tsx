/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cselect from "@/components/basicUI/Cselect";
import InputPayer from "@/components/choosePayer";
import { Card, Col, Divider, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import {
  forwardRef,
  useImperativeHandle,
  useState,
  useEffect,
  useCallback,
} from "react";
import "./index.scss";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import { getDropdownFreeDay } from "@/services/billing/api";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
dayjs.extend(customParseFormat);

interface FilterProps {
  disabled?: boolean;
  onTemplateSelected?: (criteria: {
    ptnrCode?: string;
    shipper?: string;
    isLocal?: string;
    applyDate?: string;
    expireDate?: string;
  }) => void;
}

export interface FilterRef {
  submitForm: () => void;
  getFormValues: () => any;
  validateForm: () => Promise<boolean>;
  resetForm: () => void;
  loading: boolean;
  rowData: any[];
}

const Filter = forwardRef<FilterRef, FilterProps>(
  ({ disabled = false, onTemplateSelected }, ref) => {
    const t = useTranslations("ThoiGianLuuBai");
    const [form] = Form.useForm();
    const [payerValue, setPayerValue] = useState<string | undefined>(undefined);
    const [templateOptions, setTemplateOptions] = useState<
      { label: string; value: string }[]
    >([]);
    const [selectedTemplate, setSelectedTemplate] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [rowData, setRowData] = useState<any[]>([]);

    // Fetch data function
    const fetchData = useCallback(
      async (
        payerName?: string,
        isLocal?: string,
        operator?: string,
        applyDate?: string,
        expireDate?: string
      ) => {
        try {
          setLoading(true);
          const searchFilter: any = [];

          if (payerName)
            searchFilter.push({
              key: "payerName",
              type: "ilike",
              value: payerName,
            });
          if (isLocal)
            searchFilter.push({
              key: "isLocal",
              type: "=",
              value: isLocal,
            });
          if (operator)
            searchFilter.push({
              key: "operator",
              type: "ilike",
              value: operator,
            });

          const res = await getDropdownFreeDay(
            searchFilter,
            applyDate,
            expireDate
          );
          setRowData(res.data.data);
        } catch (error: any) {
          console.error("Error fetching data:", error);
          setRowData([]);
        } finally {
          setLoading(false);
        }
      },
      []
    );

    // Fetch template options
    useEffect(() => {
      const fetchTemplateOptions = async () => {
        try {
          const res = await getDropdownFreeDay();
          const options = (res?.data?.data || []).map((item: any) => ({
            label: item.label,
            value: item.label,
          }));
          setTemplateOptions(options);
        } catch (error) {
          console.error("Error fetching template options:", error);
          setTemplateOptions([]);
        }
      };
      fetchTemplateOptions();
    }, []);

    // Handle template selection
    const handleTemplateChange = (value: string) => {
      setSelectedTemplate(value);

      if (!value) {
        form.setFieldsValue({
          template: "",
          payerName: "",
          isLocal: "",
          operator: "",
          applyDate: null,
          expireDate: null,
        });
        setPayerValue(undefined);
        onTemplateSelected?.({});
        return;
      }

      const parts = value.split("_");
      if (parts.length < 5) return;

      const [ptnrCode, shipper, isLocal, applyDateStr, expireDateStr] = parts;

      // Parse theo định dạng DD/MM/YYYY để đảm bảo endDate hiển thị
      const applyDate = dayjs(applyDateStr, "DD/MM/YYYY");
      const expireDate = dayjs(expireDateStr, "DD/MM/YYYY");

      form.setFieldsValue({
        template: value,
        payerName: shipper,
        isLocal: isLocal,
        operator: ptnrCode,
        applyDate: applyDate.isValid() ? applyDate : null,
        expireDate: expireDate.isValid() ? expireDate : null,
      });

      setPayerValue(shipper !== "*" ? shipper : "");

      onTemplateSelected?.({
        ptnrCode,
        shipper,
        isLocal,
        applyDate: applyDate.isValid()
          ? applyDate.add(7, "hour").toISOString()
          : undefined,
        expireDate: expireDate.isValid()
          ? expireDate.add(7, "hour").toISOString()
          : undefined,
      });
    };

    useImperativeHandle(ref, () => ({
      submitForm: () => {
        const values = form.getFieldsValue();
        const { payerName, isLocal, operator, applyDate, expireDate } = values;

        fetchData(
          payerName,
          isLocal,
          operator,
          applyDate.add(7, "hour").toISOString(),
          expireDate.add(7, "hour").toISOString()
        );
      },
      getFormValues: () => form.getFieldsValue(),
      validateForm: async () => {
        try {
          await form.validateFields();
          return true;
        } catch {
          return false;
        }
      },
      resetForm: () => {
        form.resetFields();
        setSelectedTemplate("");
        setPayerValue(undefined);
        setRowData([]);
      },
      loading,
      rowData,
    }));

    return (
      <>
        <Form
          form={form}
          layout="vertical"
          className="order-form"
          disabled={disabled}
        >
          <Card
            className="order-info-card"
            title="Thủ tục - Cấu hình thời gian lưu bãi"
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
                <Divider
                  style={{
                    color: "orange",
                    margin: 0,
                    fontWeight: "bold",
                    borderColor: "orange",
                  }}
                >
                  Mẫu cấu hình
                </Divider>
              </Col>
              <Col span={24}>
                <Form.Item name="template">
                  <span
                    style={{
                      fontSize: 13,
                      color: "#999",
                      display: "block",
                      margin: "2px 0 8px",
                    }}
                  >
                    ( Hãng KT-Shipper-Nội/Ngoại-Ngày hiệu lực-Ngày hết hạn )
                  </span>
                  <Cselect
                    showSearch
                    label="Chọn mẫu cấu hình"
                    value={selectedTemplate}
                    onChange={handleTemplateChange}
                    options={templateOptions}
                    allowClear
                  />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16} className="order-form-row">
              <Col span={24}>
                <Form.Item name="payerName">
                  <InputPayer
                    value={payerValue}
                    disabled={disabled}
                    onClear={() => {
                      setPayerValue(undefined);
                      form.setFieldsValue({ payerName: "", payerCode: "" });
                    }}
                    onSelectPayer={(payer) => {
                      const name = payer.cusName || payer.cusCD || "";
                      setPayerValue(name);
                      form.setFieldsValue({
                        payerName: name,
                        payerCode: payer.cusCD,
                      });
                    }}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Col span={24}>
              <Divider
                style={{
                  color: "orange",
                  fontWeight: "bold",
                  borderColor: "orange",
                }}
              >
                Thông tin hàng hóa
              </Divider>
            </Col>
            <Row gutter={16} className="order-form-row">
              <Col span={12}>
                <Form.Item name="isLocal">
                  <Cselect
                    showSearch
                    label={t("isLocal")}
                    options={[
                      { value: "L", label: t("domestic") },
                      { value: "F", label: t("foreign") },
                      { value: "*", label: "*" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="operator">
                  <CoperatorSelect
                    isOpr
                    label={t("operator")}
                    style={{ width: "100%", height: "36px" }}
                    placeholder={`${t("operator")}`}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16} className="order-form-row">
              <Col span={12}>
                <Form.Item name="applyDate">
                  <CdatePicker
                    format="YYYY-MM-DD HH:mm"
                    style={{ width: "100%", height: 36 }}
                    label={t("applyDate")}
                    showTime={true}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="expireDate">
                  <CdatePicker
                    format="YYYY-MM-DD HH:mm"
                    style={{ width: "100%", height: 36 }}
                    label={t("expireDate")}
                    showTime={true}
                  />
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
