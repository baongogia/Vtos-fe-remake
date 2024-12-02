/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CRoleSelect from "@/components/basicUI/CapiSelect/RoleSelect";
import AgGridComponent from "@/components/basicUI/cTableAG";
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
import { useForm } from "antd/es/form/Form";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { IoChevronUp } from "react-icons/io5";
import { toast } from "react-toastify";
import "./index.scss";
import Cbutton from "@/components/basicUI/Cbutton";

interface FormValues {
  searchTerm2: string;
  searchTerm: string;
  roleName: string;
}

export interface dtoPermission {
  menu?: string;
  function: string;
  all: boolean;
  view: boolean;
  add: boolean;
  edit: boolean;
  delete: boolean;
  children?: dtoPermission[];
  type?: string;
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
  const t = useTranslations("Permission");
  const [isClient, setIsClient] = useState(false);
  const [isAllPermissions, setIsAllPermissions] = useState(false);
  //Phần danh sách USER
  const gridRefUserList = useRef<AgGridReact>(null);
  const [rowDataUserList, setRowDataUserList] = useState<dtoUserGroup[]>([]);
  const [searchTerm2, setSearchTerm2] = useState("");
  const [form] = useForm();
  const fetchDataUser = useCallback(
    async (roleName: string, searchTerm2: string = "") => {
      try {
        const searchFilter: any = searchTerm2
          ? [{ key: "username", type: "ilike", value: searchTerm2 }]
          : [];
        const res = await getUserGroup(roleName, searchFilter);
        console.log(res);

        const modifiedData = res.data.map((row: any) => ({
          ...row,
          fullName: `${row.firstName} ${row.lastName}`,
        }));
        setRowDataUserList(modifiedData);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  const onSearchUser = useCallback((value: string) => {
    setSearchTerm2(value);
  }, []);

  const columnDefsUserList: ColDef[] = useMemo(
    () => [
      { field: "username", headerName: t("userID"), editable: true },
      { field: "fullName", headerName: t("userName"), editable: true },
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
  const [searchTerm, setSearchTerm] = useState("");
  const gridRefPermission = useRef<AgGridReact>(null);
  const fetchData = useCallback(
    async (roleName: string, searchTerm: string = "") => {
      try {
        const searchFilter: any = searchTerm
          ? [{ key: "roleName", type: "ilike", value: searchTerm }]
          : [];
        const res = await getPermission(roleName, searchFilter);
        const data = res.data;

        // Chuyển đổi dữ liệu
        const transformedData = transformPermissions(data);
        setGridData(transformedData);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  const handleSelectRole = (selectedRole: any) => {
    form.setFieldsValue({ roleName: selectedRole.roleName });
  };

  const onFinish = (values: FormValues) => {
    console.log(values);
    const roleName = form.getFieldValue("roleName");
    fetchData(roleName, searchTerm);
    fetchDataUser(roleName, searchTerm2);
  };

  const onSearch = useCallback(
    (value: string) => {
      setSearchTerm(value);
      const roleName = form.getFieldValue("roleName");
      fetchData(roleName, value);
    },
    [fetchData, form]
  );

  const columnDefs: ColumnDef[] = [
    {
      headerName: t("menu"),
      field: "menu",
      editable: false,
      flex: 2,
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
                className={`${params.data.isExpanded ? "open" : "closed"}`}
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
      flex: 2,
      editable: false,
    },
    {
      headerName: t("all"),
      field: "all",
      flex: 1,
      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
      onCellValueChanged: (params) =>
        handleCheckboxChange(params.data, "all", params.newValue),
    },
    {
      headerName: t("view"),
      field: "view",
      flex: 1,
      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
      onCellValueChanged: (params) =>
        handleCheckboxChange(params.data, "view", params.newValue),
    },
    {
      headerName: t("add"),
      field: "add",
      flex: 1,

      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
      onCellValueChanged: (params) =>
        handleCheckboxChange(params.data, "add", params.newValue),
    },
    {
      headerName: t("edit"),
      field: "edit",
      flex: 1,

      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
      onCellValueChanged: (params) =>
        handleCheckboxChange(params.data, "edit", params.newValue),
    },
    {
      headerName: t("delete"),
      field: "delete",
      flex: 1,
      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
      onCellValueChanged: (params) =>
        handleCheckboxChange(params.data, "delete", params.newValue),
    },
  ];

  const scopeKeyMapping: Record<string, string> = {
    View: "view",
    Delete: "delete",
    create: "add",
    update: "edit",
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
            const key = scopeKeyMapping[scope.name]; // Đưa tới đúng name từng scope
            if (key) {
              acc[key] = scope.enabled;
            }
            return acc;
          },
          { view: false, add: false, edit: false, delete: false }
        );

        return {
          type: "child",
          menu: item.name,
          function: item.displayName,
          all: Object.values(scopes).every((perm) => perm),
          ...scopes,
        };
      });

      return {
        type: "parent",
        menu: parentName,
        function: "",
        all: false,
        view: false,
        add: false,
        edit: false,
        delete: false,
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
          ? { ...item, isExpanded: !item.isExpanded }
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
        setGridData(flattenedData); // Cập nhật danh sách hiển thị
      }
    }
  };
  const handleCheckboxChange = useCallback(
    (
      row: dtoPermission & { type: string; isExpanded: boolean },
      field: string,
      newValue: boolean
    ) => {
      const updatedGridData = gridData.map((item) => {
        // Update parent menu
        if (item.type === "parent" && item.menu === row.menu) {
          const updatedFields =
            field === "all"
              ? {
                  all: newValue,
                  view: newValue,
                  add: newValue,
                  edit: newValue,
                  delete: newValue,
                }
              : { [field]: newValue };
          // Update child menus
          const updatedChildren = item.children?.map((child) => ({
            ...child,
            ...updatedFields,
          }));

          return {
            ...item,
            ...updatedFields,
            children: updatedChildren || [],
          };
        }
        // Update child menu if it matches
        if (item.type === "child" && row.menu === item.menu) {
          const updatedFields =
            field === "all"
              ? {
                  all: newValue,
                  view: newValue,
                  add: newValue,
                  edit: newValue,
                  delete: newValue,
                }
              : { [field]: newValue };
          return {
            ...item,
            ...updatedFields,
          };
        }
        return item;
      });
      setGridData(updatedGridData); // Update gridData state
    },
    [gridData]
  );

  const onSave = async () => {
    try {
      // Lấy menu và tên quyền
      const updatedPermissions = gridData.map((item) => {
        const updatedScopes = item.children?.map((child) => ({
          id: child.id,
          name: child.type,
          enabled: child.view || child.add || child.delete || child.edit,
        }));

        return {
          name: item.menu,
          display: item.function,
          scopes: updatedScopes || [],
          _id: item._id,
        };
      });

      // request body
      const payload = {
        resources: updatedPermissions.map((permission) => ({
          resourceId: permission._id,
          scopeIds: permission.scopes.map((scope) => scope.id),
          roleName: form.getFieldValue("roleName"),
        })),
      };
      const roleName = form.getFieldValue("roleName");
      await updatePermission(roleName, payload);
      toast.success(t("success"));
    } catch (error) {
      console.log("Error at update permission" + error);
      toast.error(t("failed"));
    }
  };

  const handlePermissionForAll = () => {
    const updatedGridData = gridData.map((item) => {
      if (item.type === "parent") {
        const updatedFields = {
          all: !isAllPermissions,
          view: !isAllPermissions,
          add: !isAllPermissions,
          edit: !isAllPermissions,
          delete: !isAllPermissions,
        };
        // Cập nhật tất cả các menu con của menu cha
        const updatedChildren = item.children?.map((child) => ({
          ...child,
          ...updatedFields,
        }));
        return {
          ...item,
          ...updatedFields,
          children: updatedChildren || [],
        };
      }
      // Cập nhật các menu con nếu có
      const updatedFields = {
        all: !isAllPermissions,
        view: !isAllPermissions,
        add: !isAllPermissions,
        edit: !isAllPermissions,
        delete: !isAllPermissions,
      };
      return {
        ...item,
        ...updatedFields,
      };
    });
    // Cập nhật trạng thái gridData và trạng thái của button
    setGridData(updatedGridData);
    setIsAllPermissions(!isAllPermissions);
  };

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
          <Row
            style={{
              display: "flex",
              justifyContent: "space-between",
            }}
            className="row-container"
          >
            <Col span={4}>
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
            <Col>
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
              <InputSearch placeholder={t("search")} onSearch={onSearch} />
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
                  onClick={handlePermissionForAll}
                >
                  {isAllPermissions ? t("notPermitAll") : t("permitAll")}
                </Cbutton>
                <ActionButtons onSave={onSave} isAddDelete isDeleteDelete />
              </div>
            </div>
            <AgGridComponent
              rowData={gridData}
              columnDefs={columnDefs}
              gridRef={gridRefPermission}
              maxRowsVisible={12}
              columnFlex={0}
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
                  onSearch={onSearchUser}
                />
              </div>

              <AgGridComponent
                rowData={rowDataUserList}
                columnDefs={columnDefsUserList}
                gridRef={gridRefUserList}
                maxRowsVisible={12}
                columnFlex={1}
              />
            </>
          </div>
        }
      />
    </>
  );
}

export default Permission;
