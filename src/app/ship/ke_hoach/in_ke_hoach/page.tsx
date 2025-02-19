"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import CcheckBox from "@/components/basicUI/CcheckBox";
import LayoutContent from "@/components/layoutContent";
import { Card, Col, Radio, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { IoIosCloseCircle, IoMdSave } from "react-icons/io";
import { RiFileExcel2Line, RiFilePdfLine } from "react-icons/ri";
import "./index.scss";
import TemplateBay from "./templateBay";
import { useReactToPrint } from "react-to-print";
import { useSelector } from "react-redux";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import { getOutBound } from "@/services/ship-planning/api";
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
interface BlockData {
  portCD: string;
  backColor: string;
  foreColor?: string;
}
function PrintPlan() {
  const t = useTranslations("PrintPlan");
  const [selectedData, setSelectedData] = useState("general");
  const [selectedColor, setSelectedColor] = useState(false);
  const componentRef = React.useRef(null);
  const handleAfterPrint = React.useCallback(() => {
    console.log("`onAfterPrint` called");
    // Reset any changes made during printing
    document.body.style.overflow = "";
  }, []);

  const handleBeforePrint = React.useCallback(() => {
    console.log("`onBeforePrint` called");
    // Add any pre-print preparation if needed
    document.body.style.overflow = "visible";
    return Promise.resolve();
  }, []);

  const printFn = useReactToPrint({
    contentRef: componentRef,
    documentTitle: "Ship Bay Plan",
    onBeforePrint: handleBeforePrint,
    onAfterPrint: handleAfterPrint,
    pageStyle: `
    @media print {
      body {
        zoom: ${
          selectedData === "general" ? "100%" : "116%"
        }; /* Điều chỉnh tỷ lệ */
      }
      @page {
        size: ${selectedData === "general" ? "641mm 678mm" : "100%"};
        margin: 10mm;
      }
         .modal-cell {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;

    // Đảm bảo background color được in
    &[style*="background-color"] {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
      forced-color-adjust: none !important;
    }
  }

        /* Thêm CSS cho đường chéo khi in */
      .diagonal-line {
        position: absolute !important;
        width: 80px !important;
        height: 2px !important;
        background-color: gray !important;
        transform-origin: left center !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      .diagonal-line-1 {
        transform: rotate(29deg) !important;
        top: 0 !important;
        left: 0 !important;
      }
      .diagonal-line-2 {
        transform: rotate(-29deg) !important;
        top: 38px !important;
        left: 0 !important;
      }
    }
  `,
  });
  const [blockData, setBlockData] = useState<BlockData[]>([]);
  const { shipData } = useSelector(selectShipData);
  const fetchDataFilter = async () => {
    try {
      if (!shipData?.shipKey || !shipData?.laneCD) return;
      const responseBlock = await getOutBound(shipData.laneCD);
      setBlockData(responseBlock.data.data);
    } catch (error) {
      console.error("Error fetching destination pod:", error);
    }
  };
  useEffect(() => {
    fetchDataFilter();
  }, [shipData?.shipKey]);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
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

  return (
    <>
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
                      onClick={() => printFn()}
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

            <Row gutter={145} className="check_main">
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
                          className="plan-border"
                          justify="space-between"
                          style={{ padding: "6px 12px" }}
                        >
                          <Radio.Group
                            defaultValue="general"
                            onChange={(e) => setSelectedData(e.target.value)}
                          >
                            <Radio value="general">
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
                              checked={selectedColor}
                              onChange={() => setSelectedColor((prev) => !prev)}
                            >
                              {t("color")}
                            </CcheckBox>
                          </Card>
                        </div>
                      </Col>

                      <Col className="ROB-card" span={12}>
                        <div style={{ height: 29 }}></div>
                        <Card
                          className="custom-card-padding"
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
                                handleCheckboxChange(
                                  "exportVesselContainerList"
                                )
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
                className="option-border"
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
      <div className="displayNone">
        <TemplateBay
          ref={componentRef}
          blockData={blockData}
          pod="FPOD"
          selectedColor={selectedColor}
        />
      </div>
    </>
  );
}

export default PrintPlan;
