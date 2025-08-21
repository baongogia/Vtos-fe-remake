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
  const [shouldPrint, setShouldPrint] = useState(false);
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
          selectedData === "general" ? "100%" : "90%"
        }; /* To lên để dễ nhìn */
      }
      @page {
        size: ${selectedData === "general" ? "A3 landscape" : "A4 landscape"};
        margin: 3mm;
      }

      /* Đảm bảo tất cả các page đều có cùng cấu hình */
      @page :first {
        size: ${selectedData === "general" ? "A3 landscape" : "A4 landscape"};
        margin: 3mm;
      }

      @page :left {
        size: ${selectedData === "general" ? "A3 landscape" : "A4 landscape"};
        margin: 3mm;
      }

      @page :right {
        size: ${selectedData === "general" ? "A3 landscape" : "A4 landscape"};
        margin: 3mm;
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
          ? `      /* Mỗi trang chỉ chứa 1 bay */
      .print-container__couple-bay {
        display: block !important;
        width: 100% !important;
        height: auto !important;
        overflow: visible !important;
        text-align: center !important; /* Center the bay box */
      }

      .couple-bay {
        display: block !important;
        width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
        page-break-after: always !important; /* 2 bays (inside) per page */
      }

      .section__bay {
        width: -webkit-fit-content !important;
        width: fit-content !important; /* shrink to content while staying block-level */
        max-width: 100% !important;
        min-height: auto !important;
        height: auto !important;
        margin: 0 auto !important; /* center horizontally */
        padding: 3mm !important; /* tighter border-to-content */
        box-sizing: border-box !important;
        display: block !important; /* required so page-break works reliably */
        page-break-inside: avoid !important;
        break-inside: avoid !important;
        page-break-after: auto !important; /* do not break after each single bay */
        break-after: auto !important;
        overflow: visible !important;
      }

      /* spacing between the 2 bays on the same page */
      .section__bay + .section__bay {
        margin-top: 6mm !important;
      }

      .section__bay:last-child {
        page-break-after: auto !important;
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
        min-height: auto !important;
        height: auto !important;
        margin: 0 !important;
        padding: 3mm !important;
        box-sizing: border-box !important;
        overflow: visible !important;
        transform: none !important;
        transform-origin: top left !important;
      }

      /* Lưới 4 cột cho mỗi dòng 4 bay */
      .print-container__couple-bay {
        display: grid !important;
        grid-template-columns: repeat(3, 1fr) !important;
        gap: 6mm !important;
        align-items: start !important;
      }

      /* Reset kích thước inline và margin để fit lưới */
      .couple-bay {
        width: auto !important;
        margin: 0 !important;
        padding: 0 !important;
        display: block !important;
        box-sizing: border-box !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }

      /* Mỗi trang chứa 6 couple-bay (mỗi couple = 2 bay) */
      .couple-bay:nth-of-type(6n) {
        page-break-after: always !important;
        break-after: page !important;
      }

      .section__bay {
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }

      /* Thu nhỏ chi tiết để bay lớn không tràn */
      .section__bay {
        padding: 6px !important;
      }
      .section__bay .title-bay__main {
        font-size: 16px !important;
        margin: 8px 10px !important;
      }
      .section__bay .boong-title,
      .section__bay .ham_title {
        font-size: 18px !important;
      }
      /* Giữ dãy số hàng trên 1 dòng và căn khít với lưới */
      .section__bay .row-boong {
        gap: 1px !important;
        flex-wrap: nowrap !important;
      }
      .section__bay .row-item,
      .section__bay .tier-item {
        width: 34px !important;
        height: 18px !important;
        font-size: 12px !important;
        padding: 2px !important;
        margin: 0 !important;
      }
      .section__bay .modal-cell {
        width: 34px !important;
        height: 16px !important;
      }
      .section__bay .modal-cell_nap {
        width: 7px !important;
        height: 4px !important;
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

  const handlePrint = React.useCallback((mode: "general" | "details") => {
    setSelectedData(mode);
    setShouldPrint(true);
  }, []);

  React.useEffect(() => {
    if (!shouldPrint || !selectedData) return;
    const id = setTimeout(() => {
      printFn();
      setShouldPrint(false);
    }, 0);
    return () => clearTimeout(id);
  }, [shouldPrint, selectedData, printFn]);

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
                  handlePrint("general");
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
                  handlePrint("details");
                }}
                className="modern-print-btn"
              >
                <HiClipboardDocumentList className="btn-icon" />
                <span className="btn-text">Print Details</span>
              </button>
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
