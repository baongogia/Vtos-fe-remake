/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import "./index.scss";
import React, { useState, useRef, useCallback } from "react";
import Filter, { FilterRef } from "./filter";
import ContainerList, { ContainerListRef } from "./containerList";
import FeeCalculation from "./feeCalculation";
import { Button, Steps } from "antd";
import { ContainerData } from "@/model/billing/containerData";
import type { FeeData } from "./feeCalculation";
import { useTranslations } from "next-intl";
import { showError } from "@/hooks/useNotification";
import { useReactToPrint } from "react-to-print";
import PaymentComplete from "@/components/PaymentComplete";
import { PrintAllTemplates } from "./PrintAllTemplates";

export default function UnloadCont() {
  const t = useTranslations("UnloadCont");
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [selectedShipKey, setSelectedShipKey] = useState<string>("");
  const [selectedPayer, setSelectedPayer] = useState<string>("");
  const [selectedShipper, setSelectedShipper] = useState<string>("");
  const [containerListData, setContainerListData] = useState<ContainerData[]>(
    []
  );
  const [feeCalculationData] = useState<FeeData[]>([]);
  const filterRef = useRef<FilterRef>(null);
  const listRef = useRef<ContainerListRef>(null);
  const [paymentType, setPaymentType] = useState<string>("");
  const [showCompletePage, setShowCompletePage] = useState<boolean>(false);
  const [orderCode, setOrderCode] = useState<string>("");

  const componentRef = React.useRef(null);
  const [formData, setFormData] = useState<any>(null);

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
      title: "Xác nhận",
      content: "confirmation",
    },
  ];

  const handleNext = async () => {
    if (currentStep === 0) {
      try {
        setCurrentStep(currentStep + 1);
      } catch (error) {
        showError(t("Filter.validationError"));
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

  const handlePaymentComplete = (generatedOrderCode: string) => {
    setOrderCode(generatedOrderCode);
    setShowCompletePage(true);
  };

  const handleCreateNewOrder = () => {
    setShowCompletePage(false);
    setSelectedShipKey("");
    setSelectedPayer("");
    setSelectedShipper("");
    setPaymentType("");
    setContainerListData([]);
    setCurrentStep(0);
    setOrderCode("");
  };

  const handlePrintOrder = () => {
    const currentFormData = filterRef.current?.getFormValues();
    setFormData(currentFormData);

    setTimeout(() => {
      printFn();
    }, 100);
  };

  const renderStepContent = () => {
    if (paymentType === "THU_SAU") {
      return (
        <ContainerList
          ref={listRef}
          selectedShipKey={selectedShipKey}
          rowData={containerListData}
          setRowData={setContainerListData}
          selectedPayer={selectedPayer}
          selectedShipper={selectedShipper}
          paymentType={paymentType}
          onPaymentComplete={handlePaymentComplete}
        />
      );
    }

    switch (currentStep) {
      case 0:
        return (
          <ContainerList
            ref={listRef}
            selectedShipKey={selectedShipKey}
            rowData={containerListData}
            setRowData={setContainerListData}
            selectedPayer={selectedPayer}
            selectedShipper={selectedShipper}
            paymentType={paymentType}
            onPaymentComplete={handlePaymentComplete}
          />
        );
      case 1:
        return (
          <FeeCalculation
            selectedShipKey={selectedShipKey}
            selectedPayer={selectedPayer}
            selectedShipper={selectedShipper}
            rowData={feeCalculationData}
            onAddFeeRow={setContainerListData}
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
          <PrintAllTemplates
            ref={componentRef}
            orderData={{
              orderCode,
              selectedShipKey,
              selectedPayer,
              selectedShipper,
              containerListData,
              formData,
            }}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <LayoutContent
        layoutType={3}
        content1={
          <div className="unload-cont-page">
            <Filter
              ref={filterRef}
              setSelectedShipKey={setSelectedShipKey}
              setSelectedPayer={setSelectedPayer}
              setSelectedShipper={setSelectedShipper}
              onPaymentTypeChange={setPaymentType}
            />
          </div>
        }
        content2={
          <div className="step-container">
            {paymentType !== "THU_SAU" && (
              <div className="step-header">
                <Steps current={currentStep} items={steps} />
              </div>
            )}

            <div className="step-content">{renderStepContent()}</div>

            {paymentType !== "THU_SAU" && (
              <div className="step-navigation">
                <div className="step-info">
                  <span>Bước</span>
                  <span className="step-counter">
                    {currentStep + 1} / {steps.length}
                  </span>
                </div>
                <div className="navigation-buttons">
                  <Button onClick={handlePrev} disabled={currentStep === 0}>
                    Quay lại
                  </Button>
                  <Button
                    type="primary"
                    onClick={handleNext}
                    disabled={currentStep === steps.length - 1}
                  >
                    Tiếp theo
                  </Button>
                </div>
              </div>
            )}
          </div>
        }
      />
    </>
  );
}
