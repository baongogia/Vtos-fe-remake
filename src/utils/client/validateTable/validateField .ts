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
  itemId?: string, 
  getMessage?: (key: string, params?: Record<string, string | number>) => string
): boolean => {
  let isValid = true;
  let errorMessage = "";
  // The field name to use in redux store
  const fieldName = cntrNo || field;

  const getI18nMessage = (messageType: "required" | "containerNumberFormat" | "booleanType" | "numberType") => {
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

  // Check for required fields
  if (
    required &&
    (!value || (typeof value === "string" && value.trim() === ""))
  ) {
    errorMessage = getI18nMessage("required");
    isValid = false;

    if (itemId) {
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
    const formatErrorMsg = getI18nMessage("containerNumberFormat");
    isValid = false;

    if (itemId) {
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
      store.dispatch(
        addError({
          field: fieldName,
          message: formatErrorMsg,
        })
      );
    }

    showError(formatErrorMsg);
  }

  // Validate data types
  if (type === "boolean" && typeof value !== "boolean") {
    const typeErrorMsg = getI18nMessage("booleanType");
    isValid = false;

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
    const typeErrorMsg = getI18nMessage("numberType");
    isValid = false;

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
  
  const fallbackMessages = {
    required: `${field} không được để trống`,
    containerNumberFormat: `${field} phải có định dạng 4 chữ cái và 7 số`,
    booleanType: `${field} phải là giá trị boolean`,
    numberType: `${field} phải là số`
  };
  
  return fallbackMessages[messageType];
};
