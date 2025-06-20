/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { toast } from "react-toastify";
import { Modal, ColorPicker } from "antd";
import {
  createColorSetting,
  getColorByType,
  updateColorSetting,
  deleteColorSetting,
  ColorSetting,
} from "@/services/yard/api";

interface ExtendedColorSetting extends ColorSetting {
  isNew?: boolean;
  isError?: boolean;
  tempId?: string;
}

export default function Vessel() {
  const t = useTranslations("ColorDefine");
  const mes = useTranslations("HandleNotion");
  const [rowData, setRowData] = useState<ExtendedColorSetting[]>([]);
  const [editedRows, setEditedRows] = useState<ExtendedColorSetting[]>([]);
  const [validationErrors] = useState<string[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);

  // Use `any` for gridRef to avoid TypeScript errors
  const gridRef = useRef<any>(null);
  const isValidHex = (hex: string) =>
    /^#([A-Fa-f0-9]{3,4}|[A-Fa-f0-9]{6}|[A-Fa-f0-9]{8})$/.test(hex);

  // Fetch initial data
  useEffect(() => {
    const fetchColorData = async () => {
      try {
        const data = await getColorByType("VESSEL");
        const sanitizedData = data.data.data.map((item: ColorSetting) => ({
          ...item,
          bgColor: isValidHex(item.bgColor) ? item.bgColor : "#FFFFFF",
        }));
        setRowData(sanitizedData);
      } catch {
        toast.error("Failed to fetch initial data");
      }
    };
    fetchColorData();
  }, []);

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  // Column definitions
  const columnDefs = [
    {
      headerName: "CODE",
      field: "code",
      sortable: true,
      filter: true,
      cellStyle: (params: any) => {
        if (params.data.isError) {
          return {
            border: "1px solid red",
            backgroundColor: "#F8D7DA",
          };
        }
        return null;
      },
    },
    {
      headerName: t("bg_color"),
      field: "bgColor",
      cellRenderer: (params: any) => {
        return (
          <ColorPicker
            value={params.value || "#FFFFFF"}
            onChangeComplete={(newColor) => {
              const newHexColor = newColor.toHexString();
              params.node.setDataValue("bgColor", newHexColor);
              params.api.refreshCells({ rowNodes: [params.node], force: true });
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: params.value || "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              {params.value || "#FFFFFF"}
            </div>
          </ColorPicker>
        );
      },
    },
    {
      headerName: t("force_color"),
      field: "foreColor",
      cellRenderer: (params: any) => {
        return (
          <ColorPicker
            value={params.value || "#000000"}
            onChangeComplete={(newColor) => {
              const newHexColor = newColor.toHexString();
              params.node.setDataValue("foreColor", newHexColor);
              params.api.refreshCells({ rowNodes: [params.node], force: true });
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: params.value || "#000000",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              {params.value || "#000000"}
            </div>
          </ColorPicker>
        );
      },
    },
    {
      headerName: "DESCRIPTION",
      field: "description",
      sortable: true,
      filter: true,
    },
  ];

  const onAdd = useCallback(() => {
    setIsModalVisible(true);
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: ExtendedColorSetting[] = [];

      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          code: "",
          id: "",
          type: "VESSEL",
          bgColor: "#FF0000",
          foreColor: "#FFFFFF",
          description: "",
          staffCd: "abc123",
        });
      }

      setRowData((prev) => [...newRows, ...prev]);
      setEditedRows((prev) => [...newRows, ...prev]);

      setIsModalVisible(false);
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

  // Delete rows
  const onDelete = useCallback(async () => {
    const selectedNodes = gridRef.current?.api?.getSelectedNodes?.();

    if (!selectedNodes || selectedNodes.length === 0) {
      toast.warning(mes("delete.warning"));
      return;
    }

    const selectedData: ExtendedColorSetting[] = selectedNodes.map(
      (node: { data: ExtendedColorSetting }) => node.data
    );

    const remainingRows = [...rowData];

    try {
      await Promise.all(
        selectedData.map(async (row: ExtendedColorSetting) => {
          if (row.id) await deleteColorSetting(row.id);
          const index = remainingRows.findIndex((r) =>
            r.tempId ? r.tempId === row.tempId : r.id === row.id
          );
          if (index !== -1) remainingRows.splice(index, 1);
        })
      );

      setRowData(remainingRows);
      setEditedRows((prev) =>
        prev.filter(
          (p) =>
            !selectedData.some((s: ExtendedColorSetting) =>
              s.tempId ? s.tempId === p.tempId : s.id === p.id
            )
        )
      );

      toast.success(mes("delete.success"));
    } catch {
      toast.error(mes("delete.error"));
    }
  }, [rowData, mes]);

  const onCellValueChanged = useCallback(
    (params: any) => {
      const updatedRow = params.data;
      if (
        !editedRows.some(
          (r) => r.tempId === updatedRow.tempId || r.id === updatedRow.id
        )
      ) {
        setEditedRows((prev) => [...prev, updatedRow]);
      }

      setRowData((prevData) => {
        const newData = prevData.map((row) => {
          if (row.code === "") {
            return { ...row, isError: false };
          }
          const duplicates = prevData.filter(
            (r) =>
              r.code === row.code &&
              (r.tempId ? r.tempId !== row.tempId : r.id !== row.id)
          );
          return { ...row, isError: duplicates.length > 0 };
        });
        return newData;
      });
    },
    [editedRows]
  );

  const onSave = useCallback(async () => {
    if (editedRows.length === 0) {
      toast.info(mes("save.noChanges"));
      return { success: false, message: mes("save.noChanges") };
    }

    // Check for duplicate codes in the edited rows
    const codeSet = new Set();
    const duplicateCodes = editedRows.filter((row) => {
      if (codeSet.has(row.code)) {
        row.isError = true; // Flag the row as having a duplicate code
        return true;
      } else {
        codeSet.add(row.code);
        return false;
      }
    });

    // If duplicates are found, show a toast and update the rowData with error flags
    if (duplicateCodes.length > 0) {
      toast.error(mes("error.duplicateCode"));
      setRowData((prevData) =>
        prevData.map((row) => ({
          ...row,
          isError: duplicateCodes.some(
            (duplicate) => duplicate.code === row.code
          ),
        }))
      );
      return { success: false, message: mes("error.duplicateCode") };
    }

    try {
      const newRows = editedRows.filter((row) => !row.id);
      const updatedRows = editedRows.filter((row) => row.id);

      if (newRows.length > 0) {
        await Promise.all(
          newRows.map(async (row) => {
            const newEntry = { ...row };
            delete newEntry.tempId;
            await createColorSetting(newEntry);
          })
        );
        toast.success(
          mes("success.newCustomersAdded", { count: newRows.length })
        );
      }

      if (updatedRows.length > 0) {
        await Promise.all(
          updatedRows.map(async (row) => await updateColorSetting(row.id, row))
        );
        toast.success(
          mes("success.customersUpdated", { count: updatedRows.length })
        );
      }

      setRowData((prevData) =>
        prevData.map((row) => ({
          ...row,
          isError: false, // Reset errors after successful save
          isSaved: true,
        }))
      );
      setEditedRows([]);

      return { success: true, message: mes("save.success") };
    } catch (error) {
      let errorMessage = mes("save.error", { error: "Unknown error" });
      if (error instanceof Error)
        errorMessage = mes("save.error", { error: error.message });
      toast.error(mes("error.processingRows", { error: errorMessage }));
      return { success: false, message: errorMessage };
    }
  }, [editedRows, mes]);

  return (
    <>
      <Modal
        title={t("rowadd")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("rownumber")}</label>
        <input
          type="number"
          value={newRowsCount}
          onChange={(e) => setNewRowsCount(Number(e.target.value))}
          onBlur={(e) => {
            const value = Number(e.target.value);
            setNewRowsCount(value <= 0 || isNaN(value) ? 1 : value);
          }}
          style={{ marginLeft: "5px" }}
          title="Number of new rows"
          placeholder="Enter number of rows"
        />
      </Modal>

      <div style={{ float: "right" }}>
        <ActionButtons
          onAdd={onAdd}
          onDelete={onDelete}
          onSave={onSave}
          rowSelected={rowSelected}
        />
      </div>

      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        maxRowsVisible={10}
        columnFlex={1}
        gridRef={gridRef}
        onCellValueChanged={onCellValueChanged}
        onSelectionChanged={onSelectionChanged}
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
        >
          {t("reset")}
        </Cbutton>
      </div>
    </>
  );
}
