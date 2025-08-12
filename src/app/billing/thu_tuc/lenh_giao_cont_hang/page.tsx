/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import { useState, useRef } from "react";
import { message } from "antd";
import { useTranslations } from "next-intl";
import { Radio } from "antd";
import "./index.scss";
import FeeCalculation from "./FeeCalculation";
import Filter, { FilterRef } from "./Filterr";
import { ContainerData } from "@/model/billing/containerData";
import ContainerList from "./ContainerList";

export default function DeliveryOrderContainer() {
  const t = useTranslations("UnloadCont");
  const [selectedView, setSelectedView] = useState<string>("containerList");
  const [selectedShipKey] = useState<string>("");
  const [containerListData, setContainerListData] = useState<ContainerData[]>(
    []
  );
  const [excludedIds, setExcludedIds] = useState<string[]>([]);
  const [paymentType, setPaymentType] = useState<string>(""); // Add payment type state
  const filterRef = useRef<FilterRef>(null);

  // Handle view change and trigger form submit when switching to fee calculation
  const handleViewChange = async (e: any) => {
    const newView = e.target.value;

    // Trigger form submit when switching to "Tính cước"
    if (newView === "feeCalculation" && filterRef.current) {
      try {
        // Validate form first
        const isValid = await filterRef.current.validateForm();

        if (isValid) {
          // If validation passes, submit form and change view
          filterRef.current.submitForm();
          setSelectedView(newView);
        } else {
          // If validation fails, show error message and don't change view
          message.error(t("page.validationError"));
        }
      } catch (error) {
        // If validation fails, show error message and don't change view
        message.error(t("page.validationError"));
        console.error("Form validation error:", error);
      }
    } else {
      // For other view changes, just change the view
      setSelectedView(newView);
    }
  };

  return (
    <LayoutContent
      layoutType={3}
      option={{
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
        <div
          style={{
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "30px",
              left: "25px",
              zIndex: "1000",
            }}
          >
            <Radio.Group
              options={[
                { label: t("page.containerList"), value: "containerList" },
                {
                  label: t("page.feeCalculation"),
                  value: "feeCalculation",
                  disabled: paymentType === "THU_SAU", // disable only this option
                },
              ]}
              onChange={handleViewChange}
              value={selectedView}
              optionType="button"
              buttonStyle="solid"
            />
          </div>
            {paymentType === "THU_SAU" ? (
            <ContainerList
              selectedShipKey={selectedShipKey}
              rowData={containerListData}
              setRowData={setContainerListData}
              onUpdateExcludedIds={(ids) =>
                setExcludedIds((prev) => [...prev, ...ids])
              }
            />
          ) : selectedView === "containerList" ? (
            <ContainerList
              selectedShipKey={selectedShipKey}
              rowData={containerListData}
              setRowData={setContainerListData}
              onUpdateExcludedIds={(ids) =>
                setExcludedIds((prev) => [...prev, ...ids])
              }
            />
          ) : (
            <FeeCalculation selectedShipKey={selectedShipKey} />
          )}
        </div>
      }
    />
  );
}
