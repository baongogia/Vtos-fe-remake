/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { dtoDmgCode } from "@/model/ca/container/dmgCode";
import {
  addDmgCode,
  deleteDmgCode,
  getDmgCode,
  updateDmgCode,
} from "@/services/ca/api";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "@/app/globals.css";
import { ChangedValue } from "@/model/dtoUpdate";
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
import usePasteHandler from "@/utils/client/usePasteHandler";
import { store } from "@/lib/store";
import { TimePickerCellEditor } from "@/utils/client/EditorTimeTable";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";

type ExtendedDtoDmgCode = dtoDmgCode & {
  fromTime: string;
  toTime: string;
};
const ProductionShift: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ProductionShift");

  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<ExtendedDtoDmgCode[]>([]);
  const [rowData, setRowData] = useState<ExtendedDtoDmgCode[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  // Use the imported helper functions for item-specific validation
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

  const fetchDataCus = async () => {
    try {
      const searchFilter: any = [];
      searchFilter.push({
        key: "gnrlType",
        type: FilterOperationType.Eq,
        value: "SHI",
      });
      const res = await getDmgCode(searchFilter);
      const allData = res.data.data; // Retrieve all data
      setRowData(
        allData.map((item: dtoDmgCode) => {
          const [fromTime, toTime] = item.gnrlNm?.split(" - ") || ["", ""];
          return {
            ...item,
            fromTime,
            toTime,
          } as ExtendedDtoDmgCode;
        })
      );
    } catch (error: any) {
      console.error("Error fetching data:", error);
      showError(mes("error.serverInfor"));
    }
  };
  // Handle selected rows
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);
  useEffect(() => {
    fetchDataCus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchDataCus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const validateRowData = useCallback(
    (data: ExtendedDtoDmgCode): boolean => {
      let isValid = true;
      const itemId = getItemId(data); // Hoặc một hàm getItemId(data) nếu bạn có sẵn
      const errorMessages: string[] = [];

      const requiredFields: Array<{
        field: keyof ExtendedDtoDmgCode;
        label: string;
      }> = [
        { field: "gnrlCode", label: t("noId") },
        { field: "fromTime", label: t("fromTime") },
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t]
  );
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, []);

  useEffect(() => {
    store.dispatch(clearAllItemErrors());
    if (rowData.length > 0) {
      rowData.forEach((row) => {
        validateRowData(row);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t, mes]);

  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { newValue } = event;
      const id = event.data.id; // Lấy id của dòng
      const itemId = getItemId(event.data);
      const fieldName: any = event.colDef.field; // Tên trường
      validateField(
        fieldName,
        newValue,
        true,
        fieldName,
        "string",
        itemId,
        mes
      );
      // Cập nhật mảng changedValues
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
        // Detect duplicates by cusCDacross all rows
        const allCusIDs = rowData
          .map((row) => row.gnrlCode)
          .filter((id) => id && id.trim() !== "");
        const duplicates = allCusIDs.filter(
          (id, index) => allCusIDs.indexOf(id) !== index
        );
        // Update duplicateCusIDs with only duplicate IDs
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rowData]
  );
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "gnrlCode",
        headerClass: "header-with-asterisk",
        headerName: t("noId"),
        editable: true,
        cellStyle: (params) => {
          if (duplicateCusIDs.includes(params.value)) {
            return { border: "1px solid red", backgroundColor: "#ffe6e6" };
          }
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "gnrlCode", params);
        },
        valueSetter: (params) => {
          if (params.newValue) {
            // Chuyển đổi giá trị thành chữ in hoa
            params.data.gnrlCode = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        field: "fromTime",
        headerClass: "header-with-asterisk",
        headerName: t("fromTime"),
        editable: true,
        cellEditor: TimePickerCellEditor,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "fromTime", params);
        },
      },
      {
        field: "toTime",
        headerName: t("toTime"),
        editable: true,
        cellEditor: TimePickerCellEditor,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "toTime", params);
        },
      },
    ],
    [t, duplicateCusIDs, itemErrorCellStyle]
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
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, [duplicateCusIDs]);
  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);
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
              const newRow = {
                gnrlType: row.gnrlType,
                gnrlCode: row.gnrlCode,
                damageChk: row.damageChk,
                gnrlNm: `${row.fromTime} - ${row.toTime}`,
              };
              await addDmgCode(newRow);
            })
          );
          showSuccess(mes("success.rowsAdded", { count: newRows.length }));
        }

        // Xử lý cập nhật các hàng đã có
        if (changedValues.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data,
              };
              const original = rowData.find((r) => r.id === row.id);
              const from = row.data.fromTime || original?.fromTime || "";
              const to = row.data.toTime || original?.toTime || "";
              updateData.gnrlNm = `${from} - ${to}`;
              await updateDmgCode(row.id, updateData);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    editedRows,
    mes,
    changedValues,
    duplicateCusIDs,
    validateRowData,
    rowData,
  ]);

  const handleModalOk = useCallback(
    (newRowsCount: number) => {
      if (newRowsCount > 0) {
        const newRows: ExtendedDtoDmgCode[] = [];
        for (let i = 0; i < newRowsCount; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`,
            gnrlCode: "",
            gnrlNm: "",
            gnrlType: "SHI",
            damageChk: false,
            fromTime: "",
            toTime: "",
          });
        }
        // Use unshift to add new rows to the top
        setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
        showSuccess(mes("success.rowsAdded", { count: newRowsCount }));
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
            // Xóa thông qua API nếu có id
            await deleteDmgCode(data.id);
            fetchDataCus();
          }
          // Dù có id hay không, cũng xóa dòng khỏi rowData
          const index = remainingRows.findIndex(
            (row) => row.gnrlCode === data.gnrlCode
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowData, mes]);
  //tìm kiếm all col
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box-SHI") as HTMLInputElement).value
    );
  }, []);
  if (!isClient) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        onCellValueChanged={onCellValueChanged}
        gridRef={gridRef}
        onSelectionChanged={onSelectionChanged}
        maxRowsVisible={11}
        columnFlex={1}
        showSearch={true}
        inputSearchProps={{
          id: "filter-text-box-SHI",
          placeholder: t("search"),
          onInput: onFilterTextBoxChanged,
        }}
        showActionButtons={true}
        actionButtonsProps={{
          onDelete: deleteRow,
          onSave: onSave,
          rowSelected,
          showAddRowsModal: true,
          modalInitialCount: 1,
          onModalOk: handleModalOk,
        }}
      />
    </div>
  );
};

export default ProductionShift;
