/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Row, Form } from "antd"; // Import Modal và InputNumber từ Ant Design
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
import InputSearch from "@/components/basicUI/InputSearch";
import "./index.scss";

// Định nghĩa interface ContainerListByRegion
export interface ContainerListByRegion {
  shipCode: string;
  shipYear: number;
  shipVoy: number;
  imVoy: string;
  exVoy: string;
  ctnNo: string;
  sizeIso: string;
  fullEmpty: string;
  direction: string;
  loadingPort: string;
  dischargePort: string;
  destinationPort: string;
  cargoType: string;
  temperature: string;
}

const ContainerListByRegion: React.FC = () => {
  const t = useTranslations("ContainerListByRegion"); // Use translations for ContainerStatus
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData] = useState<ContainerListByRegion[]>(
    Array.from({ length: 10 }, (_, index) => ({
      shipCode: `ShipCode ${index + 1}`,
      shipYear: new Date().getFullYear(),
      shipVoy: index + 1,
      imVoy: `IMVoy ${index + 1}`,
      exVoy: `EXVoy ${index + 1}`,
      ctnNo: `CTNNo ${index + 1}`,
      sizeIso: `SizeIso ${index + 1}`,
      fullEmpty: index % 2 === 0 ? "Full" : "Empty",
      direction: index % 2 === 0 ? "Import" : "Export",
      loadingPort: `LoadingPort ${index + 1}`,
      dischargePort: `DischargePort ${index + 1}`,
      destinationPort: `DestinationPort ${index + 1}`,
      cargoType: `CargoType ${index + 1}`,
      temperature: `${index * 5}°C`,
    }))
  );


  const [columnDefs] = useState<ColDef[]>([
    { field: "shipCode", headerName: t("shipCode"), editable: true },
    { field: "shipYear", headerName: t("shipYear"), editable: true },
    { field: "shipVoy", headerName: t("shipVoy"), editable: true },
    { field: "imVoy", headerName: t("imVoy"), editable: true },
    { field: "exVoy", headerName: t("exVoy"), editable: true },
    { field: "ctnNo", headerName: t("ctnNo"), editable: true },
    { field: "sizeIso", headerName: t("sizeIso"), editable: true },
    { field: "fullEmpty", headerName: t("fullEmpty"), editable: true },
    { field: "direction", headerName: t("direction"), editable: true },
    { field: "loadingPort", headerName: t("loadingPort"), editable: true },
    { field: "dischargePort", headerName: t("dischargePort"), editable: true },
    { field: "destinationPort", headerName: t("destinationPort"), editable: true },
    { field: "cargoType", headerName: t("cargoType"), editable: true },
    { field: "temperature", headerName: t("temperature"), editable: true },
  ]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);


  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="container_list_by_region-area">

      <LayoutContent
        layoutType={3}
        content1={
          <>
            <div style={{ padding: "0px 12px" }}>
              <Row gutter={24} className="filter-area">
                <Form.Item name="area">
                  <Cselect
                    placeholder={t("area")}
                    style={{ width: "200px", height: "36px" }}
                    showSearch
                    options={[
                      { value: 1, label: "CFS" },
                      { value: 2, label: "EMPTY" },
                      { value: 3, label: "OOG" },
                    ]}
                  />
                </Form.Item>
                <div className="stack-infor">
                  <span>Stack(20/20HC/40/40HC/45/48): (0/0/0/0/0/0)</span>
                </div>
              </Row>
            </div>
          </>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
              <InputSearch placeholder={t("search")} />
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              // onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={13}
            // columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};

export default ContainerListByRegion;
