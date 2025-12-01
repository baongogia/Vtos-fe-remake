/* eslint-disable @typescript-eslint/no-explicit-any */
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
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
      const selectedRows = gridRef.current?.api?.getSelectedRows?.() || [];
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
      const res = await ShipJobServices.startShipJob(payload);
      const errorData = res?.data || res?.data?.data || [];
      if (!errorData || errorData.length === 0) {
        await fetData(form.getFieldValue("shipKey"), { suppressToast: true });
        showSuccess("Bắt đầu công việc thành công");
        gridRef.current?.api.deselectAll?.();
        return;
      }
      setRowData((prevRowData) =>
        prevRowData.map((r) => {
          const errItem = errorData.find(
            (e: any) => String(e.id) === String(r.id)
          );
          return errItem
            ? {
                ...r,
                isError: true,
                isSaved: false,
                errorMessages: errItem.message ?? errItem,
              }
            : r;
        })
      );

      showError(
        `${
          mes("error.someRowsFailed", { count: errorData.length }) ??
          "hàng gặp lỗi khi hoàn tất"
        }`
      );
    } catch (error: any) {
      showError(error.response?.data || error.message || "Error starting job");
    }
  }, [fetData, form, gridRef, mes, rowSelected, setChangedRows, setRowData]);

  const handleCancelJob = async () => {
    try {
      const selectedRows = gridRef.current?.api?.getSelectedRows?.() || [];
      if (!selectedRows || selectedRows.length === 0) {
        showWarning(
          mes("selectOneRowChangeCrane") ||
            "Vui lòng chọn ít nhất 1 dòng để hủy"
        );
        return;
      }
      const idsToCancel = selectedRows
        .map((r: dtoCraneJob) => r.id)
        .filter(Boolean);
      const res = await ShipJobServices.cancelShipJob(idsToCancel as string[]);
      const errorData = res?.data || res?.data?.data || [];
      if (!errorData || errorData.length === 0) {
        showSuccess(mes("cancelJobSuccess") || "Hủy công việc thành công");
        await fetData(form.getFieldValue("shipKey"), { suppressToast: true });
        if (setChangedRows) {
          setChangedRows((prev) =>
            prev.filter((c) => !idsToCancel.includes(String(c.id)))
          );
        }
        gridRef.current?.api.deselectAll?.();
        return;
      }
      setRowData((prevRowData) =>
        prevRowData.map((r) => {
          const errItem = errorData.find(
            (e: any) => String(e.id) === String(r.id)
          );
          return errItem
            ? {
                ...r,
                isError: true,
                isSaved: false,
                errorMessages: errItem.message ?? errItem,
              }
            : r;
        })
      );

      showError(
        `${
          mes("error.someRowsFailed", { count: errorData.length }) ??
          "hàng gặp lỗi khi hoàn tất"
        }`
      );
    } catch (error: any) {
      showError(
        error?.response?.data ||
          error?.message ||
          mes("cancelJobError") ||
          "Lỗi khi hủy công việc"
      );
    }
  };

  const handleCompleteJob = useCallback(async () => {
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
      const res = await ShipJobServices.completeShipJob(payload);
      const errorData = res?.data || res?.data?.data || [];
      if (!errorData || errorData.length === 0) {
        await fetData(form.getFieldValue("shipKey"), { suppressToast: true });
        showSuccess(
          mes("completeJobSuccess") || "Hoàn tất công việc thành công"
        );
        gridRef.current?.api.deselectAll?.();
        return;
      }
      setRowData((prevRowData) =>
        prevRowData.map((r) => {
          const errItem = errorData.find(
            (e: any) => String(e.id) === String(r.id)
          );
          return errItem
            ? {
                ...r,
                isError: true,
                isSaved: false,
                errorMessages: errItem.message ?? errItem,
              }
            : r;
        })
      );

      showError(
        `${
          mes("error.someRowsFailed", { count: errorData.length }) ??
          "hàng gặp lỗi khi hoàn tất"
        }`
      );
    } catch (error: any) {
      showError(
        error.response?.data || error.message || "Error completing job"
      );
    }
  }, [fetData, form, gridRef, mes, rowSelected, setChangedRows, setRowData]);
  return {
    handleOk,
    handleOkChange,
    handleDelete,
    handleStartJob,
    handleCancelJob,
    handleCompleteJob,
    loadingAdjustJob,
  };
};

export default useAction;
