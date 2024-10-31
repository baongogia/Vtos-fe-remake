"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import CcheckBox from "@/components/basicUI/CcheckBox";
import LayoutContent from "@/components/layoutContent";
import { Card, Col, Radio, Row } from "antd";
import { RiFileExcel2Line, RiFilePdfLine } from "react-icons/ri";
import React, { useState } from "react";
import { IoIosCloseCircle, IoMdSave } from "react-icons/io";
import { useTranslations } from "next-intl";
import { Ship } from "@/model/ship/ship-definition/ship";
import ChooseShip from "@/components/modalChooseShip";

// Khai báo kiểu cho các key của checkboxStates
type CheckboxKey =
  | "all"
  | "color"
  | "containerListROB"
  | "exportVesselContainerList"
  | "pol"
  | "pod"
  | "finalPod"
  | "specialCargo"
  | "specialContainer"
  | "grossWeight"
  | "gwWithROB"
  | "grossWeightPODSummary"
  | "gwROBPodSummary";

function PrintPlan() {
  const t = useTranslations("PrintPlan");

  // State quản lý checkbox
  const [checkboxStates, setCheckboxStates] = useState<
    Record<CheckboxKey, boolean>
  >({
    all: false,
    color: false,
    containerListROB: false,
    exportVesselContainerList: false,
    pol: false,
    pod: false,
    finalPod: false,
    specialCargo: false,
    specialContainer: false,
    grossWeight: false,
    gwWithROB: false,
    grossWeightPODSummary: false,
    gwROBPodSummary: false,
  });

  // Hàm xử lý sự thay đổi của checkbox
  const handleCheckboxChange = (name: CheckboxKey) => {
    if (name === "all") {
      // Toggle only the specified checkboxes when "all" is toggled
      const newState = !checkboxStates.all;
      setCheckboxStates((prevState) => {
        const updatedState: Record<CheckboxKey, boolean> = { ...prevState };

        // Update only the relevant keys
        (
          [
            "all",
            "pol",
            "pod",
            "finalPod",
            "specialCargo",
            "specialContainer",
            "grossWeight",
            "gwWithROB",
            "grossWeightPODSummary",
            "gwROBPodSummary",
          ] as CheckboxKey[]
        ).forEach((key) => {
          updatedState[key] = newState;
        });

        return updatedState;
      });
    } else {
      // Toggle individual checkbox and update "all" based on other checkboxes
      setCheckboxStates((prevState) => {
        const updatedState = {
          ...prevState,
          [name]: !prevState[name],
        };

        // If any checkbox is unchecked, set "all" to false; if all are checked, set "all" to true
        updatedState.all = (
          [
            "pol",
            "pod",
            "finalPod",
            "specialCargo",
            "specialContainer",
            "grossWeight",
            "gwWithROB",
            "grossWeightPODSummary",
            "gwROBPodSummary",
          ] as CheckboxKey[]
        ).every((key) => updatedState[key]);

        return updatedState;
      });
    }
  };

  // Choose ship
  const handleSelectShip = (selectedShip: Ship) => {
    localStorage.setItem("selectedData", JSON.stringify(selectedShip));
    window.location.reload();
  };

  const storedShipData = localStorage.getItem("selectedData");
  const selectedData = storedShipData ? JSON.parse(storedShipData) : null;

  if (!selectedData) {
    return <ChooseShip onSelectShip={handleSelectShip} />;
  }

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <Row
          style={{
            width: "100%",
            height: 550,
            padding: "12px",
          }}
          gutter={[12, 12]}
        >
          {/* Button */}
          <Col span={24}>
            <Row style={{ float: "right" }} gutter={16}>
              <Col>
                <Cbutton
                  origin={{
                    bgcolor: "white",
                    color: "#5dc9ef",
                    border: "1px solid #5dc9ef",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                    className=""
                  >
                    <IoMdSave size={18} />
                    {t("print")}
                  </div>
                </Cbutton>
              </Col>
              <Col>
                <Cbutton
                  origin={{
                    bgcolor: "white",
                    color: "#f39c12",
                    border: "1px solid #f39c12",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                    className=""
                  >
                    <RiFilePdfLine size={18} />
                    {t("exportPDF")}
                  </div>
                </Cbutton>
              </Col>
              <Col>
                <Cbutton
                  origin={{
                    bgcolor: "white",
                    color: "#12825f",
                    border: "1px solid #12825f",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                    className=""
                  >
                    <RiFileExcel2Line size={18} />
                    {t("exportExcel")}
                  </div>
                </Cbutton>
              </Col>
              <Col>
                <Cbutton
                  origin={{
                    bgcolor: "white",
                    color: "#d91f11",
                    border: "1px solid #d91f11",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                    className=""
                  >
                    <IoIosCloseCircle size={18} />
                    {t("close")}
                  </div>
                </Cbutton>
              </Col>
            </Row>
          </Col>

          <Row gutter={145}>
            {/* Radio check */}
            <Col span={16}>
              {/* Check box */}
              <Row gutter={[0, 45]}>
                <Col span={24}>
                  <Row gutter={104}>
                    <Col span={12}>
                      <Card
                        bordered={false}
                        style={{
                          height: 168,
                          border: "1px dashed #5dc9ef",
                        }}
                      >
                        <p>{t("inboundOutbound")}</p>
                        <Radio.Group
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "12px",
                            marginTop: "12px",
                          }}
                          defaultValue="inbound"
                        >
                          <Radio value="inbound">{t("inbound")}</Radio>
                          <Radio value="outbound">{t("outbound")}</Radio>
                        </Radio.Group>
                      </Card>
                    </Col>
                    <Col span={12}>
                      <Card
                        bordered={false}
                        style={{ height: 168, border: "1px dashed #5dc9ef" }}
                      >
                        <p>{t("planActual")}</p>
                        <Radio.Group
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "12px",
                            marginTop: "12px",
                          }}
                          defaultValue="plan"
                        >
                          <Radio value="plan">{t("plan")}</Radio>
                          <Radio value="actual">{t("actual")}</Radio>
                        </Radio.Group>
                      </Card>
                    </Col>
                  </Row>
                </Col>
                <Col span={24}>
                  <div style={{ height: 108 }}>
                    <p>{t("overviewDetailedPlan")}</p>
                    <Card
                      style={{
                        height: 75,
                        border: "1px dashed #5dc9ef",
                        marginTop: "12px",
                      }}
                    >
                      <Row
                        justify="space-between"
                        style={{ padding: "6px 12px" }}
                      >
                        <Radio.Group defaultValue="overview">
                          <Radio value="overview">
                            {t("generalFlightPlan")}
                          </Radio>
                          <Radio value="detailed">
                            {t("detailedFlightPlan")}
                          </Radio>
                          <Radio value="prelan">{t("prelan")}</Radio>
                        </Radio.Group>
                      </Row>
                    </Card>
                  </div>
                </Col>
                <Col span={24}>
                  <Row gutter={104}>
                    <Col span={12}>
                      <div style={{ height: 104 }}>
                        <p>{t("definition")}</p>
                        <Card
                          bordered={false}
                          style={{
                            height: 75,
                            border: "1px dashed #5dc9ef",
                            marginTop: "12px",
                          }}
                        >
                          <CcheckBox
                            checked={checkboxStates.color}
                            onChange={() => handleCheckboxChange("color")}
                          >
                            {t("color")}
                          </CcheckBox>
                        </Card>
                      </div>
                    </Col>

                    <Col span={12}>
                      <div style={{ height: 29 }} className=""></div>
                      <Card
                        style={{
                          height: 75,
                          border: "1px dashed #5dc9ef",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "center",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                          }}
                          className=""
                        >
                          <CcheckBox
                            checked={checkboxStates.containerListROB}
                            onChange={() =>
                              handleCheckboxChange("containerListROB")
                            }
                          >
                            {t("containerListROB")}
                          </CcheckBox>
                          <CcheckBox
                            checked={checkboxStates.exportVesselContainerList}
                            onChange={() =>
                              handleCheckboxChange("exportVesselContainerList")
                            }
                          >
                            {t("exportVesselContainerList")}
                          </CcheckBox>
                        </div>
                      </Card>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Col>

            {/* Check */}
            <Col
              style={{
                width: 475,
                height: 470,
                border: "1px solid #cbd4e1",
                padding: "24px",
                borderRadius: 8,
              }}
              span={7}
            >
              <Row gutter={[12, 12]}>
                <Col span={24}>
                  <p>{t("options")}</p>
                </Col>
                <Col span={24}>
                  <Row gutter={[12, 12]}>
                    {(
                      [
                        "all",
                        "pol",
                        "pod",
                        "finalPod",
                        "specialCargo",
                        "specialContainer",
                        "grossWeight",
                        "gwWithROB",
                        "grossWeightPODSummary",
                        "gwROBPodSummary",
                      ] as CheckboxKey[]
                    ).map((key) => (
                      <Col span={24} key={key}>
                        <CcheckBox
                          checked={checkboxStates[key]}
                          onChange={() => handleCheckboxChange(key)}
                        >
                          {t(key)}
                        </CcheckBox>
                      </Col>
                    ))}
                  </Row>
                </Col>
              </Row>
            </Col>
          </Row>
        </Row>
      }
    />
  );
}

export default PrintPlan;
