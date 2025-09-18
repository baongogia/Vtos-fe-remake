/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import React, { useEffect, useMemo, useRef, useState } from "react";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import { showError } from "@/hooks/useNotification";
import { getPartnersList } from "@/services/edi/api";
import "@/app/globals.css";

const SubmissionTable: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const t = useTranslations("EDISubmissionSetup");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [total, setTotal] = useState(0);

  const fetchDataCus = async () => {
    try {
      const res = await getPartnersList();
      const allData = res.data.data;
      setTotal(allData.length);
      setRowData(allData);
    } catch (error: any) {
      console.error("Error fetching data:", error);
      showError(mes("error.serverInfor"));
    }
  };

  useEffect(() => {
    fetchDataCus();
  }, []);

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: t("select"),
        field: "isAutoStart",
        width: 120,
        editable: false,
        cellStyle: {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        },
      },
      {
        headerName: t("customerCode"),
        field: "operatorCode",
        headerClass: "header-with-asterisk",
        editable: false,
        flex: 1,
      },
      {
        headerName: t("description"),
        field: "description",
        headerClass: "header-with-asterisk",
        editable: false,
        flex: 1,
      },
      {
        headerName: t("email"),
        field: "email",
        headerClass: "header-with-asterisk",
        editable: false,
        flex: 1,
      },
      {
        headerName: t("ccMail"),
        field: "ccEmail",
        headerClass: "header-with-asterisk",
        editable: false,
        flex: 1,
      },
      {
        headerName: t("partnerType"),
        field: "terminalCode",
        headerClass: "header-with-asterisk",
        editable: false,
        flex: 1,
      },
    ],
    [t]
  );

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <AgGridComponent
      rowData={rowData}
      columnDefs={columnDefs}
      gridRef={gridRef}
      maxRowsVisible={11}
      pagination={false}
      total={total}
      showExportExcel={false}
      showSearch={false}
      showActionButtons={false}
    />
  );
};

export default SubmissionTable;
