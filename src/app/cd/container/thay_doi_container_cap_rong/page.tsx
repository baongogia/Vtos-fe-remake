"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Form, Row } from "antd";
import TextArea from "antd/es/input/TextArea";
import { useTranslations } from "next-intl";
import React, { useState } from "react";

function EmptyContainerReleaseChange() {
  const t = useTranslations("EmptyContainerReleaseChange");
  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    console.log("Change:", e.target.value);
  };
  const [form] = Form.useForm();
  const [isFormValid, setIsFormValid] = useState(false);
  console.log(isFormValid);

  const handleFormChange = () => {
    const hasErrors = form.getFieldsError().some(({ errors }) => errors.length);
    const isTouched = form.isFieldsTouched(true);
    setIsFormValid(!hasErrors && isTouched);
  };

  return (
    <>
      <LayoutContent
        layoutType={1}
        content1={
          <Form
            form={form}
            name="validateOnly"
            layout="vertical"
            className="empty-container"
            onValuesChange={handleFormChange}
          >
            <Row gutter={24}>
              {/* section left */}
              <Col span={16}>
                <Row gutter={12}>
                  <Col className="gutter-row" span={12}>
                    <CInputLabel label={t("commandNo")} />
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <CInputLabel label={t("containerNo")} />
                  </Col>
                </Row>
                <h3
                  style={{
                    fontSize: "25px",
                    marginTop: "12px",
                    marginBottom: "12px",
                  }}
                >
                  {t("orderInfo")}
                </h3>
                <Row gutter={12}>
                  <Col className="gutter-row rows-gap" span={12}>
                    <CInputLabel label={t("inspectionCompany")} />
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <CInputLabel label={t("bookingNo")} />
                  </Col>

                  <Col className="gutter-row rows-gap" span={6}>
                    <Cselect
                      placeholder={t("size")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Col>
                  <Col className="gutter-row" span={6}>
                    <Cselect
                      placeholder={t("iso")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <CInputLabel label={t("plan")} />
                  </Col>

                  <Col className="gutter-row rows-gap" span={12}>
                    <CInputLabel label={t("status")} />
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <CInputLabel label={t("seal")} />
                  </Col>

                  <Col className="gutter-row rows-gap" span={12}>
                    <CInputLabel label={t("fE")} />
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <CInputLabel label={t("truckNo")} />
                  </Col>

                  <Col className="gutter-row rows-gap" span={12}>
                    <CInputLabel label={t("yardLocation")} />
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <CInputLabel label={t("remoocNo")} />
                  </Col>

                  <Col className="gutter-row rows-gap" span={12}>
                    <CInputLabel label={t("containerCondition")} />
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <CInputLabel label={t("orderExpiry")} />
                  </Col>

                  <Col className="gutter-row rows-gap" span={12}>
                    <CInputLabel label={t("entryDate")} />
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <CInputLabel label={t("exitDate")} />
                  </Col>

                  <Col className="gutter-row rows-gap" span={24}>
                    <TextArea
                      showCount
                      maxLength={100}
                      onChange={onChange}
                      placeholder={t("notes")}
                      style={{ height: 120, resize: "none" }}
                    />
                  </Col>
                </Row>
              </Col>

              {/* section right  */}
              <Col span={8}>
                <Row gutter={12}>
                  <Col className="gutter-row" span={15}>
                    <CInputLabel label={t("newContainer")} />
                  </Col>
                  <Col className="gutter-row" span={3}>
                    <Button
                      className="check-btn"
                      style={{
                        border: "1px solid #79D9FC",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        color: "#79D9FC",
                        width: "130px",
                        height: "36px",
                        marginLeft: "40px",
                      }}
                    >
                      {t("check")}
                    </Button>
                  </Col>
                </Row>
                <h3
                  style={{
                    fontSize: "25px",
                    marginTop: "12px",
                    marginBottom: "12px",
                  }}
                >
                  {t("newContainerInfo")}
                </h3>
                <Row gutter={12}>
                  <Col className="gutter-row rows-gap" span={24}>
                    <CInputLabel label={t("inspectionCompany")} />
                  </Col>
                  <Col className="gutter-row rows-gap" span={12}>
                    <Cselect
                      placeholder={t("size")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <Cselect
                      placeholder={t("iso")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Col>
                  <Col className="gutter-row rows-gap" span={24}>
                    <CInputLabel label={t("status")} />
                  </Col>
                  <Col className="gutter-row rows-gap" span={24}>
                    <CInputLabel label={t("fE")} />
                  </Col>
                  <Col className="gutter-row rows-gap" span={24}>
                    <CInputLabel label={t("yardLocation")} />
                  </Col>
                  <Col className="gutter-row rows-gap" span={24}>
                    <CInputLabel label={t("containerCondition")} />
                  </Col>
                  <Col className="gutter-row rows-gap" span={24}>
                    <CInputLabel label={t("plan")} />
                  </Col>
                  <Col className="gutter-row rows-gap" span={24}>
                    <CInputLabel label={t("bookingNo")} />
                  </Col>
                  <Col
                    className="gutter-row"
                    span={24}
                    style={{ textAlign: "center" }}
                  >
                    <Button
                      className="cancel-btn"
                      style={{
                        marginRight: "12px",
                        border: "1px solid #D83232",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        color: "#D83232",
                        width: "130px",
                        height: "36px",
                      }}
                    >
                      {t("cancelChanges")}
                    </Button>
                    <Button
                      className="save-btn"
                      style={{
                        border: "1px solid #1CCA93",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        color: "#1CCA93",
                        width: "130px",
                        height: "36px",
                      }}
                      onClick={() => {
                        form.submit();
                      }}
                    >
                      {t("saveChanges")}
                    </Button>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Form>
        }
      />
    </>
  );
}

export default EmptyContainerReleaseChange;
