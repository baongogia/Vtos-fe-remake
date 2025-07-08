/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { store } from "@/lib/store";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import { clearAllItemErrors, selectAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { maxWeight } from "@/model/ship/ship-definition/maxWeight";
import {
  addWeightMax,
  deleteWeightMax,
  getWeightMax,
  updateWeightMax,
} from "@/services/ship-planning/api";
import usePasteHandler from "@/utils/client/usePasteHandler";
import { getItemId, useHasItemFieldError, useItemErrorCellStyle } from "@/utils/client/validationHelpers";
// import { validateField } from "@/utils/client/validateTable/validateField ";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import "./index.scss";
import { showError, showInfo, showSuccess, showWarning } from "@/hooks/useNotification";

function WeightMax() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("weightMax");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<maxWeight[]>([]);
  const [rowData, setRowData] = useState<maxWeight[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [shipCD, setShipCD] = useState("");
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
  const shipData = useSelector(selectShipData);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const collectErrorMessagesForItem = useCollectErrorMessagesForItem(itemErrorsFromRedux);

  useEffect(() => {
    // Update the rowData to include error messages for tooltips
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

  // const validateRowData = useCallback((data: maxWeight): boolean => {
  //   let isValid = true;
  //   const itemId = getItemId(data);
  //   const errorMessages: string[] = [];
  //   const requiredFields: Array<{
  //     field: keyof maxWeight;
  //     label: string;
  //   }> = [
  //       { field: "cVBay", label: "cVBay" },
  //       { field: "cVRow", label: "cVRow" },
  //       { field: "cLoai", label: "cLoai" },
  //     ];

  //   requiredFields.forEach(({ field, label }) => {
  //     if (!validateField(label, data[field], true, field, "string", itemId)) {
  //       isValid = false;
  //       const errorMsg = `${label} không được để trống`;
  //       if (!errorMessages.includes(errorMsg)) {
  //         errorMessages.push(errorMsg);
  //       }
  //     }
  //   });

  //   setRowData((prevRowData) =>
  //     prevRowData.map((row) =>
  //       getItemId(row) === itemId
  //         ? {
  //           ...row,
  //           isError: !isValid,
  //           isSaved: isValid,
  //           errorMessages: errorMessages.join("\n"),
  //         }
  //         : row
  //     )
  //   );

  //   return isValid;
  // }, [t]);

  const onSelectionChanged = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const fetchDataCus = useCallback(async () => {
    try {
      const searchFilter: any = [];
      const res = await getWeightMax(searchFilter);
      const data = res.data.data;
      const filteredData = data.filter(
        (item: any) => item.shipCD === shipData.shipData?.shipCD
      );
      setRowData(filteredData);
      setShipCD(shipData.shipData?.shipCD ?? "");
    } catch (error: any) {
      showError(error.response?.data || "Error fetching data");
    }
  }, [shipData.shipData?.shipCD]);

  useEffect(() => {
    fetchDataCus();
  }, [fetchDataCus]);

  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    const id = event.data.id;
    const itemId = getItemId(event.data);
    const { newValue } = event;
    const fieldName: any = event.colDef.field;

    // Reset validation errors khi user sửa
    store.dispatch(clearAllItemErrors());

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
        return [...prevChangedValues, { id, data: { [fieldName]: newValue } }];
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
  }, []);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cVBay",
        // headerClass: "header-with-asterisk",
        headerName: "cVBay",
        editable: false,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cVBay", params);
        },
      },
      {
        field: "cVRow",
        // headerClass: "header-with-asterisk",
        headerName: "cVRow",
        editable: false,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cVRow", params);
        },
      },
      {
        field: "cLoai",
        // headerClass: "header-with-asterisk",
        headerName: "cLoai",
        editable: false,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cLoai", params);
        },
      },
      {
        field: "maxWeight",
        headerName: t("maxWeight"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "maxWeight", params);
        },
      },
    ],
    [t, itemErrorCellStyle]
  );

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      try {
        // Reset validation errors trước khi validate lại
        store.dispatch(clearAllItemErrors());

        // Validate tất cả các dòng đã edit
        // const invalidRows = editedRows.filter((row) => !validateRowData(row));

        // if (invalidRows.length > 0) {
        //   if (gridRef.current?.api && invalidRows.length > 0) {
        //     const firstInvalidRowIndex = rowData.findIndex(
        //       (row) => getItemId(row) === getItemId(invalidRows[0])
        //     );
        //     if (firstInvalidRowIndex >= 0) {
        //       gridRef.current.api.ensureIndexVisible(firstInvalidRowIndex, "middle");
        //     }
        //   }
        //   return;
        // }

        // Kiểm tra trùng lặp
        const allRows = [...rowData];
        const duplicateKeys = new Set<string>();

        allRows.forEach((row, index) => {
          if (!row.cVBay) return;

          const key = row.cVBay;
          for (let i = index + 1; i < allRows.length; i++) {
            const compareRow = allRows[i];
            if (!compareRow.cVBay) continue;

            if (compareRow.cVBay === key) {
              duplicateKeys.add(key);
              break;
            }
          }
        });

        if (duplicateKeys.size > 0) {
          showError(t("error"));
          return;
        }

        // Xử lý thêm mới
        const newRows = editedRows.filter((row) => !row.id);
        if (newRows.length > 0) {
          await Promise.all(
            newRows.map(async (row) => {
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(
                  ([, value]) => value !== null && value !== ""
                )
              ) as maxWeight;
              await addWeightMax(filteredRow);
            })
          );
          showSuccess(mes("success.rowsAdded", { count: newRows.length }));
        }

        // Xử lý cập nhật
        if (changedValues.length > 0) {
          await Promise.all(
            changedValues.map(async (row) => {
              const updateData = { ...row.data };
              await updateWeightMax(row.id, updateData);
            })
          );
          showSuccess(mes("success.customersUpdated", { count: changedValues.length }));
        }

        // Reset states và refresh data
        setEditedRows([]);
        setChangedValues([]);
        await fetchDataCus();
        store.dispatch(clearAllItemErrors());

      } catch (error: any) {
        const errorMessage = error.response?.data?.message || error.message || "Unknown error";
        showError(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      showInfo(mes("info.noChanges"));
    }
  }, [editedRows, mes, changedValues, fetchDataCus, rowData]);

  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: maxWeight[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`,
            shipCD: shipCD,
            cVBay: "",
            cVRow: "",
            cLoai: "",
            maxWeight: "",
          });
        }
        setRowData((prev) => [...newRows, ...prev]);
        setEditedRows((prev) => [...newRows, ...prev]);
        showSuccess(mes("success.rowsAdded", { count: count }));
      } else {
        showError(mes("error.enterValidRowsCount"));
      }
    },
    [mes, shipCD]
  );

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            await deleteWeightMax(data.id);
          }
          const index = remainingRows.findIndex(
            (row) => getItemId(row) === getItemId(data)
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }

          setEditedRows((prevEditedRows) =>
            prevEditedRows.filter((row) => getItemId(row) !== getItemId(data))
          );
        }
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

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    setIsClient(true);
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
              gridRef={gridRef}
              maxRowsVisible={8}
              columnFlex={1}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                onSave: onSave,
                onDelete: deleteRow,
                hideAdd: true,
                hideDelete: true,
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
}

export default WeightMax;
