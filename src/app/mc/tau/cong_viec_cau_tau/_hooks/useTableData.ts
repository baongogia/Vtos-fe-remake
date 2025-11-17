/* eslint-disable @typescript-eslint/no-explicit-any */
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { ShipJobServices } from "@/services/mc/shipJob.service";
import { FormInstance } from "antd";
import { useCallback, useState } from "react";
import { dtoCraneJob, FormValues } from "../types";

export const useTableData = (
  form: FormInstance<FormValues>,
  mes: any,
  setRowData: React.Dispatch<React.SetStateAction<dtoCraneJob[]>>,
  gridRef: React.RefObject<any>
) => {
  const [loading, setLoading] = useState(false);
  const [rowSelected, setRowSelected] = useState<dtoCraneJob[]>([]);

  const fetchData = useCallback(
    async (selectedShipKey?: string, options?: { suppressToast?: boolean }) => {
      setLoading(true);
      if (!selectedShipKey) {
        showWarning(mes("pleaseSelectShip"));
        setRowData([]);
        setLoading(false);
        return;
      }
      try {
        const searchFilter: any = [];
        if (selectedShipKey)
          searchFilter.push({
            key: "shipKey",
            type: "=",
            value: selectedShipKey,
          });

        const res = await ShipJobServices.getCVCT(searchFilter);
        const allData = res?.data?.data || [];
        setRowData(allData);

        if (!options?.suppressToast) {
          if (allData.length <= 0) {
            showWarning(mes("nofind"));
          } else {
            showSuccess(mes("successs"));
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
    const selectedRows = gridRef.current?.api.getSelectedRows();
    setRowSelected(selectedRows ?? []);
  }, [gridRef]);

  // minimal delete/complete placeholders to match yard API surface
  const deleteRow = useCallback(async () => {
    showWarning("Delete not implemented for crane jobs");
  }, []);

  const handleSuccess = useCallback(async (changedRows: dtoCraneJob[]) => {
    showWarning("Complete job not implemented for crane jobs");
    try {
      console.log("changedRows", changedRows);
    } catch {}
  }, []);

  return {
    loading,
    fetchData,
    onSelectionChanged,
    rowSelected,
    deleteRow,
    handleSuccess,
    setRowData,
  };
};

export default useTableData;
