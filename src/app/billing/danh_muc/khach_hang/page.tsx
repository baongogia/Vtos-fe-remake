/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import Filter from "./filter";
import ContainerList from "./containerList";
import "./index.scss";
import { useState } from "react";

export default function ThoiGianLuuBai() {
  const [filter, setFilter] = useState<any>({});
  const [filterAction, setFilterAction] = useState<boolean>(false);

  return (
    <LayoutContent
      layoutType={5}
      option={{ sizeAdjust: [3.5, 6.5], floatButton: true }}
      content1={
        <div className="unload-cont-page">
          <Filter
            setFilter={setFilter}
            setFilterAction={setFilterAction}
          />
        </div>
      }
      content2={
        <div className="step-container">
          <ContainerList filter={filter} filterAction={filterAction}/>
        </div>
      }
    />
  );
}
