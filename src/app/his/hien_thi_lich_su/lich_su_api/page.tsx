/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { Form, Button, Modal, Row, Col } from "antd";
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
import CRangePicker from "@/components/basicUI/CrangePicker";
import dayjs from "dayjs";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";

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
  console.log({ form });
  const t = useTranslations("ApiHistory");

  // Function to format UTC timestamp to UTC+7
  const formatToUTC7 = (timestamp: string) => {
    if (!timestamp) return "";
    try {
      const date = new Date(timestamp);
      return date.toLocaleString("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
    } catch (error: any) {
      console.error("Error formatting date:", error);
      return timestamp;
    }
  };
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<ApiHistoryRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const defaultPageSize = 1000;
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [columnDefs] = useState<ColDef[]>([
    {
      field: "method",
      headerName: t("method"),
      editable: false,
    },
    {
      field: "url",
      headerName: t("url"),
      editable: false,
    },
    {
      field: "status",
      headerName: t("status"),
      editable: false,
      valueFormatter: (params: any) => {
        if (params.value === 200) {
          return "Thành công";
        }
        return params.value;
      },
    },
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

  const fetchDataCus = async (page = 1) => {
    setLoading(true);
    try {
      // Lấy giá trị từ form
      const values = await form.getFieldsValue();
      const {
        size,
        service,
        level,
        startDate,
        endDate,
        message,
        sortField,
        sortOrder,
      } = values;
      const pageSizeValue = size ? Number(size) : defaultPageSize;
      const from = (page - 1) * pageSizeValue;
      const searchFilter: any[] = [];
      const res = await getApiLog(
        searchFilter,
        from,
        pageSizeValue,
        service,
        level,
        startDate,
        endDate,
        message,
        sortField,
        sortOrder
      );
      console.log("API Response:", res);

      // Extract data from logs array and get metadata from each log entry
      const logs = res.data.logs || [];
      console.log("Logs:", logs);
      const processedData = logs.map((log: any) => {
        const metadata = log.fields?.metadata || {};
        const rawTimestamp = metadata.createdAt || log["@timestamp"] || "";
        return {
          method: metadata.method || "",
          url: metadata.url || "",
          status: metadata.status || "",
          responseTime: metadata.responseTime || "",
          createdAt: formatToUTC7(rawTimestamp),
          ipAddress: metadata.ipAddress || "",
          userAgent: metadata.userAgent || "",
          requestHeaders: metadata.requestHeaders || "",
          requestQueryParams: metadata.requestQueryParams || "",
          requestBody: metadata.requestBody || "",
          responseBody: metadata.responseBody || "",
          errorStack: metadata.errorStack || "",
          message: log.message || metadata.message || "",
          resource: metadata.resource || "",
          action: metadata.action || "",
          terminalCode: metadata.terminalCode || "",
          requestId: metadata.requestId || "",
        };
      });
      console.log("Processed Data:", processedData);
      setRowData(processedData);
      setTotal(res.data.total || 0); // lấy tổng số dòng
      setCurrentPage(page);
      setPageSize(pageSizeValue);

      if (isActionRef.current !== "action") {
        if (processedData.length <= 0) {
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
          onClick={() => {
            fetchDataCus(1);
          }}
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

  // Render phân trang
  const totalPages = Math.ceil(total / pageSize);
  const renderPagination = () => {
    if (totalPages <= 1) return null;
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(
        <Button
          key={i}
          type={i === currentPage ? "primary" : "default"}
          size="large"
          style={{ margin: 2 }}
          onClick={() => {
            fetchDataCus(i);
          }}
        >
          {i}
        </Button>
      );
    }
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          margin: 8,
          width: "100%",
          justifyContent: "center",
        }}
      >
        <Button
          size="large"
          disabled={currentPage === 1}
          onClick={() => {
            fetchDataCus(currentPage - 1);
          }}
        >
          {"<"}
        </Button>
        {pages}
        <Button
          size="large"
          disabled={currentPage === totalPages}
          onClick={() => {
            fetchDataCus(currentPage + 1);
          }}
        >
          {">"}
        </Button>
      </div>
    );
  };

  return (
    <div className="apiHistory-container">
      <LayoutContent
        layoutType={3}
        content1={
          <Form form={form} layout="vertical">
            <div
              style={{
                backgroundColor: "#f0f2f5",
                padding: "16px",
                borderRadius: "8px",
                boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
              }}
            >
              <Row gutter={[12, 12]}>
                <Col span={6}>
                  <Form.Item name="startDate" style={{ padding: 0, margin: 0 }}>
                    <CRangePicker
                      placeholder={["From Date", "To Date"]}
                      style={{ width: "100%" }}
                      onChange={(dates) => {
                        if (dates && dates[0] && dates[1]) {
                          const fromDate = dayjs(dates[0]).format(
                            "YYYY-MM-DDTHH:mm:ss"
                          );
                          const toDate = dayjs(dates[1]).format(
                            "YYYY-MM-DDTHH:mm:ss"
                          );
                          form.setFieldsValue({
                            startDate: fromDate,
                            endDate: toDate,
                          });
                        }
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="from" style={{ padding: 0, margin: 0 }}>
                    <CInputLabel label="From Page" type="number" allowClear />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="size" style={{ padding: 0, margin: 0 }}>
                    <CInputLabel label="Size" type="number" allowClear />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="service" style={{ padding: 0, margin: 0 }}>
                    <CInputLabel label="Service" allowClear />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="level" style={{ padding: 0, margin: 0 }}>
                    <Cselect
                      options={[
                        { label: "Info", value: "info" },
                        { label: "Warn", value: "warn" },
                        { label: "Error", value: "error" },
                        { label: "Debug", value: "debug" },
                      ]}
                      allowClear
                      label="Level"
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="message" style={{ padding: 0, margin: 0 }}>
                    <CInputLabel label="Message" allowClear />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="sortField" style={{ padding: 0, margin: 0 }}>
                    <CInputLabel label="Sort Field" allowClear />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="sortOrder" style={{ padding: 0, margin: 0 }}>
                    <Cselect
                      label="Sort Order"
                      options={[
                        { label: "Ascending", value: "asc" },
                        { label: "Descending", value: "desc" },
                      ]}
                      allowClear
                    />
                  </Form.Item>
                </Col>
              </Row>
            </div>
          </Form>
        }
        content2={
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
              }}
              showActionButtons={true}
              actionButtonsProps={{
                hideAdd: true,
                hideDelete: true,
                hideSave: true,
                hideDivider: true,
                buttonProps: buttonProps,
              }}
            />
            {renderPagination()}
          </>
        }
      />
    </div>
  );
};

export default ApiHistory;
