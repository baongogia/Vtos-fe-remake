/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useRef, useState, useEffect } from "react";
import { Card, Typography, Tooltip } from "antd";
import { useTranslations } from "next-intl";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { showError, showWarning } from "@/hooks/useNotification";
import { showSuccess } from "@/hooks/useNotification";
import {
  addEdiSystemConfig,
  updateEdiSystemConfig,
  deteleEdiSystemConfig,
} from "@/services/edi/api";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";

const { Title } = Typography;

interface TemplateData {
  key?: string;
  id?: number;
  templateName: string;
  isInOut?: string;
}

interface TemplateListProps {
  templateData: TemplateData[];
  setTemplateData: React.Dispatch<React.SetStateAction<TemplateData[]>>;
  isLoadingTemplates: boolean;
  queryContent: string;
  messageType: string;
  onRowClicked: (params: {
    data: { id?: number; templateName: string };
  }) => void;
  onDataChanged?: () => void;
}

const TemplateList: React.FC<TemplateListProps> = ({
  templateData,
  setTemplateData,
  isLoadingTemplates,
  queryContent,
  messageType,
  onRowClicked,
  onDataChanged,
}) => {
  const t = useTranslations("EDIConfig");
  const gridRef = useRef<AgGridReact>(null);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [duplicateNames, setDuplicateNames] = useState<string[]>([]);
  const [hasAutoSelected, setHasAutoSelected] = useState<boolean>(false);
  console.log({ duplicateNames });

  const templateColumns = [
    {
      headerName: t("templateName"),
      field: "templateName",
      editable: true,
      cellEditor: "agTextCellEditor",
      flex: 1,
      cellStyle: (params: any) => {
        const baseStyle = {
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        } as React.CSSProperties;
        if (duplicateNames.includes(params.value)) {
          return {
            ...baseStyle,
            border: "1px solid red",
            backgroundColor: "#ffe6e6",
          } as React.CSSProperties;
        }
        return baseStyle;
      },
      cellRenderer: (params: any) => {
        const value: string = params.value ?? "";
        return (
          <Tooltip placement="top" title={value} mouseEnterDelay={0}>
            <span
              style={{
                display: "inline-block",
                maxWidth: "100%",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {value}
            </span>
          </Tooltip>
        );
      },
    },
    {
      headerName: t("isInOut"),
      field: "isInOut",
      width: 125,
      editable: true,
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: [
          { label: "IN", value: "I" },
          { label: "OUT", value: "O" },
          { label: "ALL", value: "IO" },
        ],
      },
      valueFormatter: (params: any) => {
        if (params.value === "I") return "IN";
        if (params.value === "O") return "OUT";
        if (params.value === "IO") return "ALL";
        if (params.value === undefined || params.value === null) return "";
        return params.value || "";
      },
    },
  ];

  // Phát hiện trùng lặp tên template
  useEffect(() => {
    const allNames = templateData
      .map((template) => template.templateName)
      .filter((name) => name && name.trim() !== "");

    const duplicates = allNames.filter(
      (name, index) => allNames.indexOf(name) !== index
    );

    const newDuplicates = Array.from(new Set(duplicates));
    setDuplicateNames(newDuplicates);

    // Hiển thị cảnh báo nếu có trùng lặp
    if (newDuplicates.length > 0) {
      showWarning(
        t("duplicateTemplateNamesWarning", { names: newDuplicates.join(", ") })
      );
    }
  }, [templateData, t]);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(
    (newRowsCount: number) => {
      if (newRowsCount > 0) {
        const newRows: TemplateData[] = [];

        for (let i = 0; i < newRowsCount; i++) {
          newRows.push({
            key: `${Date.now()}_${i}`,
            templateName: "",
            isInOut: "",
          });
        }

        setTemplateData((prev: TemplateData[]) => [...newRows, ...prev]);
        showSuccess(t("rowsAdded", { count: newRowsCount }));
      } else {
        showError(t("invalidRowCount"));
      }
    },
    [t, setTemplateData]
  );

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  const onSelectionChanged = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
    console.log({ selectedNodes });
  }, []);

  // Reset auto-selection flag when messageType changes
  useEffect(() => {
    setHasAutoSelected(false);
  }, [messageType]);

  // Auto-select first row when template data is loaded for the first time
  useEffect(() => {
    if (templateData.length > 0 && gridRef.current?.api && !hasAutoSelected) {
      setTimeout(() => {
        const firstRowIndex = 0;
        const firstRow =
          gridRef.current?.api.getDisplayedRowAtIndex(firstRowIndex);
        if (firstRow) {
          firstRow.setSelected(true);
          onRowClicked({ data: firstRow.data });
          setHasAutoSelected(true);
        }
      }, 100);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateData]);

  const onSave = useCallback(
    async (rowData?: TemplateData) => {
      try {
        if (!messageType) {
          showError(t("messageTypeRequired"));
          return;
        }
        const dataToSave =
          rowData || gridRef.current?.api.getDisplayedRowAtIndex(0)?.data;
        if (!dataToSave || !dataToSave.templateName?.trim()) {
          showError(t("templateNameRequired"));
          return;
        }

        const normalizedQueryContent =
          queryContent && queryContent.trim() !== ""
            ? queryContent
            : "Query content";

        // Chỉ chặn thêm mới nếu tên trùng với một bản ghi khác trong bảng
        const normalizedName = dataToSave.templateName.trim();
        const isDuplicateForCurrent = templateData.some((item) => {
          const itemName = (item.templateName || "").trim();
          if (itemName !== normalizedName) return false;
          // So sánh khác chính nó (ưu tiên so sánh theo id, fallback theo key)
          if (dataToSave.id != null && item.id != null) {
            return item.id !== dataToSave.id;
          }
          if (dataToSave.key && item.key) {
            return item.key !== dataToSave.key;
          }
          // Khi không có id/key để phân biệt, coi là trùng nếu tên giống
          return true;
        });

        if (!dataToSave.id && isDuplicateForCurrent) {
          return;
        }
        const payload = {
          unitKey: dataToSave.key || String(Date.now()),
          templateName: dataToSave.templateName.trim(),
          messageType: messageType,
          queryContent: normalizedQueryContent,
          isInOut: dataToSave.isInOut || "",
        };

        if (dataToSave.id) {
          // Update existing record - thêm ediTemplateId cho update
          const updatePayload = {
            ...payload,
            ediTemplateId: Number(dataToSave.id),
          };
          await updateEdiSystemConfig(updatePayload);
          showSuccess(t("templateUpdated"));
          if (onDataChanged) onDataChanged();
        } else {
          // Add new record
          const response = await addEdiSystemConfig(payload);
          // Cập nhật id mới vào data
          if (response?.data?.data?.[0]?.id) {
            setTemplateData((prev) =>
              prev.map((item) =>
                item.key === dataToSave.key
                  ? { ...item, id: response.data.data[0].id }
                  : item
              )
            );
          }
          showSuccess(t("templateAdded"));
          if (onDataChanged) onDataChanged();
        }
      } catch (error) {
        console.error("Save error:", error);
        showError(t("saveError"));
      }
    },
    [t, messageType, queryContent, setTemplateData, templateData, onDataChanged]
  );

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { newValue } = event;
      const fieldName: any = event.colDef.field;

      // Keep rowData in sync so edited values persist when selection changes
      setTemplateData((prevRowData) =>
        prevRowData.map((row) =>
          row.key === event.data.key ? { ...row, [fieldName]: newValue } : row
        )
      );

      // Auto-save khi out focus khỏi cell
      if (event.data) {
        onSave(event.data);
      }
    },
    [setTemplateData, onSave]
  );

  const onDelete = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map(
        (node: { data: TemplateData }) => node.data
      );

      try {
        // Gọi API xóa cho các record có id (đã được lưu trên server)
        const deletePromises = selectedData
          .filter((item: TemplateData) => item.id)
          .map((item: TemplateData) => deteleEdiSystemConfig(String(item.id!)));

        if (deletePromises.length > 0) {
          await Promise.all(deletePromises);
        }

        // Cập nhật local state
        setTemplateData((prev: TemplateData[]) =>
          prev.filter(
            (item: TemplateData) =>
              !selectedData.some(
                (selected: TemplateData) =>
                  (selected.id && item.id && selected.id === item.id) ||
                  (selected.key && item.key && selected.key === item.key)
              )
          )
        );

        showSuccess(t("rowsDeleted", { count: selectedNodes.length }));
        // Refresh from server as well
        if (onDataChanged) onDataChanged();
      } catch (error) {
        console.error("Delete error:", error);
        showError(t("deleteError"));
      }
    } else {
      showError(t("noRowsSelected"));
    }
  }, [t, setTemplateData, onDataChanged]);

  return (
    <Card className="table-master-card" size="small">
      <Title level={5} className="card-title">
        {t("templateName")}
      </Title>
      <div className="table-wrapper">
        <AgGridComponent
          rowData={templateData}
          columnDefs={templateColumns as any}
          pagination={false}
          gridRef={gridRef}
          showSearch
          inputSearchProps={{
            id: "filter-text-box",
            placeholder: t("search"),
            onInput: onFilterTextBoxChanged,
          }}
          showActionButtons
          actionButtonsProps={{
            hideSave: true,
            hideDivider: true,
            rowSelected,
            showAddRowsModal: true,
            modalInitialCount: 1,
            onSave: onSave,
            onDelete: onDelete,
            onModalOk: handleModalOk,
          }}
          showExportExcel={false}
          onSelectionChanged={onSelectionChanged}
          onCellValueChanged={onCellValueChanged}
          loading={isLoadingTemplates}
          onRowClicked={onRowClicked}
        />
      </div>
    </Card>
  );
};

export default TemplateList;
