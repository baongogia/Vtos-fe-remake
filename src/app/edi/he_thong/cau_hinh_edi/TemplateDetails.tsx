/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { store } from "@/lib/store";
import {
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { getEdiSystemConfig, updateEdiSystemConfig } from "@/services/edi/api";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import usePasteHandler from "@/utils/client/usePasteHandler";
import { validateField } from "@/utils/client/validateTable/validateField ";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useSelector } from "react-redux";

interface TableDetail {
  key: string;
  unitKey: string;
  id: string;
  rowName: string;
  rowType: string;
  orderNo: number;
  valueExpress: string;
}

type TemplateDetailsProps = {
  initialRows?: Array<{
    key: string;
    unitKey: string;
    id: string;
    rowName: string;
    rowType: string;
    orderNo: number;
    valueExpress: string;
  }>;
  enableSelfFetch?: boolean; // when false, never auto-fetch; use provided rows only
  templateId?: string;
  templateName?: string;
  messageType?: string;
  queryContent?: string;
  onQueryContentChange?: (content: string) => void;
  onDataChanged?: () => void; // Callback to refresh parent data
};

const TemplateDetails = forwardRef<any, TemplateDetailsProps>(
  function TemplateDetails(
    {
      initialRows = [],
      enableSelfFetch = true,
      templateId,
      templateName,
      messageType,
      queryContent,
      onDataChanged,
    }: TemplateDetailsProps,
    ref
  ) {
    const t = useTranslations("EDIConfig");
    const mes = useTranslations("HandleNotion");
    const gridRef = useRef<AgGridReact>(null);
    const initialQueryContentRef = useRef<string>(queryContent || "");
    const [isClient, setIsClient] = useState(false);
    const [editedRows, setEditedRows] = useState<TableDetail[]>([]);
    const [rowData, setRowData] = useState<TableDetail[]>([]);
    const [rowSelected, setRowSelected] = useState<number>(0);
    const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
    const itemErrorsFromRedux = useSelector(selectAllItemErrors);
    const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
    const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
    const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);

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

    const fetchData = async () => {
      try {
        const res = await getEdiSystemConfig();
        if (res.data && res.data.data) {
          const allData = res.data.data;
          setRowData(allData);
          // Only track rows that are actually edited
          setEditedRows([]);
        } else {
          console.error("API response is missing data:", res);
        }
      } catch (error: any) {
        showError(error.response?.data || error.message);
      }
    };

    const onSelectionChanged = useCallback(() => {
      const selectedNodes = gridRef.current?.api.getSelectedNodes();
      setRowSelected(selectedNodes ? selectedNodes.length : 0);
      console.log({ selectedNodes });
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
      (data: TableDetail): boolean => {
        let isValid = true;
        const itemId = getItemId(data);
        const errorMessages: string[] = [];
        const requiredFields: Array<{
          field: keyof TableDetail;
          label: string;
        }> = [
          { field: "rowName", label: t("rowname") },
          { field: "rowType", label: t("rowType") },
          { field: "orderNo", label: t("orderNo") },
          { field: "valueExpress", label: t("valueExpress") },
        ];
        requiredFields.forEach(({ field, label }) => {
          if (field === "orderNo") {
            // Special validation for orderNo - must be >= 0
            if (
              !validateField(
                label,
                data[field],
                true,
                field as string,
                "number",
                itemId,
                mes,
                "minimumValue",
                0
              )
            ) {
              isValid = false;
            }
          } else {
            if (
              !validateField(
                label,
                data[field],
                true,
                field as string,
                "string",
                itemId,
                mes
              )
            ) {
              isValid = false;
            }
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
      [t, mes]
    );

    useEffect(() => {
      if (gridRef.current && gridRef.current.api) {
        gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
      }
    }, [itemErrorsFromRedux]);

    useEffect(() => {
      if (!enableSelfFetch) {
        setRowData((initialRows as any) || []);
        // Do not mark initial rows as edited
        setEditedRows([]);
        initialQueryContentRef.current = queryContent || "";
        return;
      }
      if (initialRows && initialRows.length > 0) {
        setRowData(initialRows as any);
        // Start with no edited rows; edits will populate this list
        setEditedRows([]);
        initialQueryContentRef.current = queryContent || "";
      } else {
        fetchData();
      }
    }, [initialRows, enableSelfFetch]);

    // Reset mốc so sánh câu truy vấn khi đổi template
    useEffect(() => {
      initialQueryContentRef.current = queryContent || "";
    }, [templateId]);

    const columnDefs = [
      {
        field: "rowName",
        sortable: true,
        filter: true,
        headerClass: "header-with-asterisk",
        headerName: t("rowName"),
        editable: true,
        cellStyle: (params: any) => {
          if (duplicateCusIDs.includes(params.value)) {
            return { border: "1px solid red", backgroundColor: "#ffe6e6" };
          }
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "rowName", params);
        },
      },
      {
        field: "rowType",
        sortable: true,
        filter: true,
        headerClass: "header-with-asterisk",
        headerName: t("rowType"),
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: ["H", "B", "F"],
        },
        editable: true,
        cellStyle: (params: any) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "rowType", params);
        },
      },
      {
        field: "orderNo",
        sortable: true,
        filter: true,
        headerClass: "header-with-asterisk",
        headerName: t("orderNo"),
        editable: true,
        valueParser: (params: any) => {
          const value = params.newValue;
          if (value === null || value === undefined || value === "") {
            return 0;
          }
          const numValue = parseFloat(value);
          return isNaN(numValue) ? 0 : numValue;
        },
        cellStyle: (params: any) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "orderNo", params);
        },
      },
      {
        field: "valueExpress",
        sortable: true,
        filter: true,
        headerClass: "header-with-asterisk",
        headerName: t("valueExpress"),
        editable: true,
        cellStyle: (params: any) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "valueExpress", params);
        },
      },
    ];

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

    const onCellValueChanged = useCallback(
      (event: CellValueChangedEvent) => {
        const { newValue } = event;
        const id = event.data.id;
        const itemId = getItemId(event.data);
        const fieldName: any = event.colDef.field;

        // Special validation for orderNo field
        if (fieldName === "orderNo") {
          validateField(
            fieldName,
            newValue,
            true,
            fieldName,
            "number",
            itemId,
            mes,
            "minimumValue",
            0
          );
        } else {
          validateField(
            fieldName,
            newValue,
            true,
            fieldName,
            "string",
            itemId,
            mes
          );
        }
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
                [fieldName]: newValue,
              },
            };
            return updatedChangedValues;
          } else {
            return [
              ...prevChangedValues,
              { id, data: { [fieldName]: newValue } },
            ];
          }
        });
        setEditedRows((prev) => {
          const updatedRows = prev.filter((row) => getItemId(row) !== itemId);
          updatedRows.push({ ...event.data, [fieldName]: newValue });
          // Detect duplicates by code across all rows
          const allCodes = rowData
            .map((row) => row.rowName)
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
        // Keep rowData in sync so edited values persist when selection changes
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            getItemId(row) === itemId ? { ...row, [fieldName]: newValue } : row
          )
        );
      },
      [rowData]
    );

    // Tạo fillChangesHandler để xử lý fill operations
    const fillChangesHandler = useCallback(
      (changes: { id: string; data: Record<string, any> }[]) => {
        setChangedValues((prevChangedValues) => {
          const updatedChanges = [...prevChangedValues];

          changes.forEach((newChange) => {
            if (!newChange.id) return;
            const existingIndex = updatedChanges.findIndex(
              (change) => change.id === newChange.id
            );

            if (existingIndex !== -1) {
              updatedChanges[existingIndex] = {
                ...updatedChanges[existingIndex],
                data: {
                  ...updatedChanges[existingIndex].data,
                  ...newChange.data,
                },
              };
            } else {
              updatedChanges.push(newChange);
            }
          });

          return updatedChanges;
        });

        // Cập nhật editedRows để đánh dấu các row đã được chỉnh sửa
        setEditedRows((prevEditedRows) => {
          const updatedEditedRows = [...prevEditedRows];

          changes.forEach((change) => {
            if (!change.id) return;

            // Tìm row trong rowData
            const rowDataItem = rowData.find(
              (row) => getItemId(row) === change.id
            );
            if (rowDataItem) {
              const existingIndex = updatedEditedRows.findIndex(
                (editedRow) => getItemId(editedRow) === change.id
              );

              if (existingIndex !== -1) {
                // Cập nhật row đã tồn tại
                updatedEditedRows[existingIndex] = {
                  ...updatedEditedRows[existingIndex],
                  ...change.data,
                };
              } else {
                // Thêm row mới vào editedRows
                updatedEditedRows.push({
                  ...rowDataItem,
                  ...change.data,
                });
              }
            }
          });

          return updatedEditedRows;
        });
      },
      [rowData]
    );

    usePasteHandler(
      () => rowData,
      (newData) => {
        setRowData(newData);
        // Only add rows that have been modified to editedRows
        setEditedRows((prevEditedRows) => {
          const updatedEditedRows = [...prevEditedRows];

          newData.forEach((newItem) => {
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

            if (existingIndex !== -1) {
              updatedChanges[existingIndex] = {
                ...updatedChanges[existingIndex],
                data: {
                  ...updatedChanges[existingIndex].data,
                  ...newChange.data,
                },
              };
            } else {
              updatedChanges.push(newChange);
            }
          });

          return updatedChanges;
        });

        // Cập nhật editedRows để đánh dấu các row đã được chỉnh sửa
        setEditedRows((prevEditedRows) => {
          const updatedEditedRows = [...prevEditedRows];

          changes.forEach((change) => {
            if (!change.id) return;

            // Tìm row trong rowData
            const rowDataItem = rowData.find(
              (row) => getItemId(row) === change.id
            );
            if (rowDataItem) {
              const existingIndex = updatedEditedRows.findIndex(
                (editedRow) => getItemId(editedRow) === change.id
              );

              if (existingIndex !== -1) {
                // Cập nhật row đã tồn tại
                updatedEditedRows[existingIndex] = {
                  ...updatedEditedRows[existingIndex],
                  ...change.data,
                };
              } else {
                // Thêm row mới vào editedRows
                updatedEditedRows.push({
                  ...rowDataItem,
                  ...change.data,
                });
              }
            }
          });

          return updatedEditedRows;
        });
      },
      fillChangesHandler // Truyền fillChangesHandler làm onFillChanges
    );

    const onSave = useCallback(async () => {
      const queryChanged =
        (queryContent || "") !== initialQueryContentRef.current;
      const tableChanged = editedRows.length > 0;

      if (tableChanged || queryChanged) {
        if (!templateId) {
          showError(t("selectTemplateFirst"));
          return;
        }
        if (tableChanged && duplicateCusIDs.length > 0) {
          showError(t("duplicateIDs"));
          return;
        }
        const updatedRowIds = new Set<string>();
        const newRows = editedRows.filter(
          (row) => !row.id && row.unitKey !== undefined
        );

        const updatedRows = editedRows.filter((row) => {
          if (row.id) {
            updatedRowIds.add(row.id);
            return true;
          }
          return false;
        });

        try {
          let allRowsToValidate: any[] = [];

          if (tableChanged && newRows.length > 0) {
            allRowsToValidate = [...allRowsToValidate, ...newRows];
          }

          if (tableChanged && updatedRows.length > 0) {
            allRowsToValidate = [...allRowsToValidate, ...updatedRows];
          }

          const invalidRows = tableChanged
            ? allRowsToValidate.filter((row) => !validateRowData(row))
            : [];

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

          // Get the latest queryContent from parent
          const currentQueryContent = queryContent || "";

          // Tạo payload bao gồm TẤT CẢ dữ liệu hiện tại trong bảng
          const allPayloadDtls = rowData.map((row) => {
            // Tìm dữ liệu đã thay đổi cho row này
            const changedData = changedValues.find((cv) => cv.id === row.id);
            const mergedData = changedData
              ? { ...row, ...changedData.data }
              : row;

            const detail: any = {
              rowName: mergedData.rowName || "",
              rowType: mergedData.rowType || "",
              orderNo: mergedData.orderNo || 0,
              valueExpress: mergedData.valueExpress || "",
            };

            // Chỉ truyền ediTemplateDtlId cho các dòng đã tồn tại (có id)
            if (row.id) {
              detail.ediTemplateDtlId = Number(row.id);
            }

            return detail;
          });

          // Gọi API update với toàn bộ dữ liệu (kể cả khi không có dòng chi tiết)
          const payload = {
            ediTemplateId: templateId ? Number(templateId) : 0,
            unitKey: `${Date.now()}_${Math.random()}`,
            templateName: templateName || "",
            messageType: messageType || "",
            queryContent: currentQueryContent,
            ediTemplateDtls: allPayloadDtls,
          } as any;

          await updateEdiSystemConfig(payload);

          // Thông báo theo thay đổi
          if (queryChanged) {
            // Ưu tiên key i18n nếu có, fallback tiếng Việt
            try {
              showSuccess(t("queryUpdated"));
            } catch {
              showSuccess("Đã cập nhật câu truy vấn");
            }
          }
          if (tableChanged) {
            const newCount = newRows.length;
            const updateCount = changedValues.length;
            if (newCount > 0 && updateCount > 0) {
              showSuccess(t("rowsAddedAndUpdated", { newCount, updateCount }));
            } else if (newCount > 0) {
              showSuccess(t("rowsAdded", { count: newCount }));
            } else {
              showSuccess(t("customersUpdated", { count: updateCount }));
            }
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
          // Reset mốc câu truy vấn
          initialQueryContentRef.current = queryContent || "";
          // Notify parent to refresh data
          if (onDataChanged) {
            onDataChanged();
          }
          store.dispatch(clearAllItemErrors());
        } catch (error: any) {
          const errorMessage =
            error.response?.data?.message || error.message || "Unknown error";
          showError(t("processingRows", { error: errorMessage }));
        }
      }
    }, [
      editedRows,
      t,
      changedValues,
      duplicateCusIDs,
      validateRowData,
      rowData,
      queryContent,
      templateId,
      templateName,
      messageType,
    ]);

    useImperativeHandle(ref, () => ({
      save: () => {
        // Trigger the same save logic used by action buttons
        onSave();
      },
    }));
    useEffect(() => {
      if (gridRef.current) {
        gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
      }
    }, [t]);

    useEffect(() => {
      setIsClient(true); // Xác định client-side rendering
    }, []);

    // Xử lý khi nhấn OK trên Modal
    const handleModalOk = useCallback(
      (newRowsCount: number) => {
        if (newRowsCount > 0) {
          const newRows: any[] = [];

          for (let i = 0; i < newRowsCount; i++) {
            newRows.push({
              unitKey: `${Date.now()}_${i}`,
              rowName: "",
              rowType: "",
              orderNo: 0,
              valueExpress: "",
            });
          }

          setRowData((prev) => [...newRows, ...prev]); // Thêm lên đầu danh sách
          showSuccess(t("rowsAdded", { count: newRowsCount }));
        } else {
          showError(t("invalidRowCount"));
        }
      },
      [t]
    );

    // Xóa các dòng được chọn
    const deleteRow = useCallback(async () => {
      const selectedNodes = gridRef.current?.api.getSelectedNodes();

      if (!selectedNodes || selectedNodes.length === 0) {
        showWarning(t("noRowsSelected"));
        return;
      }

      if (!templateId) {
        showError(t("selectTemplateFirst"));
        return;
      }

      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.some((sel) => getItemId(sel) === getItemId(row))
      );

      try {
        // Build payload from ALL rows, marking deleted ones with isDelete: true
        const allPayloadDtls = rowData.map((row) => {
          const changedData = changedValues.find((cv) => cv.id === row.id);
          const mergedData = changedData
            ? { ...row, ...changedData.data }
            : row;

          // Check if this row is being deleted
          const isBeingDeleted = selectedData.some(
            (sel) => getItemId(sel) === getItemId(row)
          );

          const detail: any = {
            rowName: mergedData.rowName || "",
            rowType: mergedData.rowType || "",
            orderNo: mergedData.orderNo || 0,
            valueExpress: mergedData.valueExpress || "",
          };

          if (row.id) {
            detail.ediTemplateDtlId = Number(row.id);
          }

          if (isBeingDeleted) {
            detail.isDeleted = true;
          }

          return detail;
        });

        const payload = {
          ediTemplateId: Number(templateId),
          unitKey: `${Date.now()}_${Math.random()}`,
          templateName: templateName || "",
          messageType: messageType || "",
          queryContent: queryContent || "",
          ediTemplateDtls: allPayloadDtls,
        } as any;

        await updateEdiSystemConfig(payload);

        setEditedRows((prevEditedRows) =>
          prevEditedRows.filter(
            (row) =>
              !selectedData.some((data) => getItemId(row) === getItemId(data))
          )
        );
        setRowData(remainingRows);
        setDuplicateCusIDs([]);
        showSuccess(t("rowsDeleted"));
        if (onDataChanged) onDataChanged();
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || error.message;
        showError(t("deletingRows", { error: errorMessage }));
      }
    }, [
      rowData,
      changedValues,
      templateId,
      templateName,
      messageType,
      queryContent,
      t,
      onDataChanged,
    ]);

    const onFilterTextBoxChanged = useCallback(() => {
      gridRef.current!.api.setGridOption(
        "quickFilterText",
        (document.getElementById("filter-text-box-details") as HTMLInputElement)
          .value
      );
    }, []);

    if (!isClient) {
      return null;
    }

    return (
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        onCellValueChanged={onCellValueChanged}
        onSelectionChanged={onSelectionChanged}
        onFillChanges={fillChangesHandler}
        gridRef={gridRef}
        maxRowsVisible={14.35}
        columnFlex={1}
        showActionButtons={true}
        showSearch={true}
        inputSearchProps={{
          id: "filter-text-box-details",
          placeholder: t("search"),
          onInput: onFilterTextBoxChanged,
        }}
        showExportExcel={false}
        actionButtonsProps={{
          onSave: onSave,
          onDelete: deleteRow,
          onModalOk: handleModalOk,
          rowSelected,
          showAddRowsModal: true,
          modalInitialCount: 1,
        }}
      />
    );
  }
);

export default TemplateDetails;
