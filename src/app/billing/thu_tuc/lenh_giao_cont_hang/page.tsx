/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import { useState, useRef, useCallback } from "react";
import { Button, Steps, message } from "antd";
import { useTranslations } from "next-intl";
import "./index.scss";
import FeeCalculation from "./feeCalculation";
import Filter, { FilterRef } from "./Filterr";
import { ContainerData } from "@/model/billing/containerData";
import ContainerList from "./containerList";
import AttachedServicesGrid from "@/components/AttachedServicesGrid";
import PaymentComplete from "@/components/PaymentComplete";
import { useReactToPrint } from "react-to-print";
import React from "react";

export default function DeliveryOrderContainer() {
  const t = useTranslations("UnloadCont");
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [selectedShipKey] = useState<string>("");
  const [containerListData, setContainerListData] = useState<ContainerData[]>(
    []
  );
  const [excludedIds, setExcludedIds] = useState<string[]>([]);
  const [paymentType, setPaymentType] = useState<string>("");
  const [showCompletePage, setShowCompletePage] = useState<boolean>(false);
  const [orderCode, setOrderCode] = useState<string>("");
  const filterRef = useRef<FilterRef>(null);
  const componentRef = React.useRef(null);
  // const [formData, setFormData] = useState<any>(null);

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
        // Validate form first
        const isValid = await filterRef.current?.validateForm();

        if (isValid) {
          // If validation passes, submit form and move to next step
          filterRef.current?.submitForm();
          setCurrentStep(currentStep + 1);
        } else {
          // If validation fails, show error message
          message.error(t("page.validationError"));
        }
      } catch (error) {
        message.error(t("page.validationError"));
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
    setContainerListData([]);
    setCurrentStep(0);
    setOrderCode("");
    setExcludedIds([]);
    setPaymentType("");
  };

  const handlePrintOrder = () => {
    // const currentFormData = filterRef.current?.getFormValues();
    // setFormData(currentFormData);

    setTimeout(() => {
      printFn();
    }, 100);
  };

  const renderStepContent = () => {
    if (paymentType === "THU_SAU") {
      return (
        <ContainerList
          selectedShipKey={selectedShipKey}
          rowData={containerListData}
          setRowData={setContainerListData}
          onUpdateExcludedIds={(ids) =>
            setExcludedIds((prev) => [...prev, ...ids])
          }
          onPaymentComplete={handlePaymentComplete}
        />
      );
    }

    switch (currentStep) {
      case 0:
        return (
          <ContainerList
            selectedShipKey={selectedShipKey}
            rowData={containerListData}
            setRowData={setContainerListData}
            onUpdateExcludedIds={(ids) =>
              setExcludedIds((prev) => [...prev, ...ids])
            }
            onPaymentComplete={handlePaymentComplete}
          />
        );
      case 1:
        return (
          <>
            <FeeCalculation selectedShipKey={selectedShipKey} />
            <div style={{ marginTop: "20px" }}>
              <AttachedServicesGrid isVisible={true} />
            </div>
          </>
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
          onPrintSingleOrder={handlePrintOrder}
          onPrintOrderList={() => {}}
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
  );
}
