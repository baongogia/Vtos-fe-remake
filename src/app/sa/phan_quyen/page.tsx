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

export interface dtoPermission {
  menu?: string;
  function: string;
  all: boolean;
  view: boolean;
  add: boolean;
  edit: boolean;
  delete: boolean;
  children?: dtoPermission[];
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
  const gridRefPermission = useRef<AgGridReact>(null);
  const [rowDataPermission] = useState<dtoPermission[]>([
    {
      menu: "Lệnh dịch vụ",
      function: "",
      all: false,
      view: false,
      add: false,
      edit: false,
      delete: false,
      // children: [
      //   {
      //     function: "Đăng ký booking",
      //     all: false,
      //     view: false,
      //     add: false,
      //     edit: false,
      //     delete: false,
      //   },
      // ],
    },
    {
      menu: "",
      function: "Đăng ký booking",
      all: false,
      view: false,
      add: false,
      edit: false,
      delete: false,
    },
    {
      menu: "",
      function: "Lệnh đăng ký booking",
      all: false,
      view: false,
      add: false,
      edit: false,
      delete: false,
    },
    {
      menu: "",
      function: "Lệnh giao container rỗng",
      all: false,
      view: false,
      add: false,
      edit: false,
      delete: false,
    },
    {
      menu: "",
      function: "Lệnh hạ container rỗng",
      all: false,
      view: false,
      add: false,
      edit: false,
      delete: false,
    },
    {
      menu: "",
      function: "Lệnh dịch vụ container",
      all: false,
      view: false,
      add: false,
      edit: false,
      delete: false,
    },
    // Phần 2
    {
      menu: "Danh mục",
      function: "",
      all: false,
      view: false,
      add: false,
      edit: false,
      delete: false,
    },
    {
      menu: "",
      function: "Loại hàng",
      all: false,
      view: false,
      add: false,
      edit: false,
      delete: false,
    },
    {
      menu: "",
      function: "Hướng container",
      all: false,
      view: false,
      add: false,
      edit: false,
      delete: false,
    },
    {
      menu: "",
      function: "Danh mục vệ sinh",
      all: false,
      view: false,
      add: false,
      edit: false,
      delete: false,
    },
    {
      menu: "",
      function: "Danh mục phân loại vỏ container",
      all: false,
      view: false,
      add: false,
      edit: false,
      delete: false,
    },
    {
      menu: "",
      function: "Tình trạng container",
      all: false,
      view: false,
      add: false,
      edit: false,
      delete: false,
    },
    {
      menu: "",
      function: "Trạng thái container",
      all: false,
      view: false,
      add: false,
      edit: false,
      delete: false,
    },
  ]);

  const columnDefsPermission: ColDef[] = useMemo(
    () => [
      {
        field: "menu",
        headerName: t("menu"),
        editable: true,
      },
      { field: "function", headerName: t("function"), editable: true },
      { field: "all", headerName: t("all"), editable: true },
      { field: "view", headerName: t("view"), editable: true },
      { field: "add", headerName: t("add"), editable: true },
      { field: "edit", headerName: t("edit"), editable: true },
      { field: "delete", headerName: t("delete"), editable: true },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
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
              rowData={rowDataPermission}
              columnDefs={columnDefsPermission}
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
