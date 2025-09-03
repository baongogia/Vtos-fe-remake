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
import { FilterProps } from "./indexProp";

// Add ref type
export interface FilterRef {
  submitForm: () => void;
  getFormValues: () => any;
  validateForm: () => Promise<boolean>;
  resetForm: () => void;
  handleCreateNewOrder: () => void;
}

const Filter = forwardRef<FilterRef, FilterProps>(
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
            id: "1",
            unitKey: "UNIT001",
            cntrNo: "TCLU1234567",
            blNo: "BL001234567",
            oprCd: "MSK",
            localSztp: "20GP",
            isoSztp: "22G1",
            status: "F",
            pod: "VNSGN",
            fpod: "USNYC",
            cargoTypeCD: "GEN",
            cmdCd: "RICE",
            vgm: true,
            cmdWeight: "18500.00",
            temperature: "",
            cTlhq: "0",
            classUnno: "",
            transist: "VNHCM",
            sealNo: "MSK123456",
            sealNo1: "HQ789012",
            isLocal: "L",
            shipKey: "SHIP001",
            bookingNo: "BK001234567",
            terminalCode: "TERM01",
            shipperName: "ABC Company Ltd",
            paymentType: "C",
          },
          {
            id: "2",
            unitKey: "UNIT002",
            cntrNo: "MSKU9876543",
            blNo: "BL009876543",
            oprCd: "EMC",
            localSztp: "40HC",
            isoSztp: "45G1",
            status: "E",
            pod: "VNHPH",
            fpod: "DEHAM",
            cargoTypeCD: "DRY",
            cmdCd: "COFFEE",
            vgm: false,
            cmdWeight: "24300.50",
            temperature: "",
            cTlhq: "1",
            classUnno: "UN1234",
            transist: "VNSGN",
            sealNo: "EMC654321",
            sealNo1: "HQ345678",
            isLocal: "F",
            shipKey: "SHIP002",
            bookingNo: "BK009876543",
            terminalCode: "TERM02",
            shipperName: "XYZ Trading Co",
            paymentType: "M",
          },
          {
            id: "3",
            unitKey: "UNIT003",
            cntrNo: "CXDU5555555",
            blNo: "BL005555555",
            oprCd: "CMA",
            localSztp: "20RF",
            isoSztp: "22R1",
            status: "F",
            pod: "VNSGN",
            fpod: "JPYOK",
            cargoTypeCD: "REF",
            cmdCd: "SEAFOOD",
            vgm: true,
            cmdWeight: "19800.75",
            temperature: "-18°C",
            cTlhq: "0",
            classUnno: "",
            transist: "",
            sealNo: "CMA111222",
            sealNo1: "HQ999888",
            isLocal: "L",
            shipKey: "SHIP003",
            bookingNo: "BK005555555",
            terminalCode: "TERM03",
            shipperName: "Fresh Seafood Ltd",
            paymentType: "C",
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
          initialValues={{
            orderDate: dayjs(),
            returnDeadline: dayjs(),
            cutoffTime: dayjs().startOf("day"),
            freeTimeForContainer: dayjs().add(3, "day").startOf("day"),
          }}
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
                          options={[
                            {
                              value: "1",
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
                          placeholder={[t("fromDate"), t("toDate")]}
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
