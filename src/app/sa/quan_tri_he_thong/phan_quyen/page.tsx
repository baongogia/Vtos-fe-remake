/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcategorySelect from "@/components/basicUI/CapiSelect/CategorySelect";
import CRoleSelect from "@/components/basicUI/CapiSelect/RoleSelect";
import LayoutContent from "@/components/layoutContent";
import { dtoUserGroup } from "@/model/sa/userGroup";
import {
  getPermission,
  getUserGroup,
  updatePermission,
} from "@/services/sa/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { IoChevronUp } from "react-icons/io5";
// import AgGridComponent from "../cau_hinh_menu/AgGrid";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import Loading from "@/components/LoadingPage";
import "./index.scss";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

interface FormValues {
  searchTerm2: string;
  searchTerm: string;
  roleName: string;
  moduleName: string;
}

// Kiểu dữ liệu cho Permission
export interface dtoPermission {
  menu?: string;
  function: string;
  all: boolean;
  view: boolean;
  create: boolean;
  update: boolean;
  delete: boolean;
  children?: dtoPermission[]; // danh sách children
  type?: string; // "parent" hoặc "child"
  id?: string;
  isExpanded?: boolean;
  [key: string]: any; // Cho phép các thuộc tính khác
}

interface CellRendererParams {
  value: boolean;
  data: dtoPermission & { type: string; isExpanded: boolean };
}

interface ColumnDef extends ColDef {
  cellRenderer?: (params: CellRendererParams) => JSX.Element | string;
}

const scopeKeyMapping: Record<string, string> = {
  view: "view",
  delete: "delete",
  create: "create",
  update: "update",
};

// Hàm convert dữ liệu permission
function transformPermissions(data: any[]) {
  const groupedByParent: Record<string, any[]> = data.reduce((acc, item) => {
    const parentName = item.attributes?.parent?.[0] || "Unknown Parent";
    if (!acc[parentName]) {
      acc[parentName] = [];
    }
    acc[parentName].push(item);
    return acc;
  }, {});

  // Chuyển thành cấu trúc parent - child
  return Object.entries(groupedByParent).map(([parentName, items]) => {
    const children = items.map((item) => {
      const scopes = item.scopes.reduce(
        (acc: any, scope: any) => {
          const lowerCaseName = scope.name.toLowerCase();
          const key = scopeKeyMapping[lowerCaseName];
          if (key) {
            // Ưu tiên phiên bản viết thường hoặc nếu chưa có giá trị
            if (!acc.hasOwnProperty(key) || scope.name === lowerCaseName) {
              acc[key] = scope.enabled;
            }
          }
          return acc;
        },
        { view: false, create: false, update: false, delete: false }
      );
      const id = item._id;

      return {
        type: "child",
        menu: item.name,
        function: item.displayName,
        id: id,
        resourceID: id,
        all: Object.values(scopes).every((perm) => perm),
        ...scopes,
        isExpanded: false,
      };
    });
    const parentId = items[0]?._id || "Unknown Parent ID";
    const parentAll = children.every((child) => child.all);
    const parentView = children.every((child) => child.view);
    const parentCreate = children.every((child) => child.create);
    const parentUpdate = children.every((child) => child.update);
    const parentDelete = children.every((child) => child.delete);
    return {
      type: "parent",
      menu: parentName,
      function: "",
      id: parentId,
      resourceID: parentId,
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

function Permission() {
  const mes = useTranslations("HandleNotion");
  const [loading, setLoading] = useState(false);
  const t = useTranslations("Permission");
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  // Phân quyền tất cả
  const [isAllPermissions, setIsAllPermissions] = useState(true);
  // Phần người dùng
  const gridRefUserList = useRef<AgGridReact>(null);
  const [rowDataUserList, setRowDataUserList] = useState<dtoUserGroup[]>([]);
  const fetchDataUser = useCallback(async (roleName: string) => {
    try {
      const searchFilter: any = [];
      const res = await getUserGroup(roleName, searchFilter);
      const modifiedData = res.data.map((row: any) => ({
        ...row,
        fullName: `${row.firstName} ${row.lastName}`,
      }));
      setRowDataUserList(modifiedData);
    } catch (error: any) {
      showError(error.response?.data || "Error fetching data");
    }
  }, []);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRefUserList.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  const columnDefsUserList: ColDef[] = useMemo(
    () => [
      { field: "username", headerName: t("userID"), editable: false },
      { field: "fullName", headerName: t("userName"), editable: false },
    ],
    [t]
  );

  useEffect(() => {
    if (gridRefUserList.current) {
      gridRefUserList.current.api.refreshHeader();
    }
  }, [t]);

  // Phần menu phân quyền
  const [gridData, setGridData] = useState<
    (dtoPermission & { type: string; isExpanded: boolean })[]
  >([]);
  const [originalData, setOriginalData] = useState<
    (dtoPermission & { type: string; isExpanded: boolean })[]
  >([]);
  const [editedRows, setEditedRows] = useState<
    (dtoPermission & { type: string; isExpanded: boolean })[]
  >([]);
  const [scopeMappings, setScopeMappings] = useState<Record<string, string>>(
    {}
  );
  const gridRefPermission = useRef<AgGridReact>(null);

  // Custom search function để search toàn bộ dữ liệu bao gồm cả children đang ẩn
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
        }, [] as (dtoPermission & { type: string; isExpanded: boolean })[]);

        setGridData(flattenedData);
        return;
      }

      const searchLower = searchValue.toLowerCase();
      const filteredData: (dtoPermission & {
        type: string;
        isExpanded: boolean;
      })[] = [];

      originalData.forEach((item) => {
        if (item.type === "parent") {
          let parentMatches = false;
          let hasMatchingChildren = false;
          const matchingChildren: (dtoPermission & {
            type: string;
            isExpanded: boolean;
          })[] = [];

          // Kiểm tra parent có match không
          if (
            item.menu?.toLowerCase().includes(searchLower) ||
            item.function?.toLowerCase().includes(searchLower)
          ) {
            parentMatches = true;
          }

          // Kiểm tra children có match không
          if (item.children) {
            item.children.forEach((child) => {
              if (
                child.menu?.toLowerCase().includes(searchLower) ||
                child.function?.toLowerCase().includes(searchLower)
              ) {
                hasMatchingChildren = true;
                matchingChildren.push({
                  ...child,
                  type: child.type || "child",
                  isExpanded: child.isExpanded ?? false,
                });
              }
            });
          }

          // Nếu parent hoặc children match, thêm vào kết quả
          if (parentMatches || hasMatchingChildren) {
            const expandedParent = {
              ...item,
              isExpanded: hasMatchingChildren, // Tự động mở nếu có children match
            };

            filteredData.push(expandedParent);

            // Nếu có children match hoặc parent match và được mở, thêm children vào
            if (hasMatchingChildren) {
              filteredData.push(...matchingChildren);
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

  const fetchData = useCallback(
    async (roleName: string, moduleName: string) => {
      if (!roleName) {
        showWarning(t("selectRole"));
        return;
      }
      try {
        const searchFilter: any = [];
        const res = await getPermission(roleName, searchFilter, moduleName);
        const data = res.data;
        if (data.length <= 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
        const scopeMapping: Record<string, string> = {};
        data.forEach((item: any) => {
          if (item.scopes && Array.isArray(item.scopes)) {
            item.scopes.forEach((scope: any) => {
              if (scope.id && scope.name) {
                const lowerCaseName = scope.name.toLowerCase();
                // Ưu tiên phiên bản viết thường nếu chưa có trong mapping
                // hoặc nếu scope hiện tại là viết thường
                if (
                  !scopeMapping[lowerCaseName] ||
                  scope.name === lowerCaseName
                ) {
                  scopeMapping[lowerCaseName] = scope.id;
                }
              }
            });
          }
        });
        setScopeMappings(scopeMapping);

        const transformedData = transformPermissions(data);
        setOriginalData(transformedData);
        setGridData(transformedData);
        setIsAllPermissions(true);
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      }
    },
    [t, mes]
  );

  const handleSelectRole = (selectedRole: any) => {
    form.setFieldsValue({ roleName: selectedRole.roleName });
  };

  const handleRowClick = useCallback(
    (row: dtoPermission & { type: string; isExpanded: boolean }) => {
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
          const updatedData = prevData.map((item) =>
            item.id === row.id && item.type === "parent"
              ? { ...item, isExpanded: !item.isExpanded }
              : item
          );

          const flattenedData = updatedData.reduce((acc, item) => {
            if (item.type === "parent") {
              acc.push(item);
              if (item.isExpanded) {
                // Tìm children từ originalData thay vì từ prevData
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
          }, [] as (dtoPermission & { type: string; isExpanded: boolean })[]);

          return flattenedData;
        });
      }
    },
    [originalData]
  );

  const onFinish = (values: FormValues) => {
    console.log(values);
    const roleName = form.getFieldValue("roleName");
    const moduleName = form.getFieldValue("moduleName");
    fetchData(roleName, moduleName);
    fetchDataUser(roleName);
  };

  const columnDefs: ColumnDef[] = useMemo(
    () => [
      {
        headerName: t("menu"),
        field: "menu",
        editable: false,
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
                  className={`${params.data.isExpanded ? "openPer" : "closed"}`}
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
        headerName: t("function"),
        field: "function",
        editable: false,
      },
      {
        headerName: t("all"),
        field: "all",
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
    [t, handleRowClick]
  );

  // Kiểm tra check box thay đổi
  const handleCheckboxChange = (
    field: string,
    value: boolean,
    row: dtoPermission & { type: string; isExpanded: boolean }
  ) => {
    setGridData((prevData) => {
      const updatedData = prevData.map((item) => {
        // Case 1: Update 1 hàng parent
        if (
          item.id === row.id &&
          item.type === "parent" &&
          row.type === "parent"
        ) {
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

          // Thêm updatedItem và children vào editedRows, đảm bảo không bị lặp
          setEditedRows((prevEditedRows) => {
            const childIds = (updatedItem.children || []).map(
              (child) => child.id
            );
            const filteredRows = prevEditedRows.filter(
              (editedRow) =>
                editedRow.id !== row.id && !childIds.includes(editedRow.id)
            );
            const newEditedRows = [
              ...filteredRows,
              updatedItem,
              ...(updatedItem.children || []).map((child) => ({
                ...child,
                type: child.type || "child",
                isExpanded: child.isExpanded ?? false,
              })),
            ];
            return newEditedRows;
          });

          return updatedItem;
        }

        // Update children hiển thị khi parent được update
        if (
          item.type === "child" &&
          row.type === "parent" &&
          prevData.some(
            (parent) =>
              parent.id === row.id &&
              parent.type === "parent" &&
              parent.children?.some((child) => child.id === item.id)
          )
        ) {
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

        // Case 2: Thay đổi 1 hàng children - chỉ update parent chứa child đó
        if (
          item.type === "parent" &&
          item.children?.some(
            (child) => child.id === row.id && row.type === "child"
          )
        ) {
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

          // Thay đổi permissions parent dựa trên children
          const parentAll = updatedChildren.every(
            (child) =>
              child.view && child.create && child.update && child.delete
          );

          const updatedItem = {
            ...item,
            all: parentAll,
            view: updatedChildren.every((child) => child.view),
            create: updatedChildren.every((child) => child.create),
            update: updatedChildren.every((child) => child.update),
            delete: updatedChildren.every((child) => child.delete),
            children: updatedChildren,
          };

          // Thêm updated parent và children vào editedRows, đảm bảo không bị lặp
          setEditedRows((prevEditedRows) => {
            const editedChild = updatedChildren.find(
              (child) => child.id === row.id
            );
            const filteredRows = prevEditedRows.filter(
              (editedRow) =>
                editedRow.id !== row.id &&
                editedRow.id !== item.id &&
                (!editedChild || editedRow.id !== editedChild.id)
            );
            const newEditedRows = [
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
            return newEditedRows;
          });

          return updatedItem;
        }

        // Case 3: Update chính child row đó trong gridData (khi nó đã được flatten)
        if (
          item.id === row.id &&
          item.type === "child" &&
          row.type === "child"
        ) {
          const updatedChild = {
            ...item,
            [field]: value,
            ...(field === "all" && {
              view: value,
              create: value,
              update: value,
              delete: value,
            }),
          };

          // Thêm child vào editedRows
          setEditedRows((prevEditedRows) => {
            const filteredRows = prevEditedRows.filter(
              (editedRow) => editedRow.id !== row.id
            );
            return [
              ...filteredRows,
              {
                ...updatedChild,
                type: "child",
                isExpanded: false,
              },
            ];
          });

          return updatedChild;
        }

        return item;
      });

      return updatedData;
    });
  };

  const handleSelectAll = useCallback(() => {
    setGridData((prevData) =>
      prevData.map((row) => {
        const updatedRow = {
          ...row,
          all: isAllPermissions,
          view: isAllPermissions,
          create: isAllPermissions,
          update: isAllPermissions,
          delete: isAllPermissions,
          children:
            row.children?.map((child) => ({
              ...child,
              all: isAllPermissions,
              view: isAllPermissions,
              create: isAllPermissions,
              update: isAllPermissions,
              delete: isAllPermissions,
              type: child.type || "child",
              isExpanded: child.isExpanded ?? false,
            })) || [],
        };

        setEditedRows((prevEditedRows) => {
          const childIds = (updatedRow.children || []).map((child) => child.id);
          const filteredRows = prevEditedRows.filter(
            (editedRow) =>
              editedRow.id !== row.id && !childIds.includes(editedRow.id)
          );
          return [
            ...filteredRows,
            updatedRow,
            ...(updatedRow.children || []).map((child) => ({
              ...child,
              type: child.type || "child",
              isExpanded: child.isExpanded ?? false,
            })),
          ];
        });

        return updatedRow;
      })
    );
  }, [isAllPermissions]);

  const toggleAllPermissions = useCallback(() => {
    setIsAllPermissions((prev) => !prev);
    handleSelectAll();
  }, [handleSelectAll]);

  const onSave = useCallback(async () => {
    if (editedRows.length === 0) {
      showWarning(t("noChangesToSave"));
      return;
    }
    setLoading(true);
    const resourcesToUpdateMap: Map<
      string,
      { resourceId: string; scopeIds: string[]; roleName: string }
    > = new Map();

    editedRows.forEach((row) => {
      if (row.type === "child") {
        const resourceData: {
          resourceId: string;
          scopeIds: string[];
          roleName: string;
        } = {
          resourceId: row.resourceID,
          scopeIds: [],
          roleName: form.getFieldValue("roleName"),
        };

        if (row.view) resourceData.scopeIds.push(scopeMappings.view);
        if (row.create) resourceData.scopeIds.push(scopeMappings.create);
        if (row.update) resourceData.scopeIds.push(scopeMappings.update);
        if (row.delete) resourceData.scopeIds.push(scopeMappings.delete);

        resourcesToUpdateMap.set(resourceData.resourceId, resourceData);
      }

      row.children?.forEach((child) => {
        const childResourceData: {
          resourceId: string;
          scopeIds: string[];
          roleName: string;
        } = {
          resourceId: child.resourceID,
          scopeIds: [],
          roleName: form.getFieldValue("roleName"),
        };

        if (child.view) childResourceData.scopeIds.push(scopeMappings.view);
        if (child.create) childResourceData.scopeIds.push(scopeMappings.create);
        if (child.update) childResourceData.scopeIds.push(scopeMappings.update);
        if (child.delete) childResourceData.scopeIds.push(scopeMappings.delete);

        resourcesToUpdateMap.set(
          childResourceData.resourceId,
          childResourceData
        );
      });
    });

    const resourcesToUpdate = Array.from(resourcesToUpdateMap.values());

    try {
      await updatePermission(form.getFieldValue("roleName"), resourcesToUpdate);
      showSuccess(t("updateOk"));
      fetchData(
        form.getFieldValue("roleName"),
        form.getFieldValue("moduleName")
      );
    } catch (error: any) {
      showError(error.response?.data || t("updateFailed"));
    } finally {
      setLoading(false);
    }
  }, [editedRows, t, form, scopeMappings, fetchData]);

  useEffect(() => {
    if (gridRefPermission.current) {
      gridRefPermission.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const buttonProps = {
    return: (
      <>
        <Cbutton
          origin={{
            bgcolor: "#FFF",
            color: "#5DC9EF",
            hoverBgColor: "#5DC9EF",
            hoverColor: "#fff",
            border: "1px solid #5DC9EF",
          }}
          style={{ marginRight: "12px", width: "100%" }}
          onClick={toggleAllPermissions}
        >
          {isAllPermissions ? t("permitAll") : t("notPermitAll")}
        </Cbutton>
      </>
    ),
  };

  if (!isClient) {
    return null;
  }

  return (
    <>
      <Form
        form={form}
        onFinish={onFinish}
        className="from-quey"
        layout="vertical"
      >
        <div className="permission-form-container">
          <Row gutter={12} className="row-container">
            <Col span={4} className="gutter-row">
              <Form.Item name="roleName">
                <CRoleSelect
                  onSelectRole={handleSelectRole}
                  label={t("pickAccountGroup")}
                  style={{
                    width: "100%",
                    height: "36px",
                  }}
                />
              </Form.Item>
            </Col>
            <Col span={4} className="gutter-row">
              <Form.Item name="moduleName">
                <CcategorySelect
                  label={t("pickCategory")}
                  style={{
                    width: "100%",
                    height: "36px",
                  }}
                />
              </Form.Item>
            </Col>
            <Col
              span={16}
              className="gutter-row"
              style={{ display: "flex", justifyContent: "flex-end" }}
            >
              <Button
                htmlType="submit"
                className="btn-query"
                type="default"
                style={{
                  padding: "18px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  color: "#EFB008",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
              </Button>
            </Col>
          </Row>
        </div>
      </Form>
      <LayoutContent
        layoutType={2}
        content1={
          <>
            {loading && (
              <Loading fullscreen={true} message={t("savingSystem")} />
            )}
            <AgGridComponent
              rowData={gridData}
              columnDefs={columnDefs}
              gridRef={gridRefPermission}
              maxRowsVisible={12}
              // gridHeight={800}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChangedPer,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                hideAdd: true,
                hideDelete: true,
                onSave: onSave,
                buttonProps: buttonProps,
                showAddRowsModal: true,
                modalInitialCount: 1,
              }}
            />
          </>
        }
        content2={
          <div>
            <>
              <AgGridComponent
                rowData={rowDataUserList}
                columnDefs={columnDefsUserList}
                gridRef={gridRefUserList}
                maxRowsVisible={12}
                // gridHeight={800}
                showSearch={true}
                inputSearchProps={{
                  id: "filter-text-box",
                  placeholder: t("search"),
                  onInput: onFilterTextBoxChanged,
                }}
                showActionButtons={false}
              />
            </>
          </div>
        }
      />
    </>
  );
}

export default Permission;
