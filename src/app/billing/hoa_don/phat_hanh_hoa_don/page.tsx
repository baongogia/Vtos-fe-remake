/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import { useState } from "react";
import Filter from "./_components/Filter";
import "./_styles/index.scss";
import ContainerList from "./_components/containerList";
import ServiceOrderDetail from "./_components/ServiceOrderDetail";

export default function ServiceOrder() {
  const [filter, setFilter] = useState<any>({});
  const [filterAction, setFilterAction] = useState<boolean>(false);
  const [serviceOrderList, setServiceOrderList] = useState<any[]>([]);
  console.log(setServiceOrderList);

  

  return (
    <LayoutContent
      layoutType={17}
      option={{
        // sizeAdjust: [3, 7],
        floatButton: true,
      }}
      content1={
        <div className="delivery-order-page">
          <Filter setFilter={setFilter}
            setFilterAction={setFilterAction} />
        </div>
      }
      content2={
        <div className="step-container">
          <ContainerList 
          filter={filter} 
          filterAction={filterAction} 
          serviceOrderList={serviceOrderList}
            onServiceOrderListChange={setServiceOrderList}
          />
        </div>
      }
      content3={
        <div className="step-container">
          <ServiceOrderDetail serviceOrderList={serviceOrderList} />
        </div>
      }
    />
  );
}
