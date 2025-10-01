/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import { showError } from "@/hooks/useNotification";
import { getPartnersList } from "@/services/edi/api";
import { Checkbox } from "antd";
import "@/app/globals.css";

interface SubmissionTableProps {
  selectedRows: any[];
  onSelectionChange: (selectedRows: any[]) => void;
  refreshTrigger?: number;
  onRowClick?: (rowData: any) => void;
  activeRow?: any; // Dòng đang được active để sửa
}

const SubmissionTable: React.FC<SubmissionTableProps> = ({
  selectedRows,
  onSelectionChange,
  refreshTrigger,
  onRowClick,
  activeRow,
}) => {
  const [isClient, setIsClient] = useState(false);
  const t = useTranslations("EDISubmissionSetup");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [disablePaste, setDisablePaste] = useState(false);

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

  // Refresh khi có trigger
  useEffect(() => {
    if (refreshTrigger) {
      fetchDataCus();
    }
  }, [refreshTrigger]);

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const handleRowClick = (event: any) => {
    const currentSelectedRows = [...selectedRows];
    const existingIndex = currentSelectedRows.findIndex(
      (row) => row.id === event.data.id
    );

    if (existingIndex === -1) {
      // Thêm dòng mới vào selectedRows
      currentSelectedRows.push(event.data);
      onSelectionChange(currentSelectedRows);
    }

    if (onRowClick) {
      onRowClick(event.data);
    }
  };

  const handleRowDoubleClick = (event: any) => {
    const currentSelectedRows = [...selectedRows];
    const existingIndex = currentSelectedRows.findIndex(
      (row) => row.id === event.data.id
    );

    if (existingIndex !== -1) {
      currentSelectedRows.splice(existingIndex, 1);
      onSelectionChange(currentSelectedRows);
    }
  };

  const handleCheckboxChange = (e: any, params: any) => {
    const checked = e.target.checked;
    params.data.isAutoStart = checked;
    params.api.refreshCells({ rowNodes: [params.node] });

    const currentSelectedRows = [...selectedRows];
    const existingIndex = currentSelectedRows.findIndex(
      (row) => row.id === params.data.id
    );

    if (existingIndex !== -1) {
      currentSelectedRows[existingIndex] = params.data;
      onSelectionChange(currentSelectedRows);
    }
  };

  // Function to get row style based on active row
  const getRowStyle = (params: any) => {
    if (activeRow && params.data.id === activeRow.id) {
      return {
        backgroundColor: "#e6f7ff", // Light blue background for active row (same as selection)
      };
    }
    return {};
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: t("select"),
        field: "isAutoStart",
        width: 120,
        editable: false,
        cellRenderer: (params: any) => {
          return (
            <Checkbox
              checked={params.data.isAutoStart}
              onChange={(e) => handleCheckboxChange(e, params)}
            />
          );
        },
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
    [t, selectedRows, onSelectionChange, activeRow]
  );

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (activeRow) {
      setDisablePaste(true);
    } else {
      setDisablePaste(false);
    }
  }, [activeRow]);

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
      showSearch={true}
      inputSearchProps={{
        id: "filter-text-box",
        placeholder: t("search"),
        onInput: onFilterTextBoxChanged,
      }}
      showActionButtons={false}
      onRowClicked={handleRowClick}
      onRowDoubleClicked={handleRowDoubleClick}
      getRowStyle={getRowStyle}
      disablePaste={disablePaste}
    />
  );
};

export default SubmissionTable;
