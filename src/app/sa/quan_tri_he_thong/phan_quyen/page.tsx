/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcategorySelect from "@/components/basicUI/CapiSelect/CategorySelect";
import CRoleSelect from "@/components/basicUI/CapiSelect/RoleSelect";
import InputSearch from "@/components/basicUI/InputSearch";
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
import { toast } from "react-toastify";
import AgGridComponent from "../cau_hinh_menu/AgGrid";
import "./index.scss";
import Cbutton from "@/components/basicUI/Cbutton";
import Loading from "@/components/LoadingPage";
interface FormValues {
  searchTerm2: string;
  searchTerm: string;
  roleName: string;
  moduleName: string;
}

export interface dtoPermission {
  menu?: string;
  function: string;
  all: boolean;
  view: boolean;
  create: boolean;
  update: boolean;
  delete: boolean;
  children?: dtoPermission[];
  type?: string;
  id?: string;
  isExpanded?: boolean;
  [key: string]: any;
}

interface CellRendererParams {
  value: boolean;
  data: dtoPermission & { type: string; isExpanded: boolean };
}

interface ColumnDef extends ColDef {
  cellRenderer?: (params: CellRendererParams) => JSX.Element | string;
}

function Permission() {
  const mes = useTranslations("HandleNotion");
  const [loading, setLoading] = useState(false);
  const t = useTranslations("Permission");
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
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
      toast.error(error.response?.data || "Error fetching data");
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
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );
  useEffect(() => {
    if (gridRefUserList.current) {
      gridRefUserList.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  //Phần meunu chính
  const [gridData, setGridData] = useState<
    (dtoPermission & { type: string; isExpanded: boolean })[]
  >([]);
  const [editedRows, setEditedRows] = useState<
    (dtoPermission & { type: string; isExpanded: boolean })[]
  >([]);
  // const [rowDataTemp, setRowDataTemp] = useState("");
  const gridRefPermission = useRef<AgGridReact>(null);
  const onFilterTextBoxChangedPer = useCallback(() => {
    gridRefPermission.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  const fetchData = useCallback(
    async (roleName: string, moduleName: string) => {
      if (!roleName) {
        toast.warning(t("selectRole"));
        return;
      }
      try {
        const searchFilter: any = [];
        const res = await getPermission(roleName, searchFilter, moduleName);
        const data = res.data;
        if (data.length <= 0) {
          toast.warning(mes("nofind"));
        } else {
          toast.success(mes("successs"));
        }
        // Chuyển đổi dữ liệu
        const transformedData = transformPermissions(data);
        setGridData(transformedData);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    [gridData]
  );

  const handleSelectRole = (selectedRole: any) => {
    form.setFieldsValue({ roleName: selectedRole.roleName });
  };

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
        width: 200,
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
        width: 200,
      },
      {
        headerName: t("all"),
        field: "all",
        cellStyle: {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
        width: 150,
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
        width: 150,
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
        width: 150,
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
        width: 150,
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
        width: 150,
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
    [t, gridData]
  );

  const handleCheckboxChange = (
    field: string,
    value: boolean,
    row: dtoPermission & { type: string; isExpanded: boolean }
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
            const key = scopeKeyMapping[scope.name.toLowerCase()]; // Đưa tới đúng name từng scope
            if (key) {
              acc[key] = scope.enabled;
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
          resourceID: id, // Set resourceID to id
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
        resourceID: parentId, // Set resourceID to id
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
    row: dtoPermission & { type: string; isExpanded: boolean }
  ) => {
    if (row.type === "parent") {
      const updatedData = gridData.map((item) =>
        item.menu === row.menu && item.type === "parent"
          ? { ...item, isExpanded: !item.isExpanded } // Thay đổi trạng thái isExpanded của dòng cha
          : item
      );
      if (JSON.stringify(updatedData) !== JSON.stringify(gridData)) {
        const flattenedData = updatedData.reduce((acc, item) => {
          if (item.type === "parent") {
            acc.push(item);
            // Nếu nhóm cha đang mở, thêm các phần tử con vào danh sách
            if (item.isExpanded) {
              const children = gridData.find(
                (parent) =>
                  parent.menu === item.menu && parent.type === "parent"
              )?.children;
              if (children) {
                acc.push(
                  ...children.map((child) => ({
                    ...child,
                    type: "child",
                    isExpanded: false,
                    resourceId: child.id,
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
            // Đảm bảo phần tử con của nhóm cha mở vẫn được giữ lại
            acc.push(item);
          }
          return acc;
        }, [] as (dtoPermission & { type: string; isExpanded: boolean })[]);
        setGridData((prevData) => {
          if (JSON.stringify(prevData) !== JSON.stringify(flattenedData)) {
            return flattenedData;
          }
          return prevData;
        });
      }
    }
  };

  const handleSelectAll = () => {
    setGridData((prevData) =>
      prevData.map((row) => {
        const updatedRow = {
          ...row,
          all: isAllPermissions,
          view: isAllPermissions,
          create: isAllPermissions,
          update: isAllPermissions,
          delete: isAllPermissions,
          children: row.children?.map((child) => ({
            ...child,
            all: isAllPermissions,
            view: isAllPermissions,
            create: isAllPermissions,
            update: isAllPermissions,
            delete: isAllPermissions,
          })),
        };

        setEditedRows((prevEditedRows) => [
          ...prevEditedRows.filter((editedRow) => editedRow.id !== row.id),
          updatedRow,
        ]);
        return updatedRow;
      })
    );
  };

  const toggleAllPermissions = useCallback(() => {
    setIsAllPermissions((prev) => !prev);
    handleSelectAll();
  }, [isAllPermissions]);

  const scopeMapping = {
    delete: "3f2c6a69-806a-4395-9511-37c81362dd51",
    update: "b9c18f89-d49c-457a-a474-bf89971ce391",
    view: "2f60209e-aafe-42f6-b6ef-0836011ff99f",
    create: "bb1b436e-2127-4c18-b74d-b55e9786a6a4",
  };

  const onSave = useCallback(
    async (roleNameString: string = "{roleName}") => {
      if (editedRows.length === 0) {
        toast.warning(t("noChangesToSave"));
        return;
      }
      setLoading(true);
      const resourcesToUpdate: {
        resourceId: string;
        scopeIds: string[];
        roleName: string;
      }[] = [];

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

          if (row.view) resourceData.scopeIds.push(scopeMapping.view);
          if (row.create) resourceData.scopeIds.push(scopeMapping.create);
          if (row.update) resourceData.scopeIds.push(scopeMapping.update);
          if (row.delete) resourceData.scopeIds.push(scopeMapping.delete);

          // **Thêm vào danh sách ngay cả khi `scopeIds` rỗng**
          resourcesToUpdate.push(resourceData);
        }

        // Lặp qua các menu con nếu có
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

          if (child.view) childResourceData.scopeIds.push(scopeMapping.view);
          if (child.create)
            childResourceData.scopeIds.push(scopeMapping.create);
          if (child.update)
            childResourceData.scopeIds.push(scopeMapping.update);
          if (child.delete)
            childResourceData.scopeIds.push(scopeMapping.delete);

          resourcesToUpdate.push(childResourceData);
        });
      });

      try {
        await updatePermission(roleNameString, resourcesToUpdate);
        toast.success(t("updateOk"));
        fetchData(
          form.getFieldValue("roleName"),
          form.getFieldValue("moduleName")
        );
      } catch (error: any) {
        toast.error(error.response?.data || t("updateFailed"));
      } finally {
        setLoading(false);
      }
    },
    [editedRows]
  );

  useEffect(() => {
    if (gridRefPermission.current) {
      gridRefPermission.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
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
      <Form
        form={form}
        onFinish={onFinish}
        className="from-quey"
        layout="vertical"
      >
        <div
          style={{
            flex: 2,
            backgroundColor: "#fff",
            height: "auto",
            padding: "12px",
            borderRadius: "10px",
            marginBottom: "12px",
          }}
        >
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
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChangedPer}
              />
              <div
                style={{
                  display: "flex",
                }}
              >
                <Cbutton
                  origin={{
                    bgcolor: "#FFF",
                    color: "#5DC9EF",
                    hoverBgColor: "#5DC9EF",
                    hoverColor: "#fff",
                    border: "1px solid #5DC9EF",
                  }}
                  style={{ marginRight: "12px" }}
                  onClick={toggleAllPermissions}
                >
                  {isAllPermissions ? t("permitAll") : t("notPermitAll")}
                </Cbutton>
                <ActionButtons onSave={onSave} />
              </div>
            </div>
            {loading && (
              <Loading fullscreen={true} message={t("savingSystem")} />
            )}
            <AgGridComponent
              rowData={gridData}
              columnDefs={columnDefs}
              gridRef={gridRefPermission}
              maxRowsVisible={12}
              columnFlex={0}
              gridHeight={800}
            />
          </>
        }
        content2={
          <div>
            <>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "12px",
                }}
              >
                <InputSearch
                  placeholder={t("search")}
                  id="filter-text-box"
                  onInput={onFilterTextBoxChanged}
                />
              </div>

              <AgGridComponent
                rowData={rowDataUserList}
                columnDefs={columnDefsUserList}
                gridRef={gridRefUserList}
                maxRowsVisible={12}
                columnFlex={1}
                gridHeight={800}
              />
            </>
          </div>
        }
      />
    </>
  );
}

export default Permission;
