import { useCallback, useRef, useState } from "react";
import type { FormInstance } from "antd";
import { dtoGate, FormValues } from "../types";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { GateJobServices } from "@/services/mc/gateJob.service";

/* eslint-disable @typescript-eslint/no-explicit-any */
export const useTableData = (
  form: FormInstance<FormValues>,
  mes: any,
  setRowData: React.Dispatch<React.SetStateAction<dtoGate[]>>,
  gridRef: React.RefObject<any>,
  rowData: dtoGate[]
) => {
  const [loading, setLoading] = useState(false);
  const isActionRef = useRef("");
  const [rowSelected, setRowSelected] = useState<dtoGate[]>([]);
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const values = form.getFieldsValue();
      const res = await GateJobServices.getGateJob(
        [],
        values.eirNo,
        values.cntrNo,
        values.cGateJob
      );
      const allData = res.data.data;
      setRowData(allData);

      if (isActionRef.current !== "action") {
        if (allData.length <= 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
      }
    } catch (error: any) {
      showError(error.response.data);
    } finally {
      setLoading(false);
    }
  }, [form, mes, setRowData]);

  const onSelectionChanged = useCallback(() => {
    const selectedRows = gridRef.current?.api.getSelectedRows();
    setRowSelected(selectedRows ?? []);
  }, [gridRef, setRowSelected]);

  const cancelJob = useCallback(async () => {
    const selectedRows = gridRef.current?.api.getSelectedRows();
    const ids =
      selectedRows && selectedRows.length > 0
        ? selectedRows.map((r: any) => r.id)
        : [];
    if (ids.length > 0) {
      const remainingRows = rowData.filter((r) => !ids.includes(r.id));
      try {
        await GateJobServices.cancelGateJob(ids);
        setRowData(remainingRows);
      } catch (error: any) {
        showError(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [gridRef, rowData, mes, setRowData]);

  return {
    loading,
    fetchData,
    onSelectionChanged,
    rowSelected,
    cancelJob,
  };
};
