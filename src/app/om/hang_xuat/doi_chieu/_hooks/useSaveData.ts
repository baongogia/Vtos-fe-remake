import { useState, useCallback, MutableRefObject } from "react";
import { useTranslations } from "next-intl";
import { showInfo, showSuccess, showError, showWarning } from "@/hooks/useNotification";
import { updateImportReconcile } from "@/services/om/api";
import { ChangedValue } from "../_types";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { getCntrSztpMap } from "@/services/ca/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { dtoReconcile } from "@/model/om/hang_nhap/Reconcile";

interface UseSaveDataParams {
  form: any;
  setRowData: React.Dispatch<React.SetStateAction<dtoReconcile[]>>;
  fetchFilteredLocalSZPTOptions: (oprCD: string) => string[];
  setRowOptions: React.Dispatch<React.SetStateAction<Record<number, string[]>>>;
  fetchDataCus: (params: any) => Promise<void>;
  currentPage: number;
  pageSize: number;
  params: string | undefined;
  isActionRef: MutableRefObject<string>;
}

export const useSaveData = ({
  form,
  setRowData,
  fetchFilteredLocalSZPTOptions,
  setRowOptions,
  fetchDataCus,
  currentPage,
  pageSize,
  params,
  isActionRef,
}: UseSaveDataParams) => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("OMReconcile");
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);

  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const { data, newValue, api, node } = event;
      const fieldName: any = event.colDef.field;

      const mnfLdId = event.data.mnfLdId;
      const cntrDetailId = event.data.cntrDetailId;

      const updateRowChanges = (updatedData: Partial<any>) => {
        setRowData((prev) =>
          prev.map((row) =>
            row.mCntrNo === event.data.mCntrNo
              ? { ...row, ...updatedData }
              : row
          )
        );
        setChangedValues((prev: any) => {
          if (!mnfLdId) {
            return prev;
          }
          const index = prev.findIndex((item: any) => item.mnfLdId === mnfLdId);
          const existingData = index !== -1 ? prev[index].data : {};
          const mergedData = {
            ...existingData,
            ...updatedData,
            mnfLdId,
            cntrDetailId,
          };

          if (index !== -1) {
            const updatedChanges = [...prev];
            updatedChanges[index].data = {
              mnfLdId,
              data: mergedData,
            };
            return updatedChanges;
          } else {
            return [...prev, { mnfLdId, cntrDetailId, data: mergedData }];
          }
        });

        api.refreshCells({
          rowNodes: [node],
          columns: Object.keys(updatedData),
        });
      };

      if (
        (fieldName === "mOprCd" || fieldName === "cOprCD") &&
        event.oldValue !== newValue
      ) {
        try {
          const options = fetchFilteredLocalSZPTOptions(newValue);
          const mLocalSzpt = options.length > 0 ? options[0] : null;
          const cLocalSzpt = options.length > 0 ? options[0] : null;
          
          if (options.length === 0) {
            if (fieldName === "mOprCd") {
              updateRowChanges({ mOprCd: newValue, mLocalSzpt });
            } else {
              updateRowChanges({ cOprCD: newValue, cLocalSzpt });
            }

            if (!mLocalSzpt) {
              showWarning(mes("noLocalSztpForOperator"));
              return;
            }
            showWarning(mes("noLocalSztpForOperator"));
            return;
          }
          const rowIndex = event.rowIndex ?? -1;
          if (rowIndex !== -1) {
            setRowOptions((prev) => ({
              ...prev,
              [rowIndex]: options,
            }));
          }
        } catch (error) {
          console.error("Lỗi khi lấy localSZPTOptions:", error);
          showError(mes("error.errorSztp"));
        }
      }

      if (
        (fieldName === "mLocalSzpt" || fieldName === "cLocalSzpt") &&
        newValue
      ) {
        const searchFilter = [
          {
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: event.data.oprCD,
          },
          {
            key: "localSztp",
            type: FilterOperationType.IContains,
            value: newValue,
          },
        ];

        try {
          const res = await getCntrSztpMap(searchFilter);
          if (res.data.data.length <= 0) {
            if (fieldName === "mLocalSzpt") {
              updateRowChanges({ mIsoSztp: null });
            } else {
              updateRowChanges({ cIsoSztp: null });
            }

            showWarning(t("localSztpNotExist"));
            return;
          }
          const mIsoSztp = res.data.data[0]?.isoSztp || "";
          const cIsoSztp = res.data.data[0]?.isoSztp || "";
          if (fieldName === "mLocalSzpt") {
            updateRowChanges({ mIsoSztp });
          } else {
            updateRowChanges({ cIsoSztp });
          }
        } catch (error) {
          console.error("Error validating localSztp:", error);
          showError(t("errorValidateInternalSize"));
        }
      }

      setChangedValues((prevChangedValues) => {
        if (!mnfLdId) {
          return prevChangedValues;
        }
        const existingItemIndex = prevChangedValues.findIndex(
          (item) => item.mnfLdId === mnfLdId
        );

        if (existingItemIndex !== -1) {
          const updatedChangedValues = [...prevChangedValues];
          updatedChangedValues[existingItemIndex] = {
            ...updatedChangedValues[existingItemIndex],
            data: {
              ...updatedChangedValues[existingItemIndex].data,
              [fieldName]: newValue,
              mnfLdId,
              cntrDetailId: data?.cntrDetailId,
            },
          };
          return updatedChangedValues;
        } else {
          return [
            ...prevChangedValues,
            {
              mnfLdId,
              data: {
                [fieldName]: newValue,
                mnfLdId,
                cntrDetailId,
              },
            },
          ];
        }
      });
    },
    [fetchFilteredLocalSZPTOptions, mes, setRowData, setRowOptions, t]
  );

  const onSave = useCallback(async () => {
    if (changedValues.length === 0) {
      showInfo(mes("info.noChanges"));
      return;
    }
    try {
      const shipKeyFromForm = form.getFieldValue("shipKey");

      await Promise.all(
        changedValues.map(async (row: any) => {
          const updateData: any = {
            shipKey: shipKeyFromForm,
            mnfLdId: row.mnfLdId,
            cntrDetailId: row.cntrDetailId,
            ...row.data,
          };
          await updateImportReconcile(updateData);
        })
      );
      showSuccess(
        mes("success.customersUpdated", { count: changedValues.length })
      );

      isActionRef.current = "action";
      setChangedValues([]);
      fetchDataCus({
        currentPage,
        pageSize,
        params,
        shipKey: form.getFieldValue("shipKey"),
        opr: form.getFieldValue("oprCD"),
        status: form.getFieldValue("status"),
        matchOption: form.getFieldValue("matchOption"),
        option: form.getFieldValue("option"),
      });
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || error.message || "Unknown error";
      showError(mes("error.processingRows", { error: errorMessage }));
    }
  }, [changedValues, mes, form, isActionRef, fetchDataCus, currentPage, pageSize, params]);

  return {
    changedValues,
    setChangedValues,
    onCellValueChanged,
    onSave,
  };
};
