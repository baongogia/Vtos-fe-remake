/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
// import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";

interface JobRotation {
  ship: string;
  year: number;
  voyage: string;
  ctnNum: string;
  direction: string;
  operator: string;
  sizeISO: number;
  fullEmpty: string;
  loadingPort: string;
  workType: string;
  completionDate: Date;
}

const JobRotation: React.FC = () => {
  const t = useTranslations("JobRotation");
  const [isClient, setIsClient] = useState(false);
  const [rowData] = useState<JobRotation[]>(
    Array.from({ length: 20 }, (_, index) => ({
      ship: t("ship") + ` ${String.fromCharCode(65 + index)}`,
      year: 2000 + index,
      voyage: `${index + 1}`,
      ctnNum: `CTN${index + 1}`,
      direction: t("direction") + ` ${String.fromCharCode(65 + index)}`,
      operator: t("operator") + ` ${String.fromCharCode(65 + index)}`,
      sizeISO: 100 + index,
      fullEmpty: "F",
      loadingPort: t("loadingPort") + ` ${String.fromCharCode(65 + index)}`,
      workType: t("workType") + ` ${String.fromCharCode(65 + index)}`,
      completionDate: new Date(2023, 0, index + 1)
    }))
  );



  // const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  // const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(() => [
    { field: "ship", headerName: t("ship"), editable: true },
    { field: "year", headerName: t("year"), editable: true },
    { field: "voyage", headerName: t("voyage"), editable: true },
    { field: "ctnNum", headerName: t("ctnNum"), editable: true },
    { field: "direction", headerName: t("direction"), editable: true },
    { field: "operator", headerName: t("operator"), editable: true },
    { field: "sizeISO", headerName: t("sizeISO"), editable: true },
    { field: "fullEmpty", headerName: t("fullEmpty"), editable: true },
    { field: "loadingPort", headerName: t("loadingPort"), editable: true },
    { field: "workType", headerName: t("workType"), editable: true },
    { field: "completionDate", headerName: t("completionDate"), editable: true },
  ], [t]);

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

      <LayoutContent
        layoutType={1}
        content1={
          <>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
              <InputSearch placeholder={t("search")} />
              {/* <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
              /> */}
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              // onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={10}
            // columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};

export default JobRotation;
