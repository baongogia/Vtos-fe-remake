/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
import Filter from "./filter";
import ContainerList from "./containerList";
import FeeCalc from "./feeCalc";
import LayoutContent from "@/components/layoutContent";
import { Radio } from "antd";
import "./index.scss";

export default function LenhCapCongRong() {
  const [selectedTab, setSelectedTab] = useState("containerList");

  return (
    // <div className="empty-cont-release-order-page">
    //   <Filter selectedTab={selectedTab} setSelectedTab={setSelectedTab} />
    //   {selectedTab === "containerList" ? <ContainerList /> : <FeeCalc />}
    // </div>
    <LayoutContent
      layoutType={3}
      content1={
        <div className="unload-cont-page" >
          <Filter />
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
              onChange={(e: any) => setSelectedTab(e.target.value)}
              value={selectedTab}
              optionType="button"
              buttonStyle="solid"
            /></div>
          {selectedTab === "containerList" ? (
            <ContainerList
            //  selectedShipKey={selectedShipKey}
            //  rowData={containerListData}
            //  setRowData={setContainerListData}
            />
          ) : (
            <FeeCalc />
          )}
        </div>
      }
    />
  );
}
