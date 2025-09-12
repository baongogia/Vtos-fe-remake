"use client";
import React from "react";
import "./index.scss";
import LayoutContent from "@/components/layoutContent";
import Filter from "./filter";
import TariffList from "./tariffList";

export default function page() {
  return (
    <div className="create-invoice-page">
      <LayoutContent
        layoutType={5}
        option={{
          sizeAdjust: [3, 7],
          floatButton: true,
        }}
        content1={<Filter />}
        content2={<TariffList />}
      />
    </div>
  );
}
