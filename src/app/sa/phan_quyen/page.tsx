/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcategorySelect from "@/components/basicUI/CapiSelect/CategorySelect";
import CRoleSelect from "@/components/basicUI/CapiSelect/RoleSelect";
import Cbutton from "@/components/basicUI/Cbutton";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { dtoUserGroup } from "@/model/sa/userGroup";
import {
  getPermission,
  getUserGroup,
  updatePermission,
} from "@/services/sa/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Row } from "antd";
import { useForm } from "antd/es/form/Form";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { IoChevronUp } from "react-icons/io5";
import { toast } from "react-toastify";
import AgGridComponent from "../cau_hinh_menu/AgGrid";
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
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("Permission");
  const [isClient, setIsClient] = useState(false);
  const [isAllPermissions] = useState(false);
  //Phần danh sách USER
  const gridRefUserList = useRef<AgGridReact>(null);
  const [rowDataUserList, setRowDataUserList] = useState<dtoUserGroup[]>([]);
  const [form] = useForm();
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
  const [editedRows, setEditedRows] = useState<dtoPermission[]>([]);
  const gridRefPermission = useRef<AgGridReact>(null);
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
        checkboxSelection: (params) => params.data.type !== "parent",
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
        width: 140,
      },
      {
        headerName: t("view"),
        field: "view",
        cellStyle: {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
        width: 130,
      },
      {
        headerName: t("add"),
        field: "create",
        cellStyle: {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
        width: 130,
      },
      {
        headerName: t("edit"),
        field: "update",
        width: 130,
        cellStyle: {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
      },
      {
        headerName: t("delete"),
        field: "delete",
        width: 130,
        cellStyle: {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
      },
    ],
    [t, gridData]
  );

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

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { field } = event.colDef;
      const data = event.data;
      const checked = event.newValue;

      if (field === "all" && data.type === "parent") {
        // Cập nhật tất cả các trường của dòng cha và các dòng con
        const updatedRow = {
          ...data,
          view: checked,
          create: checked,
          update: checked,
          delete: checked,
          all: checked,
        };

        setGridData((prevData) => {
          const newData = prevData.map((row) => {
            if (row.id === data.id) {
              return { ...row, ...updatedRow };
            } else if (row.parentId === data.id) {
              return {
                ...row,
                view: checked,
                create: checked,
                update: checked,
                delete: checked,
                all: checked,
              };
            }
            return row;
          });

          return newData;
        });

        // Lưu thông tin dòng đã chỉnh sửa
        setEditedRows((prev) => [...prev, updatedRow]);
      } else if (field === "all" && data.type === "child") {
        // Khi thay đổi "All" cho dòng con, cập nhật tất cả các trường quyền
        const updatedRow = {
          ...data,
          view: event.newValue,
          create: event.newValue,
          update: event.newValue,
          delete: event.newValue,
        };

        // Cập nhật lại dữ liệu
        setGridData((prevData) => {
          const newData = prevData.map((row) =>
            row.id === data.id ? { ...row, ...updatedRow } : row
          );

          // Cập nhật lại dòng cha nếu cần thiết
          const parentRow = newData.find((row) => row.id === data.parentId);
          if (parentRow) {
            const updatedParentRow = {
              ...parentRow,
              all: parentRow.children.every(
                (child: any) =>
                  child.view && child.create && child.update && child.delete
              ),
            };

            return newData.map((row) =>
              row.id === parentRow.id ? { ...row, ...updatedParentRow } : row
            );
          }

          return newData;
        });

        // Lưu thông tin dòng đã chỉnh sửa
        setEditedRows((prev) => [...prev, updatedRow]);
      } else if (field !== "all" && data.type === "child") {
        // Cập nhật trường quyền cá nhân và kiểm tra xem "All" có cần thay đổi không
        const allChecked =
          data.view && data.create && data.update && data.delete;

        const updatedRow = { ...data, all: allChecked };

        setGridData((prevData) => {
          const newData = prevData.map((row) =>
            row.id === data.id ? { ...row, ...updatedRow } : row
          );

          // Cập nhật lại dòng cha nếu cần thiết
          const parentRow = newData.find((row) => row.id === data.parentId);
          if (parentRow) {
            const updatedParentRow = {
              ...parentRow,
              all: parentRow.children.every(
                (child: any) =>
                  child.view && child.create && child.update && child.delete
              ),
            };

            return newData.map((row) =>
              row.id === parentRow.id ? { ...row, ...updatedParentRow } : row
            );
          }

          return newData;
        });

        // Lưu thông tin dòng đã chỉnh sửa
        setEditedRows((prev) => [...prev, updatedRow]);
      }
    },
    [setGridData, setEditedRows]
  );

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
        .filter((item) => item.type === "child")
        .map((item) => {
          // Chỉ lấy các quyền được bật (true)
          const selectedScopes = Object.keys(item)
            .filter(
              (key) =>
                scopeMapping[key as keyof typeof scopeMapping] && item[key]
            ) // Lấy key có giá trị true
            .map((key) => scopeMapping[key as keyof typeof scopeMapping]);

          // Nếu không có quyền nào được chọn, loại bỏ resource này
          if (selectedScopes.length === 0) return null;

          return {
            resourceId: item.id,
            scopeIds: selectedScopes,
            roleName: form.getFieldValue("roleName"),
          };
        })
        .filter((resource) => resource !== null); // Loại bỏ các resource không cần cập nhật

      if (resourcesToUpdate.length === 0) {
        toast.warning(t("noChangesToSave"));
        return;
      }

      try {
        await updatePermission(roleNameString, resourcesToUpdate);
        toast.success(t("updateOk"));
        fetchData(
          form.getFieldValue("roleName"),
          form.getFieldValue("moduleName")
        );
        setEditedRows([]);
      } catch (error) {
        toast.error(t("updateFailed" + error));
      }
    },
    [editedRows, t, fetchData]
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
                  // onClick={toggleAllPermissions}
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
              />
            </>
          </div>
        }
      />
    </>
  );
}

export default Permission;
