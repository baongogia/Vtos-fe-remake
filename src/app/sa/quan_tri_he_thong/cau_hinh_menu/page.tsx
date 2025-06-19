/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { deleteMenu, getMenu, updateMenu } from "@/services/sa/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IoChevronUp } from "react-icons/io5";
import { toast } from "react-toastify";
import AgGridComponent2 from "./AgGrid";
import "./index.scss";
import Loading from "@/components/LoadingPage";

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

function MenuConfiguration() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("MenuConfiguration");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [gridData, setGridData] = useState<
    (dtoMenuConfiguration & { type: string; isExpanded: boolean })[]
  >([]);
  const [editedRows, setEditedRows] = useState<
    (dtoMenuConfiguration & { type: string; isExpanded: boolean })[]
  >([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await getMenu();
      const data = res.data;
      const transformedData = transformPermissions(data);
      setGridData(transformedData);
    } catch (error: any) {
      toast.error(error.response?.data || "Error fetching data");
    }
  }, []);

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
    [t]
  );

  const handleCheckboxChange = (
    field: string,
    value: boolean,
    row: dtoMenuConfiguration & { type: string; isExpanded: boolean }
  ) => {
    setGridData((prevData) => {
      const updatedData = prevData.map((item) => {
        // Case 1: Updating a parent row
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

          // Add the updated parent and children to editedRows, ensuring no duplicates
          setEditedRows((prevEditedRows) => {
            const childIds = (updatedItem.children || []).map(
              (child) => child.id
            );
            const filteredRows = prevEditedRows.filter(
              (editedRow) =>
                editedRow.id !== row.id && !childIds.includes(editedRow.id)
            );
            return [
              ...filteredRows,
              updatedItem,
              ...(updatedItem.children || []).map((child) => ({
                ...child,
                type: child.type || "child",
                isExpanded: child.isExpanded ?? false,
              })),
            ];
          });

          return updatedItem;
        }

        // Case 2: Updating a child row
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
              : { ...child }
          );

          // Update parent permissions based on children
          const parentAll = updatedChildren.every(
            (child) =>
              child.view && child.create && child.update && child.delete
          );
          const parentView = updatedChildren.every((child) => child.view);
          const parentCreate = updatedChildren.every((child) => child.create);
          const parentUpdate = updatedChildren.every((child) => child.update);
          const parentDelete = updatedChildren.every((child) => child.delete);

          const updatedItem = {
            ...item,
            all: parentAll,
            view: parentView,
            create: parentCreate,
            update: parentUpdate,
            delete: parentDelete,
            children: updatedChildren,
          };

          // Add the updated parent and child to editedRows, ensuring no duplicates
          setEditedRows((prevEditedRows) => {
            const editedChild = updatedChildren.find(
              (child) => child.id === row.id
            );
            const filteredRows = prevEditedRows.filter(
              (editedRow) =>
                editedRow.id !== row.id &&
                (!editedChild || editedRow.id !== editedChild.id)
            );
            return [
              ...filteredRows,
              updatedItem,
              ...(editedChild
                ? [
                    {
                      ...editedChild,
                      type: editedChild.type || "child",
                      isExpanded: editedChild.isExpanded ?? false,
                    },
                  ]
                : []),
            ];
          });

          return updatedItem;
        }

        // Case 3: Update the child row directly in gridData (for flattened rows)
        if (item.id === row.id && item.type === "child") {
          const updatedItem = {
            ...item,
            [field]: value,
            ...(field === "all" && {
              view: value,
              create: value,
              update: value,
              delete: value,
            }),
          };

          // Add the updated child to editedRows
          setEditedRows((prevEditedRows) => {
            const filteredRows = prevEditedRows.filter(
              (editedRow) => editedRow.id !== row.id
            );
            return [
              ...filteredRows,
              {
                ...updatedItem,
                type: updatedItem.type || "child",
                isExpanded: updatedItem.isExpanded ?? false,
              },
            ];
          });

          // Also update the child in the parent's children array
          return (
            prevData
              .map((parentItem) => {
                if (
                  parentItem.type === "parent" &&
                  parentItem.children?.some((child) => child.id === row.id)
                ) {
                  const updatedChildren = parentItem.children.map((child) =>
                    child.id === row.id ? updatedItem : { ...child }
                  );
                  const parentAll = updatedChildren.every(
                    (child) =>
                      child.view && child.create && child.update && child.delete
                  );
                  const parentView = updatedChildren.every(
                    (child) => child.view
                  );
                  const parentCreate = updatedChildren.every(
                    (child) => child.create
                  );
                  const parentUpdate = updatedChildren.every(
                    (child) => child.update
                  );
                  const parentDelete = updatedChildren.every(
                    (child) => child.delete
                  );

                  return {
                    ...parentItem,
                    all: parentAll,
                    view: parentView,
                    create: parentCreate,
                    update: parentUpdate,
                    delete: parentDelete,
                    children: updatedChildren,
                  };
                }
                return parentItem;
              })
              .find((parentItem) => parentItem.id === item.id) || updatedItem
          );
        }

        return item;
      });

      // Rebuild flattened gridData to reflect expanded state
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

  const scopeKeyMapping: Record<string, string> = {
    view: "view",
    delete: "delete",
    create: "create",
    update: "update",
  };

  function transformPermissions(data: any[]) {
    const groupedByParent: Record<string, any[]> = data.reduce((acc, item) => {
      const parentName = item.attributes?.parent?.[0] || "Unknown Parent";
      if (!acc[parentName]) {
        acc[parentName] = [];
      }
      acc[parentName].push(item);
      return acc;
    }, {});

    return Object.entries(groupedByParent).map(([parentName, items]) => {
      const children = items.map((item) => {
        const scopes = item.scopes.reduce(
          (acc: any, scope: any) => {
            const key = scopeKeyMapping[scope.name.toLowerCase()];
            if (key) {
              acc[key] = scope.enabled || true;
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
  }

  const handleRowClick = (
    row: dtoMenuConfiguration & { type: string; isExpanded: boolean }
  ) => {
    if (row.type === "parent") {
      setGridData((prevData) => {
        const updatedData = prevData.map((item) =>
          item.id === row.id && item.type === "parent"
            ? { ...item, isExpanded: !item.isExpanded }
            : item
        );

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
    }
  };

  const viewMapping = {
    id: "2f60209e-aafe-42f6-b6ef-0836011ff99f",
    name: "View",
  };
  const updateMapping = {
    id: "b9c18f89-d49c-457a-a474-bf89971ce391",
    name: "Update",
  };
  const deleteMapping = {
    id: "3f2c6a69-806a-4395-9511-37c81362dd51",
    name: "Delete",
  };
  const createMapping = {
    id: "bb1b436e-2127-4c18-b74d-b55e9786a6a4",
    name: "Create",
  };

  const onSave = useCallback(async () => {
    if (editedRows.length === 0) {
      toast.warning(t("noChangesToSave"));
      return;
    }
    setLoading(true);
    const payload: {
      resourceId: string;
      menu: string;
      screenName: string;
      function: string;
      attributes: {
        parent: [string];
      };
      scopes: { id: string; name: string }[];
    }[] = [];

    editedRows.forEach((row) => {
      if (row.type === "child") {
        const menuData: {
          resourceId: string;
          menu: string;
          screenName: string;
          function: string;
          attributes: {
            parent: [string];
          };
          scopes: { id: string; name: string }[];
        } = {
          resourceId: row.id!,
          menu: row.menu,
          screenName: row.screenName,
          function: row.function,
          attributes: {
            parent: [row.parent || ""],
          },
          scopes: [],
        };

        if (row.view) menuData.scopes.push(viewMapping);
        if (row.create) menuData.scopes.push(createMapping);
        if (row.update) menuData.scopes.push(updateMapping);
        if (row.delete) menuData.scopes.push(deleteMapping);

        payload.push(menuData);
      }
    });

    try {
      await updateMenu(payload);
      toast.success(t("successUpdate"));
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data || t("updateFailed"));
    } finally {
      setLoading(false);
    }
  }, [editedRows, t]);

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
        toast.success(mes("success.rowsDeleted"));
        fetchData();
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [gridData, mes]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoMenuConfiguration[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          unitKey: `${Date.now()}_${i}`,
          menu: "",
          screenName: "",
          function: "",
          all: false,
          view: false,
          create: false,
          update: false,
          delete: false,
        });
      }
      // Use unshift to add new rows to the top
      // setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
      setIsModalVisible(false); // Close modal
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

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
        <label htmlFor="newRowsCount">{t("addQuestion")}</label>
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
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Col>
                <InputSearch
                  placeholder={t("search")}
                  id="filter-text-box"
                  onInput={onFilterTextBoxChanged}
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
                  rowSelected={0}
                />
              </div>
            </div>
            {loading && <Loading fullscreen={true} message={t("savingMenu")} />}
            <AgGridComponent2
              gridHeight={880}
              rowData={gridData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={11}
              columnFlex={1}
            />
          </>
        }
      />
    </>
  );
}

export default MenuConfiguration;
