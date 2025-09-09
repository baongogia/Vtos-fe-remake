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
import { dtoTariffCode } from "@/model/billing/BieuCuoc";
import {
  deleteTariffCode,
  getTariffCodes,
  createTariffCode,
  updateTariffCode,
  getUnitCodes,
} from "@/services/billing/apti";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";

const MaBieuCuocPage: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoTariffCode[]>([]);
  const t = useTranslations("RateCode");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [unitCodeOptions, setUnitCodeOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [rowData, setRowData] = useState<dtoTariffCode[]>([]);
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(1);
  const defaultPageSize = 20;
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [duplicateTariffCode, setDuplicateTariffCode] = useState<string[]>([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);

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
  const fetchDataCus = async (
    currentPage: number,
    pageSize: number,
    param?: string
  ) => {
    setLoading(true);
    try {
      const res = await getTariffCodes();
      let filteredData = res.data.data || [];

      if (param) {
        const searchTerm = param.toLowerCase();
        filteredData = filteredData.filter(
          (item: dtoTariffCode) =>
            item.tariffCode.toLowerCase().includes(searchTerm) ||
            item.tariffName.toLowerCase().includes(searchTerm) ||
            item.unitCode.toLowerCase().includes(searchTerm) ||
            item.revenueAcc.toLowerCase().includes(searchTerm) ||
            item.maDvAcc.toLowerCase().includes(searchTerm)
        );
      }

      setTotal(filteredData.length);
      setRowData(filteredData);
    } catch (error: any) {
      console.error("Error fetching data:", error);
      showError(mes("error.serverInfor"));
    } finally {
      setLoading(false);
    }
  };

  // Fetch data from API
  const fetchAllOptions = useCallback(async () => {
    try {
      const unitCode = await getUnitCodes();
      const unitCodes =
        unitCode.data?.data?.map((item: any) => ({
          label: item.unitCode,
          value: item.unitCode,
        })) ?? [];
      setUnitCodeOptions(unitCodes);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  useEffect(() => {
    fetchDataCus(currentPage, pageSize);
  }, [currentPage, pageSize]);

  useEffect(() => {
    fetchAllOptions();
  }, [fetchAllOptions]);

  const onSelectionChanged = useCallback(() => {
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
    (data: dtoTariffCode): boolean => {
      let isValid = true;
      const itemId = getItemId(data);
      const errorMessages: string[] = [];
      const requiredFields: Array<{
        field: keyof dtoTariffCode;
        label: string;
      }> = [
        { field: "tariffCode", label: t("maBieuCuoc") },
        { field: "tariffName", label: t("dienGiai") },
        { field: "unitCode", label: t("donViHoaDon") },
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
        field: "tariffCode",
        headerClass: "header-with-asterisk",
        headerName: t("maBieuCuoc"),
        editable: true,
        cellStyle: (params) => {
          if (duplicateTariffCode.includes(params.value)) {
            return { border: "1px solid red", backgroundColor: "#ffe6e6" };
          }
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "tariffCode", params);
        },
        valueSetter: (params) => {
          if (params.newValue) {
            params.data.tariffCode = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        field: "tariffName",
        headerClass: "header-with-asterisk",
        headerName: t("dienGiai"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "tariffName", params);
        },
      },
      {
        field: "unitCode",
        headerClass: "header-with-asterisk",
        headerName: t("donViHoaDon"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: unitCodeOptions,
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "unitCode", params);
        },
      },
      {
        field: "revenueAcc",
        headerName: t("tkDoanhThu"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "revenueAcc", params);
        },
      },
      {
        field: "maDvAcc",
        headerName: t("mappingHTKT"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "maDvAcc", params);
        },
      },
      {
        field: "vatChk",
        headerName: t("vat"),
        editable: true,
        cellRenderer: "agCheckboxCellRenderer",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "vatChk", params);
        },
      },
      {
        field: "isDiscount",
        headerName: t("giamGia"),
        editable: true,
        cellRenderer: "agCheckboxCellRenderer",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "isDiscount", params);
        },
      },
    ],
    [t, itemErrorCellStyle, unitCodeOptions, duplicateTariffCode]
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
  }, [duplicateTariffCode, rowData, editedRows, changedValues]);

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

        const allTariffCodes = rowData
          .map((row) => row.tariffCode)
          .filter((id) => id && id.trim() !== "");
        const duplicates = allTariffCodes.filter(
          (id, index) => allTariffCodes.indexOf(id) !== index
        );

        // Update duplicateTariffCode with only duplicate IDs
        setDuplicateTariffCode(Array.from(new Set(duplicates)));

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
      if (duplicateTariffCode.length > 0) {
        showError(mes("error.duplicateIDs"));
        return;
      }

      const newRows = editedRows.filter(
        (row) => !row.id && row.unitKey !== undefined
      );

      try {
        let allRowsToValidate: dtoTariffCode[] = [];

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
              ) as dtoTariffCode;
              // Xóa unitKey trước khi gửi API
              delete filteredRow.unitKey;
              await createTariffCode(filteredRow);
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
                  await updateTariffCode(change.id, updatedData);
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
        setChangedValues([]);
        setDuplicateTariffCode([]);
        store.dispatch(clearAllItemErrors());
        fetchDataCus(currentPage, pageSize);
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
    duplicateTariffCode,
  ]);

  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: dtoTariffCode[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            id: "",
            createdAt: "",
            updatedAt: "",
            tariffCode: "",
            tariffName: "",
            terminalCode: "",
            unitCode: "",
            revenueAcc: "",
            maDvAcc: "",
            vatChk: false,
            isDiscount: false,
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
            await deleteTariffCode(data.id);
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
              loading={loading}
              pagination={true}
              total={total}
              paginationPageSize={pageSize}
              onChangePage={(currentPage, pageSize) => {
                setCurrentPage(currentPage);
                setPageSize(pageSize);
              }}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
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

export default MaBieuCuocPage;
