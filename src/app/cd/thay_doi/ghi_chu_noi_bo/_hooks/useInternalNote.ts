/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useState } from "react";
import { dtoInternalNote } from "@/model/cd/thay_doi/internalNote";
import { getGhiChuNoiBo, updateGhiChuNoiBo } from "@/services/cd/api";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { useTranslations } from "next-intl";
import type { CellValueChangedEvent } from "@ag-grid-community/core";

interface ChangedValue {
  id: string;
  data: { [key: string]: any };
}

export const useInternalNote = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("InternalNote");

  const [rowData, setRowData] = useState<dtoInternalNote[]>([]);
  const [editedRows, setEditedRows] = useState<dtoInternalNote[]>([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
  const [loading, setLoading] = useState(false);
  const [cntrNo, setCntrNo] = useState<string[]>([]);

  const fetchData = useCallback(
    async (
      selectedCntrNo?: string[],
      options?: { suppressToast?: boolean }
    ) => {
      setLoading(true);
      try {
        const searchFilter: any =
          selectedCntrNo && selectedCntrNo.length > 0
            ? [
                {
                  key: "cntrNo",
                  type: FilterOperationType.InStrings,
                  value: selectedCntrNo,
                },
              ]
            : [];

        const res = await getGhiChuNoiBo(searchFilter);
        const data = res.data.data;
        if (!options?.suppressToast) {
          if (data.length <= 0) {
            showWarning(mes("nofind"));
          } else {
            showSuccess(mes("successs"));
          }
        }
        setRowData(data);
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      } finally {
        setLoading(false);
      }
    },
    [mes]
  );

  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find((row) => row.id === event.data.id);
      if (existingRow) {
        return prev.map((row) =>
          row.id === event.data.id ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });

    const id = event.data.id;
    const fieldName: any = event.colDef.field;
    const newValue = event.newValue;

    setChangedValues((prevChangedValues) => {
      const existingItemIndex = prevChangedValues.findIndex(
        (item) => item.id === id
      );
      if (existingItemIndex !== -1) {
        const updatedChangedValues = [...prevChangedValues];
        updatedChangedValues[existingItemIndex] = {
          ...updatedChangedValues[existingItemIndex],
          data: {
            ...updatedChangedValues[existingItemIndex].data,
            [fieldName]: newValue,
          },
        };
        return updatedChangedValues;
      } else {
        return [...prevChangedValues, { id, data: { [fieldName]: newValue } }];
      }
    });
  }, []);

  const onSave = useCallback(async () => {
    if (editedRows.length === 0) {
      showWarning(mes("noChangesToSave"));
      return;
    }
    if (changedValues.length > 0) {
      try {
        await Promise.all(
          changedValues.map(async (row) => {
            await updateGhiChuNoiBo(row.id, row.data);
          })
        );
        showSuccess(t("saveSuccess"));
        // reload data but suppress toast messages because this call comes after saving
        await fetchData(cntrNo, { suppressToast: true });
      } catch (error: any) {
        showError(t("saveError"));
        console.error(error);
      }
    } else {
      console.log("No changedValues to save.");
    }
  }, [changedValues, editedRows, cntrNo, fetchData, mes, t]);

  return {
    rowData,
    setRowData,
    editedRows,
    setEditedRows,
    changedValues,
    setChangedValues,
    cntrNo,
    setCntrNo,
    fetchData,
    onCellValueChanged,
    onSave,
    loading,
  } as const;
};

export default useInternalNote;
