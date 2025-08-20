/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Drawer } from "antd";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { BayData } from "@/model/ship/ship-definition/shipInfo";
import { useTranslations } from "next-intl";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "@/app/globals.css";
import { ChangedValue } from "@/model/dtoUpdate";
import { useSelector } from "react-redux";
import {
  clearAllItemErrors,
  selectAllErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import usePasteHandler from "@/utils/client/usePasteHandler";
import { store } from "@/lib/store";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import {
  addDesignSodobay,
  updateDesignSodobay,
  deleteDesignSodobay,
} from "@/services/ship-planning/api";

interface BayDiagramDrawerProps {
  open: boolean;
  onClose: () => void;
  dataBay: BayData[];
  shipCD: string;
  onRefreshData?: () => void;
}

export default function BayDiagramDrawer({
  open,
  onClose,
  dataBay,
  shipCD,
  onRefreshData,
}: BayDiagramDrawerProps) {
  const t = useTranslations("ShipDesign");
  const gridRef = useRef<AgGridReact>(null);

  const onFilterTextBoxChanged = useCallback(() => {
    const input = document.getElementById(
      "filter-text-box"
    ) as HTMLInputElement | null;
    if (gridRef.current?.api) {
      gridRef.current.api.setGridOption("quickFilterText", input?.value || "");
    }
  }, []);

  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<BayData[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<any[]>([]);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const validationErrorsFromRedux = useSelector(selectAllErrors);
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  // Use the imported helper functions for item-specific validation
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

  useEffect(() => {
    setRowData(dataBay);
  }, [dataBay]);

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

  // const fetchDataCus = async () => {
  //   try {
  //     const res = await getLoadingGuidelines();
  //     const allData = res.data.data; // Retrieve all data
  //     setRowData(allData);
  //   } catch (error: any) {
  //     console.error("Error fetching data:", error);
  //     showError(mes("error.serverInfor"));
  //   }
  // };

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  // useEffect(() => {
  //   fetchDataCus();
  // }, []);

  //validate
  const validateRowData = useCallback(
    (data: BayData): boolean => {
      let isValid = true;
      const itemId = getItemId(data); // Hoặc một hàm getItemId(data) nếu bạn có sẵn
      const errorMessages: string[] = [];

      const requiredFields: Array<{
        field: keyof BayData;
        label: string;
      }> = [
        { field: "bayAmount", label: t("bayAmount") },
        { field: "maxHoldTier", label: t("maxHoldTier") },
        { field: "hatchAmount", label: t("hatchAmount") },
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
    [t]
  );
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, []);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  useEffect(() => {
    store.dispatch(clearAllItemErrors());
    if (rowData.length > 0) {
      rowData.forEach((row) => {
        validateRowData(row);
      });
    }
  }, [t, mes]);

  //track value changes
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
        const allCusIDs = rowData
          .map((row) => row.bayAmount)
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

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "bayAmount",
        headerClass: "header-with-asterisk",
        headerName: t("bayAmount"),
        editable: true,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "bayAmount")
            ?.message || "",
        cellStyle: (params) => {
          if (duplicateCusIDs.includes(params.value)) {
            return { border: "1px solid red", backgroundColor: "#ffe6e6" };
          }
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "bayAmount", params);
        },
        valueSetter: (params) => {
          if (params.newValue) {
            // Chuyển đổi giá trị thành chữ in hoa
            params.data.bayAmount = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        field: "maxHoldTier",
        headerClass: "header-with-asterisk",
        headerName: t("maxHoldTier"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "maxHoldTier", params);
        },
      },
      {
        field: "hatchAmount",
        headerClass: "header-with-asterisk",
        headerName: t("hatchAmount"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "hatchAmount", params);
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
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t, validationErrorsFromRedux]);
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, [duplicateCusIDs, validationErrorsFromRedux]);

  useEffect(() => {
    setIsClient(true); // Client-side rendering
  }, []);

  //handle Save
  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      if (duplicateCusIDs.length > 0) {
        showError(mes("error.duplicateIDs"));
        return;
      }
      const updatedRowIds = new Set<string>();
      const newRows = editedRows.filter(
        (row) => !row.id && row.uniqueKey !== undefined
      );

      const updatedRows = editedRows.filter((row) => {
        if (row.id) {
          updatedRowIds.add(row.bayAmount);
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
          const addDataArray = newRows.map((row) => ({
            unitKey: row.uniqueKey || "",
            bayAmount: row.bayAmount || "",
            maxHoldTier: row.maxHoldTier || 0,
            hatchAmount: row.hatchAmount || 0,
          }));

          await addDesignSodobay(shipCD, addDataArray);
          showSuccess(mes("success.rowsAdded", { count: newRows.length }));
        }

        // Xử lý cập nhật các hàng đã có
        if (changedValues.length > 0) {
          const updateDataArray = changedValues.map((row: any) => {
            // Tìm row data gốc để lấy bayHatchId
            const originalRow = rowData.find((r) => getItemId(r) === row.id);
            return {
              bayHatchId: originalRow?.id || row.id,
              bayAmount: row.data.bayAmount || originalRow?.bayAmount || "",
              maxHoldTier:
                row.data.maxHoldTier || originalRow?.maxHoldTier || 0,
              hatchAmount:
                row.data.hatchAmount || originalRow?.hatchAmount || 0,
            };
          });

          await updateDesignSodobay(updateDataArray);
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
        // fetchDataCus();
        store.dispatch(clearAllItemErrors());

        // Refresh bay data in parent component
        if (onRefreshData) {
          console.log("🔄 Calling onRefreshData after save success");
          onRefreshData();
        }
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
    onRefreshData,
  ]);

  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: BayData[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            uniqueKey: `${Date.now()}_${i}`,
            bayAmount: "",
            maxHoldTier: 0,
            hatchAmount: 0,
          });
        }
        // Use unshift to add new rows to the top
        setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top

        // Thêm các dòng mới vào editedRows để được ghi nhận khi lưu
        setEditedRows((prev) => [...newRows, ...prev]);

        showSuccess(mes("success.rowsAdded", { count: count }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes]
  );

  //handle delete
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];

      try {
        const bayHatchIds = selectedData
          .filter((data) => data.id)
          .map((data) => data.id);

        if (bayHatchIds.length > 0) {
          const deleteData = { bayHatchIds };
          await deleteDesignSodobay(deleteData);
        } else {
          console.log("⚠️ No bayHatchIds to delete via API");
        }

        // Xóa tất cả dòng khỏi rowData (kể cả không có bayHatchId)
        for (const data of selectedData) {
          const index = remainingRows.findIndex(
            (row) => row.uniqueKey === data.uniqueKey
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }
        }
        setEditedRows((prevEditedRows) =>
          prevEditedRows.filter(
            (row) =>
              !selectedData.some((data) => row.uniqueKey === data.uniqueKey)
          )
        );
        setRowData(remainingRows);
        showSuccess(mes("success.rowsDeleted"));

        // Refresh bay data in parent component
        if (onRefreshData) {
          console.log("🔄 Calling onRefreshData after delete success");
          onRefreshData();
        }
      } catch (error: any) {
        showError(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes, onRefreshData]);

  if (!isClient) {
    return null;
  }

  return (
    <Drawer
      title="Sơ đồ bay"
      placement="right"
      open={open}
      onClose={onClose}
      maskClosable
      width={800}
      styles={{ body: { padding: 12 } }}
    >
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        onCellValueChanged={onCellValueChanged}
        onSelectionChanged={onSelectionChanged}
        gridRef={gridRef}
        maxRowsVisible={10}
        showExportExcel={true}
        exportFileName="Mẫu-thiết-kế-tàu.xlsx"
        showSearch={true}
        columnFlex={1}
        showActionButtons={true}
        inputSearchProps={{
          id: "filter-text-box",
          placeholder: t("search"),
          onInput: onFilterTextBoxChanged,
        }}
        actionButtonsProps={{
          onDelete: deleteRow,
          onSave: onSave,
          rowSelected,
          showAddRowsModal: true,
          modalInitialCount: 1,
          onModalOk: handleModalOk,
        }}
      />
    </Drawer>
  );
}
