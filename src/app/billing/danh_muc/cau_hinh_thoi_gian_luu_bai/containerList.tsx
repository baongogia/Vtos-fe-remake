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
import { dtoThoiGianLuuBai } from "@/model/billing/thoiGianLuuBai";
import {
  createFreeDay,
  deleteFreeDay,
  getFreeDay,
  updateFreeDay,
} from "@/services/billing/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import type { SearchFilter } from "@/services/search";

interface Props {
  criteria?: {
    ptnrCode?: string;
    shipper?: string;
    isLocal?: string;
    applyDate?: string;
    expireDate?: string;
  };
  enabled?: boolean;
}

const ContainerList: React.FC<Props> = ({ criteria, enabled = true }) => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoThoiGianLuuBai[]>([]);
  const t = useTranslations("ThoiGianLuuBai");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoThoiGianLuuBai[]>([]);
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const [rowSelected, setRowSelected] = useState<number>(0);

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
  const fetchData = useCallback(
    async (
      shipper?: string,
      isLocal?: string,
      ptnrCode?: string,
      applyDate?: string,
      expireDate?: string
    ) => {
      try {
        const searchFilter: any = [];
        // Bỏ qua các giá trị "*" wildcard
        if (shipper && shipper !== "*")
          searchFilter.push({
            key: "shipper",
            type: FilterOperationType.IContains,
            value: shipper,
          });
        if (isLocal && isLocal !== "*")
          searchFilter.push({
            key: "isLocal",
            type: FilterOperationType.IContains,
            value: isLocal,
          });
        if (ptnrCode && ptnrCode !== "*")
          searchFilter.push({
            key: "ptnrCode",
            type: FilterOperationType.IContains,
            value: ptnrCode,
          });
        // DateTime field dùng Eq thay vì IContains
        if (applyDate)
          searchFilter.push({
            key: "applyDate",
            type: FilterOperationType.Eq,
            value: applyDate,
          });
        if (expireDate)
          searchFilter.push({
            key: "expireDate",
            type: FilterOperationType.Eq,
            value: expireDate,
          });

        const res = await getFreeDay(searchFilter);
        setRowData(res.data.data);
      } catch (error: any) {
        console.error("Error fetching data:", error);
        setRowData([]);
      }
    },
    []
  );

  const fetchDataCus = async () => {
    try {
      const res = await getFreeDay([] as SearchFilter[]);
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
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const validateRowData = useCallback(
    (data: dtoThoiGianLuuBai): boolean => {
      let isValid = true;
      const itemId = getItemId(data);
      const errorMessages: string[] = [];
      const requiredFields: Array<{
        field: keyof dtoThoiGianLuuBai;
        label: string;
      }> = [
        { field: "cntrClass", label: t("direction") },
        { field: "fe", label: t("fullEmpty") },
        { field: "cargoType", label: t("cargoType") },
        { field: "sDate", label: t("startDate") },
        { field: "eDate", label: t("endDate") },
        { field: "iFreeday", label: "iFreeday" },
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
        field: "cntrClass",
        headerClass: "header-with-asterisk",
        headerName: t("direction"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cntrClass", params);
        },
      },
      {
        field: "fe",
        headerClass: "header-with-asterisk",
        headerName: t("fullEmpty"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "fe", params);
        },
      },
      {
        field: "cargoType",
        headerClass: "header-with-asterisk",
        headerName: t("cargoType"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cargoType", params);
        },
      },
      {
        field: "sDate",
        headerClass: "header-with-asterisk",
        headerName: t("startDate"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "sDate", params);
        },
      },
      {
        field: "eDate",
        headerClass: "header-with-asterisk",
        headerName: t("endDate"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "eDate", params);
        },
      },
      {
        field: "iFreeday",
        headerClass: "header-with-asterisk",
        headerName: "numDays",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "iFreeday", params);
        },
      },
    ],
    [itemErrorCellStyle]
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

  // fetch when criteria changes
  useEffect(() => {
    if (!isClient) return;
    if (!enabled) {
      setRowData([]);
      return;
    }
    fetchData(
      criteria?.shipper,
      criteria?.isLocal,
      criteria?.ptnrCode,
      criteria?.applyDate,
      criteria?.expireDate
    );
  }, [isClient, enabled, JSON.stringify(criteria), fetchData]);

  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);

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

        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [event.node],
          });
        }
        return updatedRows;
      });
    },
    [mes]
  );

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
    () => {}
  );

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      const newRows = editedRows.filter(
        (row) => !row.id && row.unitKey !== undefined
      );

      try {
        let allRowsToValidate: dtoThoiGianLuuBai[] = [];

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
              ) as dtoThoiGianLuuBai;
              // Xóa unitKey trước khi gửi API
              delete filteredRow.unitKey;
              await createFreeDay(filteredRow);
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
                  await updateFreeDay(change.id, updatedData);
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
  }, [editedRows, mes, changedValues, validateRowData, rowData, criteria]);

  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: dtoThoiGianLuuBai[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            id: "",
            createdAt: "",
            updatedAt: "",
            ptnrCode: "",
            shipper: "",
            cargoType: "*",
            applyDate: "",
            isLocal: "*",
            expireDate: "",
            sDate: "",
            eDate: "",
            iFreeday: "",
            cntrClass: "",
            fe: "",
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
            await deleteFreeDay(data.id);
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
    <>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        onCellValueChanged={onCellValueChanged}
        onSelectionChanged={onSelectionChanged}
        onFillChanges={fillChangesHandler}
        gridRef={gridRef}
        maxRowsVisible={7}
        pagination={true}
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
  );
};

export default ContainerList;
