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

function InternalYardRelocation() {
  const t = useTranslations("InternalYardRelocation");
  const d = useTranslations("General");
  const [form] = Form.useForm();
  const [filter, setFilter] = useState<any>({});
  const [submitCount, setSubmitCount] = useState(0);
  const [activeTabKey, setActiveTabKey] = useState("1");
  const [fullData, setFullData] = useState<any>({});

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("detail"),
      children: (
        <Detail
          filter={filter}
          onSubmit={submitCount}
          activeTabKey={activeTabKey}
          setFullData={setFullData}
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
          setFullData={setFullData}
        />
      ),
    },
  ];
  const onFinish = (values: any) => {
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");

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
      layoutType={9}
      content1={
        <>
          <Form form={form} onFinish={onFinish}>
            <Row
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
              gutter={12}
            >
              <Col className="gutter-row" style={{ width: "20%" }}>
                <Form.Item name="dateRange" style={{ margin: 0 }}>
                  <CRangePicker
                    label={[t("fromDate"), t("toDate")]}
                    placeholder={["", ""]}
                    className="input-field"
                    onChange={(dates) => {
                      if (dates && dates[0] && dates[1]) {
                        // Lấy giá trị fromDate và toDate dưới dạng ISO string
                        const fromDate = dates[0].toISOString();
                        const toDate = dates[1].toISOString();
                        // Cập nhật lại giá trị form với ngày đã chuyển đổi
                        form.setFieldsValue({
                          fromDate,
                          toDate,
                        });
                      }
                    }}
                    style={{ width: "100%", height: 36 }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" style={{ width: "18%" }}>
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
              <Col className="gutter-row" style={{ width: "18%" }}>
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
              <Col className="gutter-row" style={{ width: "18%" }}>
                <Form.Item style={{ margin: 0 }} name="status">
                  <CFESelect
                    style={{ width: "100%", height: 36 }}
                    label={d("status")}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" style={{ width: "18%" }}>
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
              <Col className="gutter-row" style={{ width: "8%" }}>
                <Button
                  className="btn-query"
                  type="default"
                  htmlType="submit"
                  style={{
                    padding: "18px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    width: "100%",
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
      content3={
        <>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "24px" }}
            className=""
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>20F:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="sum20f" noStyle>
                        <span>{fullData?.sum20f ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>20E:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="sum20e" noStyle>
                        <span>{fullData?.sum20e ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>40F:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="sum40f" noStyle>
                        <span>{fullData?.sum40f ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>40E:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="sum40e" noStyle>
                        <span>{fullData?.sum40e ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>45F:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="sum45f" noStyle>
                        <span>{fullData?.sum45f ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>45E:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="sum45e" noStyle>
                        <span>{fullData?.sum45e ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>{d("totalcont")}:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="totalContainers" noStyle>
                        <span>{fullData?.totalContainers ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
                <div style={{ display: "flex", gap: "12px" }}>
                  <span>
                    <b>{d("totalteu")}:</b>
                  </span>
                  <span>
                    <b>
                      <Form.Item name="totalTeu" noStyle>
                        <span>{fullData?.totalTeu ?? 1}</span>
                      </Form.Item>
                    </b>
                  </span>
                </div>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "2px",
              }}
              className=""
            >
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>{d("totalweight")}:</b>
                </span>
                <span>
                  <b>
                    <Form.Item name="totalWeight" noStyle>
                      <span>{fullData?.totalWeight ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </div>
          </div>
        </>
      }
    />
  );
}

export default InternalYardRelocation;
