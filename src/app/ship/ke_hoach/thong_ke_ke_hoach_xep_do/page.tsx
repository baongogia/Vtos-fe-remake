"use client";
import LayoutContent from "@/components/layoutContent";

// Define the HandlingPlanStatistic type
interface HandlingPlanStatistic {
  ChangeID: number;
  dock: string;
  containerType: string;
  size: string;
  cargoType: string;
  total: number;
  projectedQuantity: number;
  remainingQuantity: number;
}
import { Tabs } from "antd";
import React, { useMemo, useRef, useState } from "react";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import EmptyContainer from "./EmptyContainer";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import FullContainer from "./FullContainer";
import { Ship } from "@/model/ship/ship-definition/ship";
import ChooseShip from "@/components/modalChooseShip";

export default function HandlingPlanStatistic() {
  const t = useTranslations("HandlingPlanStatistic");
  const [rowData] = useState<HandlingPlanStatistic[]>([
    {
      ChangeID: 1,
      dock: "Dock A",
      containerType: "Refrigerated",
      size: "40ft",
      cargoType: "Perishable Goods",
      total: 100,
      projectedQuantity: 90,
      remainingQuantity: 10,
    },
    {
      ChangeID: 2,
      dock: "Dock B",
      containerType: "Standard",
      size: "20ft",
      cargoType: "Electronics",
      total: 50,
      projectedQuantity: 45,
      remainingQuantity: 5,
    },
    {
      ChangeID: 3,
      dock: "Dock C",
      containerType: "High Cube",
      size: "40ft",
      cargoType: "Furniture",
      total: 75,
      projectedQuantity: 60,
      remainingQuantity: 15,
    },
    {
      ChangeID: 4,
      dock: "Dock D",
      containerType: "Open Top",
      size: "20ft",
      cargoType: "Construction Materials",
      total: 120,
      projectedQuantity: 100,
      remainingQuantity: 20,
    },
    {
      ChangeID: 5,
      dock: "Dock E",
      containerType: "Flat Rack",
      size: "40ft",
      cargoType: "Heavy Machinery",
      total: 30,
      projectedQuantity: 25,
      remainingQuantity: 5,
    },
    {
      ChangeID: 6,
      dock: "Dock F",
      containerType: "Refrigerated",
      size: "40ft",
      cargoType: "Frozen Foods",
      total: 60,
      projectedQuantity: 55,
      remainingQuantity: 5,
    },
    {
      ChangeID: 7,
      dock: "Dock G",
      containerType: "Standard",
      size: "40ft",
      cargoType: "Textiles",
      total: 80,
      projectedQuantity: 70,
      remainingQuantity: 10,
    },
    {
      ChangeID: 8,
      dock: "Dock H",
      containerType: "High Cube",
      size: "20ft",
      cargoType: "Chemicals",
      total: 40,
      projectedQuantity: 35,
      remainingQuantity: 5,
    },
    {
      ChangeID: 9,
      dock: "Dock I",
      containerType: "Standard",
      size: "40ft",
      cargoType: "Automobile Parts",
      total: 90,
      projectedQuantity: 85,
      remainingQuantity: 5,
    },
    {
      ChangeID: 10,
      dock: "Dock J",
      containerType: "Refrigerated",
      size: "20ft",
      cargoType: "Pharmaceuticals",
      total: 45,
      projectedQuantity: 40,
      remainingQuantity: 5,
    },
  ]);
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("FullContainer"),
      children: (
        <>
          <FullContainer />
        </>
      ),
    },
    {
      key: "2",
      label: t("EmptyContainer"),
      children: <EmptyContainer />,
    },
  ];
  const gridRef = useRef<AgGridReact>(null);
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "dock", headerName: t("dock"), editable: true },
      {
        field: "containerType",
        headerName: t("containerType"),
        editable: true,
      },
      { field: "size", headerName: t("size"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      { field: "total", headerName: t("total"), editable: true },
      {
        field: "projectedQuantity",
        headerName: t("projectedQuantity"),
        editable: true,
      },
      {
        field: "remainingQuantity",
        headerName: t("remainingQuantity"),
        editable: true,
      },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );
  const handleSelectShip = (selectedShip: Ship) => {
    localStorage.setItem("selectedData", JSON.stringify(selectedShip));
    window.location.reload();
  };

  const storedShipData = localStorage.getItem("selectedData");
  const selectedData = storedShipData ? JSON.parse(storedShipData) : null;

  if (!selectedData) {
    return <ChooseShip onSelectShip={handleSelectShip} />;
  }
  return (
    <LayoutContent
      layoutType={3}
      content1={<Tabs defaultActiveKey="1" items={items} />}
      content2={
        <div className="">
          {/* <ChooseShip /> */}
          <Tabs
            defaultActiveKey="1"
            items={[{ key: "3", label: t("total") }]}
          />
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            gridRef={gridRef}
            maxRowsVisible={7.25}
            columnFlex={1}
          />
        </div>
      }
    />
  );
}
