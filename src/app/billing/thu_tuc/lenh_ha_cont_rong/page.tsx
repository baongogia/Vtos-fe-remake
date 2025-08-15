/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import { useState, useRef, useCallback } from "react";
import { Button, Steps } from "antd";
import { useTranslations } from "next-intl";
import "./index.scss";
import FeeCalc from "./feeCalc";
import Filter, { FilterRef } from "./filter";
import { ContainerData } from "@/model/billing/containerData";
import ContainerList, { ContainerListRef } from "./containerList";
import { showError, showWarning } from "@/hooks/useNotification";

import PaymentComplete from "@/components/PaymentComplete";
import { useReactToPrint } from "react-to-print";
import React from "react";

export default function LenhCapCongRong() {
  const t = useTranslations("UnloadCont");
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [containerListData, setContainerListData] = useState<ContainerData[]>(
    []
  );
  const [excludedIds, setExcludedIds] = useState<string[]>([]);
  const [showCompletePage, setShowCompletePage] = useState<boolean>(false);
  const [orderCode, setOrderCode] = useState<string>("");
  const filterRef = useRef<FilterRef>(null);
  const listRef = useRef<ContainerListRef>(null);
  const componentRef = React.useRef(null);

  const handleAfterPrint = useCallback(() => {
    document.body.style.overflow = "";
  }, []);

  const handleBeforePrint = useCallback(() => {
    document.body.style.overflow = "visible";
    return Promise.resolve();
  }, []);

  const printFn = useReactToPrint({
    contentRef: componentRef,
    onBeforePrint: handleBeforePrint,
    onAfterPrint: handleAfterPrint,
    pageStyle: `
      @media print {
        body {
          zoom: 100%;
        }
        @page {
          size: A4;
          margin: 15mm;
        }
        .template-order-container {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          color-adjust: exact !important;
        }
      }
    `,
  });

  const steps = [
    {
      title: t("containerList"),
      content: "containerList",
    },
    {
      title: t("feeCalculation"),
      content: "feeCalculation",
    },
    {
      title: t("confirmation"),
      content: "confirmation",
    },
  ];

  const handleNext = async () => {
    if (currentStep === 0) {
      try {
        const errors: string[] = [];

        // 1. Kiểm tra filter form validation
        const isFilterValid = await filterRef.current?.validateForm();
        if (!isFilterValid) {
          errors.push("nhập đầy đủ thông tin tàu và chủ hàng");
        }

        if (!containerListData || containerListData.length === 0) {
          errors.push("thêm ít nhất một container");
        }
        // 4. Validate container list rows
        const isContainerListValid = listRef.current?.validateRows();
        if (!isContainerListValid) {
          errors.push("nhập đầy đủ thông tin cho tất cả container");
        }

        // Hiển thị tất cả lỗi cùng một lúc
        if (errors.length > 0) {
          const errorMessage = errors.join("\n,");
          showWarning(`Vui lòng ${errorMessage}`);
          return;
        }

        // Nếu tất cả đều hợp lệ, chuyển bước
        setCurrentStep(currentStep + 1);
      } catch (error) {
        showError("Có lỗi xảy ra khi kiểm tra dữ liệu");
        console.error("Form validation error:", error);
      }
    } else if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };



  const handleCreateNewOrder = () => {
    setShowCompletePage(false);
    setContainerListData([]);
    setCurrentStep(0);
    setOrderCode("");
    setExcludedIds([]);
  };

  const handlePrintOrder = () => {
    setTimeout(() => {
      printFn();
    }, 100);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <ContainerList
            ref={listRef}
            rowData={containerListData}
            setRowData={setContainerListData}
          />
        );
      case 1:
        return (
          <FeeCalc
            filterRef={filterRef}
            containerListData={containerListData}
          />
        );
      case 2:
        return (
          <div className="confirmation-step">
            <h3>Xác nhận thông tin</h3>
            <p>Vui lòng kiểm tra lại thông tin trước khi hoàn tất.</p>
            {/* Add confirmation content here */}
          </div>
        );
      default:
        return null;
    }
  };

  if (showCompletePage) {
    return (
      <>
        <PaymentComplete
          orderCode={orderCode}
          onCreateNew={handleCreateNewOrder}
          onPrintOrder={handlePrintOrder}
          title="HOÀN THÀNH !"
          subtitle="Giao dịch đã được thực hiện thành công!"
        />

        <div className="displayNone">
          {/* PrintAllTemplates component would go here */}
          <div ref={componentRef}>
            {/* Print content would go here */}
            <h2>Order Details: {orderCode}</h2>
            <p>This is a placeholder for the print template.</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <LayoutContent
      layoutType={5}
      option={{
        sizeAdjust: [3, 7],
        floatButton: true,
      }}
      content1={
        <div className="delivery-order-page">
                     <Filter
             ref={filterRef}
             excludedIds={excludedIds}
             setContainerListData={setContainerListData}
           />
        </div>
      }
      content2={
                 <div className="step-container">
           <div className="step-header">
             <Steps current={currentStep} items={steps} />
           </div>

           <div className="step-content">{renderStepContent()}</div>

           <div className="step-navigation">
             <div className="navigation-buttons">
               <Button onClick={handlePrev} disabled={currentStep === 0}>
                 {t("back")}
               </Button>
               <Button
                 type="primary"
                 onClick={handleNext}
                 disabled={currentStep === steps.length - 1}
               >
                 {t("next")}
               </Button>
             </div>
           </div>
         </div>
      }
    />
  );
}
