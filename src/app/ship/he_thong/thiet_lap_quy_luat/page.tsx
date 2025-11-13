/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoSetting } from "@/model/ship/setting";
import {
  addShipRule,
  deleteShipRule,
  getShipRule,
  updateShipRule,
} from "@/services/ship-planning/api";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { getItemId } from "@/utils/client/validationHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Modal } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";

const Setting: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("Setting");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoSetting[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false);
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);
  const [rowData, setRowData] = useState<dtoSetting[]>([]);
  const gridRef = useRef<AgGridReact>(null);

  const fetchData = useCallback(async () => {
    try {
      const res = await getShipRule();
      setRowData(res.data.data);
    } catch (error: any) {
      console.log("Fetch data error: ", error);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const [columnDefs] = useState<ColDef[]>([
    { field: "cfgChk", headerName: t("select"), editable: true },
    { field: "terminalCD", headerName: t("terminalCD"), editable: true },
    { field: "identityCD", headerName: t("identityCode"), editable: true },
    { field: "remark", headerName: t("description"), editable: true },
  ]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  // const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
  //   setEditedRows((prev) => {
  //     const existingRow = prev.find((row) => row.id === event.data.id);
  //     if (existingRow) {
  //       return prev.map((row) =>
  //         row.id === event.data.id ? { ...event.data } : row
  //       );
  //     }
  //     return [...prev, { ...event.data }];
  //   });
  // }, []);

  const validateRowData = useCallback((data: dtoSetting): boolean => {
    let isValid = true;
    const itemId = getItemId(data);
    const errorMessages: string[] = [];

    const requiredFields: Array<{
      field: keyof dtoSetting;
      label: string;
    }> = [{ field: "identityCD", label: "Rule" }];

    requiredFields.forEach(({ field, label }) => {
      if (!validateField(label, data[field], true, field, "string", itemId)) {
        isValid = false;
        const errorMsg = `${label} không được để trống`;
        if (!errorMessages.includes(errorMsg)) {
          errorMessages.push(errorMsg);
        }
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
  }, []);

  //track value changes
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    const { newValue } = event;
    const id = event.data.id; // Lấy id của dòng
    const itemId = getItemId(event.data);
    const fieldName: any = event.colDef.field; // Tên trường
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

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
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
              await addShipRule(row);
            })
          );
          showSuccess(t("newShipRuleAdded", { count: newRows.length }));
        }

        // Xử lý cập nhật các hàng đã có
        if (changedValues.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
              };
              await updateShipRule(row.id, updateData);
            })
          );
          showSuccess(t("shipRuleUpdated", { count: changedValues.length }));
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
        setChangedValues([]);
        fetchData();
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        showError(t("processingRows", { error: errorMessage }));
      }
    } else {
      showInfo(t("noChanges"));
    }
  }, [fetchData, changedValues, editedRows, rowData, t, validateRowData]);

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            await deleteShipRule(data.id);
            fetchData();
          }
          // Dù có id hay không, cũng xóa dòng khỏi rowData
          const index = remainingRows.findIndex(
            (row) => row.identityCD === data.identityCD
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

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoSetting[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          unitKey: `${Date.now()}_${i}`,
          cfgChk: false,
          terminalCD: "",
          identityCD: "",
          remark: "",
          activeChk: false,
        });
      }
      // Use unshift to add new rows to the top
      setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
      setIsModalVisible(false); // Close modal
      showSuccess(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      showError(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title="Thêm dòng mới"
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("addQuestion")}:</label>
        <input
          type="number"
          id="newRowsCountt"
          value={newRowsCount}
          onChange={(e: any) => {
            // Cho phép người dùng nhập bất kỳ giá trị nào
            setNewRowsCount(e.target.value);
          }}
          onBlur={(e) => {
            // Khi rời khỏi ô input, kiểm tra giá trị
            const value = Number(e.target.value);
            setNewRowsCount(value <= 0 || isNaN(value) ? 1 : value);
          }}
          style={{ marginLeft: "5px" }}
        />
      </Modal>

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
              maxRowsVisible={10}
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

export default Setting;
