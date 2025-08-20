/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import Filter from "./filter";
import ContainerList from "./containerList";
import "./index.scss";
import { useState } from "react";

export default function ThoiGianLuuBai() {
  const [criteria, setCriteria] = useState<
    | {
        ptnrCode?: string;
        shipper?: string;
        isLocal?: string;
        applyDate?: string;
        expireDate?: string;
      }
    | undefined
  >(undefined);
  const [shouldLoad, setShouldLoad] = useState<boolean>(false);

  return (
    <LayoutContent
      layoutType={5}
      option={{ sizeAdjust: [3.5, 6.5], floatButton: true }}
      content1={
        <div className="unload-cont-page">
          <Filter
            onTemplateSelected={(c) => {
              setCriteria(c);
              setShouldLoad(!!c && Object.keys(c).length > 0);
            }}
          />
        </div>
      }
      content2={
        <div className="step-container">
          <ContainerList criteria={criteria} enabled={shouldLoad} />
        </div>
      }
    />
  );
}
