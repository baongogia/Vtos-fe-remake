/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { store } from "@/lib/store";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import {
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { maxWeight } from "@/model/ship/ship-definition/maxWeight";
import { getWeightMax, updateWeightMax } from "@/services/ship-planning/api";
import usePasteHandler from "@/utils/client/usePasteHandler";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
// import { validateField } from "@/utils/client/validateTable/validateField ";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import "./index.scss";
import { showError, showInfo, showSuccess } from "@/hooks/useNotification";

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
  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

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

  const onSelectionChanged = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const fetchDataCus = useCallback(async () => {
    try {
      const searchFilter: any = [];
      if (shipData.shipData?.shipKey) {
        searchFilter.push({
          key: "shipKey",
          type: "ilike",
          value: shipData.shipData?.shipKey,
        });
      }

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
        if (changedValues.length > 0) {
          await Promise.all(
            changedValues.map(async (row) => {
              const updateData = { ...row.data };
              await updateWeightMax(row.id, updateData);
            })
          );
          showSuccess(
            mes("success.customersUpdated", { count: changedValues.length })
          );
        }
        // Reset states và refresh data
        setEditedRows([]);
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
