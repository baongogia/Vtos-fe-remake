/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useState } from "react";
import { dtoCraneJob } from "../types";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getCVCT } from "@/services/mc/api";

export const useTableData = () => {
  const [loading, setLoading] = useState(false);
  const [rowSelected, setRowSelected] = useState<dtoCraneJob[]>([]);
  const [rowData, setRowData] = useState<dtoCraneJob[]>([]);

  const fetchData = useCallback(
    async (selectedShipKey?: string, options?: { suppressToast?: boolean }) => {
      setLoading(true);
      try {
        const searchFilter: any = [];
        if (selectedShipKey)
          searchFilter.push({
            key: "shipKey",
            type: "=",
            value: selectedShipKey,
          });

        const res = await getCVCT(searchFilter);
        const allData = res?.data?.data || [];
        setRowData(allData);

        if (!options?.suppressToast) {
          if (allData.length <= 0) {
            showWarning("No data found");
          } else {
            showSuccess("Loaded data");
          }
        }
      } catch (error: any) {
        showError(
          error?.response?.data || error?.message || "Error while fetching"
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const onSelectionChanged = useCallback(() => {
    // selection handling is delegated to the grid/parent; placeholder kept for API compatibility
    setRowSelected((prev) => prev);
  }, []);

  // minimal delete/complete placeholders to match yard API surface
  const deleteRow = useCallback(async () => {
    showWarning("Delete not implemented for crane jobs");
  }, []);

  const handleSuccess = useCallback(async () => {
    showWarning("Complete job not implemented for crane jobs");
  }, []);

  return {
    loading,
    fetchData,
    onSelectionChanged,
    rowSelected,
    deleteRow,
    handleSuccess,
    rowData,
    setRowData,
  };
};

export default useTableData;
