"use client";
import ActionButtons from "@/components/action-button";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { AgGridReact } from "@ag-grid-community/react";
import { Col } from "antd";
import { useTranslations } from "next-intl";
import React, { useRef } from "react";

function CodeConversion() {
  const t = useTranslations("CodeConversion");
  const gridRef = useRef<AgGridReact>(null);
  const rowData = [
    { carrier: "HAP", vtos: "VTOS 1", ownerCode: "MCH001" },
    { carrier: "HAP", vtos: "VTOS 2", ownerCode: "MCH002" },
    { carrier: "HAP", vtos: "VTOS 3", ownerCode: "MCH003" },
    { carrier: "HAP", vtos: "VTOS 4", ownerCode: "MCH004" },
    { carrier: "HAP", vtos: "VTOS 5", ownerCode: "MCH005" },
    { carrier: "HAP", vtos: "VTOS 6", ownerCode: "MCH006" },
    { carrier: "HAP", vtos: "VTOS 7", ownerCode: "MCH007" },
    { carrier: "HAP", vtos: "VTOS 8", ownerCode: "MCH008" },
    { carrier: "HAP", vtos: "VTOS 9", ownerCode: "MCH009" },
    { carrier: "HAP", vtos: "VTOS 10", ownerCode: "MCH010" },
  ];
  const columnDefs = [
    {
      headerName: t("operation"),
      field: "carrier",
      sortable: true,
      filter: true,
    },
    {
      headerName: "VTOS",
      field: "vtos",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("ownerCode"),
      field: "ownerCode",
      sortable: true,
      filter: true,
    },
  ];
  return (
    <LayoutContent
      layoutType={1}
      content1={
        <>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <Col span={6}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                placeholder={t("codeType")}
              />
            </Col>
            <ActionButtons
              onAdd={() => console.log("add")}
              onDelete={() => console.log("delete")}
              onSave={() => console.log("save")}
            />
          </div>

          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            gridRef={gridRef}
            maxRowsVisible={14.35}
            columnFlex={1}
          />
        </>
      }
    />
  );
}

export default CodeConversion;
