/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CAccountSelect from "@/components/basicUI/CapiSelect/AccountSelect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Row } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { IoChevronUp } from "react-icons/io5";
import "./index.scss";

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
  const gridRefPermission = useRef<AgGridReact>(null);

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

  function getFunctionName(menu: any) {
    const parts = menu.split("/");
    return parts[parts.length - 1]; // Lấy phần tử cuối cùng
  }

  function convertPermissions(data: any) {
    const result = [];

    // Nhóm dữ liệu theo parent menu
    const groupedData = data.reduce((acc: any, item: any) => {
      const menuParts = item.menu.split("/");
      const parentMenu = menuParts.slice(0, -1).join("/");

      if (!acc[parentMenu]) {
        acc[parentMenu] = [];
      }
      acc[parentMenu].push(item);
      return acc;
    }, {});

    // Chuyển đổi từng nhóm thành rowDataPermission
    for (const parentMenu in groupedData) {
      const children = groupedData[parentMenu].map((childItem: any) => {
        const permissions = childItem.scope.reduce(
          (acc: any, scope: any) => {
            acc[scope] = true;
            return acc;
          },
          { view: false, add: false, edit: false, delete: false }
        );

        return {
          type: "child",
          menu: childItem.menu,
          function: getFunctionName(childItem.menu),
          all: Object.values(permissions).every((perm) => perm),
          ...permissions,
        };
      });

      result.push({
        type: "parent",
        menu: parentMenu,
        function: "",
        all: false,
        view: false,
        add: false,
        edit: false,
        delete: false,
        isExpanded: false,
        children,
      });
    }

    return result;
  }

  const dataFromAPI = [
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/thiet_lap_quy_luat",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/dinh_dang/thong_tin_so_do",
      scope: ["view", "update", "create", "delete"],
    },

    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/dinh_dang/thiet_ke_tau",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/dinh_dang/trong_luong_toi_da",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/dinh_dang/in_so_do_tau",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/thong_tin_tau",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/ke_hoach/ke_hoach_tau",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/ke_hoach/ke_hoach_do_container",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/ke_hoach/ke_hoach_xep_container",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/ke_hoach/thong_ke_ke_hoach_xep_do",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/ke_hoach/gan_cau",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/ke_hoach/cap_nhat_danh_sach_container_xuat_tau",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/ke_hoach/in_ke_hoach",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/ke_hoach/CMC",
      scope: ["view", "update", "create", "delete"],
    },
  ];

  const [rowDataPermission] = useState(() => convertPermissions(dataFromAPI));

  // const [rowDataPermission] = useState<
  //   (dtoPermission & { type: string; isExpanded: boolean })[]
  // >([
  //   {
  //     type: "parent",
  //     menu: "ship/dinh_dang",
  //     function: "",
  //     all: false,
  //     view: false,
  //     add: false,
  //     edit: false,
  //     delete: false,
  //     isExpanded: true,
  //     children: [
  //       // {
  //       //   type: "child",
  //       //   menu: "Lệnh dịch vụ",
  //       //   function: "Đăng ký Booking",
  //       //   all: false,
  //       //   view: false,
  //       //   add: false,
  //       //   edit: false,
  //       //   delete: false,
  //       // },
  //       // {
  //       //   type: "child",
  //       //   menu: "Lệnh dịch vụ",
  //       //   function: "Lệnh đăng ký booking",
  //       //   all: false,
  //       //   view: false,
  //       //   add: false,
  //       //   edit: false,
  //       //   delete: false,
  //       // },
  //       // {
  //       //   type: "child",
  //       //   menu: "Lệnh dịch vụ",
  //       //   function: "Lệnh giao container rỗng",
  //       //   all: false,
  //       //   view: false,
  //       //   add: false,
  //       //   edit: false,
  //       //   delete: false,
  //       // },
  //       // {
  //       //   type: "child",
  //       //   menu: "Lệnh dịch vụ",
  //       //   function: "Lệnh hạ container rỗng",
  //       //   all: false,
  //       //   view: false,
  //       //   add: false,
  //       //   edit: false,
  //       //   delete: false,
  //       // },
  //       // {
  //       //   type: "child",
  //       //   menu: "Lệnh dịch vụ",
  //       //   function: "Lệnh dịch vụ container",
  //       //   all: false,
  //       //   view: false,
  //       //   add: false,
  //       //   edit: false,
  //       //   delete: false,
  //       // },
  //     ],
  //   },
  //   {
  //     type: "parent",
  //     menu: "Danh mục",
  //     function: "",
  //     all: false,
  //     view: false,
  //     add: false,
  //     edit: false,
  //     delete: false,
  //     isExpanded: false,
  //     children: [
  //       {
  //         type: "child",
  //         menu: "Danh mục",
  //         function: "Loại hàng",
  //         all: false,
  //         view: false,
  //         add: false,
  //         edit: false,
  //         delete: false,
  //       },
  //       {
  //         type: "child",
  //         menu: "Danh mục",
  //         function: "Hướng container",
  //         all: false,
  //         view: false,
  //         add: false,
  //         edit: false,
  //         delete: false,
  //       },
  //     ],
  //   },
  // ]);

  const handleRowClick = (
    row: dtoPermission & { type: string; isExpanded: boolean }
  ) => {
    if (row.type === "parent") {
      const updatedData = gridData.map((item) =>
        item.menu === row.menu && item.type === "parent"
          ? { ...item, isExpanded: !item.isExpanded }
          : item
      );

      const flattenedData = updatedData.reduce((acc, item) => {
        if (item.type === "parent") {
          acc.push(item);
          if (item.isExpanded && item.menu === row.menu) {
            const children = rowDataPermission.find(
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
      setGridData(flattenedData);
    }
  };

  useEffect(() => {
    const flattenedData = rowDataPermission.flatMap((row) => {
      const parent = { ...row, isExpanded: row.isExpanded ?? false };
      const children = row.isExpanded
        ? (row.children || []).map((child: any) => ({
            ...child,
            type: "child",
            isExpanded: false,
          }))
        : [];
      return [parent, ...children];
    });

    setGridData(flattenedData);
  }, [rowDataPermission]);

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
            <CAccountSelect
              label={t("pickAccountGroup")}
              style={{
                width: "100%",
                height: "36px",
              }}
            />
          </Col>
          <Col>
            <Button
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
              <InputSearch placeholder={t("search")} />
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
