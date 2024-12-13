/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcategorySelect from "@/components/basicUI/CapiSelect/CategorySelect";
import CRoleSelect from "@/components/basicUI/CapiSelect/RoleSelect";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { dtoUserGroup } from "@/model/sa/userGroup";
import {
  getPermission,
  getUserGroup,
  updatePermission,
} from "@/services/sa/api";
import { ColDef, CellValueChangedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Row } from "antd";
import { useForm } from "antd/es/form/Form";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { IoChevronUp } from "react-icons/io5";
import { toast } from "react-toastify";
import "./index.scss";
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
  const [searchTerm] = useState("");
  const [editedRows, setEditedRows] = useState<dtoPermission[]>([]);
  const gridRefPermission = useRef<AgGridReact>(null);
  const fetchData = useCallback(
    async (roleName: string, searchTerm: string = "", moduleName: string) => {
      if (!roleName) {
        toast.warning(t("selectRole"));
        return;
      }
      try {
        const searchFilter: any = searchTerm
          ? [{ key: "roleName", type: "ilike", value: searchTerm }]
          : [];
        const res = await getPermission(roleName, searchFilter, moduleName);
        const data = res.data;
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
    fetchData(roleName, searchTerm, moduleName);
    fetchDataUser(roleName, searchTerm2);
  };

  const columnDefs: ColumnDef[] = useMemo(
    () => [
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
        field: "create",
        flex: 1,

        cellStyle: {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
        onCellValueChanged: (params) =>
          handleCheckboxChange(params.data, "create", params.newValue),
      },
      {
        headerName: t("edit"),
        field: "update",
        flex: 1,

        cellStyle: {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
        onCellValueChanged: (params) =>
          handleCheckboxChange(params.data, "update", params.newValue),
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
    ],
    [t, gridData]
  );

  const scopeKeyMapping: Record<string, string> = {
    View: "view",
    Delete: "delete",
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
            const key = scopeKeyMapping[scope.name]; // Đưa tới đúng name từng scope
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

  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find((row) => row.id === event.data.id);
      if (existingRow) {
        return prev.map((row) =>
          row.id === event.data.id ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  const handleCheckboxChange = useCallback(
    (
      row: dtoPermission & { type: string; isExpanded: boolean },
      field: string,
      newValue: boolean
    ) => {
      // Cập nhật lại gridData
      setGridData((prevGridData) => {
        const updatedGridData = prevGridData.map((item) => {
          // Nếu item là loại 'parent' và có menu giống row => 'parent' đang được thay đổi
          if (item.type === "parent" && item.menu === row.menu) {
            // Đối tượng `updatedFields` chứa các quyền cập nhật
            const updatedFields =
              field === "all"
                ? {
                    all: newValue,
                    view: newValue,
                    create: newValue,
                    update: newValue,
                    delete: newValue,
                  }
                : { [field]: newValue };
            // Cập nhật tất cả các children của row với các quyền mới
            const updatedChildren = item.children?.map((child) => ({
              ...child,
              ...updatedFields,
            }));
            // Trả về dòng 'parent' với các quyền đã cập nhật
            return {
              ...item,
              ...updatedFields,
              children: updatedChildren || [],
            };
          }
          // Nếu item là loại 'child' và có menu giống item => 'child' đang được thay đổi
          if (item.type === "child" && row.menu === item.menu) {
            const updatedFields =
              field === "all"
                ? {
                    all: newValue,
                    view: newValue,
                    create: newValue,
                    update: newValue,
                    delete: newValue,
                  }
                : { [field]: newValue };
            // Trả về dòng 'child' đã được cập nhật các quyền
            return { ...item, ...updatedFields };
          }
          return item;
        });
        // Kiểm tra dữ liệu mới và dữ liệu cũ không thay đổi, thì không cần cập nhật lại state
        if (JSON.stringify(prevGridData) !== JSON.stringify(updatedGridData)) {
          return updatedGridData;
        }
        return prevGridData;
      });
    },
    []
  );

  const handlePermissionForAll = async () => {
    const updatedGridData = gridData.map((item) => {
      if (item.type === "parent") {
        const updatedFields = {
          all: !isAllPermissions,
          view: !isAllPermissions,
          create: !isAllPermissions,
          update: !isAllPermissions,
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
        create: !isAllPermissions,
        update: !isAllPermissions,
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
      const resourcesToUpdate = editedRows
        .filter(
          (item) => item.type === "child" && Object.values(item).includes(true)
        )
        .map((item) => {
          const selectedScopes = Object.keys(item)
            .filter(
              (key) =>
                key !== "menu" && key !== "function" && item[key] === true
            ) // Filter by checked boxes
            .map((key) => {
              if (key === "view") return scopeMapping["view"];
              if (key === "create") return scopeMapping["create"];
              if (key === "delete") return scopeMapping["delete"];
              if (key === "update") return scopeMapping["update"];
              return null;
            })
            .filter((scope) => scope !== null); // Remove invalid values

          if (selectedScopes.length > 0) {
            return {
              resourceId: item.id,
              scopeIds: selectedScopes,
              roleName: form.getFieldValue("roleName"),
            };
          }
          return null;
        })
        .filter((item) => item !== null); // Remove null items

      try {
        // Perform the update request
        await updatePermission(roleNameString, resourcesToUpdate);
        toast.success(t("updateOk"));

        // Cập nhật gridData với dữ liệu đã chỉnh sửa
        setGridData((prevGridData) =>
          prevGridData.map((item) => {
            const updatedRow = editedRows.find((row) => row.id === item.id);
            return updatedRow ? { ...item, ...updatedRow } : item;
          })
        );
        setEditedRows([]);
      } catch (error) {
        toast.error(t("updateFailed" + error));
      }
    },
    [editedRows, t]
  );

  const toggleAllPermissions = useCallback(() => {
    setIsAllPermissions((prev) => !prev);
    handlePermissionForAll();
  }, [handlePermissionForAll]);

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
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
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
                  {isAllPermissions ? t("notPermitAll") : t("permitAll")}
                </Cbutton>
                <ActionButtons onSave={onSave} />
              </div>
            </div>
            <AgGridComponent
              rowData={gridData}
              columnDefs={columnDefs}
              gridRef={gridRefPermission}
              onCellValueChanged={onCellValueChanged}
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
