/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect } from "react";
import { getItemId } from "@/utils/client/validationHelpers";

/**
 * Custom hook xử lý paste dữ liệu từ clipboard và fill operation
 * @param {Function} getRowData - Hàm lấy dữ liệu hiện tại của bảng
 * @param {Function} setRowData - Hàm cập nhật dữ liệu cho bảng
 * @param {React.RefObject} gridRef - Tham chiếu tới bảng AgGrid
 * @param {Function} onValuesChanged - Hàm callback để nhận danh sách thay đổi
 * @param {Function} onFillChanges - Hàm callback để xử lý fill operation từ cTableAG
 * @param {boolean} disablePaste - Flag để tạm thời vô hiệu hóa paste handler
 */
const usePasteHandler = (
  getRowData: () => any[],
  setRowData: (newRowData: any[]) => void,
  gridRef: React.RefObject<any>,
  onValuesChanged: (
    changes: { id: string; data: Record<string, any> }[]
  ) => void,
  onFillChanges?: (
    changes: { id: string; data: Record<string, any> }[]
  ) => void,
  disablePaste: boolean = false
) => {
  const handlePasteData = useCallback(() => {
    // Kiểm tra nếu paste bị vô hiệu hóa
    if (disablePaste) {
      return;
    }

    if (gridRef.current?.api.getEditingCells()?.length > 0) {
      return;
    }

    navigator.clipboard.readText().then((data) => {
      const pastedData = data
        .trim()
        .split("\n")
        .map((row) => row.split("\t").map((cell) => cell.trim()));

      const updatedRowData = [...getRowData()];
      const changes: { id: string; data: Record<string, any> }[] = [];

      const focusedCell = gridRef.current?.api.getFocusedCell();
      if (!focusedCell) {
        return;
      }

      const { rowIndex: startRowIndex, column } = focusedCell;
      const currentColumnField = column.getColDef().field;

      if (!currentColumnField) {
        return;
      }

      const columnDefs = gridRef.current?.api.getColumnDefs();
      if (!columnDefs) {
        return;
      }

      const fieldToColDef = new Map<string, any>();
      columnDefs.forEach((colDef: any) => {
        if (colDef?.field) fieldToColDef.set(colDef.field, colDef);
      });

      const buildAgParams = (targetRowIndex: number, colDef: any) => {
        const api = gridRef.current?.api;
        const columnApi = gridRef.current?.columnApi;
        const node = api?.getDisplayedRowAtIndex?.(targetRowIndex);
        return {
          api,
          columnApi,
          node,
          data: node?.data ?? getRowData()[targetRowIndex],
          colDef,
          column: columnApi?.getColumn(colDef.field),
          context: api?.getContext?.(),
        } as any;
      };
      // Xử lý giá trị select
      const getSelectValuesForCol = (
        colDef: any,
        targetRowIndex: number
      ): { values?: any[]; allowAddOption?: boolean } => {
        if (!colDef) return {};
        const paramsDef = colDef.cellEditorParams;
        let paramsObj: any = null;
        if (typeof paramsDef === "function") {
          try {
            paramsObj = paramsDef(buildAgParams(targetRowIndex, colDef));
          } catch {
            paramsObj = null;
          }
        } else if (typeof paramsDef === "object" && paramsDef) {
          paramsObj = paramsDef;
        }
        return paramsObj || {};
      };
      // Xử lý số thập phân có dấu phẩy
      const normalizeNumberString = (input: any): string => {
        const str = String(input ?? "").trim();
        if (str === "") return str;
        if (str.includes(".") && str.includes(",")) {
          const removedThousands = str.replace(/\./g, "");
          return removedThousands.replace(/,/g, ".");
        }
        if (str.includes(",") && /^[0-9,]+$/.test(str)) {
          return str.replace(/,/g, ".");
        }
        return str;
      };
      // Xử lý giá trị select
      const resolveSelectValue = (
        rawValue: any,
        colDef: any,
        targetRowIndex: number
      ): { isSelect: boolean; allowed: boolean; stored: string } => {
        const paramsObj = getSelectValuesForCol(colDef, targetRowIndex);
        const values: any[] | undefined = paramsObj?.values;
        const allowAddOption: boolean | undefined = paramsObj?.allowAddOption;
        if (!values || !Array.isArray(values)) {
          return {
            isSelect: false,
            allowed: true,
            stored: String(rawValue ?? ""),
          };
        }
        const candidate = String(rawValue ?? "").trim();
        for (const option of values) {
          if (option == null) continue;
          if (typeof option === "string" || typeof option === "number") {
            const opt = String(option).trim();
            if (opt === candidate) {
              return { isSelect: true, allowed: true, stored: opt };
            }
          } else if (typeof option === "object") {
            const valueKeys = ["value", "code", "key", "id"] as const;
            const labelKeys = ["label", "name", "text", "value"] as const;
            let optionValue: string | undefined;
            for (const k of valueKeys) {
              if (option[k] != null) {
                optionValue = String(option[k]).trim();
                break;
              }
            }
            const labels: string[] = [];
            for (const k of labelKeys) {
              if (option[k] != null) labels.push(String(option[k]).trim());
            }
            if (optionValue && optionValue === candidate) {
              return { isSelect: true, allowed: true, stored: optionValue };
            }
            if (labels.includes(candidate)) {
              return {
                isSelect: true,
                allowed: true,
                stored: optionValue ?? candidate,
              };
            }
          }
        }
        if (allowAddOption) {
          return { isSelect: true, allowed: true, stored: candidate };
        }
        return { isSelect: true, allowed: false, stored: "" };
      };

      const columnOrder = columnDefs
        .map((colDef: any) => colDef.field)
        .filter((field: string | undefined): field is string => !!field);

      const currentColIndex = columnOrder.indexOf(currentColumnField);
      if (currentColIndex === -1) {
        return;
      }

      // Helper function to check if a column is boolean type
      const isBooleanColumn = (colDef: any): boolean => {
        if (!colDef) return false;
        // Check if it uses checkbox renderer
        if (
          colDef.cellRenderer === "agCheckboxCellRenderer" ||
          colDef.cellRenderer?.name === "CheckboxCellEditor"
        ) {
          return true;
        }
        // Check if field name suggests boolean (enabled, disabled, checked, etc.)
        const booleanFieldNames = [
          "enabled",
          "disabled",
          "checked",
          "active",
          "isActive",
          "isNew",
          "isError",
          "isSaved",
        ];
        if (
          colDef.field &&
          booleanFieldNames.includes(colDef.field.toLowerCase())
        ) {
          return true;
        }
        return false;
      };

      pastedData.forEach((row, pastedRowIndex) => {
        const targetRowIndex = startRowIndex + pastedRowIndex;

        // Support pasting to newly added rows - check both displayed rows and all row data
        const displayedRowCount =
          gridRef.current?.api.getDisplayedRowCount() || updatedRowData.length;
        const maxRowIndex = Math.max(displayedRowCount, updatedRowData.length);

        if (targetRowIndex < maxRowIndex) {
          // Get the actual row data - try displayed row first, then fallback to rowData
          let targetRow: any;
          const displayedNode =
            gridRef.current?.api.getDisplayedRowAtIndex(targetRowIndex);
          if (displayedNode && displayedNode.data) {
            targetRow = displayedNode.data;
            // Find the index in updatedRowData
            const rowId = getItemId(targetRow);
            const dataIndex = updatedRowData.findIndex(
              (r) => getItemId(r) === rowId
            );
            if (dataIndex !== -1) {
              targetRow = updatedRowData[dataIndex];
            }
          } else if (targetRowIndex < updatedRowData.length) {
            targetRow = updatedRowData[targetRowIndex];
          } else {
            // Row doesn't exist yet, skip
            return;
          }

          const rowId = getItemId(targetRow);
          const changedData: Record<string, any> = {};

          row.forEach((cellValue, pastedColIndex) => {
            const targetColIndex = currentColIndex + pastedColIndex;
            if (targetColIndex < columnOrder.length) {
              const targetField = columnOrder[targetColIndex];
              const colDef = fieldToColDef.get(targetField);

              // Skip if column definition doesn't exist
              if (!colDef) {
                return;
              }

              // Skip boolean columns - prevent pasting into them
              if (isBooleanColumn(colDef)) {
                return; // Skip this cell
              }

              // Check if field exists (including nested fields like "groups.name")
              // For nested fields, we check if the column has a valueSetter
              const hasField =
                targetRow.hasOwnProperty(targetField) ||
                colDef.valueSetter !== undefined ||
                colDef.field?.includes(".");

              if (hasField) {
                const raw = cellValue;
                const isNonEmpty =
                  raw !== undefined &&
                  raw !== null &&
                  String(raw).trim() !== "";

                // Use valueSetter if available (for nested fields or special handling)
                if (colDef.valueSetter) {
                  const params = buildAgParams(targetRowIndex, colDef);
                  params.newValue = raw;
                  const setResult = colDef.valueSetter(params);
                  if (setResult) {
                    // Value was set successfully via valueSetter
                    changedData[targetField] = raw;
                  }
                } else if (isNonEmpty) {
                  const { isSelect, allowed, stored } = resolveSelectValue(
                    raw,
                    colDef,
                    targetRowIndex
                  );
                  if (isSelect) {
                    if (allowed) {
                      // For nested fields, set the value properly
                      if (targetField.includes(".")) {
                        const parts = targetField.split(".");
                        let obj = targetRow;
                        for (let i = 0; i < parts.length - 1; i++) {
                          if (!obj[parts[i]]) {
                            obj[parts[i]] = {};
                          }
                          obj = obj[parts[i]];
                        }
                        obj[parts[parts.length - 1]] = stored;
                      } else {
                        targetRow[targetField] = stored;
                      }
                      changedData[targetField] = stored;
                    } else {
                      if (targetField.includes(".")) {
                        const parts = targetField.split(".");
                        let obj = targetRow;
                        for (let i = 0; i < parts.length - 1; i++) {
                          if (!obj[parts[i]]) {
                            obj[parts[i]] = {};
                          }
                          obj = obj[parts[i]];
                        }
                        obj[parts[parts.length - 1]] = "";
                      } else {
                        targetRow[targetField] = "";
                      }
                      changedData[targetField] = "";
                    }
                  } else {
                    const normalized = normalizeNumberString(raw);
                    // Special handling for orderNo field - convert to number
                    if (targetField === "orderNo") {
                      const numValue = parseFloat(normalized);
                      if (!isNaN(numValue)) {
                        targetRow[targetField] = numValue;
                        changedData[targetField] = numValue;
                      } else {
                        // If not a valid number, set to 0
                        targetRow[targetField] = 0;
                        changedData[targetField] = 0;
                      }
                    } else {
                      // For nested fields, set the value properly
                      if (targetField.includes(".")) {
                        const parts = targetField.split(".");
                        let obj = targetRow;
                        for (let i = 0; i < parts.length - 1; i++) {
                          if (!obj[parts[i]]) {
                            obj[parts[i]] = {};
                          }
                          obj = obj[parts[i]];
                        }
                        obj[parts[parts.length - 1]] = normalized;
                      } else {
                        targetRow[targetField] = normalized;
                      }
                      changedData[targetField] = normalized;
                    }
                  }
                } else {
                  // Nếu người dùng paste rỗng, coi như xóa giá trị
                  if (targetField === "orderNo") {
                    targetRow[targetField] = 0;
                    changedData[targetField] = 0;
                  } else {
                    // For nested fields, set empty value properly
                    if (targetField.includes(".")) {
                      const parts = targetField.split(".");
                      let obj = targetRow;
                      for (let i = 0; i < parts.length - 1; i++) {
                        if (!obj[parts[i]]) {
                          obj[parts[i]] = {};
                        }
                        obj = obj[parts[i]];
                      }
                      obj[parts[parts.length - 1]] = "";
                    } else {
                      targetRow[targetField] = "";
                    }
                    changedData[targetField] = "";
                  }
                }
              }
            }
          });

          if (Object.keys(changedData).length > 0) {
            changes.push({ id: rowId, data: changedData });
          }
        }
      });

      setRowData(updatedRowData);

      if (changes.length > 0) {
        onValuesChanged(changes);

        // Trigger cell value changed events immediately to register changes
        // This fixes the issue where pasting doesn't register until focus out
        setTimeout(() => {
          if (gridRef.current?.api) {
            changes.forEach(({ id, data }) => {
              const rowIndex = updatedRowData.findIndex(
                (row) => getItemId(row) === id
              );
              if (rowIndex !== -1) {
                const node =
                  gridRef.current.api.getDisplayedRowAtIndex(rowIndex);
                if (node) {
                  Object.keys(data).forEach((field) => {
                    // Trigger cell value changed event
                    const column = gridRef.current.api.getColumn(field);
                    if (column) {
                      gridRef.current.api.refreshCells({
                        rowNodes: [node],
                        columns: [field],
                        force: true,
                      });
                    }
                  });
                }
              }
            });
          }
        }, 0);
      }
    });
  }, [getRowData, setRowData, gridRef, onValuesChanged, disablePaste]);

  // Hàm xử lý fill operation (được gọi từ AgGridComponent)
  const handleFillChanges = useCallback(
    (changes: { id: string; data: Record<string, any> }[]) => {
      const updatedRowData = [...getRowData()];

      changes.forEach(({ id, data }) => {
        const rowIndex = updatedRowData.findIndex(
          (row) => getItemId(row) === id
        );
        if (rowIndex !== -1) {
          Object.keys(data).forEach((field) => {
            updatedRowData[rowIndex][field] = data[field];
          });
        }
      });

      setRowData(updatedRowData);

      // Gọi cả onValuesChanged và onFillChanges nếu có
      onValuesChanged(changes);
      if (onFillChanges) {
        onFillChanges(changes);
      }
    },
    [getRowData, setRowData, onValuesChanged, onFillChanges]
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === "v") {
        handlePasteData();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [handlePasteData, handleFillChanges]);

  // Return handleFillChanges để có thể sử dụng trực tiếp nếu cần
  return { handleFillChanges };
};

export default usePasteHandler;
