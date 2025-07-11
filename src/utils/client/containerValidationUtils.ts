/* eslint-disable @typescript-eslint/no-explicit-any */
import { store } from "@/lib/store";
import {
  addItemError,
  removeItemError,
} from "@/lib/store/slices/validationErrorsSlice";
import { AgGridReact } from "@ag-grid-community/react";
import { showWarning } from "@/hooks/useNotification";

/**
 * Kiểm tra trùng lặp dữ liệu
 * @param fieldName Tên trường cần kiểm tra (cntrNo hoặc vPos)
 * @param newValue Giá trị mới cần kiểm tra
 * @param itemId ID của item đang được kiểm tra
 * @param rowData Dữ liệu của bảng
 * @param currentDuplicates Mảng chứa các giá trị trùng lặp hiện tại
 * @param getItemId Hàm lấy ID của item
 * @param setDuplicates Hàm setter để cập nhật mảng trùng lặp
 * @param setRowData Hàm setter để cập nhật dữ liệu bảng
 * @param gridRef Tham chiếu đến AgGrid
 * @param errorMessage Thông báo lỗi
 * @returns true nếu không trùng lặp, false nếu trùng lặp
 */
export const checkFieldDuplicates = (
  fieldName: "cntrNo" | "vPos",
  newValue: string,
  itemId: string,
  rowData: any[],
  currentDuplicates: string[],
  getItemId: (data: any) => string,
  setDuplicates: React.Dispatch<React.SetStateAction<string[]>>,
  setRowData: React.Dispatch<React.SetStateAction<any[]>>,
  gridRef: React.RefObject<AgGridReact>,
  errorMessage: string
): boolean => {
  if (!newValue) return true;

  // Lọc ra tất cả các giá trị từ các hàng khác
  const allValues = rowData
    .filter((row) => getItemId(row) !== itemId && row[fieldName])
    .map((row) => row[fieldName]);

  // Kiểm tra trùng lặp với hàng hiện tại
  if (allValues.includes(newValue)) {
    // Có trùng lặp, hiển thị thông báo lỗi
    showWarning(errorMessage);

    // Thêm lỗi vào Redux store
    store.dispatch(
      addItemError({
        itemId,
        error: {
          field: fieldName,
          message: errorMessage,
        },
      })
    );

    // Thêm vào danh sách trùng lặp nếu chưa có
    setDuplicates((prev) =>
      prev.includes(newValue) ? prev : [...prev, newValue]
    );

    // Đánh dấu lỗi cho hàng hiện tại và các hàng có cùng giá trị
    setRowData((prevRowData) =>
      prevRowData.map((row) =>
        getItemId(row) === itemId || row[fieldName] === newValue
          ? { ...row, isError: true, isSaved: false }
          : row
      )
    );

    // Làm mới bảng để hiển thị lỗi
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshCells({
        force: true,
        columns: [fieldName],
      });
    }
    return false;
  } else {
    // Không còn trùng lặp, loại bỏ khỏi danh sách trùng lặp nếu có
    setDuplicates((prev) => {
      // Kiểm tra xem giá trị này đã từng là trùng lặp hay không
      if (prev.includes(newValue)) {
        // Kiểm tra toàn bộ rowData xem còn trùng lặp không
        const allFieldValues = rowData.map((row) => row[fieldName]);
        const isDuplicated =
          allFieldValues.filter((val) => val === newValue).length > 1;

        if (!isDuplicated) {
          // Xóa khỏi danh sách trùng lặp nếu không còn trùng lặp
          return prev.filter((val) => val !== newValue);
        }
      }
      return prev;
    });

    // Xóa thông báo lỗi cho trường này
    store.dispatch(removeItemError({ itemId, field: fieldName }));
  }

  return true;
};

/**
 * Kiểm tra trùng lặp mã container
 */
export const checkCntrNoDuplicates = (
  newValue: string,
  itemId: string,
  rowData: any[],
  duplicateCusIDs: string[],
  getItemId: (data: any) => string,
  setDuplicateCusIDs: React.Dispatch<React.SetStateAction<string[]>>,
  setRowData: React.Dispatch<React.SetStateAction<any[]>>,
  gridRef: React.RefObject<AgGridReact>
): boolean => {
  return checkFieldDuplicates(
    "cntrNo",
    newValue,
    itemId,
    rowData,
    duplicateCusIDs,
    getItemId,
    setDuplicateCusIDs,
    setRowData,
    gridRef,
    "Mã container đã tồn tại"
  );
};

/**
 * Kiểm tra trùng lặp vị trí (vPos)
 */
export const checkVPosDuplicates = (
  newValue: string,
  itemId: string,
  rowData: any[],
  duplicateVPos: string[],
  getItemId: (data: any) => string,
  setDuplicateVPos: React.Dispatch<React.SetStateAction<string[]>>,
  setRowData: React.Dispatch<React.SetStateAction<any[]>>,
  gridRef: React.RefObject<AgGridReact>
): boolean => {
  return checkFieldDuplicates(
    "vPos",
    newValue,
    itemId,
    rowData,
    duplicateVPos,
    getItemId,
    setDuplicateVPos,
    setRowData,
    gridRef,
    "Vị trí (vPos) đã tồn tại"
  );
};
