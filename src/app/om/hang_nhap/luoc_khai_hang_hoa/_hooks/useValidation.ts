/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect } from "react";
import { useTranslations } from "next-intl";
import { store } from "@/lib/store";
import { clearAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { dtoMnfLd } from "../_types";

interface UseValidationParams {
  mes: (key: string) => string;
  getItemId: (data: dtoMnfLd) => string;
  setRowData: React.Dispatch<React.SetStateAction<dtoMnfLd[]>>;
  rowData: dtoMnfLd[];
}

interface UseValidationReturn {
  validateRowData: (data: dtoMnfLd) => boolean;
}

/**
 * Custom hook for handling complex validation logic
 * Validates cargo types (DG, DR, OG, OD) with conditional required fields
 */
export const useValidation = ({
  mes,
  getItemId,
  setRowData,
  rowData,
}: UseValidationParams): UseValidationReturn => {
  const t = useTranslations("ProductManifest");

  /**
   * Validate a single row based on cargo type and status
   * Returns true if valid, false otherwise
   */
  const validateRowData = useCallback(
    (data: dtoMnfLd): boolean => {
      let isValid = true;
      const itemId = getItemId(data);
      const errorMessages: string[] = [];

      // Always required fields
      const requiredFields: Array<{ field: keyof dtoMnfLd; label: string }> = [
        { field: "cntrNo", label: t("containerNumber") },
        { field: "isLocal", label: t("isLocal") },
        { field: "cargoTypeCD", label: t("cargoTypeCD") },
        { field: "oprCD", label: t("operator") },
        { field: "localSztp", label: t("size") },
        { field: "dMethodCD", label: t("dMethodCD") },
        { field: "transistCD", label: t("transistCD") },
        { field: "status", label: t("feType") },
        { field: "cjModeCD", label: t("cjModeCD") },
        { field: "cmdWeight", label: t("cargoWeight") },
      ];

      requiredFields.forEach(({ field, label }) => {
        if (
          !validateField(label, data[field], true, field, "string", itemId, mes)
        ) {
          isValid = false;
        }
      });

      // Additional required fields for status "F" (Full)
      if (data.status === "F") {
        const fullStatusFields: Array<{
          field: keyof dtoMnfLd;
          label: string;
        }> = [
          { field: "sealNo", label: t("sealNumber") },
          { field: "blNo", label: t("blNumber") },
          { field: "cmdWeight", label: t("cargoWeight") },
        ];

        fullStatusFields.forEach(({ field, label }) => {
          if (
            !validateField(
              label,
              data[field],
              true,
              field,
              "string",
              itemId,
              mes
            )
          ) {
            isValid = false;
          }
        });
      }

      // Dangerous cargo (DG) validation
      if (data.cargoTypeCD === "DG") {
        const dangerousFields: Array<{ field: keyof dtoMnfLd; label: string }> =
          [
            { field: "class", label: t("class") },
            { field: "unno", label: t("unno") },
          ];

        dangerousFields.forEach(({ field, label }) => {
          if (
            !validateField(
              label,
              data[field],
              true,
              field,
              "string",
              itemId,
              mes
            )
          ) {
            isValid = false;
          }
        });
      }
      // Dangerous Reefer cargo (DR) validation
      else if (data.cargoTypeCD === "DR") {
        const dangerousReeferFields: Array<{
          field: keyof dtoMnfLd;
          label: string;
        }> = [
          { field: "class", label: t("class") },
          { field: "unno", label: t("unno") },
          { field: "temperature", label: t("temperature") },
        ];

        dangerousReeferFields.forEach(({ field, label }) => {
          if (
            !validateField(
              label,
              data[field],
              true,
              field,
              "string",
              itemId,
              mes
            )
          ) {
            isValid = false;
          }
        });
      }
      // Clear dangerous cargo fields if not DG or DR
      else {
        ["class", "unno", "temperature"].forEach((field) => {
          validateField(
            t(field),
            data[field as keyof dtoMnfLd],
            false,
            field,
            "string",
            itemId,
            mes
          );
        });
      }

      // Out of Gauge (OG) or Oversize (OO) cargo validation
      if (
        data.cargoTypeCD?.includes("OG") ||
        data.cargoTypeCD?.includes("OO")
      ) {
        const oogFields: Array<{ field: keyof dtoMnfLd; label: string }> = [
          { field: "oogLeft", label: t("oogLeft") },
          { field: "oogTop", label: t("oogTop") },
          { field: "oogRight", label: t("oogRight") },
          { field: "oogBack", label: t("oogBack") },
          { field: "oogFront", label: t("oogFront") },
        ];

        oogFields.forEach(({ field, label }) => {
          if (
            !validateField(
              label,
              data[field],
              true,
              field,
              "string",
              itemId,
              mes
            )
          ) {
            isValid = false;
          }
        });
      }
      // Clear OOG fields if not OG or OO
      else {
        ["oogLeft", "oogTop", "oogRight", "oogBack", "oogFront"].forEach(
          (field) => {
            validateField(
              t(field),
              data[field as keyof dtoMnfLd],
              false,
              field,
              "string",
              itemId,
              mes
            );
          }
        );
      }

      // Out of gauge Dangerous (OD) cargo validation
      if (data.cargoTypeCD === "OD") {
        const odFields: Array<{ field: keyof dtoMnfLd; label: string }> = [
          { field: "class", label: t("class") },
          { field: "unno", label: t("unno") },
          { field: "oogLeft", label: t("oogLeft") },
          { field: "oogTop", label: t("oogTop") },
          { field: "oogRight", label: t("oogRight") },
          { field: "oogBack", label: t("oogBack") },
          { field: "oogFront", label: t("oogFront") },
        ];

        odFields.forEach(({ field, label }) => {
          if (
            !validateField(
              label,
              data[field],
              true,
              field,
              "string",
              itemId,
              mes
            )
          ) {
            isValid = false;
          }
        });
      }

      // Update row data with validation status
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          getItemId(row) === itemId
            ? {
                ...row,
                isError: !isValid,
                isSaved: isValid,
                errorMessages: errorMessages.join("\n"),
              }
            : row
        )
      );

      return isValid;
    },
    [t, mes, getItemId, setRowData]
  );

  /**
   * Clear all validation errors and re-validate all rows when data changes
   */
  useEffect(() => {
    store.dispatch(clearAllItemErrors());

    if (rowData.length > 0) {
      rowData.forEach((row) => {
        validateRowData(row);
      });
    }
  }, [rowData, validateRowData, t, mes]);

  return {
    validateRowData,
  };
};
