import { useState, useCallback, useRef } from "react";
import { useTranslations } from "next-intl";
import { showWarning, showSuccess, showError } from "@/hooks/useNotification";
import { reconcileExport } from "@/services/om/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { dtoReconcile } from "@/model/om/hang_nhap/Reconcile";
import { buildQuicksearchParams } from "@/utils/client/buildQuicksearchParams/buildQuicksearchParams";
import { ColDef } from "@ag-grid-community/core";

interface FetchDataParams {
  currentPage: number;
  pageSize: number;
  params?: string;
  shipKey?: string;
  opr?: string;
  status?: string;
  cntrNo?: string[];
  matchOption?: string;
  option?: string;
}

export const useTableData = (
  updateShipRelatedOptions: (shipKey: string) => Promise<void>
) => {
  const mes = useTranslations("HandleNotion");
  const [rowData, setRowData] = useState<dtoReconcile[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [params, setParams] = useState<string | undefined>(undefined);
  const isActionRef = useRef("");

  const fetchDataCus = useCallback(
    async ({
      currentPage,
      pageSize,
      params,
      shipKey,
      opr,
      status,
      cntrNo,
      matchOption,
      option,
    }: FetchDataParams) => {
      if (!shipKey) {
        showWarning(mes("warning.selectShipFirst"));
        return;
      }
      setLoading(true);
      let offset = currentPage - 1;
      if (offset <= 0) {
        offset = 0;
      } else {
        offset = (currentPage - 1) * pageSize;
      }
      try {
        const searchFilter: any = [
          { key: "limit", type: "=", value: pageSize },
          { key: "offset", type: "=", value: offset },
        ];
        if (status) {
          searchFilter.push({
            key: "status",
            type: FilterOperationType.Eq,
            value: status,
          });
        }
        if (opr) {
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.Eq,
            value: opr,
          });
        }
        if (cntrNo && cntrNo.length > 0) {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.InStrings,
            value: cntrNo,
          });
        }

        const res = await reconcileExport(
          searchFilter,
          shipKey,
          params,
          matchOption,
          option
        );
        const allData = res.data.data;
        setTotal(res.data.count);
        setRowData(allData);
        
        await updateShipRelatedOptions(shipKey);

        if (isActionRef.current !== "action") {
          if (allData.length <= 0) {
            showWarning(mes("nofind"));
          } else {
            showSuccess(mes("successs"));
          }
        }
      } catch (error: any) {
        showError(error.response?.data || "Failed to fetch data");
      } finally {
        setLoading(false);
      }
    },
    [mes]
  );

  const handleQuicksearch = useCallback(
    (
      searchText: string | "",
      selectedFilterColumns: any[],
      filterValues: string | "",
      paginationSize: number,
      columnDefs: ColDef[],
      formValues: any,
      cntrNo: string[]
    ) => {
      if (!searchText && !filterValues) {
        setParams(undefined);
        fetchDataCus({
          currentPage,
          pageSize: paginationSize,
          params: undefined,
          shipKey: formValues.shipKey,
          opr: formValues.oprCD,
          status: formValues.status,
          cntrNo,
          matchOption: formValues.matchOption,
          option: formValues.option,
        });
        return;
      }
      const params = buildQuicksearchParams(
        searchText,
        selectedFilterColumns,
        filterValues,
        columnDefs
      );
      setParams(params);
      fetchDataCus({
        currentPage,
        pageSize: paginationSize,
        params,
        shipKey: formValues.shipKey,
        opr: formValues.oprCD,
        status: formValues.status,
        cntrNo,
        matchOption: formValues.matchOption,
        option: formValues.option,
      });
    },
    [currentPage]
  );

  return {
    rowData,
    setRowData,
    loading,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    total,
    params,
    setParams,
    isActionRef,
    fetchDataCus,
    handleQuicksearch,
  };
};
