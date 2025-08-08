"use client";
import React, { useState } from "react";
import Filter from "./filter";
import ContainerList from "./containerList";
import FeeCalc from "./feeCalc";

export default function EmptyContReleaseOrder() {
  const [selectedTab, setSelectedTab] = useState("containerList");

  return (
    <div className="empty-cont-release-order-page">
      <Filter selectedTab={selectedTab} setSelectedTab={setSelectedTab} />
      {selectedTab === "containerList" ? <ContainerList /> : <FeeCalc />}
    </div>
  );
}
