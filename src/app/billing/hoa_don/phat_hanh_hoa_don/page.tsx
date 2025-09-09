/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import { useRef } from "react";
import Filter, { FilterRef } from "./_components/Filter";
import "./_styles/index.scss";

export default function ServiceOrder() {
  const filterRef = useRef<FilterRef>(null);

  return (
    <LayoutContent
      layoutType={5}
      option={{
        sizeAdjust: [3, 7],
        floatButton: true,
      }}
      content1={
        <div className="delivery-order-page">
          <Filter ref={filterRef} />
        </div>
      }
    />
  );
}
