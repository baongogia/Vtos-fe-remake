"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import React, { useRef } from "react";
import "./style.scss";
import Cbutton from "@/components/basicUI/Cbutton";
import { useTranslations } from "next-intl";

export default function LocalImport() {
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("GroupingCriteria");

  const rowData = [
    { name: "Container Size", priority: 0, required: true },
    { name: "Hi Cubic", priority: 1, required: false },
    { name: "G/C No", priority: 1, required: false },
    { name: "G/C Seq", priority: 1, required: false },
    { name: "Operator", priority: 2, required: false },
    { name: "Final Destination", priority: 3, required: false },
    { name: "Container Type", priority: null, required: false },
    { name: "Cargo Type", priority: 4, required: false },
    { name: "B/L", priority: null, required: false },
    { name: "Transportation Type", priority: null, required: false },
  ];

  const rowData2 = [
    { name: "Container Size", priority: 0, required: true },
    { name: "Hi Cubic", priority: 1, required: false },
    { name: "G/C No", priority: 1, required: false },
    { name: "G/C Seq", priority: 1, required: false },
    { name: "Operator", priority: 2, required: false },
    { name: "Final Destination", priority: 3, required: false },
    { name: "Container Type", priority: null, required: false },
    { name: "B/L", priority: null, required: false },
    { name: "Transportation Type", priority: null, required: false },
    { name: "Sound Grade", priority: null, required: false },
  ];

  // Cấu hình cột
  const columnDefs = [
    {
      headerName: t("item"),
      field: "name",
      checkboxSelection: true,
      sortable: true,
      flex: 8,
      cellStyle: { display: "flex", alignItems: "center", justifyContent: "" },
    },
    {
      headerName: t("priority"),
      field: "priority",
      editable: true,
      sortable: true,
      flex: 1.5,
      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
    },
    {
      headerName: t("required"),
      field: "required",
      flex: 1.5,
      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
    },
  ];
  return (
    <>
      <div style={{ display: "flex", gap: 12 }} className="">
        <div
          className="ag-theme-alpine"
          style={{ width: "50%", position: "relative" }}
        >
          <div className="custom-header">{t("loaded_container")}</div>
          <div style={{ paddingTop: 35 }} className="">
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={12}
              rownumber={false}
            />
          </div>
        </div>
        <div
          className="ag-theme-alpine"
          style={{ width: "50%", position: "relative" }}
        >
          <div className="custom-header">{t("empty_container")}</div>
          <div style={{ paddingTop: 35 }} className="">
            <AgGridComponent
              rowData={rowData2}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={12}
              rownumber={false}
            />
          </div>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          width: "100%",
          marginRight: 6,
          marginTop: 12,
        }}
        className=""
      >
        <Cbutton
          style={{
            textTransform: "uppercase",
            letterSpacing: "1px",
            padding: "0 24px",
          }}
          origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
        >
          {t("reset")}
        </Cbutton>
      </div>
    </>
  );
}
