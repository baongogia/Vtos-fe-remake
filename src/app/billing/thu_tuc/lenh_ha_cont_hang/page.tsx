/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import "./index.scss";
import { useState, useRef } from "react";
import Filter, { FilterRef } from "./filter";
import ContainerList, { ContainerListRef } from "./containerList";
import FeeCalculation from "./feeCalculation";
import { Radio} from "antd";
import { ContainerData } from "@/model/billing/containerData";
import type { FeeData } from "./feeCalculation";
import { useTranslations } from "next-intl";
import { showError } from "@/hooks/useNotification";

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

  const handleViewChange = async (e: any) => {
    const newView = e.target.value;

    if (newView === "feeCalculation") {
      try {
        // Validate ngay trên danh sách container thay vì filter
        const ok = listRef.current?.validateRows() ?? false;
        if (!ok) {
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

  return (
    <LayoutContent
      layoutType={3}
      content1={
        <div className="unload-cont-page" >
          <Filter 
            ref={filterRef} 
            setSelectedShipKey={setSelectedShipKey}
            setSelectedPayer={setSelectedPayer}
            setSelectedShipper={setSelectedShipper}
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
          { label: t("feeCalculation"), value: "feeCalculation" },
        ]}
        onChange={handleViewChange}
        value={selectedView}
        optionType="button"
        buttonStyle="solid"
      /></div>
           {selectedView === "containerList" ? (
           <ContainerList
           ref={listRef}
           selectedShipKey={selectedShipKey}
           rowData={containerListData}
           setRowData={setContainerListData}
           selectedPayer={selectedPayer}
           selectedShipper={selectedShipper}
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
  );
}
