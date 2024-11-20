"use client";
// import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import AgGridComponent2 from "./AgGrid";
import ActionButtons from "@/components/action-button";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { Button } from "antd";
import { IoChevronUp } from "react-icons/io5";
import "./index.scss";
export interface dtoMenuConfiguration {
  menu: string;
  function: string;
  all: boolean;
  view: boolean;
  add: boolean;
  edit: boolean;
  delete: boolean;
  isExpanded?: boolean;
  children?: dtoMenuConfiguration[];
  type?: string;
}

interface CellRendererParams {
  value: boolean;
  data: dtoMenuConfiguration & { type: string; isExpanded: boolean };
}

export interface dtoUserList {
  userID: string;
  userName: string;
}

//Phần meunu chính
interface ColumnDef extends ColDef {
  cellRenderer?: (params: CellRendererParams) => JSX.Element | string;
}

function MenuConfiguration() {
  const t = useTranslations("MenuConfiguration");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [gridData, setGridData] = useState<
    (dtoMenuConfiguration & { type: string; isExpanded: boolean })[]
  >([]);
  //Phần danh sách USER
  const gridRefUserList = useRef<AgGridReact>(null);

  useEffect(() => {
    if (gridRefUserList.current) {
      gridRefUserList.current.api.refreshHeader();
    }
  }, [t]);

  const columnDefs: ColumnDef[] = [
    {
      headerName: "Danh mục",
      field: "menu",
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
      headerName: "Mã màn hình",
      field: "function",
      flex: 2,
    },
    {
      headerName: "Tên màn hình",
      field: "function",
      flex: 2,
    },
    {
      headerName: "Tất cả",
      field: "all",
      flex: 0.5,
      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
    },
    {
      headerName: "Xem",
      field: "view",
      flex: 0.5,

      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
    },
    {
      headerName: "Thêm",
      field: "add",
      flex: 0.5,
      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
    },
    {
      headerName: "Sửa",
      field: "edit",
      flex: 0.5,
      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
    },
    {
      headerName: "Xóa",
      field: "delete",
      flex: 0.5,
      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
    },
  ];

  const [rowDataMenuConfiguration] = useState<
    (dtoMenuConfiguration & { type: string; isExpanded: boolean })[]
  >([
    {
      type: "parent",
      menu: "Nhóm 1",
      function: "Quản lý Booking",
      all: true,
      view: true,
      add: true,
      edit: true,
      delete: false,
      isExpanded: true,
      children: [
        {
          type: "child",
          menu: "Nhóm 1",
          function: "Xem Booking",
          all: false,
          view: true,
          add: false,
          edit: false,
          delete: false,
        },
        {
          type: "child",
          menu: "Nhóm 1",
          function: "Chỉnh sửa Booking",
          all: false,
          view: true,
          add: true,
          edit: true,
          delete: false,
        },
      ],
    },
    {
      type: "parent",
      menu: "Nhóm 2",
      function: "Quản lý Container",
      all: false,
      view: true,
      add: true,
      edit: true,
      delete: true,
      isExpanded: false,
      children: [
        {
          type: "child",
          menu: "Nhóm 2",
          function: "Xem Container",
          all: false,
          view: true,
          add: false,
          edit: false,
          delete: false,
        },
        {
          type: "child",
          menu: "Nhóm 2",
          function: "Xóa Container",
          all: false,
          view: false,
          add: false,
          edit: false,
          delete: true,
        },
      ],
    },
  ]);

  // Handle row click
  const handleRowClick = (
    row: dtoMenuConfiguration & { type: string; isExpanded: boolean }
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
            const children = rowDataMenuConfiguration.find(
              (r) => r.menu === item.menu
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
          acc.push(item);
        }
        return acc;
      }, [] as (dtoMenuConfiguration & { type: string; isExpanded: boolean })[]);
      setGridData(flattenedData);
    }
  };

  useEffect(() => {
    const flattenedData = rowDataMenuConfiguration.flatMap((row) => {
      const parent = { ...row, isExpanded: row.isExpanded ?? false };
      const children = row.isExpanded
        ? (row.children || []).map((child) => ({
            ...child,
            type: "child",
            isExpanded: true,
          }))
        : [];
      return [parent, ...children];
    });

    setGridData(flattenedData);
  }, [rowDataMenuConfiguration]);

  // Client
  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={"Tìm kiếm..."} />
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                }}
                className=""
              >
                <Button
                  className="btn-query"
                  htmlType="submit"
                  type="default"
                  style={{
                    height: 36,
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} /> {"Truy vấn"}
                </Button>
                <div
                  style={{ height: "37px" }}
                  className="vertical-divider"
                ></div>

                <ActionButtons
                  onAdd={() => console.log("Add")}
                  onDelete={() => console.log("Delete")}
                  onSave={() => console.log("Save")}
                  rowSelected={0}
                />
              </div>
            </div>
            <AgGridComponent2
              rowData={gridData}
              columnDefs={columnDefs}
              gridRef={gridRef}
            />
          </>
        }
      />
    </>
  );
}

export default MenuConfiguration;
