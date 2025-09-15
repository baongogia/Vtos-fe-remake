/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { Col, Form } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import "@/app/globals.css";
import {
  addCodeConversionBulk,
  deteleCodeConversion,
  getCodeConversion,
  updateCodeConversionBulk,
} from "@/services/edi/api";
import { getCodeConversionByType } from "@/services/edi/api";
import { dtoCodeConversion } from "@/model/edi/category/codeConversion";
import { ChangedValue } from "@/model/dtoUpdate";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import {
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { useSelector } from "react-redux";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { store } from "@/lib/store";
import usePasteHandler from "@/utils/client/usePasteHandler";

// Sliding Tab Component
const SlidingTab = ({
  options,
  value,
  onChange,
  style,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  style?: React.CSSProperties;
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const index = options.findIndex((option) => option.value === value);
    if (index !== -1) {
      setActiveIndex(index);
    }
  }, [value, options]);

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        backgroundColor: "#f5f5f5",
        border: "1px solid #e6e6e6",
        boxShadow: "0 0 1px 0 rgba(0, 0, 0, 0.1)",
        borderRadius: "8px",
        padding: "4px",
        ...style,
      }}
    >
      {/* Sliding Background */}
      <div
        style={{
          position: "absolute",
          top: "0px",
          left: `${activeIndex * (100 / options.length)}%`,
          width: `${100 / options.length}%`,
          height: "calc(100%)",
          backgroundColor: "rgb(7, 87, 161)",
          borderRadius: "6px",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          zIndex: 1,
        }}
      />

      {/* Tab Options */}
      {options.map((option, index) => (
        <button
          key={option.value}
          onClick={() => {
            setActiveIndex(index);
            onChange(option.value);
          }}
          style={{
            flex: 1,
            border: "none",
            background: "transparent",
            color: activeIndex === index ? "#fff" : "#666",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "16px",
            fontWeight: activeIndex === index ? "500" : "400",
            transition: "all 0.3s ease",
            zIndex: 2,
            position: "relative",
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
};

function CodeConversion() {
  const t = useTranslations("YardConfigure");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCodeConversion[]>([]);
  const [rowData, setRowData] = useState<dtoCodeConversion[]>([]);
  const [codeTypeValue, setCodeTypeValue] = useState("");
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

  const fetchData = async (codeType?: string) => {
    try {
      const res = codeType
        ? await getCodeConversionByType(codeType)
        : await getCodeConversion();
      if (res.data && res.data.data) {
        const allData = res.data.data;
        setRowData(allData);
        setEditedRows(allData);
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
    (data: dtoCodeConversion): boolean => {
      let isValid = true;
      const itemId = getItemId(data);
      const errorMessages: string[] = [];
      const requiredFields: Array<{
        field: keyof dtoCodeConversion;
        label: string;
      }> = [
        { field: "operatorCode", label: t("operation") },
        { field: "vtos", label: "VTOS" },
        { field: "member", label: t("ownerCode") },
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
    [t, mes]
  );

  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [itemErrorsFromRedux]);

  useEffect(() => {
    fetchData(codeTypeValue || undefined);
  }, [codeTypeValue]);

  const columnDefs = [
    {
      field: "operatorCode",
      sortable: true,
      filter: true,
      headerClass: "header-with-asterisk",
      headerName: t("operation"),
      editable: true,
      cellStyle: (params: any) => {
        if (duplicateCusIDs.includes(params.value)) {
          return { border: "1px solid red", backgroundColor: "#ffe6e6" };
        }
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "operatorCode", params);
      },
      valueSetter: (params: any) => {
        // Accept empty values so clearing the cell persists
        const value = params.newValue ?? "";
        params.data.operatorCode =
          typeof value === "string" ? value.toUpperCase() : value;
        return true;
      },
    },
    {
      field: "vtos",
      sortable: true,
      filter: true,
      headerClass: "header-with-asterisk",
      headerName: "VTOS",
      editable: true,
      cellStyle: (params: any) => {
        if (duplicateCusIDs.includes(params.value)) {
          return { border: "1px solid red", backgroundColor: "#ffe6e6" };
        }
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "vtos", params);
      },
      valueSetter: (params: any) => {
        // Accept empty values so clearing the cell persists
        const value = params.newValue ?? "";
        params.data.vtos =
          typeof value === "string" ? value.toUpperCase() : value;
        return true;
      },
    },
    {
      field: "member",
      sortable: true,
      filter: true,
      headerClass: "header-with-asterisk",
      headerName: t("ownerCode"),
      editable: true,
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "member", params);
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
          .map((row) => row.operatorCode)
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

        // Xử lý thêm các hàng mới - gộp thành 1 lần gọi API với payload mảng
        if (newRows.length > 0) {
          const addPayload = newRows.map((row) => ({
            unitKey: row.unitKey || `${Date.now()}_${Math.random()}`,
            operatorCode: row.operatorCode || "",
            codeType: row.codeType || codeTypeValue || "",
            vtos: row.vtos || "",
            member: row.member ?? "",
          }));

          await addCodeConversionBulk(addPayload);
          showSuccess(mes("success.rowsAdded", { count: newRows.length }));
        }

        // Xử lý cập nhật các hàng đã có - gộp thành 1 lần gọi API với payload mảng
        if (changedValues.length > 0) {
          const payload = changedValues
            .map((cv: any) => {
              if (!cv.id) return null;
              const fullRow = rowData.find((r) => r.id === cv.id);
              if (!fullRow) return null;
              const merged: any = { ...fullRow, ...(cv.data || {}) };
              return {
                unitKey: fullRow.unitKey || `${Date.now()}_${cv.id}`,
                operatorCode: merged.operatorCode || "",
                codeType: merged.codeType || codeTypeValue || "",
                vtos: merged.vtos || "",
                member: merged.member ?? "",
              };
            })
            .filter(Boolean) as any[];

          if (payload.length > 0) {
            // Sử dụng ID của dòng đầu tiên để gọi API bulk update
            const firstId = changedValues[0]?.id;
            if (firstId) {
              await updateCodeConversionBulk(payload);
              showSuccess(
                mes("success.customersUpdated", { count: payload.length })
              );
            }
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
        fetchData(codeTypeValue || undefined);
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
    codeTypeValue,
  ]);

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
        const newRows: dtoCodeConversion[] = [];

        for (let i = 0; i < newRowsCount; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`,
            operatorCode: "",
            codeType: codeTypeValue,
            vtos: "",
            member: null,
            status: null,
          });
        }

        setRowData((prev) => [...newRows, ...prev]); // Thêm lên đầu danh sách
        showSuccess(mes("success.rowsAdded", { count: newRowsCount }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes, codeTypeValue]
  );

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            await deteleCodeConversion(data.id);
            fetchData(codeTypeValue || undefined);
          }
          // Dù có id hay không, cũng xóa dòng khỏi rowData
          const index = remainingRows.findIndex(
            (row) => row.operatorCode === data.operatorCode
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
  }, [rowData, mes, codeTypeValue]);

  if (!isClient) {
    return null;
  }

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <div style={{ position: "relative" }}>
          <Col style={{ position: "absolute", top: 0, left: 0, width: 600 }}>
            <Form.Item name="codeType">
              <SlidingTab
                style={{ width: "100%", height: 40 }}
                value={codeTypeValue}
                options={[
                  { value: "", label: "Tất cả" },
                  { value: "Mã cảng", label: t("portCode") },
                  { value: "Kích cỡ", label: t("size") },
                  { value: "Hãng khai thác", label: t("operator") },
                ]}
                onChange={(value) => setCodeTypeValue(value)}
              />
            </Form.Item>
          </Col>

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
            actionButtonsProps={{
              onSave: onSave,
              onDelete: deleteRow,
              onModalOk: handleModalOk,
              rowSelected,
              showAddRowsModal: true,
              modalInitialCount: 1,
            }}
          />
        </div>
      }
    />
  );
}

export default CodeConversion;
