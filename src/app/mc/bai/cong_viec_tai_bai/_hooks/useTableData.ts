/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useState } from "react";
import type { FormInstance } from "antd";
import { dtoYardJob, FormValues } from "../types";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getYardJob, deteleYardJob, successYardJob } from "@/services/mc/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";

export const useTableData = (
  form: FormInstance<FormValues>,
  mes: any,
  setRowData: React.Dispatch<React.SetStateAction<dtoYardJob[]>>,
  gridRef: React.RefObject<any>
) => {
  const [loading, setLoading] = useState(false);
  const [rowSelected, setRowSelected] = useState<dtoYardJob[]>([]);

  const fetchData = useCallback(
    async (
      cntrNo?: string,
      cYardJob?: string,
      options?: { suppressToast?: boolean }
    ) => {
      setLoading(true);
      try {
        const searchFilter: any = [];
        if (cntrNo)
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
          });
        if (cYardJob)
          searchFilter.push({
            key: "cYardJob",
            type: FilterOperationType.IContains,
            value: cYardJob,
          });
        const res = await getYardJob(searchFilter);
        const allData = res.data?.data;

        const filteredData = allData.filter(
          (item: any) =>
            (!cntrNo || (item.cntrNo || "").includes(cntrNo)) &&
            (!cYardJob || (item.cYardJob || "").includes(cYardJob))
        );
        setRowData(filteredData);

        if (!options?.suppressToast) {
          if (filteredData.length <= 0) {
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
    },
    [mes, setRowData]
  );

  const onSelectionChanged = useCallback(() => {
    const selectedRows = gridRef.current?.api.getSelectedRows();
    setRowSelected(selectedRows ?? []);
  }, [gridRef]);

  const deleteRow = useCallback(async () => {
    const selectedRows = gridRef.current?.api.getSelectedRows();
    const ids =
      selectedRows && selectedRows.length > 0
        ? selectedRows.map((r: any) => r.id)
        : [];
    if (ids.length > 0) {
      try {
        await deteleYardJob(ids);
        const values = form.getFieldsValue();
        await fetchData(values.cntrNo, values.cYardJob, {
          suppressToast: true,
        });
      } catch (error: any) {
        showError(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [gridRef, mes, form, fetchData]);

  const handleSuccess = useCallback(async () => {
    const selectedRows = gridRef.current?.api.getSelectedRows();

    if (!selectedRows || selectedRows.length === 0) {
      showWarning(mes("warning.noRowsSelect"));
      return;
    }

    const payload = selectedRows.map((row: any) => ({
      yardId: row.id,
      cYardJob: row.cYardJob ?? null,
      isoSztp:
        row.isoSztp ||
        row.cntrDetail?.localSztp ||
        row.cntrDetail?.isoSztp ||
        null,
      cArea: row.cArea ?? "",
      cBlock: row.cBlock ?? "",
      cBay: row.cBay ?? "",
      cRow: row.cRow ?? "",
      cTier: row.cTier ?? "",
      cTractor: row.ctractor ?? row.cTractor ?? null,
      equPre: row.equPre ?? null,
    }));

    try {
      const res = await successYardJob({ payload });
      const errorData = res?.data || res?.data?.data || [];

      if (!errorData || errorData.length === 0) {
        showSuccess(
          mes("success.completeJob") ?? "Hoàn tất công việc thành công"
        );
        const values = form.getFieldsValue();
        await fetchData(values.cntrNo, values.cYardJob, {
          suppressToast: true,
        });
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
      showError(error.response?.data || error.message || "Lỗi khi hoàn tất");
    }
  }, [mes, fetchData, form, gridRef, setRowData]);

  return {
    loading,
    fetchData,
    onSelectionChanged,
    rowSelected,
    deleteRow,
    handleSuccess,
  };
};
