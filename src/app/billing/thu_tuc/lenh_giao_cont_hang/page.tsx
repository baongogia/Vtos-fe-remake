/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import PaymentComplete from "@/components/PaymentComplete";
import { PrintAllTemplates } from "@/components/TemplatePrintBilling/PrintAllTemplates";
import { showError, showWarning } from "@/hooks/useNotification";
import { ContainerData } from "@/model/billing/containerData";
import { PayerData } from "@/model/billing/payerData";
import { createLenhGiaoContHang } from "@/services/billing/apti";
import { Button, Steps } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import ActachedServices from "./actachedServices";
import ContainerList from "./containerList";
import FeeCalculation from "./feeCalculation";
import Filter, { FilterRef } from "./Filterr";
import "./index.scss";

const orderData = {
  orderCode: "2508120002",
  issueDate: "12/08/2025 13:57",
  expiryDate: "15/08/2025",
  deliverTo: "Company ABC",
  billBookingNo: "123456",
  validTo: "Lưu bãi",
  vesselName: "5ANHEMSIEUNHAN",
  voyageNo: "AQQA121/AQQA421",
  etaEtd: "10/08/2025 09:28",
  operator: "SGL",
  invoiceNo: "INV001",
  receivingMethod: "GIAO BÃI",
  placeStopOff: "Warehouse A",
  localForeign: "Nội",
  freeFreeTime: "7 days",
  signaturePersonName: "PHONGTQ",
  containers: [
    {
      cntrNo: "MSCU6639870",
      size: "22G0",
      location: "Block A",
      sealNumber: "12345",
      weight: "2.00",
      commodityType: "EMPTY FLATRACK",
      remark: "Good condition",
    },
    {
      cntrNo: "MSCU6639871",
      size: "22G0",
      location: "Block A",
      sealNumber: "12345",
      weight: "2.00",
      commodityType: "EMPTY FLATRACK",
      remark: "Good condition",
    },
  ],
};

const liftOrderData = {
  soLenhGiaoNhan: "2508160001",
  soBillBooking: "7",
  phuongAn: "GIAO BAI",
  kieuThanhToan: "CREDIT",
  hangKhaiThac: "SGM",
  ngay: "16/08/2025 02:14",
  hieuUocDen: "",
  phuongXa: "XE",
  phuocGiaoNhan: "PHONGTQ",
  phatHanhBoi: "",
  noiDongRoi: "",
  chiTietChuHang: {
    chuHang: "abc",
    diaChi: "APL VIET NAM",
    ghiChu: "",
  },
  chiTietTau: {
    tenTau: "5ANHEMSIEUNHAN",
    chuyenBayDau: "AQQA121/AQQA421",
    ngayKetThuc: "11/08/2025 10:54",
  },
  thongTinContainer: {
    rong20: 0,
    hang20: 2,
    rong40: 0,
    hang40: 0,
  },
  containers: [
    {
      container: "HAPP2086455",
      szTp: "22G0",
      fe: "F",
      ngayBay: "",
      hangHoa: "good",
      trongLuong: "12000",
      nhip: "",
      tmdc: "",
      pol: "VNTTS",
      pod: "VNBNG",
      fnd: "VNBNG",
      seal: "",
      position: "11",
    },
  ],
  nguoiPhatHanh: "PHONGTQ",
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

  const filterRef = useRef<FilterRef>(null);
  const componentRef = React.useRef(null);
  const [isPaymentCompleted, setIsPaymentCompleted] = useState<boolean>(false);
  const [currentPayload, setCurrentPayload] = useState<any>(null);
  const [selectedPayerItem, setSelectedPayerItem] = useState<PayerData | null>(
    null
  );
  const [currentPaymentType, setCurrentPaymentType] = useState<string>("M");

  const handlePayloadCreated = (payload: any) => {
    setCurrentPayload(payload);
  };

  const handlePayerSelected = (payer: any) => {
    setSelectedPayerItem(payer);
  };
  const handlePaymentTypeChanged = (paymentType: string) => {
    setCurrentPaymentType(paymentType);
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
      status: currentPaymentType === "C" ? ("error" as const) : undefined,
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
        showError("Có lỗi xảy ra khi kiểm tra dữ liệu");
        console.error("Form validation error:", error);
      }
    } else if (currentStep === 1) {
      if (currentPaymentType === "C") {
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

  const handlePaymentComplete = (generatedOrderCode: string) => {
    setOrderCode(generatedOrderCode);
  };

  const handleCreateNewOrder = () => {
    setContainerListData([]);
    setCurrentStep(0);
    setOrderCode("");
    setIsOrderSaved(false);
    setIsPaymentCompleted(false);
    setSelectedPayerItem(null);
    setCurrentPayload(null);
    setExcludedIds([]);
    setPaymentType("");
    setShowCompletePage(false);
    setCurrentPaymentType("C");

    if (filterRef.current) {
      // Reset form nếu có method resetForm
      const form = filterRef.current.getFormValues?.();
      if (form) {
        // Có thể reset form ở đây nếu cần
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

  const handleSaveOrder = async () => {
    if (!selectedPayerItem) {
      showWarning("Vui lòng chọn ĐTTT trước khi lưu lệnh.");
      return;
    }
    const payloadWithShipKey = {
      ...currentPayload,
    };
    const res = await createLenhGiaoContHang(payloadWithShipKey);
    setIsOrderSaved(true);
    const pinCode = res.data.pinCode || `PIN_${Date.now()}`;
    setOrderCode(pinCode);
    setCurrentStep(3);
  };

  const handlePayment = () => {
    setIsOrderSaved(false);
    setCurrentStep(2);
  };

  const renderStepContent = () => {
    if (paymentType === "THU_SAU") {
      return (
        <ContainerList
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
          <ActachedServices
            filterRef={filterRef}
            containerListData={containerListData}
            onPayloadCreated={handlePayloadCreated}
            onPayerSelected={handlePayerSelected}
            onPaymentTypeChanged={handlePaymentTypeChanged}
          />
        );
      case 2:
        return <FeeCalculation />;
      case 3:
        if (isOrderSaved || isPaymentCompleted) {
          return (
            <>
              <PaymentComplete
                orderCode={orderCode}
                onCreateNew={handleCreateNewOrder}
                onPrintSingleOrder={handlePrintSingleOrder}
                onPrintOrderList={handlePrintOrderList}
                paymentType={currentPaymentType}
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
                  orderData={orderData}
                  orderDataList={liftOrderData}
                  templateType={templateType}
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
          />
        </div>
      }
      content2={
        <div className="step-container">
          {paymentType !== "THU_SAU" && (
            <div className="step-header" style={{ padding: "12px" }}>
              <Steps current={currentStep} items={steps} />
            </div>
          )}

          <div className="step-content">{renderStepContent()}</div>

          {paymentType !== "THU_SAU" && (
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

                {currentStep === 1 && selectedPayerItem ? (
                  <div>
                    {currentPaymentType === "C" ? (
                      <Button
                        style={{ cursor: "pointer", marginLeft: "8px" }}
                        onClick={handleSaveOrder}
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
