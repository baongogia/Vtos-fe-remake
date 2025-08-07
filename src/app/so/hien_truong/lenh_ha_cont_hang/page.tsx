/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import { useState } from "react";
import Filter from "./filter";
import TinhPhi from "./tinhPhi";
import ContainerList from "./ContainerList";

export default function UnloadCont() {
  const [selectedShipKey, setSelectedShipKey] = useState<string>("");
  const [selectedView, setSelectedView] = useState<string>("containerList");

  const radioOptions = [
    { label: "Danh sách container", value: "containerList" },
    { label: "Tính cước", value: "tinhPhi" },
  ];

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <div className="unload-cont-page">
          {/* Filter Section */}
          <Filter 
            selectedShipKey={selectedShipKey}
            setSelectedShipKey={setSelectedShipKey}
          />

          {/* Table Section */}
          {selectedView === "containerList" ? (
            <ContainerList
              showRadioButtons={true}
              radioButtonsProps={{
                options: radioOptions,
                value: selectedView,
                onChange: setSelectedView,
              }}
            />
          ) : (
            <TinhPhi
              showRadioButtons={true}
              radioButtonsProps={{
                options: radioOptions,
                value: selectedView,
                onChange: setSelectedView,
              }}
            />
          )}
        </div>
      }
    />
  );
}
