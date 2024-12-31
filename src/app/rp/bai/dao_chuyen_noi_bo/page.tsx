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
import { DatePickerProps } from "antd/lib";
import { GetProps } from "react-redux";
import { DatePicker } from "antd";
type RangePickerProps = GetProps<typeof DatePicker.RangePicker>;
const { RangePicker } = DatePicker;
const onOk = (value: DatePickerProps["value"] | RangePickerProps["value"]) => {
  console.log("onOk: ", value);
};
function InternalYardRelocation() {
  const t = useTranslations("InternalYardRelocation");
  const d = useTranslations("General");
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("general"),
      children: <General />,
    },
    {
      key: "2",
      label: t("detail"),
      children: <Detail />,
    },
  ];
  return (
    <LayoutContent
      layoutType={9}
      content1={
        <>
          <Form>
            <Row
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
              gutter={12}
            >
              <Col className="gutter-row" span={5}>
                <Form.Item style={{ margin: 0 }}>
                  <RangePicker
                    showTime={{ format: "HH:mm" }}
                    format="YYYY-MM-DD HH:mm"
                    onChange={(dateString) => {
                      console.log("Formatted Selected Time: ", dateString);
                    }}
                    onOk={onOk}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item style={{ margin: 0 }} name="statusSelected">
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
              <Col className="gutter-row" span={4}>
                <Form.Item style={{ margin: 0 }} name="pod">
                  <Cselect
                    label={d("isoSztp")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                    options={[
                      { value: "1", label: "HA" },
                      { value: "2", label: "HA1" },
                      { value: "3", label: "HA1" },
                      { value: "4", label: "HA1" },
                      { value: "5", label: "HA1" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item style={{ margin: 0 }} name="cargoTypeCD">
                  <Cselect
                    label={d("status")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                    options={[
                      { value: "1", label: "F" },
                      { value: "2", label: "E" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={5}>
                <Form.Item style={{ margin: 0 }} name="oprCD">
                  <Cselect
                    label={d("upVehicle")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                    options={[
                      { value: "1", label: "HA" },
                      { value: "2", label: "HA1" },
                      { value: "3", label: "HA1" },
                      { value: "4", label: "HA1" },
                      { value: "5", label: "HA1" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={2}>
                <Button
                  className="btn-query"
                  type="default"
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
      content2={<Tabs items={items} />}
      content3={
        <>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "24px" }}
            className=""
          >
            <div
              className=""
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
                <span>
                  <b>20F: 0</b>
                </span>
                <span>
                  <b>20E: 0</b>
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>40F: 0</b>
                </span>
                <span>
                  <b>40E: 0</b>
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>45F: 0</b>
                </span>
                <span>
                  <b>45E: 0</b>
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  textAlign: "left",
                  gap: "16px",
                }}
              >
                <span>
                  <b>{d("totalcont")}: 0</b>
                </span>
                <span
                  style={{
                    textAlign: "left",
                  }}
                >
                  <b>{d("totalteu")}: </b>0.0000
                </span>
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
              <b> {d("totalweight")}: 0</b>
            </div>
          </div>
        </>
      }
    />
  );
}

export default InternalYardRelocation;
