/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useState, useRef } from "react";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getLkhh, deleteLkhh } from "@/services/om/api";
import {
  getOPRShipKey,
  getPORTTableByShipKey,
} from "@/services/selectTableApi";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { buildQuicksearchParams } from "@/utils/client/buildQuicksearchParams/buildQuicksearchParams";
import { dtoMnfLd } from "../_types";

interface SelectOption {
  value: string;
  label: string;
  dataItem?: any;
}

interface UseTableDataParams {
  mes: (key: string) => string;
  gridRef: React.RefObject<any>;
  getItemId: (data: dtoMnfLd) => string;
  isActionRef?: React.MutableRefObject<string>;
}

interface UseTableDataReturn {
  // State
  rowData: dtoMnfLd[];
  loading: boolean;
  total: number;
  currentPage: number;
  rowSelected: number;
  params: string | undefined;
  editedRows: dtoMnfLd[];
  duplicateCusIDs: string[];
  changedValues: any[];

  // Options
  oprOptions: SelectOption[];
  portCDOptions: SelectOption[];
  podOptions: SelectOption[];
  fPodOptions: SelectOption[];

  // Actions
  fetchDataCus: (
    currentPage: number,
    pageSize: number,
    params?: string,
    selectedShipKey?: string,
    blNo?: string,
    fpod?: string,
    isLoadMore?: boolean
  ) => Promise<void>;
  handleLoadMore: (
    nextPage: number,
    pageSize: number,
    form: any,
    selectedShipKey: string
  ) => Promise<void>;
  onSelectionChanged: () => void;
  deleteRow: () => Promise<void>;
  handleQuicksearch: (
    searchText: string,
    selectedFilterColumns: any[],
    filterValues: string,
    paginationSize: number,
    selectedShipKey: string,
    form: any,
    columnDefs: any[]
  ) => void;

  // Setters
  setRowData: React.Dispatch<React.SetStateAction<dtoMnfLd[]>>;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  setEditedRows: React.Dispatch<React.SetStateAction<dtoMnfLd[]>>;
  setDuplicateCusIDs: React.Dispatch<React.SetStateAction<string[]>>;
  setChangedValues: React.Dispatch<React.SetStateAction<any[]>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

export const useTableData = ({
  mes,
  gridRef,
  getItemId,
  isActionRef: isActionRefParam,
}: UseTableDataParams): UseTableDataReturn => {
  // State
  const [rowData, setRowData] = useState<dtoMnfLd[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [params, setParams] = useState<string | undefined>(undefined);

  // Options state
  const [oprOptions, setOprOptions] = useState<SelectOption[]>([]);
  const [portCDOptions, setPortCDOptions] = useState<SelectOption[]>([]);
  const [podOptions, setPodOptions] = useState<SelectOption[]>([]);
  const [fPodOptions, setFPodOptions] = useState<SelectOption[]>([]);

  // Other state for tracking (exposed via getters and setters)
  const [editedRows, setEditedRows] = useState<dtoMnfLd[]>([]);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [changedValues, setChangedValues] = useState<any[]>([]);

  // Ref to track if action is in progress (to suppress toast notifications)
  // Use shared ref if provided, otherwise use an internal ref
  const internalIsActionRef = useRef("");
  const actionRef = isActionRefParam ?? internalIsActionRef;

  /**
   * Fetch data from API with pagination and filters
   */
  const fetchDataCus = useCallback(
    async (
      currentPage: number,
      pageSize: number,
      params?: string,
      selectedShipKey?: string,
      blNo?: string,
      fpod?: string,
      isLoadMore: boolean = false
    ) => {
      if (!selectedShipKey) {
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

        if (selectedShipKey) {
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: selectedShipKey,
          });
        }

        if (blNo) {
          searchFilter.push({
            key: "blNo",
            type: FilterOperationType.IContains,
            value: blNo,
          });
        }

        if (fpod) {
          searchFilter.push({
            key: "fpod",
            type: FilterOperationType.IContains,
            value: fpod,
          });
        }

        const res = await getLkhh(searchFilter, params);
        const allData = res.data.data;
        setTotal(res.data.count);

        // Fetch options data
        const oprCd = await getOPRShipKey(selectedShipKey);
        setOprOptions(oprCd.data.data);

        const portCd = await getPORTTableByShipKey(selectedShipKey, "POL", "1");
        setPortCDOptions(portCd.data.data);

        const pod = await getPORTTableByShipKey(selectedShipKey, "POD", "1");
        setPodOptions(pod.data.data);

        const fpol = await getPORTTableByShipKey(selectedShipKey, "FPOD", "1");
        setFPodOptions(fpol.data.data);

        // Calculate quantity based on blNo
        const blNoCounts: Record<string, number> = {};

        // If load more, count from existing data too
        if (isLoadMore) {
          const existingBlNos = new Set<string>();
          setRowData((prevData) => {
            prevData.forEach((item: dtoMnfLd) => {
              if (item.blNo) {
                blNoCounts[item.blNo] = (blNoCounts[item.blNo] || 0) + 1;
                existingBlNos.add(item.blNo);
              }
            });
            return prevData;
          });

          // Add count from new data
          allData.forEach((item: dtoMnfLd) => {
            if (item.blNo) {
              blNoCounts[item.blNo] = (blNoCounts[item.blNo] || 0) + 1;
            }
          });
        } else {
          // Normal count
          allData.forEach((item: dtoMnfLd) => {
            if (item.blNo) {
              blNoCounts[item.blNo] = (blNoCounts[item.blNo] || 0) + 1;
            }
          });
        }

        // Map data to include quantity based on blNo counts
        const data = allData.map((item: dtoMnfLd) => ({
          ...item,
          quantity: item.blNo ? blNoCounts[item.blNo] : 0,
        }));

        // If load more, append data; otherwise replace
        if (isLoadMore) {
          setRowData((prevData) => {
            // Update quantity for old data with new counts
            const updatedPrevData = prevData.map((item) => ({
              ...item,
              quantity: item.blNo ? blNoCounts[item.blNo] : 0,
            }));
            return [...updatedPrevData, ...data];
          });
        } else {
          setRowData(data);
        }

        // Show notifications only if not an action
        if (actionRef.current !== "action") {
          if (allData.length <= 0) {
            showWarning(mes("nofind"));
          } else {
            showSuccess(mes("successs"));
          }
        }

        // Clear state when not an action (avoid race condition)
        if (actionRef.current !== "action") {
          setEditedRows([]);
          setDuplicateCusIDs([]);
          setChangedValues([]);
        }
      } catch (error: any) {
        showError(error.response?.data || "Failed to fetch data");
      } finally {
        setLoading(false);
      }
    },
    [mes, actionRef]
  );

  /**
   * Handle loading more data (infinite scroll)
   */
  const handleLoadMore = useCallback(
    async (
      nextPage: number,
      pageSize: number,
      form: any,
      selectedShipKey: string
    ) => {
      setLoading(true);
      try {
        await fetchDataCus(
          nextPage,
          pageSize,
          params,
          selectedShipKey,
          form.getFieldValue("blNo"),
          form.getFieldValue("fpod"),
          true // Mark as load more
        );

        setCurrentPage(nextPage);
      } catch (error) {
        console.error("Lỗi khi load thêm dữ liệu:", error);
      } finally {
        setLoading(false);
      }
    },
    [params, fetchDataCus]
  );

  /**
   * Handle selection change in grid
   */
  const onSelectionChanged = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, [gridRef]);

  /**
   * Delete selected rows
   */
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node: any) => node.data);
      const remainingRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            // Delete via API if has id
            await deleteLkhh(data.id);
          }

          const index = remainingRows.findIndex(
            (row) => getItemId(row) === getItemId(data)
          );

          if (index !== -1) {
            remainingRows.splice(index, 1);
          }

          setEditedRows((prevEditedRows) =>
            prevEditedRows.filter((row) => getItemId(row) !== getItemId(data))
          );
        }

        actionRef.current = "action";
        setRowData(remainingRows);
        showSuccess(mes("success.rowsDeleted"));
      } catch (error: any) {
        showError(error.response?.data?.message);
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes, gridRef, getItemId, actionRef]);

  /**
   * Handle quick search
   */
  const handleQuicksearch = useCallback(
    (
      searchText: string,
      selectedFilterColumns: any[],
      filterValues: string,
      paginationSize: number,
      selectedShipKey: string,
      form: any,
      columnDefs: any[]
    ) => {
      setCurrentPage(1); // Reset to page 1 when searching

      if (!searchText && !filterValues) {
        setParams(undefined);
        fetchDataCus(
          1,
          paginationSize,
          undefined,
          selectedShipKey,
          form.getFieldValue("blNo"),
          form.getFieldValue("fpod"),
          false
        );
        return;
      }

      const searchParams = buildQuicksearchParams(
        searchText,
        selectedFilterColumns,
        filterValues,
        columnDefs
      );

      setParams(searchParams);
      fetchDataCus(
        1,
        paginationSize,
        searchParams,
        selectedShipKey,
        form.getFieldValue("blNo"),
        form.getFieldValue("fpod"),
        false
      );
    },
    [fetchDataCus]
  );

  return {
    // State
    rowData,
    loading,
    total,
    currentPage,
    rowSelected,
    params,
    editedRows,
    duplicateCusIDs,
    changedValues,

    // Options
    oprOptions,
    portCDOptions,
    podOptions,
    fPodOptions,

    // Actions
    fetchDataCus,
    handleLoadMore,
    onSelectionChanged,
    deleteRow,
    handleQuicksearch,

    // Setters
    setRowData,
    setCurrentPage,
    setEditedRows,
    setDuplicateCusIDs,
    setChangedValues,
    setLoading,
  };
};
