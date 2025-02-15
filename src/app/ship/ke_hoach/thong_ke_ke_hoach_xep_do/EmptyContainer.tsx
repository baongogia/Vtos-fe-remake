/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "react-responsive";
import "./index.scss";
import { dtoFullContainer, Status } from "@/model/ship/ke-hoach/TotalExpport";

interface FullContainerProp {
  rowData: dtoFullContainer[];
  columnDefs: any;
  setStatus?: (value: Status) => void;
}

const EmptyContainer: React.FC<FullContainerProp> = ({
  rowData,
  columnDefs,
}) => {
  const [isClient, setIsClient] = useState(false);
  const isTablet = useMediaQuery({ maxWidth: 1024 });
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("HandlingPlanStatistic");

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <div
        style={{ display: "flex", flexDirection: "column", gap: "12px" }}
        className="group-select"
      >
        <AgGridComponent
          rowData={rowData}
          columnDefs={columnDefs}
          gridRef={gridRef}
          maxRowsVisible={5.5}
          columnFlex={isTablet ? 0 : 1}
        />
      </div>
    </div>
  );
};
export default EmptyContainer;
