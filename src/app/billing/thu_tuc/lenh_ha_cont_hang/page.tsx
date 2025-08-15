/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import PaymentComplete from "@/components/PaymentComplete";
import { showError, showWarning } from "@/hooks/useNotification";
import { ContainerData } from "@/model/billing/containerData";
import { Button, Steps } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import ContainerList, { ContainerListRef } from "./containerList";
import FeeCalculation from "./feeCalculation";
import Filter, { FilterRef } from "./filter";
import "./index.scss";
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

  const filterRef = useRef<FilterRef>(null);
  const listRef = useRef<ContainerListRef>(null);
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
        const errors: string[] = [];

        // 1. Kiểm tra filter form validation
        const isFilterValid = await filterRef.current?.validateForm();
        if (!isFilterValid) {
          errors.push("nhập đầy đủ thông tin tàu và chủ hàng");
        }

        // 2. Kiểm tra filter form values
        const filterFormValues = filterRef.current?.getFormValues();
        if (!filterFormValues?.shipKey) {
          errors.push("chọn tàu");
        }
        if (!filterFormValues?.shipper) {
          errors.push("nhập thông tin chủ hàng");
        }

        // 3. Kiểm tra container list có dữ liệu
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

  const handlePaymentComplete = (generatedOrderCode: string) => {
    setOrderCode(generatedOrderCode);
    setShowCompletePage(true);
  };

  const handleCreateNewOrder = () => {
    setSelectedShipKey("");
    setSelectedPayer("");
    setSelectedShipper("");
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
            onPaymentComplete={handlePaymentComplete}
          />
        );
      case 1:
        return (
          <FeeCalculation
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
        layoutType={5}
        option={{
          sizeAdjust: [2.8, 7.2],
          floatButton: true,
        }}
        content1={
          <div className="unload-cont-page">
            <Filter
              ref={filterRef}
              setSelectedShipKey={setSelectedShipKey}
              setSelectedPayer={setSelectedPayer}
              setSelectedShipper={setSelectedShipper}
              disabled={currentStep >= 1}
            />
          </div>
        }
        content2={
          <div className="step-container">
            <div className="step-header" style={{ padding: "12px" }}>
              <Steps current={currentStep} items={steps} />
            </div>

            <div className="step-content">{renderStepContent()}</div>

            <div className="step-navigation">
              <div
                className="step-info"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  width: "100%",
                }}
              ></div>
              <div className="navigation-buttons">
                <Button
                  onClick={handlePrev}
                  style={{ cursor: "pointer" }}
                  disabled={currentStep === 0}
                >
                  {t("back")}
                </Button>
                <Button
                  type="primary"
                  style={{ cursor: "pointer" }}
                  onClick={handleNext}
                  disabled={currentStep >= steps.length - 1}
                >
                  {t("next")}
                </Button>
              </div>
            </div>
          </div>
        }
      />
    </>
  );
}
