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
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import dayjs from "dayjs";
import CRangePicker from "@/components/basicUI/CrangePicker";
import { getCategoryTable } from "@/services/ca/api";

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

const ACTION_OPTIONS = [
  { label: "Thêm", value: "create" },
  { label: "Xóa", value: "delete" },
  { label: "Sửa", value: "update" },
];
const LEVEL_OPTIONS = [
  { label: "Tất cả", value: "*" },
  { label: "Thành công", value: "info" },
  { label: "Thất bại", value: "error" },
];

const ApiHistory: React.FC = () => {
  const [form] = Form.useForm();
  const t = useTranslations("ApiHistory");
  const [tableEffectOptions, setTableEffectOptions] = useState<
    { label: string; value: string }[]
  >([]);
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
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const lastRowIndexRef = useRef<number | null>(null);
  const [rowData, setRowData] = useState<ApiHistoryRecord[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const defaultPageSize = 100;
  const [pageSize] = useState(defaultPageSize);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  // const [total, setTotal] = useState(0);
  // const [currentPage, setCurrentPage] = useState(1);
  // const [pageSize, setPageSize] = useState(defaultPageSize);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const res = await getCategoryTable();
        const models = Array.isArray(res?.data?.models) ? res.data.models : [];
        const options = [
          { label: "Tất cả", value: "" },
          ...models.map((model: string) => ({ label: model, value: model })),
        ];
        if (isMounted) setTableEffectOptions(options);
      } catch {
        if (isMounted) setTableEffectOptions([{ label: "Tất cả", value: "" }]);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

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
          return t("success");
        } else {
          return t("failed");
        }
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

  const fetchDataCus = async (page = 1, append = false) => {
    setLoading(true);
    try {
      // Lấy giá trị từ form
      const values = await form.getFieldsValue();
      const {
        level,
        startDate,
        endDate,
        message,
        tableEffect,
        action,
        keyword,
      } = values;

      const filteredLevel = level === "*" ? undefined : level;
      const res = await getApiLog(
        0,
        500000,
        filteredLevel,
        startDate,
        endDate,
        message,
        tableEffect,
        action,
        keyword
      );
      console.log("API Response:", res);

      // Extract data from logs array and get metadata from each log entry
      const logs = res.data.logs || [];
      const processedData = logs.map((log: any) => {
        const metadata = log.fields?.metadata || {};
        const trace = metadata.trace || null;
        if (trace) {
          return {
            method: trace.method || "",
            url: trace.url || "",
            status: trace.status || "",
            responseTime: trace.responseTime || "",
            createdAt: formatToUTC7(trace.createdAt || log["@timestamp"] || ""),
            ipAddress: trace.ipAddress || "",
            userAgent: trace.userAgent || "",
            requestHeaders: trace.requestHeaders || "",
            requestQueryParams: trace.requestQueryParams || "",
            requestBody: trace.requestBody || "",
            responseBody: trace.responseBody || "",
            errorStack: trace.errorStack || "",
            message: log.message || trace.message || "",
            resource: trace.resource || "",
            action: trace.action || "",
            terminalCode: trace.terminalCode || "",
            requestId: trace.requestId || "",
          };
        } else {
          // Thành công, lấy từ metadata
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
        }
      });
      console.log("Processed Data:", processedData);
      if (append) {
        setRowData((prev) => [...prev, ...processedData]);
      } else {
        setRowData(processedData);
      }
      // Kiểm tra còn dữ liệu không
      if (processedData.length < pageSize) {
        setHasMore(false);
      } else {
        setHasMore(true);
      }
      setCurrentPage(page);
      if (isActionRef.current !== "action") {
        if (
          (append
            ? rowData.length + processedData.length
            : processedData.length) <= 0
        ) {
          showWarning(mes("nofind"));
        } else if (!append) {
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
  const handleGridScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    if (scrollTop + clientHeight >= scrollHeight - 10 && hasMore && !loading) {
      // Lưu lại index của row cuối cùng đang hiển thị
      if (gridRef.current && gridRef.current.api) {
        const lastVisibleIndex = gridRef.current.api.getLastDisplayedRow();
        lastRowIndexRef.current = lastVisibleIndex;
      }
      fetchDataCus(currentPage + 1, true);
    }
  };
  useEffect(() => {
    // Reset khi filter/search thay đổi
    setCurrentPage(1);
    setHasMore(true);
    fetchDataCus(1, false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [mes]);

  // Sau khi rowData thay đổi (do append), scroll đến row cuối cùng cũ nếu có
  useEffect(() => {
    if (
      lastRowIndexRef.current !== null &&
      gridRef.current &&
      gridRef.current.api
    ) {
      gridRef.current.api.ensureIndexVisible(lastRowIndexRef.current, "top");
      lastRowIndexRef.current = null;
    }
  }, [rowData]);

  // Render phân trang
  // const totalPages = Math.ceil(total / pageSize);
  // const renderPagination = () => {
  //   if (totalPages <= 1) return null;
  //   const pages = [];
  //   for (let i = 1; i <= totalPages; i++) {
  //     pages.push(
  //       <Button
  //         key={i}
  //         type={i === currentPage ? "primary" : "default"}
  //         size="large"
  //         style={{ margin: 2 }}
  //         onClick={() => {
  //           fetchDataCus(i);
  //         }}
  //       >
  //         {i}
  //       </Button>
  //     );
  //   }
  //   return (
  //     <div
  //       style={{
  //         display: "flex",
  //         alignItems: "center",
  //         gap: 4,
  //         margin: 8,
  //         width: "100%",
  //         justifyContent: "center",
  //       }}
  //     >
  //       <Button
  //         size="large"
  //         disabled={currentPage === 1}
  //         onClick={() => {
  //           fetchDataCus(currentPage - 1);
  //         }}
  //       >
  //         {"<"}
  //       </Button>
  //       {pages}
  //       <Button
  //         size="large"
  //         disabled={currentPage === totalPages}
  //         onClick={() => {
  //           fetchDataCus(currentPage + 1);
  //         }}
  //       >
  //         {">"}
  //       </Button>
  //     </div>
  //   );
  // };

  return (
    <div className="apiHistory-container">
      <LayoutContent
        layoutType={3}
        content1={
          <Form form={form} layout="vertical">
            <Row gutter={[12, 12]}>
              <Col span={8}>
                <Form.Item style={{ margin: 0 }}>
                  <CRangePicker
                    placeholder={[t("startDate"), t("endDate")]}
                    style={{ width: "100%", height: "36px" }}
                    defaultValue={[
                      dayjs().startOf("day"),
                      dayjs().endOf("day"),
                    ]}
                    onChange={(dates) => {
                      if (dates && dates[0] && dates[1]) {
                        form.setFieldsValue({
                          startDate: dates[0].toISOString(),
                          endDate: dates[1].toISOString(),
                        });
                      } else {
                        form.setFieldsValue({
                          startDate: undefined,
                          endDate: undefined,
                        });
                      }
                    }}
                  />
                </Form.Item>
                <Form.Item name="startDate" style={{ display: "none" }}>
                  <input type="hidden" />
                </Form.Item>
                <Form.Item name="endDate" style={{ display: "none" }}>
                  <input type="hidden" />
                </Form.Item>
              </Col>
              <Col span={4}>
                <Form.Item name="level" style={{ padding: 0, margin: 0 }}>
                  <Cselect
                    label="Trạng thái"
                    allowClear
                    options={LEVEL_OPTIONS}
                  />
                </Form.Item>
              </Col>
              <Col span={4}>
                <Form.Item name="action" style={{ padding: 0, margin: 0 }}>
                  <Cselect
                    label={t("action")}
                    allowClear
                    options={ACTION_OPTIONS}
                  />
                </Form.Item>
              </Col>
              <Col span={4}>
                <Form.Item name="tableEffect" style={{ padding: 0, margin: 0 }}>
                  <Cselect
                    label="Tên bảng"
                    allowClear
                    options={tableEffectOptions}
                  />
                </Form.Item>
              </Col>
              <Col span={4}>
                <Form.Item name="keyword" style={{ padding: 0, margin: 0 }}>
                  <CInputLabel label="Nội dung tìm kiếm" allowClear />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        }
        content2={
          <div ref={scrollContainerRef} onScroll={handleGridScroll}>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              rowSelection="multiple"
              maxRowsVisible={14}
              loading={loading}
              pagination={true}
              paginationPageSize={15}
              onChangePage={(currentPage, totalPage, pageSize) => {
                console.log(
                  "Pagination params:",
                  currentPage,
                  totalPage,
                  pageSize
                );
              }}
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
            {/* {renderPagination()} */}
          </div>
        }
      />
    </div>
  );
};

export default ApiHistory;
