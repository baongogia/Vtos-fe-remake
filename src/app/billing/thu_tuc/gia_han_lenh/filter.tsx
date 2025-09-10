/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import Cselect from "@/components/basicUI/Cselect";
import { showWarning } from "@/hooks/useNotification";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Card, Col, Form, Row } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { forwardRef, useImperativeHandle, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { FilterPropsGiaHan } from "./indexProp";

// Add ref type
export interface FilterRef {
  submitForm: () => void;
  getFormValues: () => any;
  validateForm: () => Promise<boolean>;
  resetForm: () => void;
  handleCreateNewOrder: () => void;
}

const Filter = forwardRef<FilterRef, FilterPropsGiaHan>(
  ({ disabled = false, setContainerListData }, ref) => {
    const t = useTranslations("UnloadCont");
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
      dayjs().startOf("day")
    );
    const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
      dayjs().endOf("day")
    );

    // Handle form submission
    const handleFinish = async (values: any) => {
      try {
        setLoading(true);
        const searchFilter: any = [];

        // Add filters based on form values
        if (values.typeOder) {
          searchFilter.push({
            key: "typeOrder",
            type: FilterOperationType.Eq,
            value: values.typeOder,
          });
        }

        if (values.pinCode) {
          searchFilter.push({
            key: "pinCode",
            type: FilterOperationType.Eq,
            value: values.pinCode.trim(),
          });
        }

        if (values.orderNumber) {
          searchFilter.push({
            key: "orderNumber",
            type: FilterOperationType.Eq,
            value: values.orderNumber.trim(),
          });
        }

        if (values.containerNumber) {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.Eq,
            value: values.containerNumber.trim(),
          });
        }

        // Add date range filter
        if (startDate && endDate) {
          searchFilter.push({
            key: "fromDate",
            type: FilterOperationType.Eq,
            value: startDate.format("YYYY-MM-DD HH:mm:ss"),
          });
          searchFilter.push({
            key: "toDate",
            type: FilterOperationType.Eq,
            value: endDate.format("YYYY-MM-DD HH:mm:ss"),
          });
        }

        // Call API to get container data for extension
        // Comment out the API call below and uncomment mock data for testing
        /*
        const response = await getContainerDataExtension(searchFilter);

        if (response.data && response.data.data) {
          const containerData = response.data.data;
          if (containerData.length === 0) {
            showWarning(
              "Không tìm thấy container phù hợp với điều kiện tìm kiếm!"
            );
            return;
          }
          setContainerListData(containerData);
        } else {
          showWarning("Không có dữ liệu trả về từ server!");
        }
        */

        // Temporary mock data for testing
        const mockContainerData = [
          {
            orderNo: "ORD001",
            unitKey: "UNIT001",
            cntrNo: "TCLU1234567",
            pinNo: "PIN001",
            cjModeCD: "HBAI",
            hanlenh: "2025-09-04T08:00:00Z",
            hanDien: "2025-09-05T08:00:00Z",
            giaHanDien: "2025-09-06T08:00:00Z",
            giaHanDienLanh: "2025-09-07T08:00:00Z",
          },
          {
            orderNo: "ORD002",
            unitKey: "UNIT002",
            cntrNo: "MSKU9876543",
            pinNo: "PIN002",
            cjModeCD: "TRAR",
            hanlenh: "2025-09-04T09:00:00Z",
            hanDien: "2025-09-05T09:00:00Z",
            giaHanDien: "2025-09-06T09:00:00Z",
            giaHanDienLanh: "2025-09-07T09:00:00Z",
          },
          {
            orderNo: "ORD003",
            unitKey: "UNIT003",
            cntrNo: "CXDU5555555",
            pinNo: "PIN003",
            cjModeCD: "LAYN",
            hanlenh: "2025-09-04T10:00:00Z",
            hanDien: "2025-09-05T10:00:00Z",
            giaHanDien: "2025-09-06T10:00:00Z",
            giaHanDienLanh: "2025-09-07T10:00:00Z",
          },
        ];

        // Use mock data for testing
        setContainerListData(mockContainerData);
      } catch (error: any) {
        console.error("Error fetching container data:", error);
        showWarning(
          error.response?.data?.message ||
            error.message ||
            "Có lỗi xảy ra khi tìm kiếm dữ liệu!"
        );
      } finally {
        setLoading(false);
      }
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
      },
      handleCreateNewOrder: () => {
        form.resetFields();
        setStartDate(dayjs().startOf("day"));
        setEndDate(dayjs().endOf("day"));
      },
    }));

    return (
      <>
        <Form
          form={form}
          layout="vertical"
          className="order-form"
          disabled={disabled}
          onFinish={handleFinish}
        >
          <Card
            className="order-info-card"
            title={t("titleOrderExtension")}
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
                      <Form.Item name="typeOder">
                        <Cselect
                          label={t("typeOder")}
                          allowClear
                          defaultValue="nh"
                          options={[
                            {
                              value: "nh",
                              label: "Nâng hạ",
                            },
                            {
                              value: "2",
                              label: "Dịch vụ",
                            },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        name="filterDateRange"
                        style={{ width: "100%" }}
                      >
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
                  </>
                  <Col span={24}>
                    <Form.Item name="pinCode">
                      <CInputLabel label={t("pinCode")} allowClear />
                    </Form.Item>
                  </Col>{" "}
                  <Col span={24}>
                    <Form.Item name="orderNumber">
                      <CInputLabel label={t("orderNumber")} allowClear />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item name="containerNumber">
                      <CInputLabel label={t("containerNumber")} allowClear />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>
              <Col span={24} style={{ textAlign: "right", marginTop: "5px" }}>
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
                  loading={loading}
                >
                  <AiOutlineLoading3Quarters
                    size={20}
                    className="loading-icon"
                  />
                  {t("query")}
                </Button>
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
