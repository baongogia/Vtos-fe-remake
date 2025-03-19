/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import LayoutContent from "@/components/layoutContent";
import Loading from "@/components/LoadingPage";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import {
  getOutBound,
  printInBound,
  printOutBound,
} from "@/services/ship-planning/api";
import { Button, Card, Col, Radio, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";
import { IoMdSave } from "react-icons/io";
import { useSelector } from "react-redux";
import { useReactToPrint } from "react-to-print";
import "./index.scss";
import { PrintAllTemplates } from "./PrintAllTemplates";
// Khai báo kiểu cho các key của checkboxStates
type CheckboxKey =
  | "all"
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
  const [dataBay, setDataBay] = useState<any>([]);
  const [isLoading, setIsLoading] = useState(false); // State để quản lý trạng thái loading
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
  const [containerListROB, setContainerListROB] = useState(false);
  const [exportVesselContainerList, setExportVesselContainerList] =
    useState(false);
  const handleContainerListROBChange = () => {
    setContainerListROB((prev) => !prev);
  };

  const handleExportVesselContainerListChange = () => {
    setExportVesselContainerList((prev) => !prev);
  };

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

  // First, add a new state to track inbound/outbound selection
  const [direction, setDirection] = useState<"inbound" | "outbound">("inbound");

  // Add this state to track plan/actual selection
  const [planActual, setPlanActual] = useState("plan");

  // Create constants for the checkbox options
  const INBOUND_OPTIONS: CheckboxKey[] = [
    "all",
    "pol",
    "pod",
    "finalPod",
    "specialCargo",
    "specialContainer",
    "grossWeight",
  ];

  const OUTBOUND_OPTIONS: CheckboxKey[] = [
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
  ];

  // Add new state for selected options array
  const [selectedOptions, setSelectedOptions] = useState<CheckboxKey[]>([]);
  const [options, setOptions] = useState<CheckboxKey[]>([]);

  // Modify the handleCheckboxChange function to update both states
  const handleCheckboxChange = (name: CheckboxKey) => {
    if (name === "all") {
      const newState = !checkboxStates.all;
      setCheckboxStates((prevState) => {
        const updatedState: Record<CheckboxKey, boolean> = { ...prevState };
        const currentOptions =
          direction === "inbound" ? INBOUND_OPTIONS : OUTBOUND_OPTIONS;

        currentOptions.forEach((key) => {
          updatedState[key] = newState;
        });

        // Update selectedOptions array
        const newSelectedOptions = newState
          ? currentOptions.filter((key) => key !== "all")
          : [];
        setSelectedOptions(newSelectedOptions);

        return updatedState;
      });
    } else {
      setCheckboxStates((prevState) => {
        const updatedState = {
          ...prevState,
          [name]: !prevState[name],
        };

        const currentOptions =
          direction === "inbound" ? INBOUND_OPTIONS : OUTBOUND_OPTIONS;
        const optionsToCheck = currentOptions.filter((key) => key !== "all");

        updatedState.all = optionsToCheck.every((key) => updatedState[key]);

        // Update selectedOptions array
        const newSelectedOptions = optionsToCheck.filter((key) =>
          key === name ? !prevState[key] : updatedState[key]
        );
        setSelectedOptions(newSelectedOptions);

        return updatedState;
      });
    }
  };
  const handlePrint = () => {
    setIsLoading(true); // Bật trạng thái loading=
    setOptions(selectedOptions);
    handleFetchInbound();
    setTimeout(() => {
      printFn();
      setIsLoading(false); // Tắt trạng thái loading sau khi hoàn tất
    }, 5000);
  };

  const handleFetchInbound = useCallback(async () => {
    try {
      const shipKey = shipData!.shipKey!;
      const chkListContROB = containerListROB;
      if (direction === "inbound") {
        const res = await printInBound(
          shipKey,
          selectedOptions,
          chkListContROB
        );
        setDataBay(res.data.data);
      } else if (direction === "outbound") {
        const res = await printOutBound(
          shipKey,
          selectedOptions,
          selectedData === "plan",
          chkListContROB
        );
        setDataBay(res.data.data);
      }
    } catch (error) {
      console.log(error);
    }
  }, [direction, selectedOptions, containerListROB]);

  // You can now use selectedOptions array anywhere in your component
  // It will contain only the keys that are true in checkboxStates, excluding "all"
  // console.log("selectedOptions", selectedOptions);
  // console.log("check", checkboxStates);

  return (
    <>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            {isLoading && (
              <Loading fullscreen={true} message="Saving ship design..." />
            )}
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
                    <Button
                      className="print-button"
                      icon={<IoMdSave size={18} />}
                      style={{
                        padding: "18px",
                        border: "1px solid #5dc9ef",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        color: "#5dc9ef",
                      }}
                      onClick={handlePrint}
                    >
                      {t("print")}
                    </Button>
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
                              onChange={(e) => setDirection(e.target.value)}
                            >
                              <Radio value="inbound">{t("inbound")}</Radio>
                              <Radio value="outbound">{t("outbound")}</Radio>
                            </Radio.Group>
                          </Card>
                        </Col>
                        <Col span={12}>
                          <Card
                            bordered={false}
                            style={{
                              height: 168,
                              border: "1px dashed #5dc9ef",
                            }}
                          >
                            <p>{t("planActual")}</p>
                            <Radio.Group
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "12px",
                                marginTop: "12px",
                              }}
                              value={planActual}
                              onChange={(e) => setPlanActual(e.target.value)}
                              disabled={direction === "inbound"}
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
                              {/* <Radio value="prelan">{t("prelan")}</Radio> */}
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
                                onChange={() =>
                                  setSelectedColor((prev) => !prev)
                                }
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
                                checked={containerListROB}
                                onChange={handleContainerListROBChange}
                              >
                                {t("containerListROB")}
                              </CcheckBox>
                              <CcheckBox
                                checked={exportVesselContainerList}
                                onChange={handleExportVesselContainerListChange}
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
                        {(direction === "inbound"
                          ? INBOUND_OPTIONS
                          : OUTBOUND_OPTIONS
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
          </>
        }
      />
      {/*className="displayNone" */}
      <div>
        <PrintAllTemplates
          ref={componentRef}
          selectedOptions={options}
          blockData={blockData}
          selectedColor={selectedColor}
          data={dataBay}
        />
      </div>
    </>
  );
}

export default PrintPlan;
