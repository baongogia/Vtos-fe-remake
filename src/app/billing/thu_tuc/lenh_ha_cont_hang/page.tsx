/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import PaymentComplete from "@/components/PaymentComplete";
import { showError, showWarning } from "@/hooks/useNotification";
import { ContainerData } from "@/model/billing/containerData";
import { Button, Steps } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useRef, useState, useEffect } from "react";
import { useReactToPrint } from "react-to-print";
import ContainerList, { ContainerListRef } from "./containerList";
import ActachedServices from "./actachedServices";
import Filter, { FilterRef } from "./filter";
import "./index.scss";
import { PrintAllTemplates } from "./PrintAllTemplates";
import FeeCalculation from "./feeCalculation";
import { createLenhHaContHang, getPrintOrder } from "@/services/billing/apti";
import { PayerData } from "@/model/billing/payerData";
import TemplateInvoice from "./TemplateInvoice";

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
  receivingMethod: "HẠ BÃI",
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
  phuongAn: "HA BAI",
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
export default function UnloadCont() {
  const t = useTranslations("UnloadCont");
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [selectedShipKey, setSelectedShipKey] = useState<string>("");
  const [selectedPayer, setSelectedPayer] = useState<string>("");
  const [selectedShipper, setSelectedShipper] = useState<string>("");
  const [containerListData, setContainerListData] = useState<ContainerData[]>(
    []
  );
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
        // const errors: string[] = [];

        // // 1. Kiểm tra filter form validation
        // const isFilterValid = await filterRef.current?.validateForm();
        // if (!isFilterValid) {
        //   errors.push("nhập đầy đủ thông tin tàu và chủ hàng");
        // }

        // // 2. Kiểm tra filter form values
        // const filterFormValues = filterRef.current?.getFormValues();
        // if (!filterFormValues?.shipKey) {
        //   errors.push("chọn tàu");
        // }
        // if (!filterFormValues?.shipper) {
        //   errors.push("nhập thông tin chủ hàng");
        // }

        // // 3. Kiểm tra container list có dữ liệu
        // if (!containerListData || containerListData.length === 0) {
        //   errors.push("thêm ít nhất một container");
        // }

        // // 4. Validate container list rows
        // const isContainerListValid = listRef.current?.validateRows();
        // if (!isContainerListValid) {
        //   errors.push("nhập đầy đủ thông tin cho tất cả container");
        // }

        // // 5. Kiểm tra lỗi validation từ itemErrorCellStyle
        // const hasValidationErrors = listRef.current?.hasValidationErrors();
        // if (hasValidationErrors) {
        //   errors.push("sửa các lỗi validation trong danh sách container");
        // }

        // // Hiển thị tất cả lỗi cùng một lúc
        // if (errors.length > 0) {
        //   const errorMessage = errors.join("\n,");
        //   showWarning(`Vui lòng ${errorMessage}`);
        //   return;
        // }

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
      if (currentStep === 3 && isOrderSaved) {
        handleCreateNewOrder();
      } else {
        setCurrentStep(currentStep - 1);
        // Reset trạng thái đã lưu khi quay lại từ step xác nhận
        if (currentStep === 3) {
          setIsOrderSaved(false);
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
  const fetchPrintData = async (pincodes: string[]) => {
    try {
      if (pincodes.length === 0) {
        return;
      }
      const res = await getPrintOrder(pincodes);
      console.log("DataPrint", res.data);
    } catch (error) {
      console.error("Lỗi khi lấy dữ liệu in:", error);
    }
  };

  useEffect(() => {
    if (pincode) {
      fetchPrintData([pincode]); 
    }
  }, [pincode]);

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
    const pinCode = res.data.pinCode || `PIN_${Date.now()}`;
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
        if (isOrderSaved) {
          return (
            <>
              <PaymentComplete
                orderCode={pincode}
                onCreateNew={handleCreateNewOrder}
                onPrintSingleOrder={handlePrintSingleOrder}
                onPrintOrderList={handlePrintOrderList}
                onPrintInvoice={handlePrintInvoice}
                title="LỆNH ĐÃ ĐƯỢC LƯU!"
                subtitle="Lệnh đã được lưu thành công, bạn có thể thanh toán sau."
              />

              <div className="displayNone">
                <PrintAllTemplates
                  ref={componentRef}
                  orderData={orderData}
                  orderDataList={liftOrderData}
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
                    {selectedPayerItem?.paymentType === "Thu sau" ? (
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
