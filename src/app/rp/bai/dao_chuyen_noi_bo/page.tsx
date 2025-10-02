/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Button, Col, Form, Row, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import Detail from "./Detail";
import General from "./General";
import LayoutContent from "@/components/layoutContent";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import Cselect from "@/components/basicUI/Cselect";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useState } from "react";
import CEquipmentSelect from "@/components/basicUI/CapiSelect/EquipmentSelect";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CRangePicker from "@/components/basicUI/CrangePicker";
import dayjs from "dayjs";

function InternalYardRelocation() {
  const t = useTranslations("InternalYardRelocation");
  const d = useTranslations("General");
  const [form] = Form.useForm();
  const [filter, setFilter] = useState<any>({});
  const [submitCount, setSubmitCount] = useState(0);
  const [activeTabKey, setActiveTabKey] = useState("1");
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
    dayjs().startOf("day")
  );
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
    dayjs().endOf("day")
  );

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("detail"),
      children: (
        <Detail
          filter={filter}
          onSubmit={submitCount}
          activeTabKey={activeTabKey}
        />
      ),
    },
    {
      key: "2",
      label: t("general"),
      children: (
        <General
          filter={filter}
          onSubmit={submitCount}
          activeTabKey={activeTabKey}
        />
      ),
    },
  ];
  const onFinish = (values: any) => {
    const fromDate = startDate ? dayjs(startDate).toISOString() : "";
    const toDate = endDate ? dayjs(endDate).toISOString() : "";

    setFilter({
      fromDate,
      toDate,
      operationCode: values.operationCode,
      isoSizeType: values.isoSizeType,
      status: values.status,
      equPre: values.equPre,
    });
    setSubmitCount((prev) => prev + 1);
  };
  return (
    <LayoutContent
      layoutType={5}
      option={{ sizeAdjust: [3, 7] }}
      content1={
        <>
          <Form
            form={form}
            onFinish={onFinish}
            initialValues={{
              filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
            }}
          >
            <Row
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
              gutter={[12, 12]}
            >
              <Col className="gutter-row" span={24}>
                <Form.Item name="filterDateRange" style={{ margin: 0 }}>
                  <CRangePicker
                    label={[t("fromDate"), t("toDate")]}
                    className="input-field"
                    onChange={(dates) => {
                      if (dates && dates[0] && dates[1]) {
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
              <Col className="gutter-row" span={24}>
                <Form.Item style={{ margin: 0 }} name="operationCode">
                  <CoperatorSelect
                    isOpr
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                    label={d("operator")}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={24}>
                <Form.Item style={{ margin: 0 }} name="isoSizeType">
                  <Cselect
                    label={d("isoSztp")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                    options={[
                      { value: null, label: "*" },
                      { value: "20", label: "20" },
                      { value: "40", label: "40" },
                      { value: "45", label: "45" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={24}>
                <Form.Item style={{ margin: 0 }} name="status">
                  <CFESelect
                    style={{ width: "100%", height: 36 }}
                    label={d("status")}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={24}>
                <Form.Item style={{ margin: 0 }} name="equPre">
                  <CEquipmentSelect
                    label={d("upVehicle")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                    filterType="RS"
                  />
                </Form.Item>
              </Col>
              <Col
                className="gutter-row"
                span={24}
                style={{ display: "flex", textAlign: "center", justifyContent: "center" }}
              >
                <Button
                  className="btn-query"
                  type="default"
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
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} /> {d("truyvan")}
                </Button>
              </Col>
            </Row>
          </Form>
        </>
      }
      content2={
        <Tabs
          items={items}
          activeKey={activeTabKey}
          onChange={(key) => {
            setActiveTabKey(key);
            // setSubmitCount(0);
          }}
        />
      }
    />
  );
}

export default InternalYardRelocation;
