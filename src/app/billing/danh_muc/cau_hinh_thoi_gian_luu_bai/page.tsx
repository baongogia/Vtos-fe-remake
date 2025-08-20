/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import Filter from "./filter";
import ContainerList from "./containerList";
import "./index.scss";

export default function ThoiGianLuuBai() {
  return (
    <LayoutContent
      layoutType={5}
      option={{ sizeAdjust: [3.5, 6.5], floatButton: true }}
      content1={<div className="unload-cont-page"><Filter /></div>}
      content2={<div className="step-container"><ContainerList /></div>}
    />
  );
}
