/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Button, Col, Form, Tabs } from "antd";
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
  const t = useTranslations("BargeImport");
  const [serviceForm] = Form.useForm();
  const [filter, setFilter] = useState<any>({});
  const [submitCount, setSubmitCount] = useState(0);
  const [activeTabKey, setActiveTabKey] = useState("1");

  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
    dayjs().startOf("day")
  );
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
    dayjs().endOf("day")
  );
  const [tempValues, setTempValues] = useState({
    isBeforeExit: false,
    isXuatSaLan: true,
  });

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const handleSelectChange = (isBeforeExit: boolean) => {
    setTempValues((prev) => ({
      ...prev,
      isBeforeExit,
    }));
  };

  const handleExportTypeChange = (isXuatSaLan: boolean) => {
    setTempValues((prev) => ({
      ...prev,
      isXuatSaLan,
    }));
  };

  const onFinish = (values: any) => {
    const timeIn = startDate ? dayjs(startDate).toISOString() : "";
    const timeOut = endDate ? dayjs(endDate).toISOString() : "";
    const shipKey = values.shipKey;
    const isBeforeExit = tempValues.isBeforeExit;
    const isXuatSaLan = tempValues.isXuatSaLan;
    setFilter({
      timeIn,
      timeOut,
      shipKey,
      isBeforeExit,
      isXuatSaLan,
    });
    setSubmitCount((prev) => prev + 1);
  };

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("allocation"),
      children: (
        <Allocation
          filter={filter}
          onSubmit={submitCount}
          activeTabKey={activeTabKey}
        />
      ),
    },
    {
      key: "2",
      label: t("jobRotation"),
      children: (
        <JobRotation
          filter={filter}
          onSubmit={submitCount}
          activeTabKey={activeTabKey}
        />
      ),
    },
  ];

  return (
    <div className="bargeImport-area">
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
              dateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
              activity: "",
            }}
            onFinish={onFinish}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                width: "100%",
              }}
            >
              <Col className="filter-field">
                <Form.Item name="shipKey" style={{ margin: 0 }}>
                  <InputShip
                    isBarge={true}
                    onSelectShip={(ship) => {
                      serviceForm.setFieldsValue({ shipKey: ship.shipKey });
                    }}
                  />
                </Form.Item>
              </Col>

              <Col className="filter-field">
                <Form.Item name="dateRange" style={{ margin: 0 }}>
                  <CRangePicker
                    label={[t("fromOrderDate"), t("toOrderDate")]}
                    className="input-field"
                    onChange={(dates) => {
                      if (dates && dates[0] && dates[1]) {
                        // Lấy giá trị timeIn và timeOut dưới dạng ISO string
                        setStartDate(dates[0]);
                        setEndDate(dates[1]);
                      } else {
                        setStartDate(null);
                        setEndDate(null);
                      }
                    }}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>

              <Col className="radio-field">
                <h4
                  style={{
                    fontWeight: 600,
                    textWrap: "nowrap",
                    display: "flex",
                    alignItems: "center",
                    width: "auto",
                    // fontSize: "10px",
                  }}
                >
                  {t("activity")}
                </h4>
                <div className="radio-group">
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

              <Col className="radio-field">
                <h4
                  style={{
                    fontWeight: 600,
                    textWrap: "nowrap",
                    display: "flex",
                    alignItems: "center",
                    width: "auto",
                  }}
                >
                  {t("exportType")}
                </h4>
                <div className="radio-group">
                  <CRadio
                    checked={tempValues.isXuatSaLan}
                    onChange={() => handleExportTypeChange(true)}
                  >
                    {t("bargeExport")}
                  </CRadio>
                  <CRadio
                    checked={!tempValues.isXuatSaLan}
                    onChange={() => handleExportTypeChange(false)}
                  >
                    {t("internalExport")}
                  </CRadio>
                </div>
              </Col>

              <Col className="query-btn-area">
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
            </div>
          </Form>
        }
        content2={
          <Tabs
            defaultActiveKey="1"
            items={items}
            onChange={(key) => {
              setActiveTabKey(key);
            }}
          />
        }
      />
    </div>
  );
}

export default BargeExport;
