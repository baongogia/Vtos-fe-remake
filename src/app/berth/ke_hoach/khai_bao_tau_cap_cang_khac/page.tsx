/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CShipAutoComplete from "@/components/basicUI/CapiSelect/ShipNameSelect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Form, Row } from "antd";
import { CheckboxProps } from "antd/lib";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import { FaRegPenToSquare } from "react-icons/fa6";
import { GrUpdate } from "react-icons/gr";
import { TiCancel } from "react-icons/ti";
import "./index.scss";

const DeclareShipAnotherPort: React.FC = () => {
  const t = useTranslations("DeclareShipAnotherPort"); // Use translations for ContainerStatus
  const [form] = Form.useForm();
  const [otherPort] = useState(false);
  const [shipCD, setShipCD] = useState("");
  console.log(shipCD);

  const onChange: CheckboxProps["onChange"] = (e) => {
    console.log(`checked = ${e.target.checked}`);
  };

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({
      shipCode: selectedShip.shipCD,
      operator: selectedShip.oprID,
    });
    setShipCD(selectedShip.shipCD);
  };

  return (
    <div className="declareShipAnotherPort-area">
      <div style={{ display: "flex", gap: "12px" }}>
        <div style={{ width: "100%" }}>
          <LayoutContent
            layoutType={1}
            content1={
              <>
                <Form
                  form={form}
                  name="validateOnly"
                  layout="vertical"
                  className="antd-form"
                >
                  <Row gutter={[12, 12]}>
                    <Col className="gutter-row" span={12}>
                      <Form.Item name="shipName">
                        <CShipAutoComplete
                          onSelectShip={handleSelectShip}
                          label={t("shipName")}
                          style={{ width: "100%" }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <Form.Item name="shipCode">
                        <CInputLabel label={t("shipCode")} />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <Form.Item name="shipYear">
                        <CInputLabel label={t("shipYear")} type="number" />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <Form.Item name="shipVoy">
                        <CInputLabel label={t("shipVoy")} />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <Form.Item
                        name="imVoy"
                        rules={[
                          {
                            required: true,
                            message: t("fillIn") + t("imVoy"),
                          },
                        ]}
                      >
                        <CInputLabel label={t("imVoy")} />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={9}>
                      <Form.Item
                        name="exVoy"
                        rules={[
                          {
                            required: true,
                            message: t("fillIn") + t("exVoy"),
                          },
                        ]}
                      >
                        <CInputLabel label={t("exVoy")} />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={3}>
                      <Form.Item name="otherPort">
                        <CcheckBox
                          onChange={onChange}
                          checked={otherPort === true}
                        >
                          {t("otherPort")}
                        </CcheckBox>
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <Form.Item name="operator">
                        <CInputLabel label={t("operator")} />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <Form.Item name="lane">
                        <Cselect
                          label={t("lane")}
                          style={{ width: "100%" }}
                          options={[
                            {
                              value: "1 ",
                              label: "HPCL",
                            },
                            {
                              value: "2",
                              label: "JSCL",
                            },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <div
                      style={{
                        width: "100%",
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                    >
                      <div>
                        <Form.Item name="update">
                          <Button
                            className="btn-query"
                            htmlType="submit"
                            style={{
                              width: "100%",
                              padding: "17px",
                              border: "1px solid #5DC9EF",
                              borderRadius: "4px",
                              fontWeight: "bold",
                              backgroundColor: "white",
                              color: "#5DC9EF",
                              whiteSpace: "nowrap",
                              flexShrink: 0,
                            }}
                            disabled
                          >
                            <GrUpdate size={20} />
                            {t("update")}
                          </Button>
                        </Form.Item>
                      </div>

                      <div style={{ display: "flex", gap: "12px" }}>
                        <div>
                          <Form.Item name="save">
                            <Button
                              className="btn-query"
                              htmlType="submit"
                              style={{
                                width: "100%",
                                padding: "17px",
                                border: "1px solid #D83232",
                                borderRadius: "4px",
                                fontWeight: "bold",
                                backgroundColor: "white",
                                color: "#D83232",
                                whiteSpace: "nowrap",
                                flexShrink: 0,
                              }}
                              disabled
                            >
                              <TiCancel size={20} />
                              {t("cancelVoy")}
                            </Button>
                          </Form.Item>
                        </div>
                        <div>
                          <Form.Item name="save">
                            <Button
                              className="btn-register"
                              htmlType="submit"
                              style={{
                                width: "100%",
                                padding: "17px",
                                border: "1px solid #5DC9EF",
                                borderRadius: "4px",
                                fontWeight: "bold",
                                backgroundColor: "#5DC9EF",
                                color: "white",
                                whiteSpace: "nowrap",
                                flexShrink: 0,
                              }}
                            >
                              <FaRegPenToSquare size={20} />
                              {t("RegisterVoy")}
                            </Button>
                          </Form.Item>
                        </div>
                      </div>
                    </div>
                  </Row>
                </Form>
              </>
            }
          />
        </div>
      </div>
    </div>
  );
};

export default DeclareShipAnotherPort;
