/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Button, Col, Form, Row, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputShip from "@/components/chooseShip";
import CRangePicker from "@/components/basicUI/CrangePicker";
import { useState } from "react";
import CRadio from "@/components/basicUI/Cradio";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import Allocation from "./Allocation";
import JobRotation from "./JobRotation";
import moment from "moment";

function BargeImport() {
  const t = useTranslations("BargeImport");
  const [serviceForm] = Form.useForm();
  const [formData, setFormData] = useState({
    dateRange: [null, null] as [string | null, string | null],
    selectedShip: null,
    isBeforeExit: true,
  });
  const [submittedData, setSubmittedData] = useState<{
    selectedShip: any;
    dateRange: [string | null, string | null];
    isBeforeExit: boolean;
  } | null>(null);

  // ✅ Xử lý thay đổi Date Range Picker
  const handleDateChange = (dates: any) => {
    if (!dates || dates.length !== 2) {
      console.error("⚠️ Ngày không hợp lệ:", dates);
      return;
    }
    const formattedDates: [string | null, string | null] = [
      moment(dates[0]?.toDate()).format("YYYY-MM-DD"),
      moment(dates[1]?.toDate()).format("YYYY-MM-DD"),
    ];
    serviceForm.setFieldsValue({ dateRange: formattedDates });
    // Cập nhật vào state
    setFormData((prev) => ({
      ...prev,
      dateRange: formattedDates,
    }));
  };

  // ✅ Xử lý thay đổi giữa beforeExit và afterExit
  const handleSelectChange = (isBeforeExit: boolean) => {
    setFormData((prev) => ({
      ...prev,
      isBeforeExit,
    }));
  };

  // ✅ Xử lý submit form
  const handleFormSubmit = async () => {
    try {
      const values = await serviceForm.validateFields();

      const newFormData = {
        dateRange: formData.dateRange,
        selectedShip: values.shipKey || null,
        isBeforeExit: formData.isBeforeExit,
      };
      setSubmittedData(newFormData);
    } catch (errorInfo) {
      console.error("❌ Lỗi form:", errorInfo);
    }
  };

  // ✅ Tabs chứa Allocation và JobRotation
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("allocation"),
      children: <Allocation formData={submittedData || formData} />,
    },
    {
      key: "2",
      label: t("jobRotation"),
      children: <JobRotation />,
    },
  ];

  return (
    <>
      <LayoutContent
        layoutType={3}
        content1={
          <Form
            form={serviceForm}
            name="validateOnly"
            layout="vertical"
            className="antd-form"
            initialValues={{
              shipKey: "",
              dateRange: [null, null],
              activity: "",
            }}
            onFinish={handleFormSubmit}
          >
            <Row
              gutter={24}
              style={{ display: "flex", alignContent: "center" }}
            >
              {/* Input Ship */}
              <Col span={6}>
                <Form.Item name="shipKey" style={{ margin: 0 }}>
                  <InputShip
                    onSelectShip={(ship) => {
                      serviceForm.setFieldsValue({ shipKey: ship.shipKey });
                    }}
                  />
                </Form.Item>
              </Col>

              {/* Date Range Picker */}
              <Col
                span={7}
                style={{ display: "flex", alignContent: "center", gap: 12 }}
              >
                <div
                  style={{
                    fontWeight: 600,
                    textWrap: "nowrap",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {t("orderDate")}
                </div>
                <CRangePicker
                  placeholder={[t("fromDate"), t("toDate")]}
                  style={{ width: "100%", height: 36 }}
                  onChange={handleDateChange}
                  className="input-field"
                />
              </Col>

              {/* Activity Selection */}
              <Col
                span={9}
                style={{ display: "flex", alignContent: "center", gap: 12 }}
              >
                <div
                  style={{
                    fontWeight: 600,
                    textWrap: "nowrap",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {t("activity")}
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-around",
                    alignItems: "center",
                    width: "70%",
                  }}
                >
                  <CRadio
                    checked={formData.isBeforeExit}
                    onChange={() => handleSelectChange(true)}
                  >
                    {t("beforeExit")}
                  </CRadio>
                  <CRadio
                    checked={!formData.isBeforeExit}
                    onChange={() => handleSelectChange(false)}
                  >
                    {t("afterExit")}
                  </CRadio>
                </div>
              </Col>

              {/* Query Button */}
              <Col
                span={2}
                style={{ display: "flex", alignContent: "end", height: "100%" }}
              >
                <Button
                  className="btn-query"
                  type="default"
                  style={{
                    padding: "18px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                    height: "36px",
                  }}
                  onClick={() => serviceForm.submit()}
                >
                  <AiOutlineLoading3Quarters size={20} />
                  {t("query")}
                </Button>
              </Col>
            </Row>
          </Form>
        }
        content2={<Tabs defaultActiveKey="1" items={items} />}
      />
    </>
  );
}

export default BargeImport;
