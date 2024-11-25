/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CRoleSelect from "@/components/basicUI/CapiSelect/RoleSelect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { getPermission } from "@/services/sa/api";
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

interface FormValues {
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
}

interface CellRendererParams {
  value: boolean;
  data: dtoPermission & { type: string; isExpanded: boolean };
}

interface ColumnDef extends ColDef {
  cellRenderer?: (params: CellRendererParams) => JSX.Element | string;
}

export interface dtoUserList {
  userID: string;
  userName: string;
}
function Permission() {
  const t = useTranslations("Permission");
  const [isClient, setIsClient] = useState(false);
  //Phần danh sách USER
  const gridRefUserList = useRef<AgGridReact>(null);
  const [rowDataUserList] = useState<dtoUserList[]>([
    {
      userID: "ABC",
      userName: "abc de",
    },
    {
      userID: "app_user_cus",
      userName: "app_user_cusfirst",
    },
    {
      userID: "cehsoft",
      userName: "CEH SOFTWARE",
    },
  ]);
  const [form] = useForm();
  const columnDefsUserList: ColDef[] = useMemo(
    () => [
      { field: "userID", headerName: t("userID"), editable: true },
      { field: "userName", headerName: t("userName"), editable: true },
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
    },
  ];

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
            acc[scope.name.toLowerCase()] = scope.enabled;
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
      // Tránh việc re-render quá nhiều lần
      const updatedData = gridData.map((item) =>
        item.menu === row.menu && item.type === "parent"
          ? { ...item, isExpanded: !item.isExpanded }
          : item
      );

      // Chỉ update gridData khi state thay đổi
      if (JSON.stringify(updatedData) !== JSON.stringify(gridData)) {
        const flattenedData = updatedData.reduce((acc, item) => {
          if (item.type === "parent") {
            acc.push(item);
            if (item.isExpanded && item.menu === row.menu) {
              const children = gridData.find(
                (r) => r.menu === item.menu
              )?.children;

              if (children) {
                acc.push(
                  ...children.map((child: any) => ({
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
            acc.push(item);
          }
          return acc;
        }, [] as (dtoPermission & { type: string; isExpanded: boolean })[]);

        setGridData(flattenedData); // Update khi gridData thay đổi
      }
    }
  };

  // useEffect(() => {
  //   if (!gridData.some((row) => row.isExpanded)) return; // Chỉ chạy khi có hàng nào đó cần xử lý
  //   const flattenedData = gridData.flatMap((row) => {
  //     const parent = { ...row, isExpanded: row.isExpanded ?? false };
  //     const children = row.isExpanded
  //       ? (row.children || []).map((child: any) => ({
  //           ...child,
  //           type: "child",
  //           isExpanded: false,
  //         }))
  //       : [];
  //     return [parent, ...children];
  //   });
  //   setGridData(flattenedData); // Đảm bảo không lặp
  // }, [gridData]);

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
                marginBottom: "12px",
              }}
            >
              <InputSearch placeholder={t("search")} onSearch={onSearch} />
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
                <InputSearch placeholder={t("search")} />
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
