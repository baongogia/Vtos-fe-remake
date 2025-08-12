/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useRef, useState } from "react";
import FeeCalc from "./feeCalc";
import LayoutContent from "@/components/layoutContent";
import { Radio } from "antd";
import "./index.scss";
import Filter, { FilterRef } from "./filter";
import ContainerList, { ContainerListRef } from "./containerList";
import { showError } from "@/hooks/useNotification";
import { useTranslations } from "next-intl";

export default function LenhCapCongRong() {
    const t = useTranslations("EmptyContReleaseOrder");
  const [selectedTab, setSelectedTab] = useState("containerList");
  const [selectedOwner, setSelectedOwner] = useState<string>("");
  const [containerListData, setContainerListData] = useState<any[]>([]);
  const [selectedPayer, setSelectedPayer] = useState<string>("");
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
          setSelectedTab(newView);
        } catch (error) {
          showError(t("Filter.validationError"));
          console.error("Form validation error:", error);
        }
      } else {
        setSelectedTab(newView);
      }
    };

  return (
    // <div className="empty-cont-release-order-page">
    //   <Filter selectedTab={selectedTab} setSelectedTab={setSelectedTab} />
    //   {selectedTab === "containerList" ? <ContainerList /> : <FeeCalc />}
    // </div>
    <LayoutContent
      layoutType={3}
      content1={
        <div className="unload-cont-page" >
          <Filter ref={filterRef} setSelectedOwner={setSelectedOwner} setSelectedPayer={setSelectedPayer} />
        </div>
      }
      content2={
        <div style={{
          position: "relative"
        }}>
          <div className="tabSwitcher" style={{ position: "absolute", top: "30px", left: "25px", zIndex: "1000" }}>
            <Radio.Group

              options={[
                { label: "Danh sách container", value: "containerList" },
                { label: "Tính cước", value: "feeCalculation" },
              ]}
              // onChange={(e: any) => setSelectedTab(e.target.value)}
              onChange={handleViewChange}
              value={selectedTab}
              optionType="button"
              buttonStyle="solid"
            /></div>
          {selectedTab === "containerList" ? (
            <ContainerList
              selectedOwner={selectedOwner}
              rowData={containerListData}
              setRowData={setContainerListData}
              selectedPayer={selectedPayer}
            />
          ) : (
            <FeeCalc />
          )}
        </div>
      }
    />
  );
}
