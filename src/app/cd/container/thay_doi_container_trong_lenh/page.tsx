/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Row } from "antd";
import TextArea from "antd/es/input/TextArea";
import { useTranslations } from "next-intl";
import React from "react";
import { CiSquareChevLeft, CiSquareChevRight } from "react-icons/ci";

const ContainerInternalNote: React.FC = () => {
  const t = useTranslations("ContainerInternalNote");
  return (
    <div style={{ width: "100%", height: "100%", backgroundColor: "white" }}>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
              className=""
            >
              {/* Form 1 */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  width: "65%",
                  marginLeft: "12px",
                }}
                className=""
              >
                {/* Title */}
                <div
                  style={{
                    fontWeight: "500",
                    fontSize: "30px",
                  }}
                  className=""
                >
                  {t("orderInfo")}
                </div>
                {/* Checkbox */}
                <Row gutter={12} align="middle">
                  <Col className="gutter-row" span={12}>
                    <CcheckBox>{t("emptyOrder")}</CcheckBox>
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <CcheckBox>{t("cargoOrder")}</CcheckBox>
                  </Col>
                </Row>
                {/* Select */}
                <div style={{ padding: "20px", marginLeft: "-20px" }}>
                  <Row gutter={[16, 16]}>
                    <Col className="gutter-row" span={12}>
                      <CInputLabel label={t("orderNumber")} />
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <CInputLabel label={t("containerNumber")} />
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <CInputLabel label={t("inspectionGoods")} />
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <CInputLabel label={t("bookingNumber")} />
                    </Col>
                    <Col className="gutter-row" span={6}>
                      <Cselect
                        placeholder={t("size")}
                        style={{ width: "100%", height: "100%" }}
                      ></Cselect>
                    </Col>
                    <Col className="gutter-row" span={6}>
                      <Cselect
                        placeholder="ISO"
                        style={{ width: "100%", height: "100%" }}
                      ></Cselect>
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <CInputLabel label={t("plan")} />
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <CInputLabel label={t("status")} />
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <CInputLabel label={t("seal")} />
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <CInputLabel label="F / E" />
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <CInputLabel label={t("yardPosition")} />
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <CInputLabel label={t("shellCondition")} />
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <CInputLabel label={t("orderExpiration")} />
                    </Col>
                  </Row>
                  <Row gutter={12} style={{ marginTop: "12px" }} align="middle">
                    <Col className="gutter-row" span={24}>
                      <TextArea
                        showCount
                        placeholder={t("note")}
                        maxLength={100}
                        style={{ height: "15vh" }}
                      />
                    </Col>
                  </Row>
                  {/* Next/Back */}
                  <Row
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      marginTop: "12px",
                      gap: "20px",
                    }}
                    gutter={12}
                  >
                    <Col className="gutter-row" span={1}>
                      <CiSquareChevLeft size={40} />
                    </Col>
                    <Col className="gutter-row" span={1}>
                      <CiSquareChevRight size={40} />
                    </Col>
                  </Row>
                </div>
              </div>
              {/* Form 2 */}
              <div
                style={{
                  width: "30%",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
                className=""
              >
                <Row gutter={12} align="middle">
                  <Col className="gutter-row" span={19}>
                    <CInputLabel label={t("newcont")} />
                  </Col>
                  <Col className="gutter-row" span={5}>
                    <Button
                      style={{
                        padding: "22px",
                        width: "100%",
                        border: "1px solid #12825F",
                        borderRadius: "4px",
                        backgroundColor: "#12825F",
                        color: "white",
                        fontWeight: "bold",
                      }}
                    >
                      {t("update")}
                    </Button>
                  </Col>
                </Row>
                <Row gutter={12}>
                  <Col className="gutter-row">
                    <p
                      style={{
                        fontWeight: "500",
                        fontSize: "30px",
                      }}
                    >
                      {t("continfo")}
                    </p>
                  </Col>
                </Row>
                <Row gutter={[12, 12]}>
                  <Col className="gutter-row" span={24}>
                    <CInputLabel label={t("newInspectionGoods")} />
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <CInputLabel label={t("size/iso")} />
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <CInputLabel label={""} />
                  </Col>
                  <Col className="gutter-row" span={24}>
                    <CInputLabel label={"F/E"} />
                  </Col>
                  <Col className="gutter-row" span={24}>
                    <CInputLabel label={t("newYardPosition")} />
                  </Col>
                  <Col className="gutter-row" span={24}>
                    <CInputLabel label={t("newShellCondition")} />
                  </Col>
                  <Col className="gutter-row" span={24}>
                    <CInputLabel label={t("newPlan")} />
                  </Col>
                  <Col className="gutter-row" span={24}>
                    <CInputLabel label={t("newBookingNumber")} />
                  </Col>
                </Row>
                <Row>
                  <Col className="gutter-row" span={24}>
                    <TextArea
                      showCount
                      placeholder={t("note")}
                      maxLength={100}
                      style={{ height: "11vh" }}
                    />
                  </Col>
                </Row>
              </div>
            </div>
          </>
        }
      />
    </div>
  );
};

export default ContainerInternalNote;
