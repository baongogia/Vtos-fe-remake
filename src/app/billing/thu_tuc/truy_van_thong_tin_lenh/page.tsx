"use client";
import LayoutContent from "@/components/layoutContent";
import React, { useRef, useState } from "react";
import Filter, { FilterRef } from "./Filter";
import "./index.scss";
import OperationGrid from "./Operation";
import ContainerList from "./containerList";

function Page() {
  const filterRef = useRef<FilterRef>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [containerListData, setContainerListData] = useState<any[]>([]);

  return (
    <>
      <LayoutContent
        layoutType={113}
        option={{
          sizeAdjust: [3, 7],
          floatButton: true,
        }}
        content1={
          <div className="filter-container">
            <Filter
              ref={filterRef}
              setContainerListData={setContainerListData}
            />
          </div>
        }
        content2={
          <>
            <OperationGrid />
          </>
        }
        content3={
          <>
            <ContainerList
              rowData={containerListData}
              setRowData={setContainerListData}
            />
          </>
        }
      />
    </>
  );
}

export default Page;
