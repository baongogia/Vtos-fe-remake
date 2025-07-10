/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  DownloadOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { Button, message, Modal, Tooltip, Upload } from "antd";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { UploadFile } from "antd/es/upload/interface";
import React, { useState, useMemo, useCallback, useRef } from "react";
import * as XLSX from "xlsx";
import { exportErrorsToExcel, DateColumnConfig } from "./exportErrorsToExcel";
import AgGridComponent from "@/components/basicUI/cTableAG";

export type ForeignKeyMapping = {
  field: string; // Field (dataIndex) cần tạo dropdown
  options: { label: string | null; value: string | number | null }[];
};

export interface ImportError {
  row: number;
  field?: string;
  message: string;
  value?: any;
  type?: "required" | "format" | "duplicate" | "foreignKey" | "custom";
}

export interface ImportRow<T> {
  data: Partial<T>;
  errors?: ImportError[];
  hasErrors?: boolean;
  rowIndex?: number; // Add row index for AG-Grid
}

export interface ValidationRule {
  field: string;
  type: "required" | "format" | "unique" | "foreignKey" | "custom";
  message?: string;
  pattern?: RegExp;
  validator?: (value: any, row: any, allRows: any[]) => boolean | string;
}

export interface ImportExcelProps<T> {
  columns: ColDef[]; // Use AG-Grid columns directly
  onImport: (data: Partial<T>[]) => Promise<void>;
  buttonText?: string;
  foreignKeyMappings?: ForeignKeyMapping[];
  existingData?: Partial<T>[];
  uniqueFields?: string[];
  validationRules?: ValidationRule[];
  dateColumns?: DateColumnConfig[];
  fileUploadColumn?: string;
  uploadApi?: (
    file: File,
    rowData: Partial<T>
  ) => Promise<{ size: string; type: string; uid: string; fileName: string }>;
}

/**
 * Utility function to validate if a value matches specific formats
 */
const validateFormat = (value: any, pattern: RegExp): boolean => {
  if (value === null || value === undefined || value === "") return true;
  return pattern.test(String(value));
};

/**
 * Component for importing Excel data with AG-Grid display
 */
export function ImportExcel<T extends object>({
  columns,
  onImport,
  buttonText = "Import Excel",
  foreignKeyMappings = [],
  existingData = [],
  uniqueFields = [],
  validationRules = [],
  dateColumns = [],
  fileUploadColumn,
  uploadApi,
}: ImportExcelProps<T>) {
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [previewData, setPreviewData] = useState<ImportRow<T>[]>([]);
  const [importError, setImportError] = useState<string | null>(null);
  const [uploadLoading, setUploadLoading] = useState<Record<string, boolean>>(
    {}
  );
  const gridRef = useRef<AgGridReact>(null);

  // Track if there are any errors in the data
  const hasErrors = previewData.some((row) => row.hasErrors);

  // Handle exporting errors to Excel
  const handleExportErrors = async () => {
    try {
      if (!previewData || previewData.length === 0) {
        message.error("Không có dữ liệu để xuất lỗi");
        return;
      }

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const filename = `import_errors_${timestamp}`;

      // Convert AG-Grid columns to Antd format for export
      const exportColumns = columns
        .filter((col) => col.field && col.field !== "__stt")
        .map((col) => ({
          title: col.headerName || col.field || "",
          dataIndex: col.field!, // Use non-null assertion since we filtered out undefined fields
          required: Boolean(col.headerClass), // Convert to boolean
          type: (col as any)?.type || "string", // Add type property with fallback
        }));

      await exportErrorsToExcel(
        previewData,
        exportColumns,
        foreignKeyMappings,
        filename,
        dateColumns
      );

      message.success("Xuất file lỗi thành công");
    } catch (error) {
      console.error("Error exporting errors:", error);
      message.error("Lỗi khi xuất file lỗi");
    }
  };

  // Clear state when closing modal
  const handleClose = () => {
    setIsModalVisible(false);
    setFileList([]);
    setPreviewData([]);
    setImportError(null);
  };

  // Check for duplicate values in a specified field across all rows
  const checkDuplicates = (
    field: string,
    value: any,
    rowIndex: number,
    allRows: Record<string, any>[]
  ): ImportError | null => {
    if (value === null || value === undefined || value === "") return null;

    // Check for duplicates within the imported data
    const duplicatesInCurrentData = allRows.findIndex(
      (row, idx) => idx !== rowIndex && row[field] === value
    );

    if (duplicatesInCurrentData !== -1) {
      return {
        row: rowIndex + 2, // +2 because row 1 is header, and we're 0-indexed
        field,
        message: `Giá trị "${value}" cho trường "${field}" đã bị trùng lặp trong dữ liệu nhập`,
        value,
        type: "duplicate",
      };
    }

    // Check for duplicates with existing data if available
    if (existingData.length > 0) {
      const duplicateInExistingData = existingData.some(
        (existingRow: any) => existingRow[field] === value
      );

      if (duplicateInExistingData) {
        return {
          row: rowIndex + 2,
          field,
          message: `Giá trị "${value}" cho trường "${field}" đã tồn tại trong dữ liệu hiện có`,
          value,
          type: "duplicate",
        };
      }
    }

    return null;
  };

  // Apply custom validation rules
  const applyValidationRules = (
    row: Record<string, any>,
    rowIndex: number,
    allRows: Record<string, any>[]
  ): ImportError[] => {
    const errors: ImportError[] = [];

    validationRules.forEach((rule) => {
      const value = row[rule.field];

      // Skip validation if field doesn't exist
      if (!(rule.field in row)) return;

      // Required field check
      if (
        rule.type === "required" &&
        (value === null || value === undefined || value === "")
      ) {
        errors.push({
          row: rowIndex + 2,
          field: rule.field,
          message: rule.message || `Trường "${rule.field}" là bắt buộc`,
          type: "required",
        });
        return;
      }

      // Skip other validations if value is empty
      if (value === null || value === undefined || value === "") return;

      // Format check
      if (
        rule.type === "format" &&
        rule.pattern &&
        !validateFormat(value, rule.pattern)
      ) {
        errors.push({
          row: rowIndex + 2,
          field: rule.field,
          message:
            rule.message ||
            `Giá trị "${value}" không đúng định dạng cho trường "${rule.field}"`,
          value,
          type: "format",
        });
      }

      // Unique field check
      if (rule.type === "unique") {
        const duplicateError = checkDuplicates(
          rule.field,
          value,
          rowIndex,
          allRows
        );
        if (duplicateError) {
          errors.push({
            ...duplicateError,
            message: rule.message || duplicateError.message,
          });
        }
      }

      // Custom validator
      if (rule.type === "custom" && rule.validator) {
        const validationResult = rule.validator(value, row, allRows);
        if (validationResult !== true) {
          errors.push({
            row: rowIndex + 2,
            field: rule.field,
            message:
              typeof validationResult === "string"
                ? validationResult
                : rule.message ||
                  `Giá trị "${value}" không hợp lệ cho trường "${rule.field}"`,
            value,
            type: "custom",
          });
        }
      }
    });

    return errors;
  };

  // // Modify the validation for foreign keys to be more flexible
  // const validateForeignKeys = (
  //   row: Record<string, any>,
  //   rowIndex: number,
  //   foreignKeyMappings: ForeignKeyMapping[]
  // ): ImportError[] => {
  //   const errors: ImportError[] = [];

  //   foreignKeyMappings.forEach((mapping) => {
  //     const fieldName = mapping.field;
  //     const fieldValue = row[fieldName];

  //     // Only validate if field has a value
  //     if (
  //       fieldValue !== undefined &&
  //       fieldValue !== null &&
  //       fieldValue !== ""
  //     ) {
  //       // More flexible matching: check for exact match, string representation, and case-insensitive match
  //       const isValid = mapping.options.some(
  //         (opt) =>
  //           // Exact match
  //           opt.value === fieldValue ||
  //           // String representation match (for number values)
  //           String(opt.value) === String(fieldValue) ||
  //           // Case-insensitive match for strings
  //           (typeof opt.value === "string" &&
  //             typeof fieldValue === "string" &&
  //             opt.value.toLowerCase() === fieldValue.toLowerCase())
  //       );

  //       if (!isValid) {
  //         errors.push({
  //           row: rowIndex + 2,
  //           field: fieldName,
  //           message: `Giá trị "${fieldValue}" không hợp lệ cho trường "${fieldName}"`,
  //           value: fieldValue,
  //           type: "foreignKey",
  //         });
  //       }
  //     }
  //   });

  //   return errors;
  // };

  // Process Excel file with enhanced validation
  const processFile = async (file: File | Blob | null) => {
    // Check if file is valid
    if (!file) {
      setImportError("File không hợp lệ hoặc không được chọn");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setImportError(null);

      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          if (!e.target?.result) {
            throw new Error("Không thể đọc dữ liệu từ file");
          }

          const data = new Uint8Array(e.target.result as ArrayBuffer);

          const workbook = XLSX.read(data, { type: "array" });

          // Check if workbook exists and has sheets
          if (
            !workbook ||
            !workbook.SheetNames ||
            workbook.SheetNames.length === 0
          ) {
            throw new Error("File Excel không hợp lệ hoặc không có dữ liệu");
          }

          // Get the first sheet
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];

          // Also look for ReferenceData sheet that contains the label-value mappings
          const referenceSheetName = workbook.SheetNames.find(
            (name) => name === "ReferenceData" || name === "Reference Data"
          );
          const referenceData: Record<string, string> = {};
          // If reference sheet exists, extract label-value mappings
          if (referenceSheetName) {
            const refSheet = workbook.Sheets[referenceSheetName];
            const refData = XLSX.utils.sheet_to_json(refSheet);

            // Build a mapping of label to value from reference data
            refData.forEach((row: any) => {
              if (row.Label && row.Value !== undefined) {
                referenceData[row.Label] = row.Value;
              }
            });
          }

          /// 1) Đọc toàn bộ sheet thành mảng 2‑chiều (dòng → mảng ô)
          const sheetData: any[][] = XLSX.utils.sheet_to_json(worksheet, {
            header: 1,
            defval: null, // ô trống → null
          });

          /// 2) Bỏ qua dòng đầu (header người dùng nhập)
          const dataRows = sheetData.slice(1);

          /// 3) Map thủ công theo `columns`
          const rawData: Record<string, any>[] = dataRows.map((rowArr) => {
            const obj: Record<string, any> = {};

            // Duyệt đúng thứ tự columns (bỏ "__stt")
            columns
              .filter((c) => c.field && c.field !== "__stt")
              .forEach((col, idx) => {
                obj[col.field!] = rowArr[idx] ?? null; // nếu ô thiếu → null
              });

            return obj;
          });

          // Create column mapping from AG-Grid columns
          const columnInfo = columns
            .filter((col) => col.field && col.field !== "__stt")
            .map((col) => ({
              key: col.field!,
              title: col.headerName || col.field || "",
              required: col.headerClass || false,
            }));

          const headerToField = new Map<string, string>();
          columnInfo.forEach((col) => {
            headerToField.set(String(col.title || ""), col.key);
          });
          // If empty, show error
          if (!rawData || rawData.length === 0) {
            setImportError("File không chứa dữ liệu hoặc định dạng không đúng");
            setLoading(false);
            return;
          }

          // First pass: transform data from Excel format to object model
          const transformedRows: Record<string, any>[] = [];
          console.log("rawData", rawData);

          (rawData as Record<string, any>[]).forEach(
            (row: Record<string, any>) => {
              const newRow: Record<string, any> = {};

              // Check for date fields in hidden _ISO columns first
              dateColumns.forEach((dc) => {
                const isoFieldName = `${dc.field}_ISO`;
                if (
                  row[isoFieldName] !== undefined &&
                  row[isoFieldName] !== null &&
                  row[isoFieldName] !== ""
                ) {
                  // Use ISO string from hidden column directly
                  newRow[dc.field] = row[isoFieldName];
                }
              });

              // Map fields using header mapping
              Object.entries(row).forEach(([header, value]) => {
                // Remove asterisk (*) from field headers if they exist
                const cleanHeader = header.replace(/\s*\*\s*$/, "");
                const fieldName = headerToField.get(cleanHeader);

                if (fieldName) {
                  // Skip if already set from ISO column
                  if (newRow[fieldName] !== undefined) {
                    return;
                  }

                  // Check if this is a date field
                  const isDateField = dateColumns.some(
                    (dc) => dc.field === fieldName
                  );

                  if (
                    isDateField &&
                    value !== null &&
                    value !== undefined &&
                    value !== ""
                  ) {
                    // Handle date processing
                    if (typeof value === "number") {
                      // Excel stores dates as serial numbers
                      const excelEpoch = new Date(1899, 11, 30);
                      const utcDays = value - (value < 60 ? 0 : 1); // Excel bug for leap year 1900
                      const date = new Date(
                        excelEpoch.getTime() + utcDays * 24 * 60 * 60 * 1000
                      );
                      newRow[fieldName] = date.toISOString();
                    } else if (typeof value === "string") {
                      // If it's already a string, try to parse it as a date
                      // First check if it's already an ISO string
                      if (
                        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z$/.test(
                          value
                        )
                      ) {
                        newRow[fieldName] = value; // Already ISO format
                      } else {
                        // Try parsing common date formats DD/MM/YYYY or YYYY-MM-DD
                        let date;
                        if (value.includes("/")) {
                          // DD/MM/YYYY format
                          const parts = value.split("/");
                          if (parts.length === 3) {
                            const day = parseInt(parts[0], 10);
                            const month = parseInt(parts[1], 10) - 1;
                            const year = parseInt(parts[2], 10);
                            date = new Date(year, month, day);
                          }
                        } else if (value.includes("-")) {
                          // YYYY-MM-DD format
                          const parts = value.split("-");
                          if (parts.length === 3) {
                            const year = parseInt(parts[0], 10);
                            const month = parseInt(parts[1], 10) - 1;
                            const day = parseInt(parts[2], 10);
                            date = new Date(year, month, day);
                          }
                        }

                        // Convert to ISO string if we got a valid date
                        if (date && !isNaN(date.getTime())) {
                          newRow[fieldName] = date.toISOString();
                        } else {
                          newRow[fieldName] = value; // Keep original if parsing fails
                        }
                      }
                    } else {
                      newRow[fieldName] = value;
                    }
                  } else {
                    // Find column type for this field
                    const columnType = (
                      columns.find((col) => col.field === fieldName) as any
                    )?.type;

                    // Auto-convert to string for string type fields
                    if (
                      columnType === "string" &&
                      value !== null &&
                      value !== undefined
                    ) {
                      newRow[fieldName] = String(value);
                    } else {
                      newRow[fieldName] = value;
                    }
                  }
                } else if (columnInfo.some((col) => col.key === cleanHeader)) {
                  // Find column type for directly matched fields
                  // Find column type for directly matched fields
                  const directColumnType = (
                    columns.find((col) => col.field === cleanHeader) as any
                  )?.type;

                  // Auto-convert to string for string type fields
                  if (
                    directColumnType === "string" &&
                    value !== null &&
                    value !== undefined
                  ) {
                    newRow[cleanHeader] = String(value);
                  } else {
                    newRow[cleanHeader] = value;
                  }
                }
              });

              // Process foreign keys as quickly as possible for getting correct values
              foreignKeyMappings.forEach((mapping) => {
                const fieldName = mapping.field;
                const fieldValue = newRow[fieldName];
                const valueColumnName = `${fieldName}_Value`;

                // Find column type for this field
                const columnType = (
                  columns.find((col) => col.field === fieldName) as any
                )?.type;

                // Check for *_Value column from template
                if (
                  (row as Record<string, any>)[valueColumnName] !== undefined
                ) {
                  const valueColValue = (row as Record<string, any>)[
                    valueColumnName
                  ];
                  // Convert to string if column type is string
                  newRow[fieldName] =
                    columnType === "string" &&
                    valueColValue !== null &&
                    valueColValue !== undefined
                      ? String(valueColValue)
                      : valueColValue;
                  return;
                }

                // Quick value conversion for foreign keys
                if (fieldValue && typeof fieldValue === "string") {
                  let matched = false;

                  // Extract code from "code - label" format
                  if (fieldValue.includes(" - ")) {
                    const code = fieldValue.split(" - ")[0].trim();
                    const validOption = mapping.options.find(
                      (opt) => opt.value === code
                    );
                    if (validOption) {
                      newRow[fieldName] = code;
                      matched = true;
                    }
                  }
                  // Look up in reference data
                  else if (referenceData[fieldValue]) {
                    newRow[fieldName] = referenceData[fieldValue];
                    matched = true;
                  }
                  // Check for exact match
                  else {
                    const exactMatch = mapping.options.find(
                      (opt) =>
                        opt.label === fieldValue || opt.value === fieldValue
                    );
                    if (exactMatch) {
                      newRow[fieldName] = exactMatch.value;
                      matched = true;
                    }
                  }

                  // If no match was found but the field has a value, keep the original value
                  // This ensures that required fields that aren't foreign keys still get their values
                  if (!matched) {
                    console.log(
                      `No match found for ${fieldName}: ${fieldValue}, keeping original value`
                    );
                  }
                }
              });

              transformedRows.push(newRow);
            }
          );

          // Second pass: validate all data with full context
          const processedData: ImportRow<T>[] = [];

          transformedRows.forEach((row, rowIndex) => {
            const errors: ImportError[] = [];

            // Required fields check - get all fields that are required based on column definitions
            columnInfo
              .filter((col) => col.required)
              .forEach((col) => {
                if (
                  row[col.key] === undefined ||
                  row[col.key] === null ||
                  row[col.key] === ""
                ) {
                  errors.push({
                    row: rowIndex + 2,
                    field: col.key,
                    message: `Trường "${col.title}" là bắt buộc`,
                    type: "required",
                  });
                }
              });

            // Check each unique field for duplicates
            uniqueFields.forEach((field) => {
              const duplicateError = checkDuplicates(
                field,
                row[field],
                rowIndex,
                transformedRows
              );
              if (duplicateError) {
                errors.push(duplicateError);
              }
            });

            // Validate foreign keys - only for fields actually listed in foreignKeyMappings
            // and only if they have values
            foreignKeyMappings.forEach((mapping) => {
              const fieldName = mapping.field;
              const fieldValue = row[fieldName];

              // Only validate if field has a value
              if (
                fieldValue !== undefined &&
                fieldValue !== null &&
                fieldValue !== ""
              ) {
                const isValid = mapping.options.some(
                  (opt) => opt.value === fieldValue
                );
                if (!isValid) {
                  errors.push({
                    row: rowIndex + 2,
                    field: fieldName,
                    message: `Giá trị "${fieldValue}" không hợp lệ cho trường "${fieldName}"`,
                    value: fieldValue,
                    type: "foreignKey",
                  });
                }
              }
            });

            // Apply custom validation rules
            const customErrors = applyValidationRules(
              row,
              rowIndex,
              transformedRows
            );
            errors.push(...customErrors);

            // Add the processed row with any errors
            processedData.push({
              data: row as Partial<T>,
              errors: errors.length > 0 ? errors : undefined,
              hasErrors: errors.length > 0,
              rowIndex: rowIndex, // Add row index for AG-Grid
            });
          });

          // Filter out empty rows
          const filteredData = processedData.filter((row) => {
            // Check if row has any values
            const hasValue = Object.values(row.data).some(
              (value) =>
                value !== null &&
                value !== undefined &&
                (typeof value !== "string" || value.trim() !== "")
            );

            return hasValue;
          });

          if (filteredData.length === 0) {
            setImportError(
              "Không có dữ liệu hợp lệ. Vui lòng tải File Excel mẫu!"
            );
            setLoading(false);
            return;
          }

          setPreviewData(filteredData);
          setLoading(false);
        } catch (error) {
          console.error("Error parsing Excel file:", error);
          setImportError(
            "Lỗi khi phân tích file Excel. Vui lòng kiểm tra định dạng file."
          );
          setLoading(false);
        }
      };

      reader.onerror = () => {
        setImportError("Lỗi khi đọc file");
        setLoading(false);
      };

      // Use a try-catch block specifically for readAsArrayBuffer
      try {
        reader.readAsArrayBuffer(file);
      } catch (error) {
        console.error("Error reading file as ArrayBuffer:", error);
        setImportError("Lỗi khi đọc file. File không đúng định dạng.");
        setLoading(false);
      }
    } catch (error) {
      console.error("Error processing file:", error);
      setImportError("Lỗi khi xử lý file");
      setLoading(false);
    }
  };

  // Handle file upload
  const handleFileChange = (info: any) => {
    // Only keep the latest file
    const fileList = info.fileList.slice(-1);
    setFileList(fileList);

    // Check if there's a file and it has originFileObj
    if (fileList.length > 0 && fileList[0].originFileObj) {
      processFile(fileList[0].originFileObj);
    } else {
      setImportError("Không thể đọc file hoặc file không được chọn");
      setLoading(false);
    }
  };

  // Handle file upload for individual rows
  const handleRowFileUpload = async (file: File, rowIndex: number) => {
    if (!uploadApi || !fileUploadColumn) {
      message.error("File upload API or column not configured");
      return;
    }

    try {
      setUploadLoading((prev) => ({ ...prev, [rowIndex]: true }));

      const rowData = previewData[rowIndex]?.data || {};
      const uploadResult = await uploadApi(file, rowData);

      setPreviewData((prevData) => {
        return prevData.map((row, idx) => {
          if (idx === rowIndex) {
            const updatedData = {
              ...row.data,
              [fileUploadColumn]: uploadResult.fileName,
              [`uid`]: uploadResult.uid,
            };
            return {
              ...row,
              data: updatedData,
            };
          }
          return row;
        });
      });

      message.success(`File ${file.name} uploaded successfully`);
    } catch (error) {
      console.error("Error uploading file:", error);
      message.error("Failed to upload file");
    } finally {
      setUploadLoading((prev) => ({ ...prev, [rowIndex]: false }));
    }
  };

  // Handle import action
  const handleImport = async () => {
    if (previewData.length === 0) {
      message.error("Không có dữ liệu để nhập");
      return;
    }

    try {
      setLoading(true);

      const validData = previewData
        .filter((row) => !row.hasErrors)
        .map((row) => {
          const cleanData: Partial<T> = {};

          Object.entries(row.data).forEach(([key, value]) => {
            if (value !== null && value !== undefined) {
              cleanData[key as keyof T] = value as T[keyof T];
            }
          });

          return cleanData;
        });

      if (validData.length === 0) {
        message.error(
          "Không có dữ liệu hợp lệ để nhập. Vui lòng sửa lỗi trước."
        );
        setLoading(false);
        return;
      }

      await onImport(validData);
      message.success(
        `Nhập thành công ${validData.length}/${previewData.length} dòng dữ liệu`
      );
      handleClose();
    } catch (error) {
      console.error("Import error:", error);
      message.error("Lỗi khi nhập dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  // Generate error summary by type
  const generateErrorSummary = () => {
    if (!previewData.some((row) => row.hasErrors)) return null;

    const errorCountByType: Record<string, number> = {
      required: 0,
      duplicate: 0,
      format: 0,
      foreignKey: 0,
      custom: 0,
      other: 0,
    };

    previewData.forEach((row) => {
      if (row.errors) {
        row.errors.forEach((err) => {
          const type = err.type || "other";
          if (!errorCountByType[type]) errorCountByType[type] = 0;
          errorCountByType[type] += 1;
        });
      }
    });

    return (
      <div style={{ marginBottom: 10 }}>
        <h4 style={{ marginBottom: 5 }}>Tổng hợp lỗi:</h4>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          {errorCountByType.required > 0 && (
            <li>Thiếu dữ liệu bắt buộc: {errorCountByType.required} lỗi</li>
          )}
          {errorCountByType.duplicate > 0 && (
            <li>Trùng lặp dữ liệu: {errorCountByType.duplicate} lỗi</li>
          )}
          {errorCountByType.format > 0 && (
            <li>Sai định dạng: {errorCountByType.format} lỗi</li>
          )}
          {errorCountByType.foreignKey > 0 && (
            <li>Dữ liệu không hợp lệ: {errorCountByType.foreignKey} lỗi</li>
          )}
          {errorCountByType.custom > 0 && (
            <li>Lỗi khác: {errorCountByType.custom} lỗi</li>
          )}
          {errorCountByType.other > 0 && (
            <li>Không xác định: {errorCountByType.other} lỗi</li>
          )}
        </ul>
      </div>
    );
  };

  // Custom cell renderer for error display
  const ErrorCellRenderer = useCallback((params: any) => {
    const { value, data } = params;
    const fieldName = params.colDef.field;

    if (!data || !data.errors) {
      return value;
    }

    const fieldErrors = data.errors.filter(
      (err: ImportError) => err.field === fieldName
    );

    if (fieldErrors.length === 0) {
      return value;
    }

    return (
      <Tooltip
        title={
          <ul style={{ margin: 0, padding: "0 0 0 16px" }}>
            {fieldErrors.map((err: ImportError, idx: number) => (
              <li key={idx}>{err.message}</li>
            ))}
          </ul>
        }
      >
        <div style={{ display: "flex", alignItems: "center", color: "red" }}>
          <ExclamationCircleOutlined style={{ marginRight: 5 }} />
          <span>{value}</span>
        </div>
      </Tooltip>
    );
  }, []);

  // Custom cell renderer for file upload
  const FileUploadCellRenderer = useCallback(
    (params: any) => {
      const { value, data } = params;
      const rowIndex = params.node.rowIndex;
      const fieldName = params.colDef.field;

      if (!data || !data.errors) {
        return value;
      }

      const fieldErrors = data.errors.filter(
        (err: ImportError) => err.field === fieldName
      );

      const truncateText = (text: string, maxLength: number = 10) => {
        return text.length > maxLength
          ? text.substring(0, maxLength) + "..."
          : text;
      };

      if (value) {
        const displayFileName = truncateText(value);

        return (
          <div style={{ display: "flex", alignItems: "center" }}>
            <Tooltip title={value}>
              <span style={{ marginRight: "8px" }}>{displayFileName}</span>
            </Tooltip>
            <Upload
              showUploadList={false}
              beforeUpload={(file) => {
                handleRowFileUpload(file, rowIndex);
                return false;
              }}
            >
              <Button
                size="small"
                loading={uploadLoading[rowIndex]}
                icon={<UploadOutlined />}
                type="link"
              >
                Thay đổi
              </Button>
            </Upload>
            {fieldErrors && fieldErrors.length > 0 && (
              <Tooltip
                title={
                  <ul style={{ margin: 0, padding: "0 0 0 16px" }}>
                    {fieldErrors.map((err: ImportError, idx: number) => (
                      <li key={idx}>{err.message}</li>
                    ))}
                  </ul>
                }
              >
                <ExclamationCircleOutlined
                  style={{ color: "red", marginLeft: 5 }}
                />
              </Tooltip>
            )}
          </div>
        );
      }

      return (
        <div>
          <Upload
            showUploadList={false}
            beforeUpload={(file) => {
              handleRowFileUpload(file, rowIndex);
              return false;
            }}
          >
            <Button
              size="small"
              loading={uploadLoading[rowIndex]}
              icon={<UploadOutlined />}
            >
              Tải lên
            </Button>
          </Upload>
          {fieldErrors && fieldErrors.length > 0 && (
            <Tooltip
              title={
                <ul style={{ margin: 0, padding: "0 0 0 16px" }}>
                  {fieldErrors.map((err: ImportError, idx: number) => (
                    <li key={idx}>{err.message}</li>
                  ))}
                </ul>
              }
            >
              <ExclamationCircleOutlined
                style={{ color: "red", marginLeft: 5 }}
              />
            </Tooltip>
          )}
        </div>
      );
    },
    [uploadLoading, handleRowFileUpload]
  );

  // Generate AG-Grid column definitions
  const gridColumns: ColDef[] = useMemo(() => {
    const baseColumns = columns
      .filter((col) => col.field && col.field !== "__stt")
      .map((col) => {
        const isRequired = col.headerClass;
        const columnTitle = col.headerName || col.field || "";

        // Special handling for file upload column
        if (fileUploadColumn && col.field === fileUploadColumn) {
          return {
            ...col,
            headerName: isRequired ? `${columnTitle} *` : columnTitle,
            cellRenderer: FileUploadCellRenderer,
            width: 200,
            suppressSizeToFit: true,
          };
        }

        // Check if this column is a foreign key field
        const foreignKeyMapping = foreignKeyMappings.find(
          (mapping) => mapping.field === col.field
        );

        return {
          ...col,
          headerName: isRequired ? `${columnTitle} *` : columnTitle,
          cellRenderer: ErrorCellRenderer,
          valueFormatter: (params: any) => {
            const { value } = params;

            // Handle foreign key display - show label instead of value
            if (foreignKeyMapping && value !== null && value !== undefined) {
              const option = foreignKeyMapping.options.find(
                (opt) => opt.value === value
              );
              return option ? option.label : value;
            }

            return value;
          },
        };
      });

    // Add error summary column
    const errorColumn: ColDef = {
      headerName: "Lỗi",
      field: "errorSummary",
      width: 250,
      suppressSizeToFit: true,
      cellRenderer: (params: any) => {
        const { data } = params;

        if (!data || !data.errors || data.errors.length === 0) {
          return null;
        }

        const errorsByType: Record<string, string[]> = {};
        data.errors.forEach((err: ImportError) => {
          const type = err.type || "other";
          if (!errorsByType[type]) errorsByType[type] = [];
          errorsByType[type].push(err.message);
        });

        return (
          <Tooltip
            title={
              <div>
                {Object.entries(errorsByType).map(([type, messages], idx) => (
                  <div key={idx}>
                    <strong>
                      {type === "required"
                        ? "Thiếu dữ liệu"
                        : type === "duplicate"
                        ? "Trùng lặp"
                        : type === "format"
                        ? "Sai định dạng"
                        : type === "foreignKey"
                        ? "Dữ liệu không hợp lệ"
                        : "Lỗi khác"}
                      :
                    </strong>
                    <ul style={{ margin: "0 0 8px 0", padding: "0 0 0 16px" }}>
                      {messages.map((msg, i) => (
                        <li key={i}>{msg}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            }
          >
            <div style={{ color: "red", cursor: "pointer" }}>
              <ExclamationCircleOutlined /> {data.errors.length} lỗi
            </div>
          </Tooltip>
        );
      },
    };

    return [...baseColumns, errorColumn];
  }, [
    columns,
    fileUploadColumn,
    foreignKeyMappings,
    ErrorCellRenderer,
    FileUploadCellRenderer,
  ]);

  console.log("gridColumns", gridColumns);
  console.log("previewData", previewData);

  // Row class rules for styling error rows
  const getRowClass = useCallback((params: any) => {
    if (params.data && params.data.hasErrors) {
      return "row-with-error";
    }
    return "";
  }, []);

  return (
    <>
      <Button
        icon={<FileExcelOutlined />}
        onClick={() => setIsModalVisible(true)}
      >
        {buttonText}
      </Button>

      <Modal
        title="Nhập dữ liệu từ Excel"
        open={isModalVisible}
        onCancel={handleClose}
        width="90%"
        style={{ top: 20 }}
        footer={[
          <Button key="cancel" onClick={handleClose}>
            Hủy
          </Button>,
          hasErrors && (
            <Button
              key="export-errors"
              onClick={handleExportErrors}
              icon={<DownloadOutlined />}
              type="default"
            >
              Xuất lỗi
            </Button>
          ),
          <Button
            key="import"
            type="primary"
            loading={loading}
            onClick={handleImport}
            disabled={
              previewData.length === 0 ||
              !!importError ||
              previewData.every((row) => row.hasErrors)
            }
          >
            Nhập {previewData.filter((row) => !row.hasErrors).length}/
            {previewData.length} dòng dữ liệu
          </Button>,
        ]}
      >
        <Upload
          accept=".xlsx,.xls"
          fileList={fileList}
          onChange={handleFileChange}
          beforeUpload={() => false}
          maxCount={1}
        >
          <Button icon={<UploadOutlined />}>Chọn file Excel</Button>
        </Upload>

        {importError && (
          <div style={{ color: "red", margin: "10px 0" }}>{importError}</div>
        )}

        {hasErrors && (
          <>
            <div
              style={{
                color: "orange",
                margin: "10px 0",
                display: "flex",
                alignItems: "center",
              }}
            >
              <ExclamationCircleOutlined style={{ marginRight: 8 }} />
              <span>
                Tìm thấy {previewData.filter((row) => row.hasErrors).length}{" "}
                dòng có lỗi. Bạn có thể xuất file lỗi để sửa.
              </span>
            </div>
            {generateErrorSummary()}
          </>
        )}

        {previewData.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <h3>Xem trước dữ liệu ({previewData.length} dòng)</h3>
            <div
              className="ag-theme-alpine"
              style={{ height: 400, width: "100%" }}
            >
              <AgGridComponent
                rowData={previewData.map((row) => ({
                  ...row,
                  ...row.data, // Flatten data properties to top level for AG-Grid
                  _original: row, // Keep original structure for reference
                }))}
                gridRef={gridRef}
                columnDefs={gridColumns}
                getRowClass={getRowClass}
                headerHeight={40}
                defaultColDef={{
                  resizable: true,
                  sortable: true,
                  filter: true,
                  flex: 1,
                  minWidth: 100,
                }}
              />
            </div>
            <style jsx global>{`
              .row-with-error {
                background-color: #fff2f0 !important;
              }
              .ag-theme-alpine .ag-row.row-with-error {
                background-color: #fff2f0 !important;
              }
              .ag-theme-alpine .ag-row.row-with-error:hover {
                background-color: #ffe7e7 !important;
              }
            `}</style>
          </div>
        )}
      </Modal>
    </>
  );
}
