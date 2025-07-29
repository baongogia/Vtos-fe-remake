import { useTranslations } from "next-intl";
import { createValidationMessage } from "@/utils/client/validateTable/validateField ";
import { store } from "@/lib/store";
import {
  addError,
  removeError,
  addItemError,
  removeItemError,
} from "@/lib/store/slices/validationErrorsSlice";
import { showError } from "@/hooks/useNotification";

export const useValidation = () => {
  const mes = useTranslations("HandleNotion");

  const getValidationMessage = (key: string, params?: Record<string, string | number>) => {
    return mes(key, params);
  };

  const validateField = (
    field: string,
    value: unknown,
    required: boolean,
    cntrNo?: string | undefined,
    type: "string" | "number" | "boolean" = "string",
    itemId?: string
  ): boolean => {
    // Tạo validation message với i18n
    const createMessage = (messageType: "required" | "containerNumberFormat" | "booleanType" | "numberType") => {
      return createValidationMessage(field, messageType, getValidationMessage);
    };

    // Tạo một wrapper function để override message
    const validateFieldWrapper = (
      field: string,
      value: unknown,
      required: boolean,
      cntrNo?: string | undefined,
      type: "string" | "number" | "boolean" = "string",
      itemId?: string
    ): boolean => {
      let isValid = true;
      let errorMessage = "";
      const fieldName = cntrNo || field;

      // Check for required fields
      if (
        required &&
        (!value || (typeof value === "string" && value.trim() === ""))
      ) {
        errorMessage = createMessage("required");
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
      const cntrNoRegex = /^[A-Za-z]{4}\d{7}$/;
      if (cntrNo === "cntrNo" && value && !cntrNoRegex.test(value as string)) {
        const formatErrorMsg = createMessage("containerNumberFormat");
        isValid = false;

        // Add another error message for the same field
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

        // Show toast for container number errors
        showError(formatErrorMsg);
      }

      // Validate data types
      if (type === "boolean" && typeof value !== "boolean") {
        const typeErrorMsg = createMessage("booleanType");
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
        const typeErrorMsg = createMessage("numberType");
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

    return validateFieldWrapper(field, value, required, cntrNo, type, itemId);
  };

  return {
    validateField,
    getValidationMessage,
  };
}; 