/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import "./index.scss";
import { useState, useRef, useCallback } from "react";
import Filter, { FilterRef } from "./filter";
import ContainerList, { ContainerListRef } from "./containerList";
import FeeCalculation from "./feeCalculation";
import { Radio} from "antd";
import { ContainerData } from "@/model/billing/containerData";
import type { FeeData } from "./feeCalculation";
import { useTranslations } from "next-intl";
import { showError } from "@/hooks/useNotification";
import { useReactToPrint } from "react-to-print";
import PaymentComplete from "@/components/PaymentComplete";
import { PrintAllTemplates } from "./PrintAllTemplates";

export default function UnloadCont() {
  const t = useTranslations("UnloadCont");
  const [selectedView, setSelectedView] = useState<string>("containerList");
  const [selectedShipKey, setSelectedShipKey] = useState<string>("");
  const [selectedPayer, setSelectedPayer] = useState<string>("");
  const [selectedShipper, setSelectedShipper] = useState<string>("");
  const [containerListData, setContainerListData] = useState<ContainerData[]>([]);
  const [feeCalculationData] = useState<FeeData[]>([]);
  const filterRef = useRef<FilterRef>(null);
  const listRef = useRef<ContainerListRef>(null);
  const [paymentType, setPaymentType] = useState<string>("");
  const [showCompletePage, setShowCompletePage] = useState<boolean>(false);
  const [orderCode, setOrderCode] = useState<string>("");
  
  // Print related refs and states
  const printComponentRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState<any>(null);

  // Print handlers similar to in_ke_hoach
  const handleAfterPrint = useCallback(() => {
    document.body.style.overflow = "";
  }, []);

  const handleBeforePrint = useCallback(() => {
    document.body.style.overflow = "visible";
    return Promise.resolve();
  }, []);

  const printFn = useReactToPrint({
    contentRef: printComponentRef,
    // documentTitle: `Lenh_Ha_Container_Hang_${orderCode}`,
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

  const handleViewChange = async (e: any) => {
    const newView = e.target.value;

    if (newView === "feeCalculation") {
      try {
        const filterValid = await filterRef.current?.validateForm() ?? false;
        if (!filterValid) {
          showError(t("Filter.validationError"));
          return;
        }
        
        const containerValid = listRef.current?.validateRows() ?? false;
        if (!containerValid) {
          showError(t("Filter.validationError"));
          return;
        }
        
        setSelectedView(newView);
      } catch (error) {
        showError(t("Filter.validationError"));
        console.error("Form validation error:", error);
      }
    } else {
      setSelectedView(newView);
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
    setSelectedView("containerList");
    setOrderCode("");
  };

  const handlePrintOrder = () => {
    const currentFormData = filterRef.current?.getFormValues();
    setFormData(currentFormData);
    
    setTimeout(() => {
      console.log("Calling printFn...");
      printFn();
    }, 100);
  };

  if (showCompletePage) {
    return (
      <>
        <PaymentComplete
          orderCode={orderCode}
          onCreateNew={handleCreateNewOrder}
          onPrintOrder={handlePrintOrder}
          title="HOÀN THÀNH !"
          subtitle="Lệnh hạ container hàng đã được lưu thành công!"
        />
        
        <div className="displayNone">
          <PrintAllTemplates
            ref={printComponentRef}
            orderData={{
              orderCode: orderCode,
              issueDate: new Date().toLocaleDateString("vi-VN") + " " + new Date().toLocaleTimeString("vi-VN"),
              expiryDate: new Date(Date.now() + 24*60*60*1000).toLocaleDateString("vi-VN") + " " + new Date(Date.now() + 24*60*60*1000).toLocaleTimeString("vi-VN"),
              deliverTo: "Lưu tại",
              invoiceNo: "SS3423",
              voyage: selectedShipKey,
              receivingMethod: "Hạ bãi",
              freeFreeTime: "Ngày đến giao: " + new Date(Date.now() + 24*60*60*1000).toLocaleDateString("vi-VN"),
              paymentObject: formData?.paymentObjectName || selectedPayer,
              paymentObjectName: formData?.paymentObjectName || selectedPayer,
              shipper: selectedShipper,
              containers: containerListData.map(container => ({
                cntrNo: container.cntrNo || "",
                size: container.isoSztp || "",
                location: (container as any).location || "",
                sealNumber: (container as any).sealNumber || "",
                weight: (container as any).weight?.toString() || "",
                commodityType: container.cargoType || "",
                remark: (container as any).remark || ""
              })),
              signaturePersonName: "Nguyễn Thị Kim Ngọc"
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
        <div className="unload-cont-page" >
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
        <div style={{
          position:"relative"
        }}>
          <div style={{position:"absolute", top:"30px", left:"25px", zIndex:"1"}}><Radio.Group
        options={[
          { label: t("containerList"), value: "containerList" },
          { 
            label: t("feeCalculation"), 
            value: "feeCalculation",
            disabled: paymentType === "THU_SAU", // disable khi paymentType là THU_SAU
          },
        ]}
        onChange={handleViewChange}
        value={selectedView}
        optionType="button"
        buttonStyle="solid"
      /></div>
           {paymentType === "THU_SAU" ? (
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
          ) : selectedView === "containerList" ? (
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
          ) : (
            <FeeCalculation
              selectedShipKey={selectedShipKey}
              selectedPayer={selectedPayer}
              selectedShipper={selectedShipper}
              rowData={feeCalculationData}
              onAddFeeRow={setContainerListData}
            />
          )}
        </div>
      }
    />
  </>
  );
}
