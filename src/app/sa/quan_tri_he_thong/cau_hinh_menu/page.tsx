/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AutoCompleteWithLabel from "@/components/basicUI/CAutoCompleteLabel";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import Loading from "@/components/LoadingPage";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import {
  addMenu,
  deleteMenu,
  getListParentName,
  getMenu,
  updateMenu,
} from "@/services/sa/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IoChevronUp } from "react-icons/io5";
import AgGridComponent2 from "./AgGrid";
import "./index.scss";

export interface dtoMenuConfiguration {
  id?: string;
  unitKey?: string;
  menu: string;
  screenName: string;
  function: string;
  all: boolean;
  view: boolean;
  create: boolean;
  update: boolean;
  delete: boolean;
  isExpanded?: boolean;
  children?: dtoMenuConfiguration[];
  type?: string;
  parent?: string;
  resourceId?: string;
  [key: string]: any;
}

interface CellRendererParams {
  value: boolean;
  data: dtoMenuConfiguration & { type: string; isExpanded: boolean };
}

interface ColumnDef extends ColDef {
  cellRenderer?: (params: CellRendererParams) => JSX.Element | string;
}

interface ChangedValue {
  id: string;
  data: Partial<dtoMenuConfiguration>;
}

function MenuConfiguration() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("MenuConfiguration");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [gridData, setGridData] = useState<
    (dtoMenuConfiguration & { type: string; isExpanded: boolean })[]
  >([]);
  const [originalData, setOriginalData] = useState<
    (dtoMenuConfiguration & { type: string; isExpanded: boolean })[]
  >([]);
  const [editedRows, setEditedRows] = useState<
    (dtoMenuConfiguration & { type: string; isExpanded: boolean })[]
  >([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [parentNameOptions, setparentNameOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [selectedResourceName, setSelectedResourceName] = useState("");
  // Tạo record mapping cho scope name -> id
  const [scopeMappings, setScopeMappings] = useState<Record<string, string>>(
    {}
  );

  // recorde để kiểm tra trạng thái true/false cho từng permission
  const scopeKeyMapping: Record<string, string> = useMemo(
    () => ({
      view: "view",
      delete: "delete",
      create: "create",
      update: "update",
    }),
    []
  );

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  // Hàm convert dữ liệu permission
  const transformPermissions = useCallback(
    (data: any[]) => {
      const groupedByParent: Record<string, any[]> = data.reduce(
        (acc, item) => {
          const parentName = item.attributes?.parent?.[0] || "Unknown Parent";
          if (!acc[parentName]) {
            acc[parentName] = [];
          }
          acc[parentName].push(item);
          return acc;
        },
        {}
      );

      // Chuyển thành cấu trúc parent - child
      return Object.entries(groupedByParent).map(([parentName, items]) => {
        const children = items.map((item) => {
          const scopesRaw = Array.isArray(item.scopes) ? item.scopes : [];
          const scopes = scopesRaw.reduce(
            (acc: any, scope: any) => {
              const key = scopeKeyMapping[scope.name.toLowerCase()];
              if (key) {
                acc[key] = true;
              }
              return acc;
            },
            { view: false, create: false, update: false, delete: false }
          );
          const id = item.id;

          return {
            type: "child",
            menu: item.name,
            screenName: item.name,
            resourceId: id,
            function: item.displayName,
            id: id,
            all: Object.values(scopes).every((perm) => perm),
            parent: parentName,
            ...scopes,
            isExpanded: false,
          };
        });

        const parentId = items[0]?.id || `parent-${parentName}`;
        const parentAll = children.every((child) => child.all);
        const parentView = children.every((child) => child.view);
        const parentCreate = children.every((child) => child.create);
        const parentUpdate = children.every((child) => child.update);
        const parentDelete = children.every((child) => child.delete);

        return {
          type: "parent",
          menu: parentName,
          screenName: "",
          function: "",
          id: parentId,
          all: parentAll,
          view: parentView,
          create: parentCreate,
          update: parentUpdate,
          delete: parentDelete,
          isExpanded: false,
          children,
        };
      });
    },
    [scopeKeyMapping]
  );

  const fetchData = useCallback(async () => {
    try {
      const res = await getMenu();
      const data = res.data;

      // Mapping từng id của từng resource với scope name
      const scopeMapping: Record<string, string> = {};
      data.forEach((item: any) => {
        if (item.scopes && Array.isArray(item.scopes)) {
          item.scopes.forEach((scope: any) => {
            if (scope.id && scope.name) {
              scopeMapping[scope.name.toLowerCase()] = scope.id;
            }
          });
        }
      });
      setScopeMappings(scopeMapping);

      const transformedData = transformPermissions(data);
      setOriginalData(transformedData);
      setGridData(transformedData);
    } catch (error: any) {
      showError(error.response?.data || "Error fetching data");
    }
  }, [transformPermissions]);

  const fetchListParentName = async () => {
    try {
      const res = await getListParentName();
      const data = res.data.data;
      setparentNameOptions(data);
    } catch (error: any) {
      showError(error.response?.data || "Error fetching data");
    }
  };

  useEffect(() => {
    fetchListParentName();
  }, []);

  // Xử lý expand/collapse
  const handleRowClick = useCallback(
    (row: dtoMenuConfiguration & { type: string; isExpanded: boolean }) => {
      if (row.type === "parent") {
        // Cập nhật originalData
        setOriginalData((prevOriginalData) =>
          prevOriginalData.map((item) =>
            item.id === row.id && item.type === "parent"
              ? { ...item, isExpanded: !item.isExpanded }
              : item
          )
        );

        setGridData((prevData) => {
          // Nếu là parent thì isExpanded
          const updatedData = prevData.map((item) =>
            item.id === row.id && item.type === "parent"
              ? { ...item, isExpanded: !item.isExpanded }
              : item
          );

          // re-render lại grid
          const flattenedData = updatedData.reduce((acc, item) => {
            if (item.type === "parent") {
              acc.push(item);
              if (item.isExpanded) {
                const originalParent = originalData.find(
                  (orig) => orig.id === item.id && orig.type === "parent"
                );
                if (originalParent?.children) {
                  acc.push(
                    ...originalParent.children.map((child) => ({
                      ...child,
                      type: child.type || "child",
                      isExpanded: child.isExpanded ?? false,
                      resourceId: child.id,
                    }))
                  );
                }
              }
            }
            return acc;
          }, [] as (dtoMenuConfiguration & { type: string; isExpanded: boolean })[]);
          return flattenedData;
        });
      }
    },
    [originalData]
  );

  const columnDefs: ColumnDef[] = useMemo(
    () => [
      {
        headerName: t("menu"),
        field: "menu",
        editable: true,
        width: 230,
        cellStyle: (params) => {
          if (params.data.type === "child") {
            return { display: "none" };
          }
          return { display: "block" };
        },
        cellRenderer: (params: CellRendererParams) => {
          if (params.data.type === "parent") {
            return (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  cursor: "pointer",
                }}
                onClick={() => handleRowClick(params.data)}
              >
                {params.value}
                <span
                  className={`${
                    params.data.isExpanded ? "openMenu" : "closed"
                  }`}
                  style={{
                    marginLeft: "4px",
                    marginBottom: "2px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    transition: "all 1s",
                  }}
                >
                  <IoChevronUp size={20} />
                </span>
              </div>
            );
          } else if (params.data.type === "child") {
            return <div style={{ paddingLeft: "20px" }}>{params.value}</div>;
          }
          return <span>{params.value}</span>;
        },
      },
      {
        headerName: t("screenName"),
        field: "screenName",
        width: 240,
        editable: true,
      },
      {
        headerName: t("function"),
        field: "function",
        width: 230,
        editable: true,
      },
      {
        headerName: t("all"),
        field: "all",
        width: 140,
        cellStyle: {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
        cellRenderer: (params: CellRendererParams) => (
          <input
            type="checkbox"
            checked={params.value}
            onChange={(e) =>
              handleCheckboxChange("all", e.target.checked, params.data)
            }
          />
        ),
      },
      {
        headerName: t("view"),
        field: "view",
        width: 140,
        cellStyle: {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
        cellRenderer: (params: CellRendererParams) => (
          <input
            type="checkbox"
            checked={params.value}
            onChange={(e) =>
              handleCheckboxChange("view", e.target.checked, params.data)
            }
          />
        ),
      },
      {
        headerName: t("add"),
        field: "create",
        width: 140,
        cellStyle: {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
        cellRenderer: (params: CellRendererParams) => (
          <input
            type="checkbox"
            checked={params.value}
            onChange={(e) =>
              handleCheckboxChange("create", e.target.checked, params.data)
            }
          />
        ),
      },
      {
        headerName: t("edit"),
        field: "update",
        width: 140,
        cellStyle: {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
        cellRenderer: (params: CellRendererParams) => (
          <input
            type="checkbox"
            checked={params.value}
            onChange={(e) =>
              handleCheckboxChange("update", e.target.checked, params.data)
            }
          />
        ),
      },
      {
        headerName: t("delete"),
        field: "delete",
        width: 140,
        cellStyle: {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
        cellRenderer: (params: CellRendererParams) => (
          <input
            type="checkbox"
            checked={params.value}
            onChange={(e) =>
              handleCheckboxChange("delete", e.target.checked, params.data)
            }
          />
        ),
      },
    ],
    [handleRowClick, t]
  );

  // Thay đổi khi bấm checkbox
  const handleCheckboxChange = (
    field: string,
    value: boolean,
    row: dtoMenuConfiguration & { type: string; isExpanded: boolean }
  ) => {
    const rowId = row.id || row.unitKey;
    if (!rowId) return;

    // Update changedValues
    setChangedValues((prev) => {
      const existingItemIndex = prev.findIndex((item) => item.id === rowId);
      const updatedData = {
        [field]: value,
        ...(field === "all" && {
          view: value,
          create: value,
          update: value,
          delete: value,
        }),
      };
      if (existingItemIndex !== -1) {
        const updatedChangedValues = [...prev];
        updatedChangedValues[existingItemIndex] = {
          ...updatedChangedValues[existingItemIndex],
          data: {
            ...updatedChangedValues[existingItemIndex].data,
            ...updatedData,
          },
        };
        return updatedChangedValues;
      }
      return [...prev, { id: rowId, data: updatedData }];
    });

    // Update editedRows
    setEditedRows((prev) => {
      const updatedRows = prev.filter((r) => (r.id || r.unitKey) !== rowId);
      const updatedRow = {
        ...row,
        [field]: value,
        ...(field === "all" && {
          view: value,
          create: value,
          update: value,
          delete: value,
        }),
      };
      updatedRows.push(updatedRow);
      return updatedRows;
    });

    // Update gridData
    setGridData((prevData) => {
      const updatedData = prevData.map((item) => {
        if (item.id === row.id && item.type === "parent") {
          const updatedItem = {
            ...item,
            [field]: value,
            ...(field === "all" && {
              view: value,
              create: value,
              update: value,
              delete: value,
            }),
            children:
              item.children?.map((child) => ({
                ...child,
                [field]: value,
                ...(field === "all" && {
                  view: value,
                  create: value,
                  update: value,
                  delete: value,
                }),
              })) || [],
          };
          return updatedItem;
        }
        if (item.children?.some((child) => child.id === row.id)) {
          const updatedChildren = item.children.map((child) =>
            child.id === row.id
              ? {
                  ...child,
                  [field]: value,
                  ...(field === "all" && {
                    view: value,
                    create: value,
                    update: value,
                    delete: value,
                  }),
                }
              : child
          );
          const parentAll = updatedChildren.every(
            (child) =>
              child.view && child.create && child.update && child.delete
          );
          const parentView = updatedChildren.every((child) => child.view);
          const parentCreate = updatedChildren.every((child) => child.create);
          const parentUpdate = updatedChildren.every((child) => child.update);
          const parentDelete = updatedChildren.every((child) => child.delete);
          return {
            ...item,
            all: parentAll,
            view: parentView,
            create: parentCreate,
            update: parentUpdate,
            delete: parentDelete,
            children: updatedChildren,
          };
        }
        if (item.id === row.id && item.type === "child") {
          return {
            ...item,
            [field]: value,
            ...(field === "all" && {
              view: value,
              create: value,
              update: value,
              delete: value,
            }),
          };
        }
        return item;
      });

      const flattenedData = updatedData.reduce((acc, item) => {
        if (item.type === "parent") {
          acc.push(item);
          if (item.isExpanded) {
            acc.push(
              ...(item.children || []).map((child) => ({
                ...child,
                type: child.type || "child",
                isExpanded: child.isExpanded ?? false,
                resourceId: child.id,
              }))
            );
          }
        }
        return acc;
      }, [] as (dtoMenuConfiguration & { type: string; isExpanded: boolean })[]);
      return flattenedData;
    });
  };

  const onCellValueChanged = useCallback((event: any) => {
    const { newValue, data, colDef } = event;
    const rowId = data.id || data.unitKey;
    if (!rowId) return;

    const fieldName = colDef.field;
    if (!fieldName) return;

    // Update changedValues
    setChangedValues((prev) => {
      const existingItemIndex = prev.findIndex((item) => item.id === rowId);
      if (existingItemIndex !== -1) {
        const updatedChangedValues = [...prev];
        updatedChangedValues[existingItemIndex] = {
          ...updatedChangedValues[existingItemIndex],
          data: {
            ...updatedChangedValues[existingItemIndex].data,
            [fieldName]: newValue,
          },
        };
        return updatedChangedValues;
      }
      return [...prev, { id: rowId, data: { [fieldName]: newValue } }];
    });

    // Update editedRows
    setEditedRows((prev) => {
      const updatedRows = prev.filter(
        (row) => (row.id || row.unitKey) !== rowId
      );
      updatedRows.push({ ...data, [fieldName]: newValue });
      if (gridRef.current && gridRef.current.api) {
        gridRef.current.api.refreshCells({
          force: true,
          rowNodes: [event.node],
        });
      }
      return updatedRows;
    });

    const matchRow = (a: any, b: any) =>
      (a.id || a.unitKey) === (b.id || b.unitKey);
    // Update gridData for parent or child
    setGridData((prevData) => {
      const updatedData = prevData.map((item) => {
        if (matchRow(item, data) && item.type === "parent") {
          return { ...item, [fieldName]: newValue };
        }

        if (item.children?.some((child) => matchRow(child, data))) {
          const updatedChildren = item.children.map((child) =>
            matchRow(child, data) ? { ...child, [fieldName]: newValue } : child
          );
          return { ...item, children: updatedChildren };
        }

        if (matchRow(item, data) && item.type === "child") {
          return { ...item, [fieldName]: newValue };
        }

        return item;
      });

      const flattenedData = updatedData.reduce((acc, item) => {
        if (item.type === "parent") {
          acc.push(item);
          if (item.isExpanded) {
            acc.push(
              ...(item.children || []).map((child) => ({
                ...child,
                type: child.type || "child",
                isExpanded: child.isExpanded ?? false,
                resourceId: child.id,
              }))
            );
          }
        }
        return acc;
      }, [] as (dtoMenuConfiguration & { type: string; isExpanded: boolean })[]);

      return flattenedData;
    });
  }, []);

  const validateRowData = (row: dtoMenuConfiguration) => {
    if (row.type === "child") {
      return true;
    }
    if (row.type === "parent") {
      return row.menu.trim() !== "";
    }
    return true;
  };

  const onSave = useCallback(async () => {
    if (editedRows.length === 0) {
      showWarning(t("noChangesToSave"));
      return;
    }
    setLoading(true);

    try {
      const newRows = editedRows.filter(
        (row) => !row.id && row.unitKey && row.type === "child"
      );
      const updatedRows = editedRows.filter(
        (row) => row.id && row.type === "child"
      );

      const updatedParents = editedRows.filter(
        (row) => row.id && row.type === "parent"
      );

      const allRowsValidate = [...newRows, ...updatedRows, ...updatedParents];
      const invalidRows = allRowsValidate.filter(
        (row) => !validateRowData(row)
      );

      if (invalidRows.length > 0) {
        setGridData((prevData) =>
          prevData.map((row) =>
            invalidRows.some(
              (invalidRow) =>
                (invalidRow.id || invalidRow.unitKey) ===
                (row.id || row.unitKey)
            )
              ? { ...row, isError: true }
              : { ...row, isError: false }
          )
        );
        showError(mes("errorUpdate"));
        setLoading(false);
        return;
      }

      // New child rows
      if (newRows.length > 0) {
        const newPayload = newRows.map((row) => ({
          name: row.screenName,
          displayName: row.function,
          attributes: {
            parent: [row.parent || "Default Parent"],
          },
          scopes: [
            ...(row.view ? [{ name: "view" }] : []),
            ...(row.create ? [{ name: "create" }] : []),
            ...(row.update ? [{ name: "update" }] : []),
            ...(row.delete ? [{ name: "delete" }] : []),
          ],
        }));
        await addMenu(newPayload);
        showSuccess(mes("success.rowsAdded", { count: newRows.length }));
      }

      // Updated child rows
      if (updatedRows.length > 0) {
        const updatePayload = updatedRows.map((row) => {
          const changedData =
            changedValues.find((cv) => cv.id === row.id)?.data || {};
          return {
            resourceId: row.id!,
            name: changedData.screenName ?? row.screenName,
            displayName: changedData.function ?? row.function,
            attributes: {
              parent: [row.parent || "Default Parent"],
            },
            scopes: [
              ...(changedData.view ?? row.view
                ? [{ id: scopeMappings.view, name: "view" }]
                : []),
              ...(changedData.create ?? row.create
                ? [{ id: scopeMappings.create, name: "create" }]
                : []),
              ...(changedData.update ?? row.update
                ? [{ id: scopeMappings.update, name: "update" }]
                : []),
              ...(changedData.delete ?? row.delete
                ? [{ id: scopeMappings.delete, name: "delete" }]
                : []),
            ],
          };
        });
        await updateMenu(updatePayload);
        showSuccess(t("successUpdate"));
      }

      // Updated parent rows
      if (updatedParents.length > 0) {
        const parentPayload = updatedParents.map((row) => ({
          resourceId: row.id!,
          name:
            changedValues.find((cv) => cv.id === row.id)?.data.menu || row.menu,
          displayName: row.menu,
          attributes: {
            parent: [],
          },
          scopes: [
            ...(row.view ? [{ id: scopeMappings.view, name: "view" }] : []),
            ...(row.create
              ? [{ id: scopeMappings.create, name: "create" }]
              : []),
            ...(row.update
              ? [{ id: scopeMappings.update, name: "update" }]
              : []),
            ...(row.delete
              ? [{ id: scopeMappings.delete, name: "delete" }]
              : []),
          ],
        }));

        await updateMenu(parentPayload);
        // showSuccess(t("parentsUpdated", { count: updatedParents.length }));
      }

      setEditedRows([]);
      setChangedValues([]);
      await fetchData();
    } catch (error: any) {
      showError(t("updateFailed"));
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [editedRows, changedValues, t, fetchData, mes, scopeMappings]);

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      try {
        for (const data of selectedData) {
          if (data.id) {
            await deleteMenu(data.id);
          }
        }
        const remainingRows = gridData.filter(
          (row) => !selectedData.some((data) => data.id === row.id)
        );
        setGridData(remainingRows);
        showSuccess(mes("success.rowsDeleted"));
        fetchData();
      } catch (error: any) {
        showError(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [gridData, mes, fetchData]);

  const addRow = useCallback(() => {
    setIsModalVisible(true);
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount <= 0) {
      showError(mes("errorUpdate"));
      setLoading(false);
      return;
    }

    const timestamp = Date.now();
    const newRows = Array.from({ length: newRowsCount }, (_, i) => ({
      unitKey: `${timestamp}_${i}`,
      menu: "",
      screenName: "",
      function: "",
      all: true,
      view: true,
      create: true,
      update: true,
      delete: true,
      type: "child",
      isExpanded: false,
      parent: selectedResourceName,
    }));

    setEditedRows((prev) => [...newRows, ...prev]);

    setGridData((prev) => {
      const filteredPrev = prev.filter(
        (item) => item.type !== "child" || item.parent !== selectedResourceName
      );
      const updatedData = [...filteredPrev];
      const parentIndex = updatedData.findIndex(
        (item) => item.menu === selectedResourceName && item.type === "parent"
      );

      if (parentIndex === -1) {
        updatedData.push({
          type: "parent",
          menu: selectedResourceName,
          screenName: "",
          function: "",
          all: false,
          view: false,
          create: false,
          update: false,
          delete: false,
          isExpanded: true,
          children: newRows,
        });
      } else {
        const parent = updatedData[parentIndex];
        updatedData[parentIndex] = {
          ...parent,
          children: [...(parent.children || []), ...newRows],
          isExpanded: true,
        };
      }

      const result: typeof updatedData = [];
      const existingChildKeys = new Set(
        updatedData
          .filter((item) => item.type === "child")
          .map((child) => child.unitKey)
      );
      for (const item of updatedData) {
        result.push(item);
        if (item.isExpanded && item.children?.length) {
          for (const child of item.children) {
            if (!existingChildKeys.has(child.unitKey)) {
              result.push({
                ...child,
                type: "child",
                isExpanded: child.isExpanded ?? false,
                resourceId: child.id,
              });
            }
          }
        }
      }

      return result;
    });

    setIsModalVisible(false);
    showSuccess(mes("success.rowsAdded", { count: newRowsCount }));
  }, [newRowsCount, selectedResourceName, mes]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

  const handleCustomSearch = useCallback(
    (searchValue: string) => {
      if (!searchValue.trim()) {
        // Nếu không có search term, hiển thị lại dữ liệu gốc nhưng giữ trạng thái expand
        const flattenedData = originalData.reduce((acc, item) => {
          if (item.type === "parent") {
            acc.push(item);
            if (item.isExpanded && item.children) {
              acc.push(
                ...item.children.map((child) => ({
                  ...child,
                  type: child.type || "child",
                  isExpanded: child.isExpanded ?? false,
                }))
              );
            }
          }
          return acc;
        }, [] as (dtoMenuConfiguration & { type: string; isExpanded: boolean })[]);

        setGridData(flattenedData);
        return;
      }

      const searchLower = searchValue.toLowerCase();
      const filteredData: (dtoMenuConfiguration & {
        type: string;
        isExpanded: boolean;
      })[] = [];

      originalData.forEach((item) => {
        if (item.type === "parent") {
          let parentMatches = false;
          let childMatches = false;
          const hasChildMatching: (dtoMenuConfiguration & {
            type: string;
            isExpanded: boolean;
          })[] = [];

          // Nếu parent match
          if (
            item.menu.toLowerCase().includes(searchLower) ||
            item.function.toLowerCase().includes(searchLower)
          ) {
            parentMatches = true;
          }

          // Nếu children match
          if (item.children) {
            item.children.forEach((child) => {
              if (
                child.menu.toLowerCase().includes(searchLower) ||
                child.function.toLowerCase().includes(searchLower)
              ) {
                childMatches = true;
                hasChildMatching.push({
                  ...child,
                  type: child.type || "child",
                  isExpanded: child.isExpanded ?? false,
                });
              }
            });
          }

          if (parentMatches || childMatches) {
            const expandedParent = {
              ...item,
              isExpanded: childMatches,
            };

            filteredData.push(expandedParent);

            // Nếu có children match hoặc parent match và được mở, thêm children vào
            if (childMatches) {
              filteredData.push(...hasChildMatching);
            } else if (parentMatches && item.children) {
              // Nếu parent match, hiển thị tất cả children của nó
              expandedParent.isExpanded = true;
              filteredData.push(
                ...item.children.map((child) => ({
                  ...child,
                  type: child.type || "child",
                  isExpanded: child.isExpanded ?? false,
                }))
              );
            }
          }
        }
      });
      setGridData(filteredData);
    },
    [originalData]
  );

  const onFilterTextBoxChangedPer = useCallback(() => {
    const searchValue =
      (document.getElementById("filter-text-box") as HTMLInputElement)?.value ||
      "";
    handleCustomSearch(searchValue);
  }, [handleCustomSearch]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <>
      <Modal
        title={t("addNewRow")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div
            style={{ display: "flex", flexDirection: "column", width: "100%" }}
          >
            <label
              style={{ marginBottom: 4, fontWeight: 500 }}
              htmlFor="newRowsCountt"
            >
              {t("addRowsPrompt")}
            </label>
            <input
              type="number"
              id="newRowsCountt"
              value={newRowsCount}
              onChange={(e: any) => setNewRowsCount(Number(e.target.value))}
              onBlur={(e) => {
                const value = Number(e.target.value);
                setNewRowsCount(value <= 0 || isNaN(value) ? 1 : value);
              }}
              style={{
                width: "100%",
                height: 36,
                padding: "4px 8px",
                borderRadius: 4,
                border: "1px solid #d9d9d9",
              }}
            />
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: "100%",
              marginTop: "10px",
            }}
          >
            <label style={{ marginBottom: 4, fontWeight: 500 }}>
              {t("parentResourceName")}
            </label>
            <AutoCompleteWithLabel
              style={{ width: "100%" }}
              label={t("parentResourceName")}
              options={parentNameOptions}
              onChange={(value) => {
                setSelectedResourceName(value);
              }}
            />
          </div>
        </div>
      </Modal>

      <LayoutContent
        layoutType={1}
        content1={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Col>
                <InputSearch
                  placeholder={t("search")}
                  id="filter-text-box"
                  onInput={onFilterTextBoxChangedPer}
                />
              </Col>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "12px",
                }}
              >
                <ActionButtons
                  onAdd={addRow}
                  onDelete={deleteRow}
                  onSave={onSave}
                  rowSelected={rowSelected}
                />
              </div>
            </div>
            {loading && <Loading fullscreen message={t("savingMenu")} />}
            <AgGridComponent2
              gridHeight={880}
              rowData={gridData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={11}
              columnFlex={1}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
            />
          </>
        }
      />
    </>
  );
}

export default MenuConfiguration;
