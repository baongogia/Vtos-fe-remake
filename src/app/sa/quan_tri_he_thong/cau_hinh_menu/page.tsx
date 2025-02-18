/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { deleteMenu, getMenu, updateMenu } from "@/services/sa/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Col } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IoChevronUp } from "react-icons/io5";
import { toast } from "react-toastify";
import AgGridComponent2 from "./AgGrid";
import "./index.scss";
import Loading from "@/components/LoadingPage";
export interface dtoMenuConfiguration {
  id: string;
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
  [key: string]: any;
}

interface CellRendererParams {
  value: boolean;
  data: dtoMenuConfiguration & { type: string; isExpanded: boolean };
}

//Phần meunu chính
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
  const [loading, setLoading] = useState(false);
  const fetchData = useCallback(async () => {
    try {
      const res = await getMenu();
      const data = res.data;
      // Chuyển đổi dữ liệu
      const transformedData = transformPermissions(data);
      setGridData(transformedData);
    } catch (error: any) {
      toast.error(error.response?.data || "Error fetching data");
    }
  }, [gridData]);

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
    [gridData]
  );

  const handleCheckboxChange = (
    field: string,
    value: boolean,
    row: dtoMenuConfiguration & { type: string; isExpanded: boolean }
  ) => {
    setGridData((prevData) => {
      const updatedData = prevData.map((item) => {
        if (item.id === row.id) {
          const updatedItem = {
            ...item,
            [field]: value,
            ...(field === "all" && {
              view: value,
              create: value,
              update: value,
              delete: value,
            }),
            children: item.children?.map((child) => ({
              ...child,
              [field]: value,
              ...(field === "all" && {
                view: value,
                create: value,
                update: value,
                delete: value,
              }),
            })),
          };

          setEditedRows((prevEditedRows) => [
            ...prevEditedRows.filter((editedRow) => editedRow.id !== row.id),
            updatedItem,
          ]);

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

          // Cập nhật lại quyền cho menu cha nếu các quyền của menu con đã thay đổi
          const parentAll = updatedChildren.every(
            (child) =>
              child.view && child.create && child.update && child.delete
          );

          return {
            ...item,
            all: parentAll,
            view: updatedChildren.every((child) => child.view),
            create: updatedChildren.every((child) => child.create),
            update: updatedChildren.every((child) => child.update),
            delete: updatedChildren.every((child) => child.delete),
            children: updatedChildren,
          };
        }

        return item;
      });

      return updatedData;
    });
  };

  const scopeKeyMapping: Record<string, string> = {
    view: "view",
    delete: "delete",
    create: "create",
    update: "update",
  };

  function transformPermissions(data: any[]) {
    // Nhóm các items theo parent
    const groupedByParent: Record<string, any[]> = data.reduce((acc, item) => {
      const parentName = item.attributes?.parent?.[0] || "Unknown Parent";
      if (!acc[parentName]) {
        acc[parentName] = [];
      }
      acc[parentName].push(item);
      return acc;
    }, {});

    // Tạo dữ liệu theo dạng menu cha và menu con
    return Object.entries(groupedByParent).map(([parentName, items]) => {
      const children = items.map((item) => {
        const scopes = item.scopes.reduce(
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
        console.log(id);

        return {
          type: "child",
          menu: item.name,
          screenName: item.name,
          resourceId: id,
          function: item.displayName,
          all: Object.values(scopes).every((perm) => perm),
          parent: parentName, // Gán parent name vào menu con
          ...scopes,
        };
      });

      const parentId = items[0]?.id || "Unknown Parent ID";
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
      // Cập nhật trạng thái isExpanded của menu cha được nhấn
      const updatedData = gridData.map((item) =>
        item.menu === row.menu && item.type === "parent"
          ? { ...item, isExpanded: !item.isExpanded } // Chỉ thay đổi trạng thái của menu cha đang được nhấn
          : item
      );
      if (JSON.stringify(updatedData) !== JSON.stringify(gridData)) {
        const flattenedData = updatedData.reduce((acc, item) => {
          if (item.type === "parent") {
            acc.push(item);
            // Nếu menu cha được mở, thêm các menu con vào
            if (item.isExpanded) {
              const children = gridData.find(
                (parent) =>
                  parent.menu === item.menu && parent.type === "parent"
              )?.children;
              if (children) {
                acc.push(
                  ...children.map((child: any) => ({
                    ...child,
                    type: "child", // Đảm bảo rằng đây là menu con
                    isExpanded: false, // Menu con không bị ảnh hưởng khi mở/đóng menu cha
                  }))
                );
              }
            }
          } else if (
            item.type === "child" &&
            updatedData.some(
              (parent) =>
                parent.menu === item.menu &&
                parent.type === "parent" &&
                parent.isExpanded
            )
          ) {
            // Nếu menu cha đang mở, giữ các menu con
            acc.push(item);
          }
          return acc;
        }, [] as (dtoMenuConfiguration & { type: string; isExpanded: boolean })[]);

        setGridData(flattenedData); // Cập nhật dữ liệu mới
      }
    }
  };

  // const onSave = async () => {
  //   try {
  //     for (const row of gridData) {
  //       if (row.type === "child") {
  //         // Chuẩn bị dữ liệu scopes từ trạng thái checkbox
  //         const scopes = [];
  //         if (row.view) {
  //           scopes.push({
  //             id: "2f60209e-aafe-42f6-b6ef-0836011ff99f",
  //             name: "View",
  //           });
  //         }
  //         if (row.update) {
  //           scopes.push({
  //             id: "b9c18f89-d49c-457a-a474-bf89971ce391",
  //             name: "Update",
  //           });
  //         }
  //         if (row.delete) {
  //           scopes.push({
  //             id: "3f2c6a69-806a-4395-9511-37c81362dd51",
  //             name: "Delete",
  //           });
  //         }
  //         if (row.create) {
  //           scopes.push({
  //             id: "bb1b436e-2127-4c18-b74d-b55e9786a6a4",
  //             name: "Create",
  //           });
  //         }
  //         await updateMenu({
  //           resourceId: row.id,
  //           name: row.screenName,
  //           displayName: row.function,
  //           attributes: {
  //             parent: [row.parent],
  //           },
  //           scopes, // Truyền scopes đã xử lý
  //         });
  //       }
  //     }
  //     toast.success("Lưu thành công!");
  //     fetchData();
  //   } catch (error: any) {
  //     console.error("Error updating menu:", error);
  //     toast.error("Đã xảy ra lỗi khi lưu dữ liệu!");
  //   }
  // };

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
    }
    setLoading(true);
    const payload: {
      resourceId: string;
      name: string;
      displayName: string;
      attributes: {
        parent: [string];
      };
      scopes: { id: string; name: string }[];
    }[] = [];

    editedRows.forEach((row) => {
      if (row.type === "child") {
        const menuData: {
          resourceId: string;
          name: string;
          displayName: string;
          attributes: {
            parent: [string];
          };
          scopes: { id: string; name: string }[];
        } = {
          resourceId: row.id,
          name: row.screenName,
          displayName: row.function,
          attributes: {
            parent: [row.parent],
          },
          scopes: [],
        };

        if (row.view) menuData.scopes.push(viewMapping);
        if (row.create) menuData.scopes.push(createMapping);
        if (row.update) menuData.scopes.push(updateMapping);
        if (row.delete) menuData.scopes.push(deleteMapping);

        payload.push(menuData);
      }

      row.children?.forEach((child) => {
        const childResourceData: {
          resourceId: string;
          name: string;
          displayName: string;
          attributes: {
            parent: [string];
          };
          scopes: { id: string; name: string }[];
        } = {
          resourceId: child.id,
          name: child.screenName,
          displayName: child.function,
          attributes: {
            parent: [child.parent],
          },
          scopes: [],
        };

        if (child.view) childResourceData.scopes.push(viewMapping);
        if (child.create) childResourceData.scopes.push(createMapping);
        if (child.update) childResourceData.scopes.push(updateMapping);
        if (child.delete) childResourceData.scopes.push(deleteMapping);

        payload.push(childResourceData);
      });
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
  }, [editedRows]);

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      try {
        for (const data of selectedData) {
          if (data.id) {
            await deleteMenu(data.id); // Xóa từng khách hàng dựa trên cusID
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

  // const handleModalOk = useCallback(() => {
  //   if (newRowsCount > 0) {
  //     const newRows: any[] = [];
  //     for (let i = 0; i < newRowsCount; i++) {
  //       newRows.push({
  //         name: "",
  //         displayName: "",
  //         attributes: {
  //           parent: [""],
  //         },
  //         scopes: [
  //           {
  //             id: "3f2c6a69-806a-4395-9511-37c81362dd51",
  //             name: "Delete",
  //           },
  //           {
  //             id: "2f60209e-aafe-42f6-b6ef-0836011ff99f",
  //             name: "View",
  //           },
  //           {
  //             id: "bb1b436e-2127-4c18-b74d-b55e9786a6a4",
  //             name: "create",
  //           },
  //           {
  //             id: "b9c18f89-d49c-457a-a474-bf89971ce391",
  //             name: "update",
  //           },
  //         ],
  //       });
  //     }
  //     setGridData((prev) => [...newRows, ...prev]); // Thêm các dòng mới vào rowData
  //     toast.success(t("rowadded"));
  //   } else {
  //     toast.error(t("plsvalid"));
  //   }
  // }, [newRowsCount, gridData, t]);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <>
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
                  // onAdd={handleModalOk}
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
