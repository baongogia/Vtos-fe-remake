/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback } from "react";
import { ErrorItem } from "@/lib/store/slices/validationErrorsSlice";

/**
 * Kiểm tra xem một trường có lỗi không dựa trên danh sách lỗi từ Redux
 * @param validationErrors Danh sách lỗi từ Redux store
 * @param fieldName Tên trường cần kiểm tra
 * @returns True nếu trường có lỗi, ngược lại False
 */
export const useHasFieldError = (validationErrors: ErrorItem[]) => {
  return useCallback(
    (fieldName: string): boolean => {
      return validationErrors.some((err) => err.field === fieldName);
    },
    [validationErrors]
  );
};

/**
 * Lấy thông báo lỗi cho một trường dựa trên danh sách lỗi từ Redux
 * @param validationErrors Danh sách lỗi từ Redux store
 * @param fieldName Tên trường cần lấy thông báo lỗi
 * @returns Thông báo lỗi hoặc chuỗi rỗng nếu không có lỗi
 */
export const useGetFieldErrorMessage = (validationErrors: ErrorItem[]) => {
  return useCallback(
    (fieldName: string): string => {
      return (
        validationErrors.find((err) => err.field === fieldName)?.message || ""
      );
    },
    [validationErrors]
  );
};

/**
 * Tạo style cho ô có lỗi, kiểm tra cả lỗi của trường và lỗi của dòng
 * @param hasFieldError Hàm kiểm tra lỗi của trường
 * @returns Style cho ô có lỗi hoặc null nếu không có lỗi
 */
export const useErrorCellStyle = (
  hasFieldError: (fieldName: string) => boolean
) => {
  return useCallback(
    (fieldName: string, params?: any) => {
      // Kiểm tra lỗi của trường trong Redux
      const hasReduxError = hasFieldError(fieldName);

      // Kiểm tra lỗi của dòng (row.isError)
      const hasRowError = params?.data?.isError;

      // Chỉ hiển thị border lỗi nếu cả hai điều kiện đều đúng: trường có lỗi và hàng có trạng thái lỗi
      if (hasReduxError && hasRowError) {
        return { border: "1px solid orange" };
      }

      return null;
    },
    [hasFieldError]
  );
};

/**
 * Tạo tiêu đề có chỉ báo lỗi
 * @param hasFieldError Hàm kiểm tra lỗi
 * @returns Tiêu đề có thêm biểu tượng cảnh báo nếu có lỗi
 */
export const useGetHeaderWithErrorIndicator = (
  hasFieldError: (fieldName: string) => boolean
) => {
  return useCallback(
    (fieldLabel: string, fieldName: string): string => {
      return fieldLabel + (hasFieldError(fieldName) ? " ⚠️" : "");
    },
    [hasFieldError]
  );
};
