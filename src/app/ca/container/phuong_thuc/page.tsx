/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { dtoDeliveryMethod } from "@/model/ca/container/deliveryMethod";
import { getDeliveryMethod } from "@/services/ca/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";

const Method = () => {
  const t = useTranslations("Method");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoDeliveryMethod[]>([]);
  const fetchDataCus = async () => {
    try {
      const res = await getDeliveryMethod();
      // setrowDataTemp(res.data.data);
      setRowData(res.data.data);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };
  useEffect(() => {
    fetchDataCus();
  }, []);
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "dMethodCD",
        headerName: t("transportationCode"),
        editable: false,
        width: 230,
      },
      {
        field: "dMethodName",
        headerName: t("transportationName"),
        editable: false,
        width: 230,
      },
    ],
    [t]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Client-side rendering
  }, []);

  if (!isClient) {
    return null; // Prevent server-side rendering
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "left",
                marginBottom: "12px",
              }}
            >
              <InputSearch placeholder={t("search")} />
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={12}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};

export default Method;
