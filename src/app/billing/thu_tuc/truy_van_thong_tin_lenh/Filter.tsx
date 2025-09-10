/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import { showWarning } from "@/hooks/useNotification";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Card, Checkbox, Col, Form, Radio, Row } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { forwardRef, useImperativeHandle, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { IoSearchOutline } from "react-icons/io5";
import { FilterProps } from "./indexProp";
import OperationGrid from "./Operation";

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
    const mes = useTranslations("HandleNotion");
    const t = useTranslations("UnloadCont");
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
      dayjs().startOf("day")
    );
    const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
      dayjs().endOf("day")
    );
    const [radioValues, setRadioValues] = useState("bL"); // Default to 'billing'
    const [radioMethod, setRadioMethod] = useState("all"); // Default to 'Tất cả'
    const [radioStatus, setRadioStatus] = useState("all"); // Default to 'Tất cả'
    const [operationType, setOperationType] = useState("nangHaa"); // Default to 'Nâng hạ'
    const [checkboxValues, setCheckboxValues] = useState<string[]>(["all"]); // Default to 'Tất cả'

    const handleSelectShip = (selectedShip: any) => {
      form.setFieldsValue({ shipKey: selectedShip.shipKey });
    };

    const handleRadioChange = (e: any) => {
      setRadioValues(e.target.value);
    };
    const handleOperationChange = (e: any) => {
      setOperationType(e.target.value);
    };
    const handleRadioMethodChange = (e: any) => {
      setRadioMethod(e.target.value);
    };
    const handleRadioStatusChange = (e: any) => {
      setRadioStatus(e.target.value);
    };

    const handleCheckboxGroupChange = (checkedValues: any) => {
      if (checkedValues.includes("all")) {
        if (operationType === "nangHaa") {
          setCheckboxValues([
            "all",
            "giaoContainerHang",
            "giaoContainerVo",
            "haContainerHang",
            "haContainerVo",
          ]);
        } else if (operationType === "dongRut") {
          setCheckboxValues(["all", "dongHang", "rutHang"]);
        } else if (operationType === "dichVu") {
          setCheckboxValues(["all", "dichVuThongThuong", "dichVuNgoaiCont"]);
        }
      } else {
        setCheckboxValues(
          checkedValues.filter((value: any) => value !== "all")
        );
      }
    };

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
            title="TRUY VẤN THÔNG TIN LỆNH"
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
              {/* Col 1 */}
              <Col span={24}>
                {/* Col 2 */}
                <Row gutter={6}>
                  <>
                    <Col span={24}>
                      <Form.Item name="inFoOder">
                        <CInputLabel
                          label={t("searchInformation")}
                          placeholder={t("searchInformationAll")}
                          allowClear
                          suffix={
                            <IoSearchOutline
                              size={20}
                              style={{ color: "#EFB008", cursor: "pointer" }}
                            />
                          }
                        />
                      </Form.Item>
                    </Col>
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
                    <Form.Item name="userCreate">
                      <Cselect label={t("userCreate")} allowClear />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>
              <Col span={24}>
                <Row gutter={[6, 6]}>
                  <Col span={24}>
                    <Row>
                      <Col span={24} style={{ width: "100%" }}>
                        <div
                          style={{
                            border: "1px solid #d9d9d9",
                            padding: "6px 12px",
                            height: "auto",
                            display: "flex",
                            flexDirection: "column",
                            width: "100%",
                            borderRadius: "8px",
                          }}
                        >
                          <h4>{t("operationType")}</h4>
                          <Row gutter={6}>
                            <Col span={24}>
                              <Form.Item name="operationType">
                                <Radio.Group
                                  value={operationType}
                                  onChange={handleOperationChange}
                                  style={{
                                    display: "flex",
                                    gap: "50px",
                                  }}
                                >
                                  <Radio value="nangHaa">{t("nangHa")}</Radio>
                                  <Radio value="dongRut">{t("dongRut")}</Radio>
                                  <Radio value="dichVu">{t("dichVu")}</Radio>
                                </Radio.Group>
                              </Form.Item>
                            </Col>
                            <Col span={24}>
                              {" "}
                              {operationType === "nangHaa" && (
                                <Checkbox.Group
                                  style={{
                                    display: "flex",
                                    //   flexDirection: "column",
                                    gap: "10px",
                                    width: "100%",
                                  }}
                                  value={checkboxValues}
                                  onChange={handleCheckboxGroupChange}
                                >
                                  <Checkbox value="giaoContainerHang">
                                    {t("giaoContainerHang")}
                                  </Checkbox>
                                  <Checkbox value="giaoContainerVo">
                                    {t("giaoContainerVo")}
                                  </Checkbox>
                                  <Checkbox value="haContainerHang">
                                    {t("haContainerHang")} &nbsp;&nbsp;
                                  </Checkbox>
                                  <Checkbox value="haContainerVo">
                                    {t("haContainerVo")}
                                  </Checkbox>
                                </Checkbox.Group>
                              )}
                              {operationType === "dongRut" && (
                                <Checkbox.Group
                                  style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "5px",
                                  }}
                                  value={checkboxValues}
                                  onChange={handleCheckboxGroupChange}
                                >
                                  <Checkbox value="dongHang">
                                    {t("dongHang")}
                                  </Checkbox>
                                  <Checkbox value="rutHang">
                                    {t("rutHang")}
                                  </Checkbox>
                                </Checkbox.Group>
                              )}
                              {operationType === "dichVu" && (
                                <Checkbox.Group
                                  style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "8px",
                                  }}
                                  value={checkboxValues}
                                  onChange={handleCheckboxGroupChange}
                                >
                                  <Checkbox value="dichVuThongThuong">
                                    {t("dichVuThongThuong")}
                                  </Checkbox>
                                  <Checkbox value="dichVuNgoaiCont">
                                    {t("dichVuNgoaiCont")}
                                  </Checkbox>
                                </Checkbox.Group>
                              )}
                            </Col>
                          </Row>
                        </div>
                      </Col>
                    </Row>
                  </Col>
                  <Col span={24}>
                    <Row gutter={[6, 6]}>
                      <Col span={24} style={{ width: "100%" }}>
                        <div
                          style={{
                            border: "1px solid #d9d9d9",
                            padding: "6px 12px",
                            height: "auto",
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            //   flexDirection: "column",
                            width: "100%",
                            borderRadius: "8px",
                          }}
                        >
                          <h4 style={{ width: "21%" }}>{t("HinhThuc")}</h4>
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              width: "100%",
                            }}
                          >
                            <Radio.Group
                              style={{ display: "flex", gap: "2px" }}
                              value={radioMethod}
                              onChange={handleRadioMethodChange}
                            >
                              <div
                                style={{
                                  width: "100%",
                                  display: "flex",
                                  gap: "24px",
                                  //   flexDirection: "column",
                                  // justifyContent: "space-between",
                                }}
                              >
                                <Radio value="all">Tất cả</Radio>
                                <Radio value="M">Thu Ngay</Radio>
                                <Radio value="C">Thu sau</Radio>
                              </div>
                            </Radio.Group>
                          </div>
                        </div>
                      </Col>
                      <Col span={24} style={{ width: "100%" }}>
                        <div
                          style={{
                            border: "1px solid #d9d9d9",
                            padding: "6px 12px",
                            height: "auto",
                            display: "flex",
                            gap: "8px",
                            alignItems: "center",
                            width: "100%",
                            borderRadius: "8px",
                          }}
                        >
                          <h4 style={{ width: "21%" }}>{t("status")}</h4>

                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              width: "100%",
                            }}
                          >
                            <Radio.Group
                              style={{ display: "flex", gap: "2px" }}
                              value={radioStatus}
                              onChange={handleRadioStatusChange}
                            >
                              <div
                                style={{
                                  width: "100%",
                                  display: "flex",
                                  gap: "24px",
                                  // justifyContent: "space-between",
                                  //   flexDirection: "column",
                                }}
                              >
                                <Radio value="all">Tất cả</Radio>
                                <Radio value="1">Chưa Hoàn tất</Radio>
                                <Radio value="2">Hoàn tất</Radio>
                              </div>
                            </Radio.Group>
                          </div>
                        </div>
                      </Col>
                      <Col span={24} style={{ width: "100%" }}>
                        <div
                          style={{
                            border: "1px solid #d9d9d9",
                            padding: "6px 12px",
                            height: "auto",
                            display: "flex",
                            //   flexDirection: "column",
                            alignItems: "center",
                            gap: "8px",
                            width: "100%",
                            borderRadius: "8px",
                          }}
                        >
                          <h4 style={{ width: "17%" }}>{t("system")}</h4>

                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              // width: "100%",
                            }}
                          >
                            <Radio.Group
                              style={{ display: "flex", gap: "2px" }}
                              value={radioValues}
                              onChange={handleRadioChange}
                            >
                              <div
                                style={{
                                  width: "100%",
                                  display: "flex",
                                  gap: "14px",
                                  //   flexDirection: "column",
                                  justifyContent: "space-between",
                                }}
                              >
                                <Radio value="bL">BILLING</Radio>
                                <Radio value="VSl">VSL</Radio>
                              </div>
                            </Radio.Group>
                          </div>
                        </div>
                      </Col>
                      <Col
                        span={24}
                        style={{ textAlign: "right", marginTop: "5px" }}
                      >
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
                  </Col>
                </Row>
              </Col>
              <Col span={24}>
                <OperationGrid />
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
