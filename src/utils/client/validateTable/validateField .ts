/* eslint-disable @typescript-eslint/no-explicit-any */
import { store } from "@/lib/store";
import {
  addError,
  removeError,
  addItemError,
  removeItemError,
} from "@/lib/store/slices/validationErrorsSlice";
import { showError } from "@/hooks/useNotification";

export const validateField = (
  field: string,
  value: any,
  required: boolean,
  cntrNo?: string | undefined,
  type: "string" | "number" | "boolean" = "string",
  itemId?: string // Add optional itemId parameter
): boolean => {
  let isValid = true;
  let errorMessage = "";
  // The field name to use in redux store
  const fieldName = cntrNo || field;

  // Check for required fields
  if (
    required &&
    (!value || (typeof value === "string" && value.trim() === ""))
  ) {
    errorMessage = `${field} không được để trống`;
    isValid = false;

    // Add error to Redux store
    if (itemId) {
      // If itemId is provided, store as item-specific error
      store.dispatch(
        addItemError({
          itemId,
          error: {
            field: fieldName,
            message: errorMessage,
          },
        })
      );
    } else {
      // Otherwise store as global error
      store.dispatch(
        addError({
          field: fieldName,
          message: errorMessage,
        })
      );
    }
  }

  // Validate container number format
  const cntrNoRegex = /^[A-Za-z]{4}\d{7}$/; // 4 letters followed by 7 digits
  if (cntrNo === "cntrNo" && value && !cntrNoRegex.test(value)) {
    const formatErrorMsg = `${field} phải có định dạng 4 chữ cái và 7 số`;
    isValid = false;

    // Add another error message for the same field
    if (itemId) {
      // Item-specific error
      store.dispatch(
        addItemError({
          itemId,
          error: {
            field: fieldName,
            message: formatErrorMsg,
          },
        })
      );
    } else {
      // Global error
      store.dispatch(
        addError({
          field: fieldName,
          message: formatErrorMsg,
        })
      );
    }

    // Show toast for container number errors
    showError(formatErrorMsg);
  }

  // Validate data types
  if (type === "boolean" && typeof value !== "boolean") {
    const typeErrorMsg = `${field} phải là giá trị boolean`;
    isValid = false;

    // Add error to Redux store
    if (itemId) {
      store.dispatch(
        addItemError({
          itemId,
          error: {
            field: fieldName,
            message: typeErrorMsg,
          },
        })
      );
    } else {
      store.dispatch(
        addError({
          field: fieldName,
          message: typeErrorMsg,
        })
      );
    }
  }

  if (type === "number" && typeof value !== "number") {
    const typeErrorMsg = `${field} phải là số`;
    isValid = false;

    // Add error to Redux store
    if (itemId) {
      store.dispatch(
        addItemError({
          itemId,
          error: {
            field: fieldName,
            message: typeErrorMsg,
          },
        })
      );
    } else {
      store.dispatch(
        addError({
          field: fieldName,
          message: typeErrorMsg,
        })
      );
    }
  }

  // If field is valid, remove all errors for this field
  if (isValid) {
    if (itemId) {
      store.dispatch(removeItemError({ itemId, field: fieldName }));
    } else {
      store.dispatch(removeError(fieldName));
    }
  }

  return isValid;
};

// Helper function để tạo validation message với i18n
export const createValidationMessage = (
  field: string,
  messageType: "required" | "containerNumberFormat" | "booleanType" | "numberType",
  getMessage?: (key: string, params?: Record<string, any>) => string
): string => {
  if (getMessage) {
    return getMessage(`validation.${messageType}`, { field });
  }
  
  // Fallback messages
  const fallbackMessages = {
    required: `${field} không được để trống`,
    containerNumberFormat: `${field} phải có định dạng 4 chữ cái và 7 số`,
    booleanType: `${field} phải là giá trị boolean`,
    numberType: `${field} phải là số`
  };
  
  return fallbackMessages[messageType];
};
