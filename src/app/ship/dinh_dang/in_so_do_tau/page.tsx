/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Col, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { FiBox } from "react-icons/fi";
import { IoGridOutline } from "react-icons/io5";
import "./index.scss";
import BayContainerPrint from "@/components/BayDesign";
import { useReactToPrint } from "react-to-print";

function PrintShipPlan() {
  const t = useTranslations("PrintShipPlan");
  const [selectedData, setSelectedData] = useState("");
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
    }
  `,
  });

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      if (scrollPosition > 100) {
        console.log("Scrolled more than 100px");
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Remove horizontal scrollbar
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  return (
    <>
      <Row>
        <Col
          onClick={() => setSelectedData("general")}
          style={{
            backgroundColor:
              selectedData === "general"
                ? "rgba(0, 204, 255, 0.5)"
                : "rgba(175, 172, 190, 0.5)",
          }}
          className="printmap"
          span={12}
        >
          {t("general")}
          <button
            style={{
              position: "absolute",
              top: "52%",
              left: "45%",
              transform: "translate(-50%,-50%)",
              margin: 20,
              opacity: selectedData === "general" ? 1 : 0,
              zIndex: 1,
            }}
            onClick={() => printFn()}
            className="custom-btn btn-printmap"
          >
            <span>Click!</span>
            <span>Print</span>
          </button>
          <div className="printmap__icon">
            <IoGridOutline size={250} />
          </div>
        </Col>
        <Col
          onClick={() => setSelectedData("details")}
          style={{
            backgroundColor:
              selectedData === "details"
                ? "rgba(0, 204, 255, 0.5)"
                : "rgba(175, 172, 190, 0.5)",
          }}
          className="printmap__part2"
          span={12}
        >
          {t("detail")}
          <button
            style={{
              position: "absolute",
              top: "52%",
              left: "45%",
              transform: "translate(-50%,-50%)",
              margin: 20,
              opacity: selectedData === "details" ? 1 : 0,
              zIndex: 1,
            }}
            className="custom-btn btn-printmap"
            onClick={() => printFn()}
          >
            <span>Click!</span>
            <span>Print</span>
          </button>
          <div className="printmap__icon">
            <FiBox size={250} />
          </div>
        </Col>
      </Row>
      <div style={{ display: "none" }}>
        <BayContainerPrint ref={componentRef} />
      </div>
    </>
  );
}

export default PrintShipPlan;
