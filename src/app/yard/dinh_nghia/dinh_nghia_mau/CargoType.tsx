/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { ColorPicker } from "antd";
import {
  createColorSetting,
  getColorByType,
  updateColorSetting,
  deleteColorSetting,
  ColorSetting,
} from "@/services/yard/api";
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
import { validateField } from "@/utils/client/validateTable/validateField ";
import type { CellValueChangedEvent } from "@ag-grid-community/core";
import { ChangedValue } from "@/model/dtoUpdate";
import usePasteHandler from "@/utils/client/usePasteHandler";
import { store } from "@/lib/store";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
interface ExtendedColorSetting extends ColorSetting {
  isNew?: boolean;
  isError?: boolean;
  tempId?: string;
  unitKey?: string;
}

export default function CARGOTYPE() {
  const t = useTranslations("ColorDefine");
  const mes = useTranslations("HandleNotion");
  const [rowData, setRowData] = useState<ExtendedColorSetting[]>([]);
  const [editedRows, setEditedRows] = useState<ExtendedColorSetting[]>([]);
  const [validationErrors] = useState<string[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  // Use the imported helper functions for item-specific validation
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const collectErrorMessagesForItem = useCollectErrorMessagesForItem(itemErrorsFromRedux);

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

  // Use `any` for gridRef to avoid TypeScript errors
  const gridRef = useRef<any>(null);
  const isValidHex = (hex: string) =>
    /^#([A-Fa-f0-9]{3,4}|[A-Fa-f0-9]{6}|[A-Fa-f0-9]{8})$/.test(hex);
  const fetchColorData = useCallback(async () => {
    try {
      const data = await getColorByType("CARGOTYPE");
      const sanitizedData = data.data.data.map((item: ColorSetting) => ({
        ...item,
        bgColor: isValidHex(item.bgColor) ? item.bgColor : "#FFFFFF",
      }));
      setRowData(sanitizedData);
    } catch {
      showError(t("failedToFetchInitialData"));
    }
  }, []);
  // Fetch initial data
  useEffect(() => {
    fetchColorData();
  }, [fetchColorData]);

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const validateRowData = useCallback(
    (data: ExtendedColorSetting): boolean => {
      let isValid = true;
      const itemId = getItemId(data); // Hoặc một hàm getItemId(data) nếu bạn có sẵn
      const errorMessages: string[] = [];

      const requiredFields: Array<{
        field: keyof ExtendedColorSetting;
        label: string;
      }> = [
        { field: "code", label: t("code") },
        { field: "bgColor", label: t("bg_color") },
        { field: "foreColor", label: t("force_color") },
      ];

      requiredFields.forEach(({ field, label }) => {
        if (!validateField(label, data[field], true, field, "string", itemId, mes)) {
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
    store.dispatch(clearAllItemErrors());
    if (rowData.length > 0) {
      rowData.forEach(row => {
        validateRowData(row);
      });
    }
  }, [t, mes]);

  const BgColorCellRenderer = (props: any) => {
    const { value, node } = props;
    const [color, setColor] = React.useState(value || "#FFFFFF");
    const [open, setOpen] = React.useState(false);
    React.useEffect(() => {
      setColor(value || "#FFFFFF");
    }, [value]);
    return (
      <ColorPicker
        value={color}
        open={open}
        onOpenChange={(visible) => {
          setOpen(visible);
          if (!visible && color !== value) {
            node.setDataValue("bgColor", color);
          }
        }}
        onChange={(colorObj) => {
          setColor(colorObj.toHexString());
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: color,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          {color}
        </div>
      </ColorPicker>
    );
  };

  const ForeColorCellRenderer = (props: any) => {
    const { value, node } = props;
    const [color, setColor] = React.useState(value || "#000000");
    const [open, setOpen] = React.useState(false);
    React.useEffect(() => {
      setColor(value || "#000000");
    }, [value]);
    return (
      <ColorPicker
        value={color}
        open={open}
        onOpenChange={(visible) => {
          setOpen(visible);
          if (!visible && color !== value) {
            node.setDataValue("foreColor", color);
          }
        }}
        onChange={(colorObj) => {
          setColor(colorObj.toHexString());
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: color,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          {color}
        </div>
      </ColorPicker>
    );
  };

  // Column definitions
  const columnDefs = [
    {
      headerName: t("code"),
      field: "code",
      headerClass: "header-with-asterisk",
      sortable: true,
      filter: true,
      cellStyle: (params: any) => {
        if (duplicateCusIDs.includes(params.value)) {
          return { border: "1px solid red", backgroundColor: "#ffe6e6" };
        }
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "code", params);
      },
    },
    {
      headerName: t("bg_color"),
      field: "bgColor",
      headerClass: "header-with-asterisk",
      cellRenderer: BgColorCellRenderer,
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "bgColor", params);
      },
    },
    {
      headerName: t("force_color"),
      field: "foreColor",
      headerClass: "header-with-asterisk",
      cellRenderer: ForeColorCellRenderer,
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "foreColor", params);
      },
    },
    {
      headerName: t("description"),
      field: "description",
      sortable: true,
      filter: true,
    },
  ];

  const handleModalOk = useCallback(
    (newRowsCount: number) => {
      if (newRowsCount > 0) {
        const newRows: ExtendedColorSetting[] = [];

        for (let i = 0; i < newRowsCount; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`,
            code: "",
            id: "",
            type: "CARGOTYPE",
            bgColor: "#FFFFFF",
            foreColor: "#FFFFFF",
            description: "",
            staffCd: "abc123",
          });
        }

        setRowData((prev) => [...newRows, ...prev]);
        setEditedRows((prev) => [...newRows, ...prev]);
        showSuccess(mes("success.rowsAdded", { count: newRowsCount }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes]
  );

  // Delete rows
  const onDelete = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node: any) => node.data);
      const remainingRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            await deleteColorSetting(data.id);
            fetchColorData();
          }
          // Dù có id hay không, cũng xóa dòng khỏi rowData
          const index = remainingRows.findIndex(
            (row) => row.code === data.code
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }
        }
        setEditedRows((prevEditedRows) =>
          prevEditedRows.filter(
            (row) =>
              !selectedData.some((data: any) => row.unitKey === data.unitKey)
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
  }, [rowData, mes, fetchColorData]);

  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent<any, any>) => {
      const { newValue } = event;
      const id = event.data.id; // Lấy id của dòng
      const itemId = getItemId(event.data);
      const fieldName: any = event.colDef.field; // Tên trường
      validateField(fieldName, newValue, true, fieldName, "string", itemId, mes);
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
          .map((row) => row.code)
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
    [rowData]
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
              await createColorSetting(row);
            })
          );
          showSuccess(
            mes("success.newCustomersAdded", { count: newRows.length })
          );
        }

        // Xử lý cập nhật các hàng đã có
        if (changedValues.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
              };
              await updateColorSetting(row.id, updateData);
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
        fetchColorData();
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
    fetchColorData,
    duplicateCusIDs,
    validateRowData,
    rowData,
  ]);
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box-CAT") as HTMLInputElement).value
    );
  }, []);
  return (
    <>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        maxRowsVisible={10}
        columnFlex={1}
        gridRef={gridRef}
        onCellValueChanged={onCellValueChanged}
        onSelectionChanged={onSelectionChanged}
        inputSearchProps={{
          id: "filter-text-box-CAT",
          placeholder: t("search"),
          onInput: onFilterTextBoxChanged,
        }}
        showSearch={true}
        showActionButtons={true}
        actionButtonsProps={{
          onSave: onSave,
          onDelete: onDelete,
          onModalOk: handleModalOk,
          rowSelected,
          showAddRowsModal: true,
          modalInitialCount: 1,
        }}
      />

      {validationErrors.length > 0 && (
        <div className="validation-errors">
          {validationErrors.map((error, index) => (
            <div key={index} className="error-message">
              {error}
            </div>
          ))}
        </div>
      )}

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          width: "100%",
          marginRight: 6,
        }}
      >
        <Cbutton
          style={{
            textTransform: "uppercase",
            letterSpacing: "1px",
            padding: "0 24px",
            marginTop: 12,
          }}
          origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
          onClick={() => {
            fetchColorData();
          }}
        >
          {t("reset")}
        </Cbutton>
      </div>
    </>
  );
}
