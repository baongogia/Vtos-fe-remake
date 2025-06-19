/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { toast } from "react-toastify";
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

export default function Opr() {
  const t = useTranslations("ColorDefine");
  const mes = useTranslations("HandleNotion");
  const [rowData, setRowData] = useState<ExtendedColorSetting[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [editedRows, setEditedRows] = useState<ExtendedColorSetting[]>([]);
  const [validationErrors] = useState<string[]>([]);

  // Use `any` for gridRef to avoid TypeScript errors
  const gridRef = useRef<any>(null);

  // Fetch initial data
  useEffect(() => {
    const fetchColorData = async () => {
      try {
        const data = await getColorByType("OPR");
        setRowData(data.data.data);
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
    { headerName: "CODE", field: "code", sortable: true, filter: true },
    {
      headerName: t("bg_color"),
      field: "bgColor",
      cellStyle: (params: { value: string }) => ({
        backgroundColor: params.value,
        color: params.value,
      }),
    },
    {
      headerName: t("force_color"),
      field: "foreColor",
      cellStyle: (params: { value: string }) => ({
        backgroundColor: params.value,
        color: params.value,
      }),
    },
    {
      headerName: "DESCRIPTION",
      field: "description",
      sortable: true,
      filter: true,
    },
  ];

  // Add a new row
  const onAdd = useCallback(() => {
    const newRow: ExtendedColorSetting = {
      code: "",
      id: "",
      type: "OPR",
      bgColor: "#FFFF0000",
      foreColor: "#FFFFFF00",
      description: "",
      staffCd: "abc123",
    };
    console.log(newRow);

    setRowData((prevState) => [...prevState, newRow]);
    setEditedRows((prevState) => [...prevState, newRow]);

    gridRef.current?.api.ensureIndexVisible(rowData.length, "middle");
  }, [rowData.length]);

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
  }, [rowData]);

  // Save changes
  const onSave = useCallback(async () => {
    if (editedRows.length === 0) {
      toast.info(mes("save.noChanges"));
      return { success: false, message: mes("save.noChanges") };
    }

    try {
      const newRows = editedRows.filter((row) => !row.id);
      const updatedRows = editedRows.filter((row) => row.id);

      // Process new rows
      if (newRows.length > 0) {
        await Promise.all(
          newRows.map(async (row) => {
            const newEntry = { ...row };
            console.log(newEntry);
            delete newEntry.tempId;
            await createColorSetting(newEntry);
          })
        );
        toast.success(
          mes("success.newCustomersAdded", { count: newRows.length })
        );
      }

      // Process updated rows
      if (updatedRows.length > 0) {
        await Promise.all(
          updatedRows.map(async (row) => {
            await updateColorSetting(row.id, row);
          })
        );
        toast.success(
          mes("success.customersUpdated", { count: updatedRows.length })
        );
      }

      // Reset edited rows after saving
      setRowData((prevData) =>
        prevData.map((row) => ({
          ...row,
          isError: false,
          isSaved: true,
        }))
      );
      setEditedRows([]);

      return { success: true, message: mes("save.success") };
    } catch (error) {
      let errorMessage = mes("save.error", { error: "Unknown error" });

      if (error instanceof Error) {
        errorMessage = mes("save.error", { error: error.message });
      } else if (
        typeof error === "object" &&
        error !== null &&
        "response" in error
      ) {
        errorMessage =
          (error as { response?: { data?: { message?: string } } }).response
            ?.data?.message || "API error";
      }

      toast.error(mes("error.processingRows", { error: errorMessage }));

      return { success: false, message: errorMessage };
    }
  }, [editedRows, mes]);

  return (
    <>
      <div style={{ float: "right" }}>
        <ActionButtons
          onAdd={onAdd}
          onDelete={onDelete}
          onSave={onSave}
          rowSelected={gridRef.current?.api.getSelectedNodes()?.length || 0}
        />
      </div>

      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        maxRowsVisible={10}
        columnFlex={1}
        gridRef={gridRef}
        onCellValueChanged={(params: { data: ExtendedColorSetting }) => {
          if (
            !editedRows.some(
              (r) => r.tempId === params.data.tempId || r.id === params.data.id
            )
          ) {
            setEditedRows((prev) => [...prev, params.data]);
          }
        }}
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
