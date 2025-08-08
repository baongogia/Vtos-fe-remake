/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import { useState } from "react";
import Filter from "./filter";
import ContainerList from "./containerList";
import FeeCalculation from "./feeCalculation";
import { Radio } from "antd";
import "./index.scss";

export default function DeliveryOrderContainer() {
  const [selectedView, setSelectedView] = useState<string>("containerList");
  const [selectedShipKey] = useState<string>("");
  const [containerListData, setContainerListData] = useState<any[]>([]);
  return (
    <LayoutContent
      layoutType={3}
      option={{
        floatButton: true,
      }}
      content1={
        <div className="delivery-order-page">
          <Filter />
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
                { label: "Danh sách container", value: "containerList" },
                { label: "Tính cước", value: "feeCalculation" },
              ]}
              onChange={(e) => setSelectedView(e.target.value)}
              value={selectedView}
              optionType="button"
              buttonStyle="solid"
            />
          </div>
          {selectedView === "containerList" ? (
            <ContainerList
              selectedShipKey={selectedShipKey}
              rowData={containerListData}
              setRowData={setContainerListData}
            />
          ) : (
            <FeeCalculation selectedShipKey={selectedShipKey} />
          )}
        </div>
      }
    />
  );
}
