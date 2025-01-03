/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CSelectShipCode from "@/components/basicUI/CapiSelect/cSelectShipCode";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { SaveOutlined } from "@ant-design/icons";
import { Button, Col, Divider, Form, Input, Radio, Row } from "antd";
import { useTranslations } from "next-intl";
import { useState } from "react";
import "./index.scss";
export default function InformationShip() {
  const [form] = Form.useForm();
  const [isFormValid, setIsFormValid] = useState(false);
  const t = useTranslations("InformationShip");
  const handleFormSubmit = (value: any) => {
    console.log(value);
    const hasErrors = form.getFieldsError().some(({ errors }) => errors.length);
    const isTouched = form.isFieldsTouched(true);
    setIsFormValid(!hasErrors && isTouched);
  };
  console.log(isFormValid);

  return (
    <>
      <LayoutContent
        layoutType={1}
        content1={
          <Form
            form={form}
            name="validateOnly"
            layout="vertical"
            className="antd-form"
            onFinish={handleFormSubmit}
          >
            <p className="antd-form__firstLabel">{t("ship_infor")}</p>
            <Row gutter={12}>
              <Col span={6}>
                <Form.Item
                  required={false}
                  id="shipCode"
                  style={{ margin: 0 }}
                  name="shipCode"
                  rules={[
                    { required: true, message: t("please_select_ship_code") },
                  ]}
                >
                  <CSelectShipCode label={t("ship_code")} />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  required={false}
                  id="shipName"
                  name="shipName"
                  rules={[
                    { required: true, message: t("please_enter_ship_name") },
                  ]}
                  style={{ margin: 0 }}
                >
                  <CInputLabel label={t("ship_name")} />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={[12, 12]}>
              <Col className="px-3" span={12}>
                <Divider
                  style={{ borderColor: "#808080" }}
                  orientation="left"
                  orientationMargin="0"
                >
                  {t("general_information")}
                </Divider>
                <Row gutter={[12, 12]}>
                  <Col span={12}>
                    <Form.Item
                      id="shipType"
                      required={false}
                      name="shipType"
                      style={{ margin: 0 }}
                      rules={[
                        {
                          required: true,
                          message: t("please_select_ship_type"),
                        },
                      ]}
                    >
                      <Cselect
                        label={t("ship_type")}
                        className="antd-form__input"
                        options={[{ value: "demo", label: "Demo" }]}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="inmarsat"
                      name="inmarsat"
                      rules={[
                        { required: true, message: t("please_enter_inmarsat") },
                      ]}
                    >
                      <CInputLabel
                        className="antd-form__input"
                        label={t("inmarsat")}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="shippingLine"
                      name="shippingLine"
                      rules={[
                        {
                          required: true,
                          message: t("please_select_shipping_line"),
                        },
                      ]}
                    >
                      <Cselect
                        label={t("shipping_line")}
                        options={[{ value: "demo", label: "Demo" }]}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="lloyd"
                      name="lloyd"
                      rules={[
                        { required: true, message: t("please_enter_lloyd") },
                      ]}
                    >
                      <CInputLabel label={t("lloyd")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="nationCD"
                      name="nationCD"
                      rules={[
                        {
                          required: true,
                          message: t("please_enter_nation_cd"),
                        },
                      ]}
                    >
                      <Cselect
                        label={t("nation_cd")}
                        options={[{ value: "demo", label: "KR" }]}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="callIMO"
                      name="callIMO"
                      rules={[
                        { required: true, message: t("please_select_imo") },
                      ]}
                    >
                      <CInputLabel label={t("imo")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="callSign"
                      name="callSign"
                      rules={[
                        {
                          required: true,
                          message: t("please_enter_call_sign"),
                        },
                      ]}
                    >
                      <CInputLabel label={t("call_sign")} />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>

              <Col className="px-3" span={12}>
                <Divider
                  style={{ borderColor: "#808080" }}
                  orientation="left"
                  orientationMargin="0"
                >
                  {t("capacity")}
                </Divider>
                <Row gutter={[12, 12]}>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="maxTue"
                      name="maxTue"
                      rules={[
                        { required: true, message: t("please_enter_max_tue") },
                      ]}
                    >
                      <CInputLabel label={t("max_tue_teu")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="maxDeck"
                      name="maxDeck"
                      rules={[
                        { required: true, message: t("please_enter_max_deck") },
                      ]}
                    >
                      <CInputLabel label={t("max_deck_teu")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="summerDraft"
                      name="summerDraft"
                      rules={[
                        {
                          required: true,
                          message: t("please_enter_summer_draft"),
                        },
                      ]}
                    >
                      <CInputLabel label={t("summer_draft")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="maxHold"
                      name="maxHold"
                      rules={[
                        { required: true, message: t("please_enter_max_hold") },
                      ]}
                    >
                      <CInputLabel label={t("max_row_hold")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="grt"
                      name="grt"
                      rules={[
                        { required: true, message: t("please_enter_grt") },
                      ]}
                    >
                      <CInputLabel label={t("grt")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="topTier"
                      name="topTier"
                      rules={[
                        {
                          required: true,
                          message: t("please_enter_top_tier_height"),
                        },
                      ]}
                    >
                      <CInputLabel label={t("top_tier_height")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="dwt"
                      name="dwt"
                      rules={[
                        { required: true, message: t("please_enter_dwt") },
                      ]}
                    >
                      <CInputLabel label={t("dwt")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="maxDefine"
                      name="maxDefine"
                      rules={[
                        {
                          required: true,
                          message: t("please_enter_max_define"),
                        },
                      ]}
                    >
                      <CInputLabel label={t("max_row_define")} />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>
            </Row>
            <Row gutter={24}>
              <Col className="px-3" span={12}>
                <Divider
                  style={{ borderColor: "#808080" }}
                  orientation="left"
                  orientationMargin="0"
                >
                  {t("dimensions")}
                </Divider>
                <Row gutter={[12, 12]}>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="loa"
                      name="loa"
                      rules={[
                        { required: true, message: t("please_enter_loa") },
                      ]}
                    >
                      <CInputLabel label={t("loa_m")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="antennaHeight"
                      name="antennaHeight"
                      rules={[
                        {
                          required: true,
                          message: t("please_enter_antenna_height"),
                        },
                      ]}
                    >
                      <CInputLabel label={t("antenna_height_m")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="lob"
                      name="lob"
                      rules={[
                        { required: true, message: t("please_enter_lob") },
                      ]}
                    >
                      <CInputLabel label={t("lob_m")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="depth"
                      name="depth"
                      rules={[
                        { required: true, message: t("please_enter_depth") },
                      ]}
                    >
                      <CInputLabel label={t("depth")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      style={{ margin: 0 }}
                      required={false}
                      id="maxBeam"
                      name="maxBeam"
                      rules={[
                        { required: true, message: t("please_enter_max_beam") },
                      ]}
                    >
                      <CInputLabel label={t("max_beam")} />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>

              <Col className="px-3" span={12}>
                <Divider
                  style={{ borderColor: "#808080" }}
                  orientation="left"
                  orientationMargin="0"
                >
                  {t("rounding_service_hours")}
                </Divider>
                <Form.Item style={{ margin: 0 }} required={false}>
                  <Radio.Group defaultValue={"0H"}>
                    <Radio id="0h" value="0H">
                      {"0H"}
                    </Radio>
                    <Radio id="0.5h" value="0.5H">
                      {"0.5H"}
                    </Radio>
                    <Radio id="1h" value="1H">
                      {"1H"}
                    </Radio>
                  </Radio.Group>
                </Form.Item>
                <Form.Item>
                  <Input.TextArea />
                </Form.Item>
              </Col>
            </Row>
            <div className="antd-form__save">
              <Button
                onClick={() => {
                  form.submit();
                }}
                // disabled={!isFormValid}
              >
                <span>
                  <SaveOutlined />
                </span>
                {t("save")}
              </Button>
            </div>
          </Form>
        }
      />
    </>
  );
}
