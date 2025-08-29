/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { useTranslations } from "next-intl";
import "@/app/globals.css";
import { ChangedValue } from "@/model/dtoUpdate";
import usePasteHandler from "../../../../utils/client/usePasteHandler";
import { useSelector } from "react-redux";
import {
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { store } from "@/lib/store";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import {
  addDesignSodobay,
  updateDesignSodobay,
  deleteDesignSodobay,
  getShipDesign,
} from "@/services/ship-planning/api";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { Button, Drawer } from "antd";
import { BayData } from "@/model/ship/ship-definition/shipInfo";
import { ImportExcel } from "@/utils/client/importExport/importUtils";
import { MesError } from "@/model/error";
import { generateExcelTemplate } from "@/utils/client/importExport/generateExcelTemplate";

interface BayDiagramDrawerProps {
  open: boolean;
  onClose: () => void;
  dataBay: BayData[];
  shipCD: string;
  onRefreshData?: () => void;
}

const BayDiagramDrawer: React.FC<BayDiagramDrawerProps> = ({
  open,
  onClose,
  dataBay,
  shipCD,
  onRefreshData,
}) => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<BayData[]>([]);
  const t = useTranslations("ShipDesign");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<BayData[]>([]);
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(1);
  const defaultPageSize = 20;
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [loading, setLoading] = useState(false);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

  useEffect(() => {
    setRowData((prevRowData) =>
      prevRowData.map((row) => {
        const itemId = getItemId(row);
        const errorMessages = collectErrorMessagesForItem(itemId);
        return {
          ...row,
          errorMessages: errorMessages,
        };
      })
    );
  }, [itemErrorsFromRedux, collectErrorMessagesForItem]);

  const fetchDataCus = useCallback(
    async (currentPage: number, pageSize: number) => {
      setLoading(true);
      let offset = currentPage - 1;
      if (offset <= 0) {
        offset = 0;
      } else {
        offset = (currentPage - 1) * pageSize;
      }
      try {
        const searchFilter: any[] = [];
        if (shipCD) {
          const response = await getShipDesign(shipCD, searchFilter);
          setRowData(response.data);
        } else {
          setRowData(dataBay);
        }
      } catch (error: any) {
        console.error("Error fetching data:", error);
        setRowData(dataBay);
        showError(mes("error.serverInfor"));
      } finally {
        setLoading(false);
      }
    },
    [shipCD, dataBay, mes]
  );
  useEffect(() => {
    fetchDataCus(currentPage, pageSize);
  }, [fetchDataCus, currentPage, pageSize]);
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const validateRowData = useCallback(
    (data: BayData): boolean => {
      let isValid = true;
      const itemId = getItemId(data);
      const errorMessages: string[] = [];
      const requiredFields: Array<{
        field: keyof BayData;
        label: string;
      }> = [
        { field: "bayAmount", label: t("bayAmount") },
        { field: "maxHoldTier", label: t("maxHoldTier") },
        { field: "hatchAmount", label: t("hatchAmount") },
      ];
      requiredFields.forEach(({ field, label }) => {
        if (
          !validateField(label, data[field], true, field, "string", itemId, mes)
        ) {
          isValid = false;
        }
      });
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
    [t]
  );
  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [itemErrorsFromRedux]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "bayAmount",
        headerClass: "header-with-asterisk",
        headerName: t("bayAmount"),
        editable: true,
        cellStyle: (params) => {
          if (duplicateCusIDs.includes(params.value)) {
            return { border: "1px solid red", backgroundColor: "#ffe6e6" };
          }
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "code", params);
        },
        valueSetter: (params) => {
          if (params.newValue) {
            params.data.bayAmount = params.newValue;
            return true;
          }
          return false;
        },
      },
      {
        field: "maxHoldTier",
        headerClass: "header-with-asterisk",
        headerName: t("maxHoldTier"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "nameGate", params);
        },
      },
      {
        field: "hatchAmount",
        headerClass: "header-with-asterisk",
        headerName: t("hatchAmount"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "nameYard", params);
        },
      },
    ],
    [t, itemErrorCellStyle, duplicateCusIDs]
  );

  useEffect(() => {
    // Apply custom CSS for tooltips
    const styleElement = document.createElement("style");
    styleElement.textContent = `
      .ag-tooltip {
        background-color: #ffeeee !important;
        color: #d32f2f !important;
        font-weight: bold !important;
        border: 1px solid #d32f2f !important;
        padding: 6px 10px !important;
      }
    `;
    document.head.appendChild(styleElement);

    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, [duplicateCusIDs]);

  useEffect(() => {
    store.dispatch(clearAllItemErrors());
    if (rowData.length > 0) {
      rowData.forEach((row) => {
        validateRowData(row);
      });
    }
  }, [t, mes]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới

  // Hàm chuyển đổi giá trị thành số cho các trường số
  const convertToNumber = useCallback((value: any, fieldName: string): any => {
    if (fieldName === "maxHoldTier" || fieldName === "hatchAmount") {
      if (value === null || value === undefined || value === "") {
        return 0;
      }
      const numValue = Number(value);
      return isNaN(numValue) ? 0 : numValue;
    }
    return value;
  }, []);

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { newValue } = event;
      const id = event.data.id;
      const itemId = getItemId(event.data);
      const fieldName: any = event.colDef.field;

      // Chuyển đổi giá trị thành số nếu cần
      const convertedValue = convertToNumber(newValue, fieldName);

      validateField(
        fieldName,
        convertedValue,
        true,
        fieldName,
        "string",
        itemId,
        mes
      );
      setChangedValues((prevChangedValues) => {
        if (!id) return prevChangedValues;
        const existingItemIndex = prevChangedValues.findIndex(
          (item) => item.id === id
        );
        if (existingItemIndex !== -1) {
          const updatedChangedValues = [...prevChangedValues];
          updatedChangedValues[existingItemIndex] = {
            ...updatedChangedValues[existingItemIndex],
            data: {
              ...updatedChangedValues[existingItemIndex].data,
              [fieldName]: convertedValue,
            },
          };
          return updatedChangedValues;
        } else {
          return [
            ...prevChangedValues,
            { id, data: { [fieldName]: convertedValue } },
          ];
        }
      });
      setEditedRows((prev) => {
        const updatedRows = prev.filter((row) => getItemId(row) !== itemId);
        updatedRows.push({ ...event.data, [fieldName]: convertedValue });
        // Detect duplicates by code across all rows
        const allCodes = rowData
          .map((row) => row.bayAmount)
          .filter((id) => id && id.trim() !== "");
        const duplicates = allCodes.filter(
          (id, index) => allCodes.indexOf(id) !== index
        );
        setDuplicateCusIDs(Array.from(new Set(duplicates)));
        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [event.node],
          });
        }
        return updatedRows;
      });
    },
    [rowData, convertToNumber]
  );
  // !! Step 7
  // Sử dụng hook để hỗ trợ dán dữ liệu
  usePasteHandler(
    () => rowData,
    (newData) => {
      // Chuyển đổi dữ liệu paste thành số cho các trường số
      const processedData = newData.map((item) => {
        const processedItem = { ...item };
        if (processedItem.maxHoldTier !== undefined) {
          processedItem.maxHoldTier = convertToNumber(
            processedItem.maxHoldTier,
            "maxHoldTier"
          );
        }
        if (processedItem.hatchAmount !== undefined) {
          processedItem.hatchAmount = convertToNumber(
            processedItem.hatchAmount,
            "hatchAmount"
          );
        }
        return processedItem;
      });

      setRowData(processedData);
      setEditedRows((prevEditedRows) => {
        const updatedEditedRows = [...prevEditedRows];

        processedData.forEach((newItem) => {
          const existingIndex = updatedEditedRows.findIndex(
            (editedItem) => getItemId(editedItem) === getItemId(newItem)
          );

          if (existingIndex !== -1) {
            updatedEditedRows[existingIndex] = {
              ...updatedEditedRows[existingIndex],
              ...newItem,
            };
          } else {
            updatedEditedRows.push(newItem);
          }
        });

        return updatedEditedRows;
      });
    },
    gridRef,
    (changes) => {
      setChangedValues((prevChangedValues) => {
        const updatedChanges = [...prevChangedValues];

        changes.forEach((newChange) => {
          if (!newChange.id) return;
          const existingIndex = updatedChanges.findIndex(
            (change) => change.id === newChange.id
          );

          // Chuyển đổi dữ liệu trong changes thành số
          const processedData = { ...newChange.data };
          if (processedData.maxHoldTier !== undefined) {
            processedData.maxHoldTier = convertToNumber(
              processedData.maxHoldTier,
              "maxHoldTier"
            );
          }
          if (processedData.hatchAmount !== undefined) {
            processedData.hatchAmount = convertToNumber(
              processedData.hatchAmount,
              "hatchAmount"
            );
          }

          if (existingIndex !== -1) {
            updatedChanges[existingIndex] = {
              ...updatedChanges[existingIndex],
              data: {
                ...updatedChanges[existingIndex].data,
                ...processedData,
              },
            };
          } else {
            updatedChanges.push({ ...newChange, data: processedData });
          }
        });

        return updatedChanges;
      });
    }
  );
  // !! Step 8
  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      if (duplicateCusIDs.length > 0) {
        showError(mes("error.duplicateIDs"));
        return;
      }
      const updatedRowIds = new Set<string>();
      const newRows = editedRows.filter(
        (row) => !row.id && row.unitKey !== undefined
      );

      const updatedRows = editedRows.filter((row) => {
        if (row.id) {
          updatedRowIds.add(row.id.toString());
          return true;
        }
        return false;
      });

      try {
        let allRowsToValidate: any[] = [];

        if (newRows.length > 0) {
          allRowsToValidate = [...allRowsToValidate, ...newRows];
        }

        if (updatedRows.length > 0) {
          allRowsToValidate = [...allRowsToValidate, ...updatedRows];
        }

        const invalidRows = allRowsToValidate.filter(
          (row) => !validateRowData(row)
        );

        if (invalidRows.length > 0) {
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some(
                (invalidRow) => getItemId(invalidRow) === getItemId(row)
              )
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );

          if (
            gridRef.current &&
            gridRef.current.api &&
            invalidRows.length > 0
          ) {
            const firstInvalidRowIndex = rowData.findIndex(
              (row) => getItemId(row) === getItemId(invalidRows[0])
            );
            if (firstInvalidRowIndex >= 0) {
              gridRef.current.api.ensureIndexVisible(
                firstInvalidRowIndex,
                "middle"
              );
            }
          }

          return;
        }

        // Xử lý thêm các hàng mới
        if (newRows.length > 0) {
          try {
            // Tạo mảng dữ liệu để gửi một lần
            const addDataArray = newRows.map((row) => ({
              unitKey: row.unitKey || "",
              bayAmount: row.bayAmount || "",
              maxHoldTier: convertToNumber(row.maxHoldTier, "maxHoldTier"),
              hatchAmount: convertToNumber(row.hatchAmount, "hatchAmount"),
            }));

            // Gọi API một lần với mảng dữ liệu
            await addDesignSodobay(shipCD, addDataArray);
            showSuccess(mes("success.rowsAdded", { count: newRows.length }));
          } catch (error: any) {
            console.error("❌ Error adding new rows:", error);
            throw error; // Re-throw để catch block bên ngoài xử lý
          }
        }

        // Xử lý cập nhật các hàng đã có
        if (changedValues.length > 0) {
          const updateDataArray = changedValues.map((row: any) => {
            // Tìm row data gốc để lấy bayHatchId
            const originalRow = rowData.find((r) => getItemId(r) === row.id);
            return {
              bayHatchId: originalRow?.id || row.id,
              bayAmount: row.data.bayAmount || originalRow?.bayAmount || "",
              maxHoldTier: convertToNumber(
                row.data.maxHoldTier || originalRow?.maxHoldTier,
                "maxHoldTier"
              ),
              hatchAmount: convertToNumber(
                row.data.hatchAmount || originalRow?.hatchAmount,
                "hatchAmount"
              ),
            };
          });

          await updateDesignSodobay(updateDataArray);
          showSuccess(
            mes("success.customersUpdated", { count: changedValues.length })
          );
        }

        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some(
              (editedRow) => getItemId(editedRow) === getItemId(row)
            )
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        setEditedRows([]);
        setDuplicateCusIDs([]);
        setChangedValues([]);
        // Refresh data after successful save
        await fetchDataCus(currentPage, pageSize);
        store.dispatch(clearAllItemErrors());

        // Refresh parent component data
        if (onRefreshData) {
          onRefreshData();
        }
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        showError(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      showInfo(mes("info.noChanges"));
    }
  }, [
    editedRows,
    mes,
    changedValues,
    duplicateCusIDs,
    validateRowData,
    rowData,
    currentPage,
    pageSize,
    convertToNumber,
  ]);
  // Handler for adding rows
  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: BayData[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`,
            bayAmount: "",
            maxHoldTier: 0,
            hatchAmount: 0,
          });
        }
        // Use unshift to add new rows to the top
        setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
        showSuccess(mes("success.rowsAdded", { count }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes]
  );

  // Xử lý khi nhấn Cancel trên Modal - Not needed anymore as this is handled by ActionButtons
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];

      try {
        const bayHatchIds = selectedData
          .filter((data) => data.id)
          .map((data) => data.id);

        if (bayHatchIds.length > 0) {
          const deleteData = { bayHatchIds };
          await deleteDesignSodobay(deleteData);
        } else {
          console.log("⚠️ No bayHatchIds to delete via API");
        }

        // Xóa tất cả dòng khỏi rowData (kể cả không có bayHatchId)
        for (const data of selectedData) {
          const index = remainingRows.findIndex(
            (row) => row.uniqueKey === data.uniqueKey
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }
        }
        setEditedRows((prevEditedRows) =>
          prevEditedRows.filter(
            (row) =>
              !selectedData.some((data) => row.uniqueKey === data.uniqueKey)
          )
        );
        setRowData(remainingRows);
        showSuccess(mes("success.rowsDeleted"));

        // Refresh data after delete
        await fetchDataCus(currentPage, pageSize);

        // Refresh bay data in parent component
        if (onRefreshData) {
          onRefreshData();
        }
      } catch (error: any) {
        showError(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes, onRefreshData]);

  const isActionRef = useRef("");
  const handleGenerateTemplate = () => {
    generateExcelTemplate(columnDefs, "sơ-đồ-bay-template", []);
  };

  const normalizeDataTypes = useCallback(
    (item: Partial<BayData>) => {
      // Danh sách các fields là string hoặc undefined
      const stringFields = ["bayAmount"];

      const normalizedData: Partial<BayData> = { ...item };
      stringFields.forEach((field) => {
        const value = item[field as keyof BayData];
        if (value === undefined || value === null || value === "") {
          normalizedData[field as keyof BayData] = undefined;
        } else {
          normalizedData[field as keyof BayData] = String(value) as any;
        }
      });

      // Chuyển đổi các trường số
      if (item.maxHoldTier !== undefined) {
        normalizedData.maxHoldTier = convertToNumber(
          item.maxHoldTier,
          "maxHoldTier"
        );
      }
      if (item.hatchAmount !== undefined) {
        normalizedData.hatchAmount = convertToNumber(
          item.hatchAmount,
          "hatchAmount"
        );
      }

      return normalizedData;
    },
    [convertToNumber]
  );

  const handleImportData = useCallback(
    async (data: Partial<BayData>[]) => {
      setLoading(true);
      let dataMes: MesError[] = [];
      const batchSize = 100;

      try {
        const dataWithShipKey = data.map((item) => ({
          ...normalizeDataTypes(item),
          unitKey: item.unitKey || `${Date.now()}_${Math.random()}`,
        }));

        // Chia dữ liệu thành các batch
        const batches = [];
        for (let i = 0; i < dataWithShipKey.length; i += batchSize) {
          batches.push(dataWithShipKey.slice(i, i + batchSize));
        }

        showInfo(`Đang trong quá trình lưu dữ liệu, vui lòng đợi ....`);

        // Xử lý tất cả batch song song
        const batchPromises = batches.map(async (batch, batchIndex) => {
          try {
            const res = await addDesignSodobay(shipCD, batch);
            let batchErrors: MesError[] = [];
            if (res.data.length > 0) {
              batchErrors = res.data.map((erro: any) => {
                const mesError = {
                  unitKey: erro.unitKey,
                  field: "bayAmount",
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
            // Tạo lỗi cho tất cả records trong batch này
            const batchErrors = batch.map((item, index) => ({
              unitKey: item.unitKey || `batch_${batchIndex}_${index}`,
              field: "bayAmount",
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

        // Chờ tất cả batch hoàn thành
        const batchResults = await Promise.all(batchPromises);

        // Tổng hợp kết quả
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
          isActionRef.current = "action";
          setEditedRows([]);
          setDuplicateCusIDs([]);
          setChangedValues([]);
          await fetchDataCus(currentPage, pageSize);
          store.dispatch(clearAllItemErrors());
          if (onRefreshData) {
            onRefreshData();
          }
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
      shipCD,
      currentPage,
      pageSize,
      onRefreshData,
      normalizeDataTypes,
      fetchDataCus,
    ]
  );

  const importExcelComponent = (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        minWidth: "120px",
      }}
    >
      <ImportExcel<BayData>
        columns={columnDefs}
        onImport={handleImportData}
        buttonText="Nhập Excel"
        existingData={rowData}
        uniqueFields={["bayAmount"]}
        foreignKeyMappings={[]}
      />
      <Button onClick={handleGenerateTemplate} style={{ width: "100%" }}>
        Tải mẫu Excel
      </Button>
    </div>
  );

  const handleQuicksearch = useCallback(
    (
      searchText: string | "",
      selectedFilterColumns: any[],
      filterValues: string | ""
    ) => {
      if (!searchText && !filterValues) {
        fetchDataCus(currentPage, pageSize);
        return;
      }
      fetchDataCus(currentPage, pageSize);
    },
    [currentPage, pageSize, fetchDataCus]
  );
  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <Drawer
      title="Sơ đồ bay"
      placement="right"
      open={open}
      onClose={onClose}
      maskClosable
      width={800}
      styles={{ body: { padding: 12 } }}
    >
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        onCellValueChanged={onCellValueChanged}
        onSelectionChanged={onSelectionChanged}
        gridRef={gridRef}
        maxRowsVisible={11.5}
        columnFlex={1}
        loading={loading}
        pagination={false}
        paginationPageSize={pageSize}
        onChangePage={(currentPage, pageSize) => {
          setCurrentPage(currentPage);
          setPageSize(pageSize);
        }}
        showExportExcel={true}
        exportFileName={`Sơ đồ bay-${shipCD}`}
        importComponent={importExcelComponent}
        showSearch={true}
        inputSearchProps={{
          id: "filter-text-box",
          placeholder: t("search"),
          onInput: onFilterTextBoxChanged,
        }}
        onQuicksearch={handleQuicksearch}
        showActionButtons={true}
        actionButtonsProps={{
          onSave: onSave,
          onDelete: deleteRow,
          onModalOk: handleModalOk,
          rowSelected,
          showAddRowsModal: true,
          modalInitialCount: 1,
        }}
      />
    </Drawer>
  );
};

export default BayDiagramDrawer;
