/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { showError, showWarning } from "@/hooks/useNotification";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { getCntrSztpMap } from "@/services/ca/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { store } from "@/lib/store";
import { clearAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { dtoMnfLd, ChangedValue } from "../_types";

interface UseCellEditorParams {
  mes: (key: string) => string;
  gridRef: React.RefObject<any>;
  getItemId: (data: dtoMnfLd) => string;
  validateRowData: (data: dtoMnfLd) => boolean;
  fetchFilteredLocalSZPTOptions: (oprCD: string) => string[];
  rowData: dtoMnfLd[];
  isJustSaved: boolean;
  setRowData: React.Dispatch<React.SetStateAction<dtoMnfLd[]>>;
  setChangedValues: React.Dispatch<React.SetStateAction<ChangedValue[]>>;
  setEditedRows: React.Dispatch<React.SetStateAction<dtoMnfLd[]>>;
  setDuplicateCusIDs: React.Dispatch<React.SetStateAction<string[]>>;
  setRowOptions: React.Dispatch<React.SetStateAction<Record<number, string[]>>>;
}

interface UseCellEditorReturn {
  onCellValueChanged: (event: CellValueChangedEvent) => Promise<void>;
  updateRowDataAndTrackChanges: (
    itemId: string,
    idChange: string,
    updatedData: Partial<dtoMnfLd>,
    event?: CellValueChangedEvent
  ) => void;
}

/**
 * Custom hook for handling cell value changes in AG Grid
 * Manages auto-calculations, dependent field updates, and change tracking
 */
export const useCellEditor = ({
  mes,
  gridRef,
  getItemId,
  validateRowData,
  fetchFilteredLocalSZPTOptions,
  rowData,
  isJustSaved,
  setRowData,
  setChangedValues,
  setEditedRows,
  setDuplicateCusIDs,
  setRowOptions,
}: UseCellEditorParams): UseCellEditorReturn => {
  const t = useTranslations("ProductManifest");

  /**
   * Update row data and track changes
   */
  const updateRowDataAndTrackChanges = useCallback(
    (
      itemId: string,
      idChange: string,
      updatedData: Partial<dtoMnfLd>,
      event?: CellValueChangedEvent
    ) => {
      // Update row data
      setRowData((prev) =>
        prev.map((row) =>
          getItemId(row) === itemId ? { ...row, ...updatedData } : row
        )
      );

      // Track changes for existing rows
      if (idChange) {
        setChangedValues((prev) => {
          const index = prev.findIndex((item) => item.id === idChange);
          if (index !== -1) {
            const updatedChanges = [...prev];
            updatedChanges[index] = {
              ...updatedChanges[index],
              data: {
                ...updatedChanges[index].data,
                ...updatedData,
              } as any,
            };
            return updatedChanges;
          }
          return prev;
        });
      }

      // Track in edited rows
      setEditedRows((prev) => {
        const updatedRows = prev.filter((row) => getItemId(row) !== itemId);
        const fullRowData = rowData.find((row) => getItemId(row) === itemId);
        if (fullRowData) {
          return [...updatedRows, { ...fullRowData, ...updatedData }];
        }
        return updatedRows;
      });

      // Refresh grid cells
      if (event && gridRef.current?.api) {
        event.api.refreshCells({
          rowNodes: [event.node],
          columns: Object.keys(updatedData),
        });
      }
    },
    [rowData, getItemId, setRowData, setChangedValues, setEditedRows, gridRef]
  );

  /**
   * Handle cell value change event
   * Manages field validation, dependent field updates, and change tracking
   */
  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id;
      const itemId = getItemId(event.data);
      const { newValue } = event;
      const fieldName: any = event.colDef.field;

      // Validate the changed field
      validateField(
        fieldName,
        newValue,
        true,
        fieldName,
        "string",
        itemId,
        mes
      );

      // If cargo type changed, re-validate entire row (for conditional required fields)
      if (fieldName === "cargoTypeCD" && event.oldValue !== newValue) {
        store.dispatch(clearAllItemErrors());
        validateRowData(event.data);
      }

      // Handle operator code (oprCD) change
      if (fieldName === "oprCD" && event.oldValue !== newValue) {
        try {
          const options = fetchFilteredLocalSZPTOptions(newValue);
          const localSztp = options.length > 0 ? options[0] : null;

          if (options.length === 0) {
            updateRowDataAndTrackChanges(itemId, id, {
              oprCD: newValue,
              localSztp,
            });
            showWarning(mes("noLocalSztpForOperator"));
            return;
          }

          // Update row options for localSztp dropdown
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

      // Handle local SZTP change - auto-fill ISO SZTP
      if (fieldName === "localSztp" && newValue) {
        try {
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

          const res = await getCntrSztpMap(searchFilter);
          if (res.data.data.length <= 0) {
            updateRowDataAndTrackChanges(itemId, id, { isoSztp: null });
            showWarning(t("localSztpNotExist"));
            return;
          }

          const isoSztp = res.data.data[0]?.isoSztp || "";
          updateRowDataAndTrackChanges(itemId, id, { isoSztp });
        } catch (error) {
          console.error("Error validating localSztp:", error);
          showError(t("errorValidateInternalSize"));
        }
      }

      // Track changed values for update API
      setChangedValues((prevChangedValues) => {
        if (!id) return prevChangedValues;

        // Skip if just saved (avoid tracking immediately after save)
        if (isJustSaved) {
          return prevChangedValues;
        }

        // Check if this is a new row (has unitKey but no id)
        const isNewRow = event.data.unitKey && !event.data.id;

        // New rows are handled by editedRows, not changedValues
        if (isNewRow) {
          return prevChangedValues;
        }

        const existingItemIndex = prevChangedValues.findIndex(
          (item) => item.id === id
        );

        if (existingItemIndex !== -1) {
          // Update existing changed value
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
          // Add new changed value
          return [
            ...prevChangedValues,
            { id, data: { [fieldName]: newValue } },
          ];
        }
      });

      // Track in edited rows
      setEditedRows((prev) => {
        const updatedRows = prev.filter((row) => getItemId(row) !== itemId);
        updatedRows.push({ ...event.data, [fieldName]: newValue });

        // Detect duplicate container numbers
        const allCntrNos = rowData
          .map((row) => row.cntrNo)
          .filter((cntrNo) => cntrNo && cntrNo.trim() !== "");

        const duplicates = allCntrNos.filter(
          (cntrNo, index) => allCntrNos.indexOf(cntrNo) !== index
        );

        // Update duplicate container IDs
        setDuplicateCusIDs(Array.from(new Set(duplicates)));

        // Refresh the changed cell
        if (gridRef.current?.api) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [event.node],
          });
        }

        return updatedRows;
      });
    },
    [
      mes,
      t,
      getItemId,
      validateRowData,
      fetchFilteredLocalSZPTOptions,
      updateRowDataAndTrackChanges,
      isJustSaved,
      rowData,
      setChangedValues,
      setEditedRows,
      setDuplicateCusIDs,
      setRowOptions,
      gridRef,
    ]
  );

  return {
    onCellValueChanged,
    updateRowDataAndTrackChanges,
  };
};
