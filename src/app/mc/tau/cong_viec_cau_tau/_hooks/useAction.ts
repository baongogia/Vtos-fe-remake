/* eslint-disable @typescript-eslint/no-explicit-any */
import { showError, showSuccess } from "@/hooks/useNotification";
import { ShipJobServices } from "@/services/mc/shipJob.service";
import { FormInstance } from "antd";
import { useCallback, useState } from "react";
import {
  dtoCraneJob,
  FormValues,
  FormValuesAdjust,
  FormValuesChange,
} from "../types";

export const useAction = (
  form: FormInstance<FormValues>,
  mes: any,
  setRowData: React.Dispatch<React.SetStateAction<dtoCraneJob[]>>,
  fetData: (
    selectedShipKey?: string,
    options?: { suppressToast?: boolean }
  ) => Promise<void>,
  gridRef: React.RefObject<any>,
  setOpen: React.Dispatch<React.SetStateAction<boolean>>,
  setOpenChange: React.Dispatch<React.SetStateAction<boolean>>,
  rowSelected: dtoCraneJob[],
  setChangedRows?: React.Dispatch<React.SetStateAction<Partial<dtoCraneJob>[]>>
) => {
  const [loadingAdjustJob, setLoading] = useState(false);
  const handleOk = useCallback(
    async (values: FormValuesAdjust) => {
      try {
        setLoading(true);
        await ShipJobServices.adjustCraneJob(values);
        await fetData(form.getFieldValue("shipKey"), { suppressToast: true });
        showSuccess(mes("adjustJobSuccess"));
        if (setChangedRows) setChangedRows([]);
        setOpen(false);
      } catch (error: any) {
        showError(
          error?.response?.data || error?.message || mes("adjustJobError")
        );
      } finally {
        setLoading(false);
      }
    },
    [fetData, form, mes, setChangedRows, setOpen]
  );
  const handleOkChange = useCallback(
    async (values: FormValuesChange) => {
      try {
        setLoading(true);
        await ShipJobServices.changeCranJob(values);
        await fetData(form.getFieldValue("shipKey"), { suppressToast: true });
        showSuccess(mes("adjustJobSuccess"));
        if (setChangedRows) setChangedRows([]);
        setOpenChange(false);
      } catch (error: any) {
        showError(
          error?.response?.data || error?.message || mes("adjustJobError")
        );
      } finally {
        setLoading(false);
      }
    },
    [fetData, form, mes, setChangedRows, setOpenChange]
  );

  const handleDelete = useCallback(async () => {
    try {
      const selectedRows = gridRef.current?.api.getSelectedRows();
      const idsToDelete = selectedRows.map((r: dtoCraneJob) => r.id);
      await ShipJobServices.deleteCraneJob(idsToDelete);
      await fetData(form.getFieldValue("shipKey"), { suppressToast: true });
      showSuccess(mes("deleteJobSuccess"));
      if (setChangedRows) setChangedRows([]);
    } catch (error: any) {
      showError(error.response?.data || error.message || mes("deleteJobError"));
    }
  }, [fetData, form, gridRef, mes, setChangedRows]);
  const handleStartJob = useCallback(async () => {
    try {
      const payload = rowSelected.map((r) => ({
        quayId: r.id,
        cMaLoaiPT2: r.cMaLoaiPT2 || "",
        sealNo: r.sealNo || "",
        sealNo2: r.sealNo2 || "",
        sealNo1: r.sealNo1 || "",
        remark: r.remark || "",
      }));
      if (setChangedRows) setChangedRows([]);
      await ShipJobServices.startShipJob(payload);
      await fetData(form.getFieldValue("shipKey"), { suppressToast: true });
      showSuccess("Bắt đầu công việc thành công");
    } catch (error: any) {
      showError(error.response?.data || error.message || "Error starting job");
    }
  }, [fetData, form, rowSelected, setChangedRows]);
  return {
    handleOk,
    handleOkChange,
    handleDelete,
    handleStartJob,
    loadingAdjustJob,
  };
};

export default useAction;
