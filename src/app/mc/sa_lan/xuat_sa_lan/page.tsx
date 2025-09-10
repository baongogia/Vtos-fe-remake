/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Button, Col, Form, Row, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputShip from "@/components/chooseShip";
import CRangePicker from "@/components/basicUI/CrangePicker";
import { useEffect, useState } from "react";
import CRadio from "@/components/basicUI/Cradio";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import Allocation from "./Allocation";
import JobRotation from "./JobRotation";
import dayjs from "dayjs";

function BargeExport() {
  const t = useTranslations("BargeExport");
  const [serviceForm] = Form.useForm();
  const [formData] = useState({
    dateRange: [null, null] as [string | null, string | null],
    selectedShip: null,
    isBeforeExit: true,
  });
  const [tempValues, setTempValues] = useState({
    dateRange: [null, null] as [string | null, string | null],
    selectedShip: null,
    isBeforeExit: true,
  });
  const [submittedData, setSubmittedData] = useState<{
    selectedShip: any;
    dateRange: [string | null, string | null];
    isBeforeExit: boolean;
  } | null>(null);
  const handleDateChange = (dates: any) => {
    if (!dates || dates.length !== 2) {
      console.error("⚠️ Ngày không hợp lệ:", dates);
      return;
    }
    const formattedDates: [string | null, string | null] = [
      dayjs(dates[0]?.toDate()).format("YYYY-MM-DD"),
      dayjs(dates[1]?.toDate()).format("YYYY-MM-DD"),
    ];
    serviceForm.setFieldsValue({ dateRange: formattedDates });
    // Cập nhật vào state
    setTempValues((prev) => ({
      ...prev,
      dateRange: formattedDates,
    }));
  };
  const handleSelectChange = (isBeforeExit: boolean) => {
    setTempValues((prev) => ({
      ...prev,
      isBeforeExit,
    }));
  };

  const handleFormSubmit = async () => {
    try {
      const values = await serviceForm.validateFields();
      const newFormData = {
        dateRange: tempValues.dateRange,
        selectedShip: values.shipKey || null,
        isBeforeExit: tempValues.isBeforeExit,
      };
      setSubmittedData(newFormData);
    } catch (errorInfo) {
      console.error(errorInfo);
    }
  };
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("allocation"),
      children: (
        <>
          <Allocation formData={submittedData || formData} />
        </>
      ),
    },
    {
      key: "2",
      label: t("jobRotation"),
      children: <JobRotation formData={submittedData || formData} />,
    },
  ];
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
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
              <Col lg={6} xl={6}>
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
                lg={7}
                xl={7.5}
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
                  label={[t("fromDate"), t("toDate")]}
                  placeholder={["", ""]}
                  style={{ width: "100%", height: 36 }}
                  onChange={handleDateChange}
                  className="input-field"
                />
              </Col>

              {/* Activity Selection */}
              <Col
                lg={7}
                xl={7.5}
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
                    width: "auto",
                  }}
                >
                  <CRadio
                    checked={tempValues.isBeforeExit}
                    onChange={() => handleSelectChange(true)}
                  >
                    {t("beforeExit")}
                  </CRadio>
                  <CRadio
                    checked={!tempValues.isBeforeExit}
                    onChange={() => handleSelectChange(false)}
                  >
                    {t("afterExit")}
                  </CRadio>
                </div>
              </Col>

              {/* Query Button */}
              <Col
                lg={4}
                xl={4}
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  alignItems: "center",
                }}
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
        content2={<Tabs defaultActiveKey="2" items={items} />}
      />
    </>
  );
}

export default BargeExport;
