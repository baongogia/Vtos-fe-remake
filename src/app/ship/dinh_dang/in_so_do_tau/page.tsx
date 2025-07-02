/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { FiBox, FiPrinter } from "react-icons/fi";
import { IoGridOutline } from "react-icons/io5";
import { HiClipboardDocumentList } from "react-icons/hi2";
import "./index.scss";
import BayContainerPrint from "@/components/BayDesign";
import { useReactToPrint } from "react-to-print";

function PrintShipPlan() {
  const t = useTranslations("PrintShipPlan");
  const [selectedData, setSelectedData] = useState("");
  const componentRef = React.useRef(null);
  const handleAfterPrint = React.useCallback(() => {
    document.body.style.overflow = "";
  }, []);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
      document.documentElement.style.overflow = "auto";
    };
  }, []);

  const printFn = useReactToPrint({
    contentRef: componentRef,
    documentTitle: "Ship Bay Plan",
    onAfterPrint: handleAfterPrint,
    pageStyle: `
    @media print {
      body {
        zoom: ${
          selectedData === "general" ? "110%" : "116%"
        }; /* Điều chỉnh tỷ lệ */
      }
      @page {
        size: ${selectedData === "general" ? "641mm 689mm" : "A4 landscape"};
        margin: 0;
      }

      /* Đảm bảo tất cả các page đều có cùng cấu hình */
      @page :first {
        size: ${selectedData === "general" ? "641mm 689mm" : "A4 landscape"};
        margin: 0;
      }

      @page :left {
        size: ${selectedData === "general" ? "641mm 689mm" : "A4 landscape"};
        margin: 0;
      }

      @page :right {
        size: ${selectedData === "general" ? "641mm 689mm" : "A4 landscape"};
        margin: 0;
      }

      /* Force odd pages only */
      @media print {
        @page {
          orphans: 1;
          widows: 1;
        }
      }

      ${
        selectedData === "details"
          ? `      /* Đảm bảo mỗi bay nằm trên một trang riêng */
      .section__bay {
        page-break-after: always !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
        width: 100% !important;
        height: 270mm !important;
        max-height: 176mm !important;
        margin: 0mm !important;
        padding: 5mm !important;
        box-sizing: border-box !important;
        display: block !important;
        overflow: hidden !important;
      }

      .section__bay:last-child {
        page-break-after: auto !important;
      }

      /* Container chứa các bay */
      .couple-bay {
        display: block !important;
        width: 100% !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }      .print-container__couple-bay {
        display: block !important;
        width: 100% !important;
        height: auto !important;
        overflow: visible !important;
      }

      /* Đảm bảo không có element nào tràn ra ngoài theo chiều ngang */
      * {
        max-width: 100% !important;
        box-sizing: border-box !important;
      }

      /* Đảm bảo các element con trong bay hiển thị đầy đủ */
      .couple-bay * {
        overflow: visible !important;
      }
      `
          : selectedData === "general"
          ? `
      /* Cấu hình cho General */
      .print-container {
        width: 100% !important;
        height: 689mm !important;
        max-height: 689mm !important;
        margin: 0 !important;
        padding: 5mm !important;
        box-sizing: border-box !important;
        overflow: hidden !important;
        transform: scale(1.05) !important;
        transform-origin: top left !important;
      }

      /* Đảm bảo không có element nào tràn ra ngoài */
      * {
        max-width: 100% !important;
        box-sizing: border-box !important;
      }
      `
          : ""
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

  return (
    <div className="print-ship-plan-container">
      <div className="print-options-grid">
        <div
          onClick={() => setSelectedData("general")}
          className={`print-option-card ${
            selectedData === "general" ? "active" : ""
          }`}
        >
          <div className="card-content">
            <div className="icon-wrapper">
              <IoGridOutline size={120} />
            </div>
            <h3 className="option-title">{t("general")}</h3>
            <div
              className={`print-button-wrapper ${
                selectedData === "general" ? "visible" : ""
              }`}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  printFn();
                }}
                className="modern-print-btn"
              >
                <FiPrinter className="btn-icon" />
                <span className="btn-text">Print General</span>
              </button>
            </div>
          </div>
          <div className="card-overlay"></div>
        </div>

        <div
          onClick={() => setSelectedData("details")}
          className={`print-option-card ${
            selectedData === "details" ? "active" : ""
          }`}
        >
          <div className="card-content">
            <div className="icon-wrapper">
              <FiBox size={120} />
            </div>
            <h3 className="option-title">{t("detail")}</h3>
            <div
              className={`print-button-wrapper ${
                selectedData === "details" ? "visible" : ""
              }`}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  printFn();
                }}
                className="modern-print-btn"
              >
                <HiClipboardDocumentList className="btn-icon" />
                <span className="btn-text">Print Details</span>
              </button>
              {/* <div className="print-tip-text">
                💡 Select &quot;Odd pages only&quot; in print dialog
              </div> */}
            </div>
          </div>
          <div className="card-overlay"></div>
        </div>
      </div>

      <div style={{ display: "none" }}>
        <BayContainerPrint ref={componentRef} />
      </div>
    </div>
  );
}

export default PrintShipPlan;
