/* eslint-disable @typescript-eslint/no-explicit-any */
import { showError, showInfo, showSuccess } from "@/hooks/useNotification";
import { store } from "@/lib/store";
import { clearAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import {
  createListContainerExport,
  updateListContainerExportLkhh,
} from "@/services/om/api";
import { useCallback } from "react";
import { ChangedValue, dtoMnfLd } from "../_types";

interface UseSaveDataParams {
  mes: (key: string, params?: any) => string;
  gridRef: React.RefObject<any>;
  getItemId: (data: dtoMnfLd) => string;
  validateRowData: (data: dtoMnfLd) => boolean;
  editedRows: dtoMnfLd[];
  changedValues: ChangedValue[];
  duplicateCusIDs: string[];
  rowData: dtoMnfLd[];
  currentPage: number;
  defaultPageSize: number;
  params: string | undefined;
  selectedShipKey: string;
  fetchDataCus: (
    currentPage: number,
    pageSize: number,
    params?: string,
    selectedShipKey?: string,
    blNo?: string,
    fpod?: string,
    isLoadMore?: boolean
  ) => Promise<void>;
  setRowData: React.Dispatch<React.SetStateAction<dtoMnfLd[]>>;
  setEditedRows: React.Dispatch<React.SetStateAction<dtoMnfLd[]>>;
  setChangedValues: React.Dispatch<React.SetStateAction<ChangedValue[]>>;
  setDuplicateCusIDs: React.Dispatch<React.SetStateAction<string[]>>;
  setIsJustSaved: React.Dispatch<React.SetStateAction<boolean>>;
  form: any;
  isActionRef?: React.MutableRefObject<string>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

interface UseSaveDataReturn {
  onSave: () => Promise<void>;
  handleModalOk: (count: number) => void;
}

/**
 * Custom hook for handling save operations
 * Manages validation, add/update logic, error handling, and refresh
 */
export const useSaveData = ({
  mes,
  gridRef,
  getItemId,
  validateRowData,
  editedRows,
  changedValues,
  duplicateCusIDs,
  rowData,
  currentPage,
  defaultPageSize,
  params,
  selectedShipKey,
  fetchDataCus,
  setRowData,
  setEditedRows,
  setChangedValues,
  setDuplicateCusIDs,
  setIsJustSaved,
  isActionRef,
  setLoading,
}: UseSaveDataParams): UseSaveDataReturn => {
  /**
   * Validate all rows before save
   */
  const validateAllRows = useCallback(
    (rows: dtoMnfLd[]): dtoMnfLd[] => {
      return rows.filter((row) => !validateRowData(row));
    },
    [validateRowData]
  );

  /**
   * Mark invalid rows with error status
   */
  const markInvalidRows = useCallback(
    (invalidRows: dtoMnfLd[]) => {
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          invalidRows.some(
            (invalidRow) => getItemId(invalidRow) === getItemId(row)
          )
            ? { ...row, isError: true, isSaved: false }
            : row
        )
      );

      // Scroll to first invalid row
      if (gridRef.current?.api && invalidRows.length > 0) {
        const firstInvalidRowIndex = rowData.findIndex(
          (row) => getItemId(row) === getItemId(invalidRows[0])
        );
        if (firstInvalidRowIndex >= 0) {
          gridRef.current.api.ensureIndexVisible(
            firstInvalidRowIndex,
            "middle"
          );
        }
      }
    },
    [setRowData, getItemId, gridRef, rowData]
  );

  /**
   * Process add operation for new rows
   */
  const processAddRows = useCallback(
    async (
      newRows: dtoMnfLd[]
    ): Promise<{ hasErrors: boolean; errorCount: number }> => {
      // Filter rows with actual data
      const validNewRows = newRows.filter((row) => {
        const hasData = Object.values(row).some(
          (value) => value !== null && value !== undefined && value !== ""
        );
        return hasData;
      });

      if (validNewRows.length === 0) {
        return { hasErrors: false, errorCount: 0 };
      }
      // Prepare entries (remove null values)
      const newEntries = validNewRows.map((row) => {
        const filteredRow = Object.fromEntries(
          Object.entries(row).filter(([, value]) => value !== null)
        ) as dtoMnfLd;
        return filteredRow;
      });

      const erro = await createListContainerExport(newEntries);

      if (erro.data.length > 0) {
        console.log("Errors from addListCntrDetailsExport:", erro.data);

        // Mark rows with errors
        setRowData((prevRowData) =>
          prevRowData.map((row) => {
            const errorItem = erro.data.find(
              (errItem: any) => errItem.unitKey === row.unitKey
            );
            return errorItem
              ? {
                  ...row,
                  isError: true,
                  isSaved: false,
                  errorMessages: errorItem.message,
                }
              : row;
          })
        );

        // Keep only rows with errors in editedRows
        setEditedRows((prevEditedRows) =>
          prevEditedRows.filter((row) => {
            if (row.id) return true;
            const isInErrorData = erro.data.some(
              (errItem: any) => errItem.unitKey === row.unitKey
            );
            return isInErrorData;
          })
        );

        return { hasErrors: true, errorCount: erro.data.length };
      } else {
        showSuccess(mes("success.rowsAdded", { count: newEntries.length }));
        setChangedValues([]);
        return { hasErrors: false, errorCount: 0 };
      }
    },
    [setRowData, setEditedRows, setChangedValues, mes]
  );

  /**
   * Process update operation for existing rows
   */
  const processUpdateRows = useCallback(
    async (
      currentChangedValues: ChangedValue[]
    ): Promise<{ hasErrors: boolean; errorCount: number }> => {
      // Filter changes with actual data
      const validChanges = currentChangedValues.filter((change) => {
        return change.id && change.data && Object.keys(change.data).length > 0;
      });

      if (validChanges.length === 0) {
        return { hasErrors: false, errorCount: 0 };
      }

      // Prepare update entries
      const updatedEntries = validChanges.map((row: any) => ({
        mnfLdId: row.id,
        ...row.data,
      }));

      const erro = await updateListContainerExportLkhh(updatedEntries);

      if (erro.data.length > 0) {
        console.log("Errors from updateCntrDetailsExport:", erro.data);

        // Mark rows with errors
        setRowData((prevRowData) =>
          prevRowData.map((row) => {
            const errorItem = erro.data.find(
              (errItem: any) => errItem.mnfLdId === row.id
            );
            return errorItem
              ? {
                  ...row,
                  isError: true,
                  isSaved: false,
                  errorMessages: errorItem.message,
                }
              : row;
          })
        );

        // Keep only rows with errors in editedRows
        setEditedRows((prevEditedRows) =>
          prevEditedRows.filter((row) => {
            if (row.unitKey) return true;
            const isInErrorData = erro.data.some(
              (errItem: any) => errItem.mnfLdId === row.id
            );
            return isInErrorData;
          })
        );

        return { hasErrors: true, errorCount: erro.data.length };
      } else {
        showSuccess(
          mes("success.customersUpdated", { count: validChanges.length })
        );
        return { hasErrors: false, errorCount: 0 };
      }
    },
    [setRowData, setEditedRows, mes]
  );

  /**
   * Clear all tracking state after successful save
   */
  const clearTrackingState = useCallback(() => {
    setEditedRows([]);
    setDuplicateCusIDs([]);
    setChangedValues([]);
    store.dispatch(clearAllItemErrors());

    // Set flag to prevent unwanted API updates
    setIsJustSaved(true);
    setTimeout(() => {
      setEditedRows([]);
      setChangedValues([]);
      setIsJustSaved(false);
    }, 100);
  }, [setEditedRows, setDuplicateCusIDs, setChangedValues, setIsJustSaved]);

  /**
   * Main save function
   * Handles validation, add/update operations, and refresh
   */
  const onSave = useCallback(async () => {
    setLoading(true);
    // Check if there are any changes
    if (editedRows.length === 0 && changedValues.length === 0) {
      showInfo(mes("info.noChanges"));
      setLoading(false);
      return;
    }

    // Save current changedValues before clearing
    const currentChangedValues = [...changedValues];

    // Clear changedValues immediately to avoid unwanted API calls
    setChangedValues([]);
    setIsJustSaved(true);

    // Check for duplicate container IDs
    if (duplicateCusIDs.length > 0) {
      showError(mes("error.duplicateIDs"));
      setLoading(false);
      return;
    }

    // Separate new rows and updated rows
    const newRows = editedRows.filter((row) => row.unitKey !== undefined);
    const updatedRows = editedRows.filter((row) => {
      if (row.id) {
        const isInChangedValues = changedValues.some(
          (change) => change.id === row.id
        );
        return isInChangedValues;
      }
      return false;
    });

    try {
      // Validate all rows before saving
      const allRowsToValidate = [...newRows, ...updatedRows];
      const invalidRows = validateAllRows(allRowsToValidate);

      if (invalidRows.length > 0) {
        markInvalidRows(invalidRows);
        setLoading(false);
        return;
      }

      // Process add and update operations
      if (newRows.length > 0) {
        await processAddRows(newRows);
      }

      if (currentChangedValues.length > 0) {
        await processUpdateRows(currentChangedValues);
      }

      // Update row status after save
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          editedRows.some(
            (editedRow) => getItemId(editedRow) === getItemId(row)
          )
            ? { ...row, isError: false, isSaved: true }
            : row
        )
      );

      // Clear tracking state and refresh data
      if (isActionRef) isActionRef.current = "action";
      clearTrackingState();

      // Fetch fresh data if ship is selected
      if (selectedShipKey) {
        fetchDataCus(currentPage, defaultPageSize, params, selectedShipKey);
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || error.message || "Unknown error";
      showError(mes("error.processingRows", { error: errorMessage }));
      setLoading(false);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    editedRows,
    changedValues,
    duplicateCusIDs,
    currentPage,
    defaultPageSize,
    params,
    selectedShipKey,
    mes,
    validateAllRows,
    markInvalidRows,
    processAddRows,
    processUpdateRows,
    clearTrackingState,

    setRowData,
    setChangedValues,
    setIsJustSaved,
    getItemId,
  ]);

  /**
   * Handle adding new empty rows via modal
   */
  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: dtoMnfLd[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`,
            shipKey: selectedShipKey,
            quantity: 0,
            blNo: null,
            cntrNo: "",
            oprCD: null,
            localSztp: null,
            isoSztp: null,
            status: null,
            cmdWeight: null,
            vgm: false,
            wgtGrp: null,
            sealNo: null,
            sealNo2: null,
            cCangXD: null,
            pod: null,
            fpod: null,
            cjModeCD: "",
            dMethodCD: "",
            cusCD: null,
            cargoTypeCD: "",
            cmdCD: null,
            class: null,
            unno: null,
            temperature: null,
            vent: "",
            ventUnit: null,
            cntrClass: "1",
            isLocal: "",
            note: null,
            oogTop: null,
            oogLeft: null,
            oogRight: null,
            oogBack: null,
            oogFront: null,
            term: null,
            sttMnf: null,
            transistCD: "",
            terminalCD: "",
            hInsCD: "",
          });
        }
        setRowData((prev) => [...newRows, ...prev]);
        showSuccess(mes("success.rowsAdded", { count: count }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes, selectedShipKey, setRowData]
  );

  return {
    onSave,
    handleModalOk,
  };
};
