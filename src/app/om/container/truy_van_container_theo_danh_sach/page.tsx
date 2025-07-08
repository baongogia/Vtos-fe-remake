/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { showError } from "@/hooks/useNotification";
import { dtoCntrDetails } from "@/model/om/hang_nhap/cntrDetail";
import { getCntrDetailsMain } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const QueryContainerByList: React.FC = () => {
  const t = useTranslations("QueryContainerByList");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoCntrDetails[]>([]);

  const fetchDataCus = async () => {
    try {
      // Tạo bộ lọc tìm kiếm dựa trên từ khóa
      const searchFilter: any = [];
      const res = await getCntrDetailsMain(searchFilter);
      setRowData(res.data.data);
    } catch (error: any) {
      showError(error.response?.data || "Error fetching customer data");
    }
  };

  // Cập nhật data mỗi khi thay đổi `searchTerm`
  useEffect(() => {
    fetchDataCus();
  }, []);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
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
      { field: "cntrNo", headerName: t("containerNum"), editable: false },
      {
        field: "cVBay - cVRow - cVTier",
        headerName: t("shipPosition"),
        editable: false,
        valueGetter: (params: any) => {
          const { cBay, cRow, cTier } = params.data;
          return [cBay, cRow, cTier].filter(Boolean).join("-");
        },
      },
      { field: "shipCD", headerName: t("shipName"), editable: false },
      { field: "shipYear", headerName: t("year"), editable: false },
      { field: "shipVoy", headerName: t("voyage"), editable: false },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "localSztp", headerName: t("size"), editable: false },
      { field: "isoSztp", headerName: t("sizeISO"), editable: false },
      { field: "status", headerName: t("fullEmpty"), editable: false },
      { field: "portCD", headerName: t("loadingPort"), editable: false },
      { field: "pod", headerName: t("dischargePort"), editable: false },
      { field: "fpol", headerName: t("destinationPort"), editable: false },
      { field: "cargoTypeCD", headerName: t("cargoType"), editable: false },
      { field: "class", headerName: t("class"), editable: false },
      { field: "cmStatus", headerName: t("ctnStatus"), editable: false },
      { field: "cBlock", headerName: t("block"), editable: false },
      { field: "cBay", headerName: t("bay"), editable: false },
      { field: "cRow", headerName: t("row"), editable: false },
      { field: "cTier", headerName: t("tier"), editable: false },
      {
        field: "dateIn",
        headerName: t("enteredYardDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
        },
      },
      {
        field: "dateOut",
        headerName: t("exitedYardDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
        },
      },
      { field: "bookingNo", headerName: t("bookingNum"), editable: false },
      { field: "billCHK", headerName: t("billLandingNum"), editable: false },
      { field: "contCondition", headerName: t("shellStatus"), editable: false },
      { field: "ageDate", headerName: t("manufactureYear"), editable: false },
      { field: "cTLHQ", headerName: t("tlhq"), editable: false },
    ],
    [t]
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

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              // onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={10}
              // columnFlex={1}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={false}
            />
          </>
        }
      />
    </div>
  );
};

export default QueryContainerByList;
