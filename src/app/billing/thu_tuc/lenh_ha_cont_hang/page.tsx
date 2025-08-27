/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import PaymentComplete from "@/components/PaymentComplete";
import { showError, showWarning } from "@/hooks/useNotification";
import { ContainerData } from "@/model/billing/containerData";
import { PayerData } from "@/model/billing/payerData";
import { PrintOrderItem, PrintOrderResponse } from "@/model/billing/printOrder";
import { createLenhHaContHang, getPrintOrder } from "@/services/billing/apti";
import { Button, Steps } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import ActachedServices from "./actachedServices";
import ContainerList, { ContainerListRef } from "./containerList";
import FeeCalculation from "./feeCalculation";
import Filter, { FilterRef } from "./filter";
import "./index.scss";
import dayjs from "dayjs";
import { PrintAllTemplates } from "@/components/TemplatePrintBilling/PrintAllTemplates";
import TemplateInvoice from "@/components/TemplatePrintBilling/TemplateInvoice";

export default function UnloadCont() {
  const t = useTranslations("UnloadCont");
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [selectedShipKey, setSelectedShipKey] = useState<string>("");
  const [selectedPayer, setSelectedPayer] = useState<string>("");
  const [selectedShipper, setSelectedShipper] = useState<string>("");
  const [containerListData, setContainerListData] = useState<ContainerData[]>(
    []
  );
  const [isPaymentCompleted, setIsPaymentCompleted] = useState<boolean>(false);
  const [isOrderSaved, setIsOrderSaved] = useState<boolean>(false);
  const [templateType, setTemplateType] = useState<"order" | "lift">("order");

  const filterRef = useRef<FilterRef>(null);
  const listRef = useRef<ContainerListRef>(null);
  const [pincode, setPincode] = useState<string>("");

  const componentRef = React.useRef(null);
  const invoiceRef = React.useRef(null);
  // const [formData, setFormData] = useState<any>(null);
  const [currentPayload, setCurrentPayload] = useState<any>(null);
  const [selectedPayerItem, setSelectedPayerItem] = useState<PayerData | null>(
    null
  );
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
          margin: 5mm;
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
      // title: t("feeCalculation"),
      title: "Dịch vụ đính kèm",
      content: "actachedServices",
    },
    {
      title: t("feeCalculation"),
      content: "feeCalculation",
      status:
        currentPaymentType === "C" && currentStep >= 2
          ? ("error" as const)
          : undefined,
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

        // 5. Kiểm tra lỗi validation từ itemErrorCellStyle
        const hasValidationErrors = listRef.current?.hasValidationErrors();
        if (hasValidationErrors) {
          errors.push("sửa các lỗi validation trong danh sách container");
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
    } else if (currentStep === 1) {
      setCurrentStep(currentStep + 1);
    } else if (currentStep === 2) {
      setCurrentStep(currentStep + 1);
    } else if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      // Nếu đang ở step 3 (xác nhận) và đã thanh toán thành công, quay về step 0 và clear hết
      if (currentStep === 3 && (isOrderSaved || isPaymentCompleted)) {
        handleCreateNewOrder();
      } else {
        setCurrentStep(currentStep - 1);
        // Reset trạng thái đã lưu khi quay lại từ step xác nhận
        if (currentStep === 3) {
          setIsOrderSaved(false);
          setIsPaymentCompleted(false);
        }
      }
    }
  };

  const handlePaymentComplete = (generatedOrderCode: string) => {
    setPincode(generatedOrderCode); // Lưu pincode
  };

  const handleCreateNewOrder = () => {
    setSelectedShipKey("");
    setSelectedPayer("");
    setSelectedShipper("");
    setContainerListData([]);
    setCurrentStep(0);
    setPincode("");
    setIsOrderSaved(false);
    setIsPaymentCompleted(false);
    setSelectedPayerItem(null);
    setCurrentPayload(null);
    setCurrentPaymentType("M");

    if (filterRef.current) {
      filterRef.current.resetForm?.();
    }

    if (listRef.current) {
      listRef.current.resetData?.();
    }
  };
  const formatDateTime = (iso?: string | null) => {
    if (!iso) return "";
    const d = new Date(iso);
    const dd = d.getDate().toString().padStart(2, "0");
    const mm = (d.getMonth() + 1).toString().padStart(2, "0");
    const yyyy = d.getFullYear();
    const hh = d.getHours().toString().padStart(2, "0");
    const min = d.getMinutes().toString().padStart(2, "0");
    return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
  };

  const formatDateOnly = (iso?: string | null) => {
    if (!iso) return "";
    const d = new Date(iso);
    const dd = d.getDate().toString().padStart(2, "0");
    const mm = (d.getMonth() + 1).toString().padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  };

  const mapPrintItemsToOrderData = useCallback((items: PrintOrderItem[]) => {
    if (!items || items.length === 0) return null;
    const f = items[0];
    const etaEtd = [formatDateTime(f.eta), formatDateTime(f.etd)]
      .filter(Boolean)
      .join(" - ");
    return {
      orderCode: f.orderNo || "",
      issueDate: formatDateTime(f.issueDate),
      expiryDate: f.expDate ? dayjs(f.expDate).format("DD/MM/YYYY HH:mm") : "",
      deliverTo: f.cusName || f.shipperName || "",
      billBookingNo: f.blBkNo ? f.blBkNo : f.bookingNo || "",
      validTo: formatDateOnly(f.expDate),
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
      ngay: formatDateTime(f.issueDate),
      hieuUocDen: formatDateTime(f.expDate),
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
        ngayKetThuc: formatDateTime(f.berthDate),
      },
      thongTinContainer: counts,
      containers: items.map((it) => ({
        container: it.cntrNo || "",
        szTp: it.isoSztp || "",
        fe: (it.status || "").toUpperCase(),
        ngayBay: formatDateTime(it.dateIn),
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
    if (!pincode) return;
    (async () => {
      try {
        const res = await getPrintOrder(pincode);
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
  }, [pincode, mapPrintItemsToOrderData, mapPrintItemsToLiftData]);

  const handleSaveOrder = async () => {
    if (!selectedPayerItem) {
      showWarning("Vui lòng chọn ĐTTT trước khi lưu lệnh.");
      return;
    }
    const payloadWithShipKey = {
      ...currentPayload,
      shipKey: selectedShipKey,
    };
    const res = await createLenhHaContHang(payloadWithShipKey);
    setIsOrderSaved(true);
    const pinCode = res.data.data.pinCode || `PIN_${Date.now()}`;
    setPincode(pinCode); // Lưu pincode để hiển thị và in
    setCurrentStep(3); // Chuyển đến step 3
  };

  const handlePayment = () => {
    setIsOrderSaved(false);
    setCurrentStep(2);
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
        // Nếu đã lưu lệnh thì hiển thị PaymentComplete
        if (isOrderSaved || isPaymentCompleted) {
          return (
            <>
              <PaymentComplete
                orderCode={pincode}
                onCreateNew={handleCreateNewOrder}
                onPrintSingleOrder={handlePrintSingleOrder}
                onPrintOrderList={handlePrintOrderList}
                onPrintInvoice={handlePrintInvoice}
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
                paymentType={currentPaymentType}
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

        // Nếu chưa lưu lệnh thì hiển thị confirmation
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
                  setPincode(finalPinCode); // Lưu pincode
                  setIsOrderSaved(true); // Đánh dấu đã hoàn thành thanh toán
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
          </div>
        }
      />
    </>
  );
}
