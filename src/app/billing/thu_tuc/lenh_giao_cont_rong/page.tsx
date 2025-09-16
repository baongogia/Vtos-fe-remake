/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { PrintAllTemplates } from "@/app/billing/thu_tuc/_components/TemplatePrintBilling/PrintAllTemplates";
import TemplateInvoice from "@/app/billing/thu_tuc/_components/TemplatePrintBilling/TemplateInvoice";
import LayoutContent from "@/components/layoutContent";
import PaymentComplete from "@/components/PaymentComplete";
import { showError, showWarning } from "@/hooks/useNotification";
import { ContainerData } from "@/model/billing/containerData";
import { PrintOrderResponse } from "@/model/billing/printOrder";
import {
  dtoFeeCalculation,
  saveEInvoiceProps,
  saveOrderAndDftProps,
} from "@/model/billing/TariffResult";
import {
  getPrintDraftData,
  getPrintOrder,
  saveEInvoice,
  saveOrderAndDft,
} from "@/services/billing/api";
import { waitForRef } from "@/utils/client/waitForRef";
import { Button, Modal, Steps } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import TemporaryReceipt from "../_components/TemplatePrintBilling/TemporaryReceipt";
import { BillingData } from "../_components/TemplatePrintBilling/types";
import { calculateCountBySize, getPayerType } from "../_utils/utils";
import ActachedServices from "./actachedServices";
import ContainerList from "./containerList";
import FeeCalculation from "./feeCalculation";
import Filter, { FilterRef } from "./filter";
import "./index.scss";
import { FeeCalculationRef } from "./indexProp";
const sampleBillingData: BillingData = {
  drNo: "DR/2025/0000102",
  drDay: "16",
  drMonth: "09",
  drYear: "2025",
  rowDetail: [
    {
      draftInvNo: "DR/2025/0000102",
      draftInvDate: "2025-09-16 14:58:48.000",
      trfDesc: "Hạ container rỗng 20E",
      invUnit: "BOX",
      qty: "1.00",
      standardRate: "220000.00000",
      unitRate: "220,000.00",
      vat: "17,600",
      tAmount: "237,600",
      remark: "HAAU1231312",
      sz: "20",
      fe: "E",
      taxCode: "0302094276",
      payerName: " DIEN CONG NGHIEP THANH VINH",
      payerAddress: "71A CALMETTE P.NGUYEN THAI BINH -Q.1",
      currencyId: "VND",
      userName: "PHONGTQ",
      soThuTu: 1,
      remarkNote: "HAAU1231312",
    },
  ],
  totalAmount: "237,600",
  inWords: "Hai trăm ba mươi bảy nghìn sáu trăm đồng",
  payerName: " DIEN CONG NGHIEP THANH VINH",
  taxCode: "0302094276",
  payerAddress: "71A CALMETTE P.NGUYEN THAI BINH -Q.1",
  userName: "PHONGTQ",
};

export default function DeliveryOrderContainer() {
  const t = useTranslations("UnloadCont");
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [containerListData, setContainerListData] = useState<ContainerData[]>(
    []
  );
  const [isOrderSaved, setIsOrderSaved] = useState<boolean>(false);
  const [templateType, setTemplateType] = useState<"order" | "lift">("order");
  const [excludedIds, setExcludedIds] = useState<string[]>([]);
  const [paymentType, setPaymentType] = useState<string>("");
  const [showCompletePage, setShowCompletePage] = useState<boolean>(false);
  const [orderCode, setOrderCode] = useState<string>("");
  const [draftNo, setDraftNo] = useState<string[]>([]);

  const filterRef = useRef<FilterRef>(null);
  const feeCalculationRef = useRef<FeeCalculationRef>(null);
  const componentRef = React.useRef(null);
  const [isPaymentCompleted, setIsPaymentCompleted] = useState<boolean>(false);
  const [currentPayload, setCurrentPayload] = useState<any>(null);
  const invoiceRef = React.useRef(null);
  const receiptRef = React.useRef(null);
  const [orderPrintData, setOrderPrintData] = useState<any>(null);
  const [orderPrintDataDft, setOrderPrintDataDft] =
    useState<BillingData>(sampleBillingData);
  const [feeCalculation, setFeeCalculation] = useState<dtoFeeCalculation>();

  const handlePayloadCreated = (payload: any) => {
    setCurrentPayload(payload);
  };

  // Helper functions to get payer information from filter
  const getPayerInfo = () => {
    return (
      filterRef.current?.getPayerInfo() || { payer: null, paymentType: "M" }
    );
  };

  const getSelectedPayer = () => {
    return getPayerInfo().payer;
  };

  const getCurrentPaymentType = () => {
    return getPayerInfo().paymentType;
  };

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
      title: "Dịch vụ đính kèm",
      content: "actachedServices",
    },
    {
      title: t("feeCalculation"),
      content: "feeCalculation",
      status:
        getPayerInfo().paymentType === "C" ? ("error" as const) : undefined,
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
        console.log(
          "filterRef.current?.getFormValues()",
          filterRef.current?.getFormValues()
        );
        // 1. Kiểm tra filter form validation
        const isFilterValid = await filterRef.current?.validateForm();
        if (!isFilterValid) {
          errors.push("nhập đầy đủ thông tin!!!");
        }

        console.log(
          "filterRef.current?.getFormValues()",
          filterRef.current?.getFormValues()
        );

        // 2. Kiểm tra filter form values
        const filterFormValues = filterRef.current?.getFormValues();
        if (!filterFormValues?.cargoOwner) {
          errors.push("nhập thông tin chủ hàng");
        }

        // 3. Kiểm tra container list có dữ liệu
        if (!containerListData || containerListData.length === 0) {
          errors.push("thêm ít nhất một container");
        }

        // Hiển thị tất cả lỗi cùng một lúc
        if (errors.length > 0) {
          const errorMessage = errors.join("\n,");
          showWarning(`Vui lòng ${errorMessage}`);
          return;
        }
        setCurrentStep(currentStep + 1);
      } catch (error) {
        showError("Có lỗi xảy ra khi kiểm tra dữ liệu");
        console.error("Form validation error:", error);
      }
    } else if (currentStep === 1) {
      if (getCurrentPaymentType() === "C") {
        setCurrentStep(currentStep + 2);
      } else {
        setCurrentStep(currentStep + 1);
      }
    } else if (currentStep === 2) {
      setCurrentStep(currentStep + 1);
    } else if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      if (currentStep === 3 && (isOrderSaved || isPaymentCompleted)) {
        handleCreateNewOrder();
      } else {
        setCurrentStep(currentStep - 1);
        if (currentStep === 3) {
          setIsOrderSaved(false);
          setIsPaymentCompleted(false);
        }
      }
    }
  };

  const handleClearExcludedIds = () => {
    setExcludedIds([]);
  };

  const handleCreateNewOrder = () => {
    setContainerListData([]);
    setCurrentStep(0);
    setOrderCode("");
    setDraftNo([]);
    setIsOrderSaved(false);
    setIsPaymentCompleted(false);
    setCurrentPayload(null);
    setExcludedIds([]);
    setPaymentType("");
    setShowCompletePage(false);

    if (filterRef.current) {
      // Reset form nếu có method resetForm
      const form = filterRef.current.getFormValues?.();
      if (form) {
        filterRef.current.resetForm();
      }
      // Gọi luôn handleCreateNewOrder trong filter để tăng refreshKey
      if (filterRef.current.handleCreateNewOrder) {
        filterRef.current.handleCreateNewOrder();
      }
    }
  };

  const handlePrintSingleOrder = () => {
    setTemplateType("order");
    setTimeout(() => {
      printFn();
    }, 100);
  };

  const handlePrintOrderList = () => {
    setTemplateType("lift");
    setTimeout(() => {
      printFn();
    }, 100);
  };
  const handlePrintInvoice = useReactToPrint({
    contentRef: invoiceRef,
    onBeforePrint: handleBeforePrint,
    onAfterPrint: handleAfterPrint,
    pageStyle: `
        @media print {
          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `,
  });

  const handlePrintReceipt = useReactToPrint({
    contentRef: receiptRef,
    onBeforePrint: handleBeforePrint,
    onAfterPrint: handleAfterPrint,
    pageStyle: `
        @media print {
          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `,
  });

  useEffect(() => {
    if (!orderCode) return;
    (async () => {
      try {
        const res = await getPrintOrder(orderCode);
        const resDft = await getPrintDraftData(draftNo);
        const payload: PrintOrderResponse = res.data;
        const payloadDft: BillingData = resDft.data;
        setOrderPrintData(payload);
        setOrderPrintDataDft(payloadDft);
      } catch (error) {
        console.error("Lỗi khi lấy dữ liệu in:", error);
      }
    })();
  }, [orderCode]); // Remove the dependency on mapping functions

  const handleSaveOrder = async (feeCalculation?: dtoFeeCalculation) => {
    const stackingMap = filterRef.current?.getFormValues()?.stackingMap || {};
    const countBySize = calculateCountBySize(
      currentPayload?.listCont || [],
      stackingMap
    );
    const updatedPayload = { ...currentPayload };
    if (feeCalculation?.draftTotal?.payerData) {
      const payerData = feeCalculation.draftTotal.payerData;
      updatedPayload.cusCode = payerData.cusCD || updatedPayload.cusCode;
      updatedPayload.taxCode = payerData.vatCode || updatedPayload.taxCode;
      updatedPayload.payerType =
        getPayerType(payerData) || updatedPayload.payerType;
    }
    try {
      const payloadOrder = {
        ...updatedPayload,
      };
      const dataSavePayment: saveOrderAndDftProps = {
        eir: payloadOrder,
        pubType: feeCalculation ? feeCalculation.pubType : "credit",
        ...(feeCalculation && {
          stackingAmount: countBySize,
          draftDetails: feeCalculation.draftDetails,
          draftTotal: feeCalculation.draftTotal,
        }),
      };
      const dataSaveEInvoice: saveEInvoiceProps = {
        cusTaxCode: payloadOrder.taxCode,
        paymentMethod: feeCalculation ? feeCalculation.pubType : "credit",
        invType: feeCalculation
          ? feeCalculation.draftDetails[0].currencyCode
          : "VND",
        invoiceDate: new Date().toISOString(),
        draftDetails: feeCalculation?.draftDetails,
        draftTotal: feeCalculation?.draftTotal,
      };
      if (feeCalculation && feeCalculation.pubType === "e-inv") {
        const res = await saveEInvoice(dataSaveEInvoice);
        setOrderCode(res.data.fkey);
        setIsPaymentCompleted(true);
        setCurrentStep(3);
      } else {
        const res = await saveOrderAndDft(dataSavePayment);
        console.log("res saveEInvoice", res.data);
        if (feeCalculation) {
          setIsPaymentCompleted(true);
        } else {
          setIsOrderSaved(true);
        }
        const pinCode = res.data.dftInfo[0].pinCode || `PIN_${Date.now()}`;
        // Nếu API trả về mảng dftInfo
        const draftNos = res.data.dftInfo.map((item: any) => item.draftNo);
        setDraftNo((prev) => [...prev, ...draftNos]);
        setOrderCode(pinCode);
        setCurrentStep(3);
      }
      console.log("dataSavePayment", dataSavePayment);
      console.log("feeCalculation", feeCalculation);
      console.log("currentPayload", currentPayload);
      return;
    } catch (error: any) {
      showWarning(error.response?.data?.message || "Lỗi khi tính cước");
    }
  };

  const handlePayment = async () => {
    try {
      setIsOrderSaved(false);
      setCurrentStep(2);
      // Đợi FeeCalculation component được mount và ref được set
      try {
        const feeCalculationComponent = await waitForRef(feeCalculationRef);
        if (currentPayload) {
          const payload = {
            laneID: "*",
            ...currentPayload,
          };
          await feeCalculationComponent.calculateFee(payload);
        }
      } catch (refError) {
        console.error("Cannot get FeeCalculation ref:", refError);
        showWarning("Không thể tính cước, vui lòng thử lại");
      }
    } catch (error: any) {
      showWarning(error.response?.data?.message || "Lỗi khi tính cước");
    }
  };

  const renderStepContent = () => {
    if (paymentType === "C") {
      return (
        <ContainerList
          rowData={containerListData}
          setRowData={setContainerListData}
        />
      );
    }

    switch (currentStep) {
      case 0:
        return (
          <ContainerList
            rowData={containerListData}
            setRowData={setContainerListData}
          />
        );
      case 1:
        return (
          <ActachedServices
            filterRef={filterRef}
            containerListData={containerListData}
            onPayloadCreated={handlePayloadCreated}
          />
        );
      case 2:
        return (
          <FeeCalculation
            ref={feeCalculationRef}
            onDataFeeChange={setFeeCalculation}
          />
        );
      case 3:
        if (isOrderSaved || isPaymentCompleted) {
          return (
            <>
              <PaymentComplete
                orderCode={orderCode}
                onCreateNew={handleCreateNewOrder}
                onPrintSingleOrder={handlePrintSingleOrder}
                onPrintOrderList={handlePrintOrderList}
                onPrintInvoice={handlePrintInvoice}
                onPrintReceipt={handlePrintReceipt}
                paymentType={getCurrentPaymentType()}
                feeCalculation={feeCalculation}
                title={
                  isPaymentCompleted
                    ? "THANH TOÁN HOÀN TẤT!"
                    : "LỆNH ĐÃ ĐƯỢC LƯU!"
                }
                subtitle={
                  isPaymentCompleted
                    ? "Thanh toán đã được hoàn tất thành công."
                    : "Lệnh đã được lưu thành công, bạn có thể thanh toán sau."
                }
              />

              <div className="displayNone">
                <PrintAllTemplates
                  ref={componentRef}
                  orderData={null} // No longer needed
                  orderDataList={null} // No longer needed
                  templateType={templateType}
                  rawPrintData={orderPrintData} // Pass raw data instead
                />
                <TemplateInvoice ref={invoiceRef} />
                <TemporaryReceipt
                  ref={receiptRef}
                  billingData={orderPrintDataDft}
                />
              </div>
            </>
          );
        }

        return (
          <div className="confirmation-step">
            <h3>Xác nhận thông tin</h3>
            <p>Vui lòng kiểm tra lại thông tin trước khi hoàn tất.</p>
            <div className="confirmation-actions" style={{ marginTop: "20px" }}>
              <Button
                type="primary"
                size="large"
                onClick={() => {
                  const finalPinCode = `PIN_${Date.now()}`;
                  setOrderCode(finalPinCode);
                  setIsOrderSaved(true);
                  setIsPaymentCompleted(true);
                }}
              >
                Xác nhận thanh toán
              </Button>
            </div>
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
          onPrintSingleOrder={handlePrintSingleOrder}
          onPrintOrderList={handlePrintOrderList}
          onPrintReceipt={handlePrintReceipt}
          feeCalculation={feeCalculation}
          title="HOÀN THÀNH !"
          subtitle="Giao dịch đã được thực hiện thành công!"
        />

        <div className="displayNone">
          <div ref={componentRef}>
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
            disabled={currentStep >= 1}
            excludedIds={excludedIds}
            setContainerListData={setContainerListData}
            onPaymentTypeChange={setPaymentType}
            onClearExcludedIds={handleClearExcludedIds}
            containerListData={containerListData}
          />
        </div>
      }
      content2={
        <div className="step-container">
          {paymentType !== "C" && (
            <div className="step-header" style={{ padding: "12px" }}>
              <Steps current={currentStep} items={steps} />
            </div>
          )}

          <div className="step-content">{renderStepContent()}</div>

          {paymentType !== "C" && (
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
                {currentStep < steps.length - 1 && (
                  <Button
                    onClick={handlePrev}
                    style={{ cursor: "pointer" }}
                    disabled={currentStep === 0}
                  >
                    {t("back")}
                  </Button>
                )}

                {currentStep === 1 && getSelectedPayer() ? (
                  <div>
                    {getCurrentPaymentType() === "C" ? (
                      <Button
                        style={{ cursor: "pointer", marginLeft: "8px" }}
                        onClick={() => handleSaveOrder()}
                      >
                        Lưu thu sau
                      </Button>
                    ) : (
                      <Button
                        type="primary"
                        style={{ cursor: "pointer", marginLeft: "8px" }}
                        onClick={handlePayment}
                      >
                        Tính cước
                      </Button>
                    )}
                  </div>
                ) : currentStep === 2 ? (
                  <Button
                    type="primary"
                    style={{ cursor: "pointer", marginLeft: "8px" }}
                    onClick={() => {
                      const { pubType } = feeCalculation || {};
                      const typeLabel =
                        pubType === "e-inv"
                          ? "hóa đơn điện tử"
                          : "phiếu thu tạm";
                      Modal.confirm({
                        title: "Xác nhận cước và phát hành",
                        content: `Bạn có chắc muốn xác nhận cước với phát hành ${typeLabel}?`,
                        okText: "Xác nhận",
                        cancelText: "Hủy",
                        onOk: () => handleSaveOrder(feeCalculation),
                      });
                    }}
                  >
                    Thanh toán
                  </Button>
                ) : currentStep < steps.length - 1 && currentStep !== 1 ? (
                  <Button
                    type="primary"
                    style={{ cursor: "pointer" }}
                    onClick={handleNext}
                  >
                    {t("next")}
                  </Button>
                ) : null}
              </div>
            </div>
          )}
        </div>
      }
    />
  );
}
