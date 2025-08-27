/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import PaymentComplete from "@/components/PaymentComplete";
import { PrintAllTemplates } from "@/components/TemplatePrintBilling/PrintAllTemplates";
import { showError, showWarning } from "@/hooks/useNotification";
import { ContainerData } from "@/model/billing/containerData";
import { PayerData } from "@/model/billing/payerData";
import { createLenhGiaoContHang, getPrintOrder } from "@/services/billing/apti";
import { Button, Steps } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import ActachedServices from "./actachedServices";
import ContainerList from "./containerList";
import FeeCalculation from "./feeCalculation";
import Filter, { FilterRef } from "./Filterr";
import "./index.scss";
import dayjs from "dayjs";
import { PrintOrderItem, PrintOrderResponse } from "@/model/billing/printOrder";
import TemplateInvoice from "@/components/TemplatePrintBilling/TemplateInvoice";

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
  const invoiceRef = React.useRef(null);
  const [currentPaymentType, setCurrentPaymentType] = useState<string>("M");
  const [orderPrintData, setOrderPrintData] = useState<any>(null);
  const [liftData, setLiftData] = useState<any>(null);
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
        filterRef.current.resetForm();
      }
    }
  };

  const mapPrintItemsToOrderData = useCallback((items: PrintOrderItem[]) => {
    if (!items || items.length === 0) return null;
    const f = items[0];
    const etaEtd = [
      dayjs(f.eta).format("DD/MM/YYYY HH:mm"),
      dayjs(f.etd).format("DD/MM/YYYY HH:mm"),
    ]
      .filter(Boolean)
      .join(" - ");
    return {
      orderCode: f.orderNo || "",
      issueDate: dayjs(f.issueDate).format("DD/MM/YYYY HH:mm"),
      expiryDate: f.expDate ? dayjs(f.expDate).format("DD/MM/YYYY HH:mm") : "",
      deliverTo: f.cusName || f.shipperName || "",
      billBookingNo: f.blBkNo ? f.blBkNo : f.bookingNo || "",
      validTo: dayjs(f.expDate).format("DD/MM/YYYY HH:mm"),
      vesselName: f.shipName || "",
      voyageNo: f.imExVoy || "",
      etaEtd,
      operator: f.oprCode || "",
      invoiceNo: f.invNo || f.draftInvNo || "",
      receivingMethod: f.dMethodCd || "",
      placeStopOff: f.retLocation || "",
      localForeign: f.isLocal === "L" ? "Nội" : "Ngoại",
      freeFreeTime: f.freeDay || "",
      signaturePersonName: f.nameDd || "",
      containers: items.map((it) => ({
        cntrNo: it.cntrNo || "",
        size: it.isoSztp || "",
        location: it.yardPosition || "",
        sealNumber: it.sealNo || "",
        weight: it.cmdWeight || "",
        commodityType: it.cargoTypeName || it.cargoType || "",
        remark: it.remark || "",
      })),
    };
  }, []);

  const mapPrintItemsToLiftData = useCallback((items: PrintOrderItem[]) => {
    if (!items || items.length === 0) return null;
    const f = items[0];

    const is20 = (sz?: string | null) => (sz ?? "").startsWith("2");
    const is40 = (sz?: string | null) => (sz ?? "").startsWith("4");
    const isEmpty = (fe?: string | null) => (fe ?? "").toUpperCase() === "E";

    const counts = items.reduce(
      (acc, it) => {
        if (is20(it.isoSztp)) {
          if (isEmpty(it.status)) acc.rong20 += 1;
          else acc.hang20 += 1;
        } else if (is40(it.isoSztp)) {
          if (isEmpty(it.status)) acc.rong40 += 1;
          else acc.hang40 += 1;
        }
        return acc;
      },
      { rong20: 0, rong40: 0, hang20: 0, hang40: 0 }
    );

    const paymentLabel =
      (f.paymentType ?? "").toUpperCase() === "C" ? "CREDIT" : "CASH";
    const transportLabel =
      (f.isTruckBarge ?? "").toUpperCase() === "T" ? "XE" : "SÀ LAN";

    return {
      soLenhGiaoNhan: f.orderNo || f.pinCode || "",
      soBillBooking: f.blBkNo ? f.blBkNo : f.bookingNo || "",
      phuongAn: f.dMethodCd || "",
      kieuThanhToan: paymentLabel,
      hangKhaiThac: f.oprCode || "",
      ngay: dayjs(f.issueDate).format("DD/MM/YYYY HH:mm") || "",
      hieuUocDen: dayjs(f.expDate).format("DD/MM/YYYY HH:mm") || "",
      phuongXa: transportLabel,
      phuocGiaoNhan: f.dMethodCd || "",
      phatHanhBoi: f.nameDd || "",
      noiDongRoi: f.retLocation || "",
      chiTietChuHang: {
        chuHang: f.cusName || f.shipperName || "",
        daiDienBoi: f.nameDd || "",
        soCMND: f.personalId || "",
        diaChi: f.address || "",
        ghiChu: f.note || "",
      },
      chiTietTau: {
        tenTau: f.shipName || "",
        chuyenBayDau: f.imExVoy || "",
        ngayKetThuc: dayjs(f.berthDate).format("DD/MM/YYYY HH:mm") || "",
      },
      thongTinContainer: counts,
      containers: items.map((it) => ({
        container: it.cntrNo || "",
        szTp: it.isoSztp || "",
        fe: (it.status || "").toUpperCase(),
        ngayBay: dayjs(it.dateIn).format("DD/MM/YYYY HH:mm") || "",
        hangHoa: it.cargoType || "",
        trongLuong: it.cmdWeight || "",
        nhip: "",
        tmdc: "",
        pol: it.pol || "",
        pod: it.pod || "",
        fnd: it.fpod || "",
        seal: it.sealNo || "",
        position: it.yardPosition || "",
      })),
      nguoiPhatHanh: f.nameDd || "",
    };
  }, []);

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

  useEffect(() => {
    if (!orderCode) return;
    (async () => {
      try {
        const res = await getPrintOrder(orderCode);
        const payload: PrintOrderResponse | PrintOrderItem[] = res.data;
        const items: PrintOrderItem[] = Array.isArray(payload)
          ? payload
          : payload?.orders || [];

        const mapped = mapPrintItemsToOrderData(items);
        const mappedLift = mapPrintItemsToLiftData(items);
        setOrderPrintData(mapped);
        setLiftData(mappedLift);
      } catch (error) {
        console.error("Lỗi khi lấy dữ liệu in:", error);
      }
    })();
  }, [orderCode, mapPrintItemsToOrderData, mapPrintItemsToLiftData]);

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
                onPrintInvoice={handlePrintInvoice}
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
                  orderData={orderPrintData}
                  orderDataList={liftData}
                  templateType={templateType}
                />
                <TemplateInvoice ref={invoiceRef} />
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
