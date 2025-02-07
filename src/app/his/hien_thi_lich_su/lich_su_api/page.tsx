"use client";

import React, { useState, useRef, useEffect } from "react";
import { Form, Button } from "antd";
import { AiOutlineSearch } from "react-icons/ai";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import { useTranslations } from "next-intl";
// import { ICellRendererParams } from "@ag-grid-community/core";
import LayoutContent from "@/components/layoutContent";

interface ApiHistoryRecord {
  method: string;
  url: string;
  status: number;
  executionTime: number;
  timestamp: string;
  ip: string;
  browser: string;
  headerInfo: string;
  paramData: string;
  bodyData: string;
  responseBody: string;
  error: string;
  message: string;
  tableName: string;
  action: string;
  terminalCode: string;
  requestId: string;
}

const ApiHistory: React.FC = () => {
  const [form] = Form.useForm();
  console.log(form);
  const t = useTranslations("ApiHistory");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData] = useState<ApiHistoryRecord[]>([
    {
      method: "POST",
      url: "/v1/bao/auth/getToken",
      status: 200,
      executionTime: 256,
      timestamp: "2025-02-05 16:40:56",
      ip: "192.168.1.1",
      browser: "Chrome 132.0.0.0",
      headerInfo: "Some Header Info",
      paramData: "Some Param Data",
      bodyData: "Some Body Data",
      responseBody: "Response Data",
      error: "No Error",
      message: "Success",
      tableName: "api_logs",
      action: "Request",
      terminalCode: "T123",
      requestId: "7QmLHI",
    },
    {
      method: "GET",
      url: "/v1/bao/auth/verifyToken",
      status: 404,
      executionTime: 150,
      timestamp: "2025-02-06 10:25:32",
      ip: "192.168.1.2",
      browser: "Firefox 89.0",
      headerInfo: "Some Header Info",
      paramData: "Some Param Data",
      bodyData: "Some Body Data",
      responseBody: "Error: Not Found",
      error: "Not Found",
      message: "Failed",
      tableName: "api_logs",
      action: "Verify",
      terminalCode: "T124",
      requestId: "8XaLmI",
    },
  ]);

  const [columnDefs] = useState<ColDef[]>([
    { field: "method", headerName: t("method"), editable: false },
    { field: "url", headerName: t("url"), editable: false },
    { field: "status", headerName: t("status"), editable: false },
    { field: "executionTime", headerName: t("executionTime"), editable: false },
    { field: "timestamp", headerName: t("timestamp"), editable: false },
    { field: "ip", headerName: t("ip"), editable: false },
    { field: "browser", headerName: t("browser"), editable: false },
    {
      field: "headerInfo",
      headerName: t("headerInfo"),
      editable: false,
      cellRenderer: "detailButtonRenderer",
    },
    {
      field: "paramData",
      headerName: t("paramData"),
      editable: false,
      cellRenderer: "detailButtonRenderer",
    },
    {
      field: "bodyData",
      headerName: t("bodyData"),
      editable: false,
      cellRenderer: "detailButtonRenderer",
    },
    {
      field: "responseBody",
      headerName: t("responseBody"),
      editable: false,
      cellRenderer: "detailButtonRenderer",
    },
    {
      field: "error",
      headerName: t("error"),
      editable: false,
      cellRenderer: "detailButtonRenderer",
    },
    { field: "message", headerName: t("message"), editable: false },
    { field: "tableName", headerName: t("tableName"), editable: false },
    { field: "action", headerName: t("action"), editable: false },
    { field: "terminalCode", headerName: t("terminalCode"), editable: false },
    { field: "requestId", headerName: t("requestId"), editable: false },
  ]);

  //   const detailButtonRenderer = (params: ICellRendererParams) => {
  //     const button = document.createElement("button");
  //     button.innerHTML = "Chi tiết"; // Button text in Vietnamese
  //     button.classList.add("detail-button");

  //     // Show alert or implement modal
  //     button.addEventListener("click", () => {
  //       const field = params.colDef?.field; // Safe access to `colDef.field`
  //       if (field) {
  //         alert(`Details for: ${params.data[field]}`);
  //       } else {
  //         alert("No field information available.");
  //       }
  //     });

  //     return button;
  //   };

  useEffect(() => {
    // const fetchData = async () => {
    //     const response = await fetch("/api/your-endpoint");
    //     const data = await response.json();
    //     setRowData(data);
    //   };
    //   fetchData();
  }, []);

  return (
    <div className="apiHistory-container">
      <LayoutContent
        layoutType={3}
        content1={null}
        content2={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "12px",
              }}
            >
              <InputSearch placeholder="Tìm kiếm API..." />
              <Button className="query-btn" type="primary" htmlType="submit">
                <AiOutlineSearch size={20} /> Truy vấn
              </Button>
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              //   frameworkComponents={{
              //     detailButtonRenderer: detailButtonRenderer,
              //   }}
              rowSelection="multiple"
              maxRowsVisible={13}
            />
          </>
        }
      />
    </div>
  );
};

export default ApiHistory;
