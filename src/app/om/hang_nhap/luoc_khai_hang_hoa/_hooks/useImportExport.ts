/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useRef } from "react";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { createListContainerExport } from "@/services/om/api";
import { generateExcelTemplate } from "@/utils/client/importExport/generateExcelTemplate";
import { store } from "@/lib/store";
import { clearAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { dtoMnfLd } from "../_types";
import { SelectOption } from "@/model/select";

interface MesError {
  unitKey: string;
  field: string;
  mes: string;
}

interface UseImportExportParams {
  columnDefs: any[];
  selectedShipKey: string;
  currentPage: number;
  defaultPageSize: number;
  params: string | undefined;
  modeOptions: SelectOption[];
  cntrClassOptions: SelectOption[];
  cargoOptions: SelectOption[];
  commodityOptions: SelectOption[];
  deliveryMethodOptions: SelectOption[];
  oprOptions: SelectOption[] | string[];
  portCDOptions: SelectOption[] | string[];
  fPodOptions: SelectOption[] | string[];
  transitModeOptions: SelectOption[];
  terminalOptions: SelectOption[];
  hangNoiNgoaiOptions: SelectOption[];
  fetchDataCus: (
    currentPage: number,
    pageSize: number,
    params?: string,
    selectedShipKey?: string,
    blNo?: string,
    fpod?: string,
    isLoadMore?: boolean
  ) => Promise<void>;
  setEditedRows: React.Dispatch<React.SetStateAction<dtoMnfLd[]>>;
  setDuplicateCusIDs: React.Dispatch<React.SetStateAction<string[]>>;
  setChangedValues: React.Dispatch<React.SetStateAction<any[]>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  form: any;
}

interface UseImportExportReturn {
  handleGenerateTemplate: () => void;
  handleImportData: (data: Partial<dtoMnfLd>[]) => Promise<MesError[]>;
}

/**
 * Custom hook for handling Excel import/export operations
 * Manages template generation and batch import with validation
 */
export const useImportExport = ({
  columnDefs,
  selectedShipKey,
  currentPage,
  defaultPageSize,
  params,
  modeOptions,
  cntrClassOptions,
  cargoOptions,
  commodityOptions,
  deliveryMethodOptions,
  oprOptions,
  portCDOptions,
  fPodOptions,
  transitModeOptions,
  terminalOptions,
  hangNoiNgoaiOptions,
  fetchDataCus,
  setEditedRows,
  setDuplicateCusIDs,
  setChangedValues,
  setLoading,
  form,
}: UseImportExportParams): UseImportExportReturn => {
  const isActionRef = useRef("");

  /**
   * Foreign key mappings for Excel template dropdown validation
   */
  const foreignKeyMappings = [
    {
      field: "oprCD",
      options: oprOptions.map((value) =>
        typeof value === "string" ? { label: value, value: value } : value
      ),
    },
    {
      field: "status",
      options: [
        { label: "Full", value: "F" },
        { label: "Empty", value: "E" },
      ],
    },
    {
      field: "cCangXD",
      options: portCDOptions.map((value) =>
        typeof value === "string" ? { label: value, value: value } : value
      ),
    },
    {
      field: "pod",
      options: [{ label: "VNCMY", value: "VNCMY" }],
    },
    {
      field: "fpod",
      options: fPodOptions.map((value) =>
        typeof value === "string" ? { label: value, value: value } : value
      ),
    },
    {
      field: "cjModeCD",
      options: modeOptions,
    },
    {
      field: "dMethodCD",
      options: deliveryMethodOptions,
    },
    {
      field: "cargoTypeCD",
      options: cargoOptions,
    },
    {
      field: "cmdCD",
      options: commodityOptions,
    },
    {
      field: "cntrClass",
      options: cntrClassOptions,
    },
    {
      field: "isLocal",
      options: hangNoiNgoaiOptions,
    },
    {
      field: "transistCD",
      options: transitModeOptions,
    },
    {
      field: "terminalCD",
      options: terminalOptions,
    },
  ];

  /**
   * Normalize data types from Excel import
   * Converts string values to appropriate types
   */
  const normalizeDataTypes = useCallback(
    (item: Partial<dtoMnfLd>): Partial<dtoMnfLd> => {
      // List of fields that should be string or undefined
      const stringFields = [
        "blNo",
        "cntrNo",
        "oprCD",
        "localSztp",
        "isoSztp",
        "status",
        "cmdWeight",
        "sealNo",
        "sealNo2",
        "cCangXD",
        "pod",
        "fpod",
        "note",
        "cjModeCD",
        "dMethodCD",
        "cargoTypeCD",
        "cmdCD",
        "class",
        "unno",
        "temperature",
        "vent",
        "ventUnit",
        "cntrClass",
        "isLocal",
        "oogTop",
        "oogLeft",
        "oogRight",
        "oogBack",
        "oogFront",
        "term",
        "sttMnf",
        "transistCD",
        "terminalCD",
        "hInsCD",
        "cusCD",
      ];

      const normalizedData: Partial<dtoMnfLd> = { ...item };

      // Normalize string fields
      stringFields.forEach((field) => {
        const value = item[field as keyof dtoMnfLd];
        if (value === undefined || value === null || value === "") {
          normalizedData[field as keyof dtoMnfLd] = undefined;
        } else {
          normalizedData[field as keyof dtoMnfLd] = String(value) as any;
        }
      });

      // Handle boolean field (vgm)
      const vgmValue = item.vgm as any;
      if (vgmValue === undefined || vgmValue === null || vgmValue === "") {
        normalizedData.vgm = undefined;
      } else if (typeof vgmValue === "boolean") {
        normalizedData.vgm = vgmValue;
      } else if (typeof vgmValue === "string") {
        normalizedData.vgm =
          vgmValue.toLowerCase() === "true" || vgmValue === "1";
      } else {
        normalizedData.vgm = Boolean(vgmValue);
      }

      return normalizedData;
    },
    []
  );

  /**
   * Generate Excel template with column definitions and dropdowns
   */
  const handleGenerateTemplate = useCallback(() => {
    generateExcelTemplate(
      columnDefs,
      "luoc-khai-hang-hoa-template",
      foreignKeyMappings
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columnDefs]);

  /**
   * Import data from Excel file
   * Processes in batches of 100 records
   */
  const handleImportData = useCallback(
    async (data: Partial<dtoMnfLd>[]): Promise<MesError[]> => {
      setLoading(true);
      let dataMes: MesError[] = [];
      const batchSize = 100;

      try {
        console.log("Importing data:", data);

        // Add shipKey and unitKey to each item
        const dataWithShipKey = data.map((item) => ({
          ...normalizeDataTypes(item),
          shipKey: selectedShipKey,
          unitKey: item.unitKey || `${Date.now()}_${Math.random()}`,
        }));

        // Split data into batches
        const batches = [];
        for (let i = 0; i < dataWithShipKey.length; i += batchSize) {
          batches.push(dataWithShipKey.slice(i, i + batchSize));
        }

        showInfo(`Đang trong quá trình lưu dữ liệu, vui lòng đợi ....`);

        // Process all batches in parallel
        const batchPromises = batches.map(async (batch, batchIndex) => {
          try {
            const res = await createListContainerExport(batch);

            let batchErrors: MesError[] = [];
            if (res.data.length > 0) {
              // Add errors from current batch
              batchErrors = res.data.map((erro: any) => {
                const mesError = {
                  unitKey: erro.unitKey,
                  field: "cntrNo",
                  mes: erro.message,
                };
                return mesError;
              });
            }

            return {
              batchIndex,
              success: true,
              errors: batchErrors,
              processedCount: batch.length,
            };
          } catch (batchError: any) {
            console.error(`Lỗi khi xử lý batch ${batchIndex + 1}:`, batchError);

            // Create errors for all records in this batch
            const batchErrors = batch.map((item, index) => ({
              unitKey: item.unitKey || `batch_${batchIndex}_${index}`,
              field: "cntrNo",
              mes:
                batchError.response?.data?.message ||
                batchError.message ||
                "Lỗi không xác định",
            }));

            return {
              batchIndex,
              success: false,
              errors: batchErrors,
              processedCount: batch.length,
            };
          }
        });

        // Wait for all batches to complete
        const batchResults = await Promise.all(batchPromises);

        // Aggregate results
        batchResults.forEach((result) => {
          dataMes = [...dataMes, ...result.errors];
        });

        const successfulBatches = batchResults.filter((r) => r.success).length;
        showInfo(
          `Đã hoàn thành ${successfulBatches}/${batches.length} batch(s) thành công`
        );

        const successCount = data.length - dataMes.length;
        if (successCount > 0) {
          showSuccess(
            `Đã import thành công ${successCount}/${data.length} records`
          );

          // Clear tracking state
          isActionRef.current = "action";
          setEditedRows([]);
          setDuplicateCusIDs([]);
          setChangedValues([]);
          store.dispatch(clearAllItemErrors());
          form.resetFields();

          // Refresh data
          fetchDataCus(currentPage, defaultPageSize, params, selectedShipKey);
        }

        if (dataMes.length > 0) {
          showWarning(`Có ${dataMes.length} records gặp lỗi khi import`);
        }
      } catch (error: any) {
        console.error("Lỗi tổng quát khi import:", error);
        showError(
          error.response?.data?.message ||
            error.message ||
            "Lỗi không xác định khi import dữ liệu"
        );
      } finally {
        setLoading(false);
      }

      return dataMes;
    },
    [
      selectedShipKey,
      currentPage,
      defaultPageSize,
      params,
      normalizeDataTypes,
      fetchDataCus,
      setEditedRows,
      setDuplicateCusIDs,
      setChangedValues,
      setLoading,
      form,
    ]
  );

  return {
    handleGenerateTemplate,
    handleImportData,
  };
};
