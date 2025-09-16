/* eslint-disable react-hooks/exhaustive-deps */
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
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import {
  addEdiConfig,
  deteleEdiConfig,
  updateEdiConfig,
} from "@/services/edi/api";

const SubmissionTable: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<any[]>([]);
  const t = useTranslations("EDISubmissionSetup");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(1);
  const defaultPageSize = 20;
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);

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

  const fetchDataCus = async () => {
    setLoading(true);
    try {
      // const res = await getEdiConfig();
      // const allData = res.data.data;
      const allData: any[] = [];
      setTotal(allData.length);
      setRowData(allData);
    } catch (error: any) {
      console.error("Error fetching data:", error);
      showError(mes("error.serverInfor"));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchDataCus();
  }, []);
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
    (data: any): boolean => {
      let isValid = true;
      const itemId = getItemId(data);
      const errorMessages: string[] = [];
      const requiredFields: Array<{
        field: keyof any;
        label: string;
      }> = [
        { field: "customerCode", label: t("customerCode") },
        { field: "description", label: t("description") },
        { field: "email", label: t("email") },
        { field: "ccMail", label: t("ccMail") },
        { field: "partnerType", label: t("partnerType") },
      ];
      requiredFields.forEach(({ field, label }) => {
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
        headerName: t("select"),
        field: "selected",
        // headerClass: "header-with-asterisk",
        editable: true,
        cellStyle: (params) => {
          if (duplicateCusIDs.includes(params.value)) {
            return { border: "1px solid red", backgroundColor: "#ffe6e6" };
          }
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "selected", params);
        },
        valueSetter: (params) => {
          if (params.newValue) {
            params.data.selected = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        headerName: t("customerCode"),
        field: "customerCode",
        headerClass: "header-with-asterisk",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "customerCode", params);
        },
      },
      {
        headerName: t("description"),
        field: "description",
        headerClass: "header-with-asterisk",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "description", params);
        },
      },
      {
        headerName: t("email"),
        field: "email",
        headerClass: "header-with-asterisk",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "email", params);
        },
      },
      {
        headerName: t("ccMail"),
        field: "ccMail",
        headerClass: "header-with-asterisk",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "ccMail", params);
        },
      },
      {
        headerName: t("partnerType"),
        field: "partnerType",
        headerClass: "header-with-asterisk",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "partnerType", params);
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

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { newValue } = event;
      const id = event.data.id;
      const itemId = getItemId(event.data);
      const fieldName: any = event.colDef.field;
      validateField(
        fieldName,
        newValue,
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
          .map((row) => row.code)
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
    [rowData]
  );
  // Sử dụng hook để hỗ trợ dán dữ liệu
  usePasteHandler(
    () => rowData,
    (newData) => {
      setRowData(newData);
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
    }
  );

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
          updatedRowIds.add(row.id);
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
          await Promise.all(
            newRows.map(async (row) => {
              // delete newRows.unitKey;
              await addEdiConfig(row);
            })
          );
          showSuccess(mes("success.rowsAdded", { count: newRows.length }));
        }

        // Xử lý cập nhật các hàng đã có
        if (changedValues.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
              };
              await updateEdiConfig(row.id, updateData);
            })
          );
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
        fetchDataCus();
        store.dispatch(clearAllItemErrors());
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
  ]);
  // Handler for adding rows
  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: any[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`,
            code: "",
            nameGate: "",
            nameYard: "",
            nameQuay: "",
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
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            await deteleEdiConfig(data.id);
            fetchDataCus();
          }
          // Dù có id hay không, cũng xóa dòng khỏi rowData
          const index = remainingRows.findIndex(
            (row) => row.customerCode === data.customerCode
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }
        }
        setEditedRows((prevEditedRows) =>
          prevEditedRows.filter(
            (row) => !selectedData.some((data) => row.unitKey === data.unitKey)
          )
        );
        setRowData(remainingRows);
        showSuccess(mes("success.rowsDeleted"));
      } catch (error: any) {
        showError(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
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
      total={total}
      showExportExcel={false}
      paginationPageSize={pageSize}
      onChangePage={(currentPage, pageSize) => {
        setCurrentPage(currentPage);
        setPageSize(pageSize);
      }}
      showSearch={false}
      showActionButtons={true}
      actionButtonsProps={{
        onSave: onSave,
        onDelete: deleteRow,
        onModalOk: handleModalOk,
        onQuery: () => {
          fetchDataCus();
        },
        rowSelected,
        showAddRowsModal: true,
        modalInitialCount: 1,
        haveQuery: true,
      }}
    />
  );
};

export default SubmissionTable;
