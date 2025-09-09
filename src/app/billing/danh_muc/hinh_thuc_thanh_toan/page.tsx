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
import LayoutContent from "@/components/layoutContent";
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
import { dtoPayment } from "@/model/billing/paymentMethod";
import {
  deletePayment,
  getPayment,
  createPayment,
  updatePayment,
} from "@/services/billing/apti";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";

const PaymentMethod: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoPayment[]>([]);
  const t = useTranslations("PaymentMethod");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoPayment[]>([]);
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [duplicateAccountCodes, setDuplicateAccountCodes] = useState<string[]>(
    []
  );
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);

  const hinhThucThanhToan = [
    { value: "C", label: t("thuSau") },
    { value: "M", label: t("thuNgay") },
  ];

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

  // Fetch data from API
  const fetchDataCus = async () => {
    try {
      const res = await getPayment();
      const allData = res.data.data;
      setRowData(allData);
    } catch (error: any) {
      console.error("Error fetching data:", error);
      showError(mes("error.serverInfor"));
    }
  };

  const onSelectionChanged = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  useEffect(() => {
    fetchDataCus();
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
    (data: dtoPayment): boolean => {
      let isValid = true;
      const itemId = getItemId(data);
      const errorMessages: string[] = [];
      const requiredFields: Array<{
        field: keyof dtoPayment;
        label: string;
      }> = [
        { field: "accountCode", label: t("accountCode") },
        { field: "accountType", label: t("accountType") },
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
    [t, mes]
  );

  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader();
    }
  }, [itemErrorsFromRedux]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "accountCode",
        headerClass: "header-with-asterisk",
        headerName: t("accountCode"),
        editable: true,
        cellStyle: (params) => {
          if (duplicateAccountCodes.includes(params.value)) {
            return { border: "1px solid red", backgroundColor: "#ffe6e6" };
          }
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "accountCode", params);
        },
      },
      {
        field: "accountNo",
        headerName: t("accountNo"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "accountNo", params);
        },
      },
      {
        field: "accountName",
        headerName: t("accountName"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "accountName", params);
        },
      },
      {
        field: "accountType",
        headerName: t("accountType"),
        headerClass: "header-with-asterisk",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          // values: ["THU SAU", "THU NGAY"],
          values: hinhThucThanhToan,
        },
        valueFormatter: (params: any) => {
          const found = hinhThucThanhToan.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "accountType", params);
        },
      },
    ],
    [t, itemErrorCellStyle, duplicateAccountCodes]
  );

  useEffect(() => {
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
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, [duplicateAccountCodes, rowData, editedRows, changedValues]);

  useEffect(() => {
    store.dispatch(clearAllItemErrors());
    if (rowData.length > 0) {
      rowData.forEach((row) => {
        validateRowData(row);
      });
    }
  }, [t, mes, validateRowData]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      fetchDataCus();
    }
  }, [isClient]);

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

        const allAccountCodes = rowData
          .map((row) => row.accountCode)
          .filter((id) => id && id.trim() !== "");
        const duplicates = allAccountCodes.filter(
          (id, index) => allAccountCodes.indexOf(id) !== index
        );

        // Update duplicateAccountCodes with only duplicate IDs
        setDuplicateAccountCodes(Array.from(new Set(duplicates)));

        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [event.node],
          });
        }
        return updatedRows;
      });
    },
    [mes, rowData]
  );

  // Paste handler
  const { handleFillChanges: fillChangesHandler } = usePasteHandler(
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
      if (duplicateAccountCodes.length > 0) {
        showError(mes("error.duplicateIDs"));
        return;
      }
      const newRows = editedRows.filter(
        (row) => !row.id && row.unitKey !== undefined
      );

      try {
        let allRowsToValidate: dtoPayment[] = [];

        if (newRows.length > 0) {
          allRowsToValidate = [...allRowsToValidate, ...newRows];
        }

        if (changedValues.length > 0) {
          const updatedRows = editedRows.filter((row) =>
            changedValues.some((change) => change.id === row.id)
          );
          allRowsToValidate = [...allRowsToValidate, ...updatedRows];
        }

        const invalidRows = allRowsToValidate.filter(
          (row) => !validateRowData(row)
        );

        if (invalidRows.length > 0) {
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some(
                (invalidRow) =>
                  (invalidRow.unitKey && invalidRow.unitKey === row.unitKey) ||
                  (invalidRow.id && invalidRow.id === row.id)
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

        if (newRows.length > 0) {
          const newEntries = await Promise.all(
            newRows.map(async (row) => {
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(
                  ([, value]) => value !== null && value !== ""
                )
              ) as dtoPayment;
              // Xóa unitKey trước khi gửi API
              delete filteredRow.unitKey;
              await createPayment(filteredRow);
            })
          );

          showSuccess(mes("success.rowsAdded", { count: newEntries.length }));
        }

        if (changedValues.length > 0) {
          await Promise.all(
            changedValues.map(async (change) => {
              if (change.id && change.data) {
                const rowToUpdate = editedRows.find(
                  (row) => row.id === change.id
                );
                if (rowToUpdate) {
                  const updatedData = { ...rowToUpdate, ...change.data };
                  await updatePayment(change.id, updatedData);
                }
              }
            })
          );
          showSuccess(
            mes("success.customersUpdated", { count: changedValues.length })
          );
        }

        setRowData((prevRowData) =>
          prevRowData.map((row) => {
            const isEdited = editedRows.some(
              (editedRow) => getItemId(editedRow) === getItemId(row)
            );
            return isEdited ? { ...row, isError: false, isSaved: true } : row;
          })
        );

        setEditedRows([]);
        setDuplicateAccountCodes([]);
        setChangedValues([]);
        store.dispatch(clearAllItemErrors());
        fetchDataCus();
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
    validateRowData,
    rowData,
    duplicateAccountCodes,
  ]);

  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: dtoPayment[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            id: "",
            createdAt: "",
            updatedAt: "",
            accountCode: "",
            accountNo: "",
            accountName: "",
            accountType: "",
            unitKey: `${Date.now()}_${i}`,
          });
        }
        setRowData((prev) => [...newRows, ...prev]);
        setEditedRows((prev) => [...newRows, ...prev]);
        showSuccess(mes("success.rowsAdded", { count }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes]
  );

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            await deletePayment(data.id);
          }
          const index = remainingRows.findIndex((row) => row.id === data.id);
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }
        }
        setEditedRows((prevEditedRows) =>
          prevEditedRows.filter(
            (row) => !selectedData.some((data) => row.id === data.id)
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

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              onFillChanges={fillChangesHandler}
              gridRef={gridRef}
              maxRowsVisible={11.5}
              columnFlex={1}
              pagination={false}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: mes("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showSearch={true}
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
          </>
        }
      />
    </div>
  );
};

export default PaymentMethod;
