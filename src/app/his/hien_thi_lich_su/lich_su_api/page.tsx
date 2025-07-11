/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Form, Button, Modal } from "antd";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef, ICellRendererParams } from "@ag-grid-community/core";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import { IoMenu } from "react-icons/io5";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import LayoutContent from "@/components/layoutContent";
import { getApiLog } from "@/services/his/api";
import { showError, showSuccess } from "@/hooks/useNotification";
import { showWarning } from "@/hooks/useNotification";

interface ApiHistoryRecord {
  method: string;
  url: string;
  status: number;
  responseTime: number;
  createdAt: string;
  ipAddress: string;
  userAgent: string;
  requestHeaders: string;
  requestQueryParams: string;
  requestBody: string;
  responseBody: string;
  errorStack: string;
  message: string;
  resource: string;
  action: string;
  terminalCode: string;
  requestId: string;
}

const DetailButtonRenderer = (props: ICellRendererParams) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalContent, setModalContent] = useState("");
  const t = useTranslations("ApiHistory"); // Use translations for the button text
  // Remove horizontal scrollbar
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const handleClick = () => {
    const field = props.colDef?.field;
    if (field) {
      setModalContent(`Details for ${field}: ${props.data[field]}`);
      setIsModalVisible(true);
    } else {
      setModalContent("No field information available.");
      setIsModalVisible(true);
    }
  };

  const handleClose = () => {
    setIsModalVisible(false);
  };

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100%",
        }}
      >
        <Button type="primary" onClick={handleClick}>
          {<IoMenu size={16} />}
          {t("detail")} {/* Translated button text */}
        </Button>
      </div>
      <Modal
        title="Details"
        visible={isModalVisible}
        onOk={handleClose}
        onCancel={handleClose}
      >
        <p>{modalContent}</p>
      </Modal>
    </>
  );
};

const ApiHistory: React.FC = () => {
  const [form] = Form.useForm();
  console.log(form);
  const t = useTranslations("ApiHistory");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<ApiHistoryRecord[]>([]);
  const [columnDefs] = useState<ColDef[]>([
    { field: "method", headerName: t("method"), editable: false },
    { field: "url", headerName: t("url"), editable: false },
    { field: "status", headerName: t("status"), editable: false },
    { field: "responseTime", headerName: t("responseTime"), editable: false },
    { field: "createdAt", headerName: t("createdAt"), editable: false },
    { field: "ipAddress", headerName: t("ipAddress"), editable: false },
    { field: "userAgent", headerName: t("userAgent"), editable: false },
    {
      field: "requestHeaders",
      headerName: t("requestHeaders"),
      editable: false,
      cellRenderer: DetailButtonRenderer,
    },
    {
      field: "requestQueryParams",
      headerName: t("requestQueryParams"),
      editable: false,
      cellRenderer: DetailButtonRenderer,
    },
    {
      field: "requestBody",
      headerName: t("requestBody"),
      editable: false,
      cellRenderer: DetailButtonRenderer,
    },
    {
      field: "responseBody",
      headerName: t("responseBody"),
      editable: false,
      cellRenderer: DetailButtonRenderer,
    },
    {
      field: "errorStack",
      headerName: t("errorStack"),
      editable: false,
      cellRenderer: DetailButtonRenderer,
    },
    { field: "message", headerName: t("message"), editable: false },
    { field: "resource", headerName: t("resource"), editable: false },
    { field: "action", headerName: t("action"), editable: false },
    { field: "terminalCode", headerName: t("terminalCode"), editable: false },
    { field: "requestId", headerName: t("requestId"), editable: false },
  ]);
  const isActionRef = useRef("");
  const mes = useTranslations("HandleNotion");
  const [loading, setLoading] = useState(false);
  // console.log(loading);

  const fetchDataCus = async () => {
    setLoading(true);
    try {
      const searchFilter: any = [];
      const res = await getApiLog(searchFilter);
      console.log("API Response:", res);

      const allData = res.data.data;
      console.log("Processed Data:", allData);

      setRowData(allData);

      if (isActionRef.current !== "action") {
        if (allData.length <= 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
      }
    } catch (error: any) {
      console.error("API Error:", error);
      showError(error.response?.data);
    } finally {
      setLoading(false);
    }
  };
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  const buttonProps = {
    return: (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "12px",
        }}
      >
        <Button
          className="query-btn"
          type="primary"
          style={{
            marginTop: "5px",
            padding: "12px",
            border: "1px solid #EFB008",
            borderRadius: "4px",
            fontWeight: "bold",
            backgroundColor: "white",
            color: "#EFB008",
          }}
          htmlType="submit"
          onClick={fetchDataCus}
          disabled={loading}
        >
          <AiOutlineLoading3Quarters size={20} className="loading-icon" />
          {t("query")}
        </Button>
      </div>
    ),
  };
  useEffect(() => {
    fetchDataCus();
  }, [mes]);
  return (
    <div className="apiHistory-container">
      <LayoutContent
        layoutType={1}
        content1={
          <>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              rowSelection="multiple"
              maxRowsVisible={17}
              loading={loading}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("searchPlaceholder"),
                onInput: onFilterTextBoxChanged,
              }} showActionButtons={true}
              actionButtonsProps={{
                hideAdd: true,
                hideDelete: true,
                hideSave: true,
                hideDivider: true,
                buttonProps: buttonProps,
              }}
            />
          </>
        }
      />
    </div>
  );
};

export default ApiHistory;
