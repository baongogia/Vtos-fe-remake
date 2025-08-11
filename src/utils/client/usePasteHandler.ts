/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect } from "react";

/**
 * Custom hook xử lý paste dữ liệu từ clipboard và fill operation
 * @param {Function} getRowData - Hàm lấy dữ liệu hiện tại của bảng
 * @param {Function} setRowData - Hàm cập nhật dữ liệu cho bảng
 * @param {React.RefObject} gridRef - Tham chiếu tới bảng AgGrid
 * @param {Function} onValuesChanged - Hàm callback để nhận danh sách thay đổi
 */
const usePasteHandler = (
  getRowData: () => any[],
  setRowData: (newRowData: any[]) => void,
  gridRef: React.RefObject<any>,
  onValuesChanged: (
    changes: { id: string; data: Record<string, any> }[]
  ) => void
) => {
  const handlePasteData = useCallback(() => {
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

      const columnOrder = columnDefs
        .map((colDef: any) => colDef.field)
        .filter((field: string | undefined): field is string => !!field);

      const currentColIndex = columnOrder.indexOf(currentColumnField);
      if (currentColIndex === -1) {
        return;
      }

      pastedData.forEach((row, pastedRowIndex) => {
        const targetRowIndex = startRowIndex + pastedRowIndex;

        if (targetRowIndex < updatedRowData.length) {
          const rowId = updatedRowData[targetRowIndex].id;

          const changedData: Record<string, any> = {};

          row.forEach((cellValue, pastedColIndex) => {
            const targetColIndex = currentColIndex + pastedColIndex;
            if (targetColIndex < columnOrder.length) {
              const targetField = columnOrder[targetColIndex];
              if (updatedRowData[targetRowIndex].hasOwnProperty(targetField)) {
                if (
                  cellValue !== undefined &&
                  cellValue !== null &&
                  cellValue.trim() !== ""
                ) {
                  updatedRowData[targetRowIndex][targetField] = cellValue;
                  changedData[targetField] = cellValue;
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
      }
    });
  }, [getRowData, setRowData, gridRef, onValuesChanged]);

  // Hàm xử lý fill operation (được gọi từ AgGridComponent)
  const handleFillChanges = useCallback((changes: { id: string; data: Record<string, any> }[]) => {
    const updatedRowData = [...getRowData()];
    
    changes.forEach(({ id, data }) => {
      const rowIndex = updatedRowData.findIndex(row => row.id === id);
      if (rowIndex !== -1) {
        Object.keys(data).forEach(field => {
          updatedRowData[rowIndex][field] = data[field];
        });
      }
    });

    setRowData(updatedRowData);
    onValuesChanged(changes);
  }, [getRowData, setRowData, onValuesChanged]);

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
