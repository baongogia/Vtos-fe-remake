/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getCategoryTable } from "@/services/ca/api";
import { getApiLog } from "@/services/his/api";
import { ColDef, ICellRendererParams } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Modal, Row, Steps } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { IoMenu } from "react-icons/io5";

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
  const [modalContentStep, setModalContentStep] = useState<
    { title: string; description: string; status: any }[]
  >([]);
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
      setModalContent(`${t("detail")} ${field}: ${props.data[field]}`);
      setIsModalVisible(true);
      if (props.colDef?.cellRendererParams?.action) {
        const arr = Array.isArray(props.data[field]) ? props.data[field] : [];
        const filteredArr = arr.filter(
          (item: any) => Array.isArray(item) && item.length >= 2 && item[1]
        );
        const mapped = filteredArr.map((item: any) => ({
          title: item[0],
          description: item[1],
          status: "process",
        }));
        setModalContentStep(mapped);
      } else {
        setModalContentStep([]); // reset nếu không phải action
      }
    } else {
      setModalContent("No field information available.");
      setIsModalVisible(true);
      setModalContentStep([]);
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
        title={t("detail")} // Translated modal title
        visible={isModalVisible}
        onOk={handleClose}
        onCancel={handleClose}
        width={modalContentStep.length > 4 ? 300 : 800}
        footer={false}
      >
        {modalContentStep.length > 0 ? (
          <Steps
            direction={modalContentStep.length > 4 ? "vertical" : "horizontal"}
            size="default"
            // current={modalContentStep.length - 1}
            items={modalContentStep}
            // items={modalContentStep.map((step) => ({
            //   ...step,
            //   status: "process",
            // }))}
          />
        ) : (
          (() => {
            let jsonStr = "";
            let isJson = false;
            const splitIdx = modalContent.indexOf(":");
            const valueStr =
              splitIdx !== -1
                ? modalContent.slice(splitIdx + 1).trim()
                : modalContent;
            try {
              const json = JSON.parse(valueStr);
              jsonStr = JSON.stringify(json, null, 2);
              isJson = true;
            } catch {
              jsonStr = valueStr;
            }

            function syntaxHighlight(json: string) {
              if (!json) return "";
              json = json
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;");
              return json.replace(
                /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
                function (match) {
                  let color = "#fff";
                  if (/^"/.test(match)) {
                    if (/:$/.test(match)) {
                      color = "#e7c06f";
                    } else {
                      color = "#0a7295ff";
                    }
                  } else if (/true|false/.test(match)) {
                    color = "#ff7f50";
                  } else if (/null/.test(match)) {
                    color = "#d3d3d3";
                  } else {
                    color = "#a5e075";
                  }
                  return `<span style="color:${color}">${match}</span>`;
                }
              );
            }

            return isJson ? (
              <pre
                style={{
                  background: "transparent",
                  color: "#0a7295ff",
                  padding: 12,
                  borderRadius: 6,
                  fontSize: 14,
                  overflowX: "auto",
                }}
                dangerouslySetInnerHTML={{ __html: syntaxHighlight(jsonStr) }}
              />
            ) : (
              <p>{modalContent}</p>
            );
          })()
        )}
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
  // Function to format UTC timestamp to UTC+7 (Asia/Ho_Chi_Minh) and display as DD/MM/YYYY HH:mm:ss
  const formatToUTC7 = (timestamp: string) => {
    if (!timestamp) return "";
    try {
      const date = new Date(timestamp);
      if (isNaN(date.getTime())) return "";
      const dtf = new Intl.DateTimeFormat("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      const parts = dtf.formatToParts(date);
      const get = (type: string) =>
        parts.find((p) => p.type === type)?.value || "";
      const day = get("day");
      const month = get("month");
      const year = get("year");
      const hour = get("hour");
      const minute = get("minute");
      const second = get("second");
      return `${day}/${month}/${year} ${hour}:${minute}:${second}`;
    } catch (error: any) {
      console.error("Error formatting date:", error);
      return "";
    }
  };
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<ApiHistoryRecord[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const defaultPageSize = 20;
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const res = await getCategoryTable();
        const models = Array.isArray(res?.data?.data) ? res.data.data : [];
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
      width: 400,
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
    {
      field: "responseTime",
      headerName: `${t("responseTime")} (ms)`,
      editable: false,
      width: 235,
      valueFormatter: (params: any) => {
        const value = params.value;
        if (
          value === 0 ||
          value === null ||
          value === undefined ||
          value === ""
        ) {
          return "Invalid Value";
        }
        return value;
      },
    },
    { field: "createdAt", headerName: t("createdAt"), editable: false },
    { field: "ipAddress", headerName: t("ipAddress"), editable: false },
    {
      field: "userAgent",
      headerName: t("userAgent"),
      editable: false,
      width: 235,
    },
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
    {
      field: "action",
      headerName: t("action"),
      editable: false,
      //truyền param vào cellRenderer để sử dụng
      cellRendererParams: { action: "action" },
      cellRenderer: DetailButtonRenderer,
    },
    { field: "terminalCode", headerName: t("terminalCode"), editable: false },
    { field: "requestId", headerName: t("requestId"), editable: false },
  ]);
  const isActionRef = useRef("");
  const mes = useTranslations("HandleNotion");

  const fetchDataCus = async (currentPage: number, pageSize: number) => {
    setLoading(true);
    let offset = currentPage - 1;
    if (offset <= 0) {
      offset = 0;
    } else {
      offset = (currentPage - 1) * pageSize;
    }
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
        offset || 0,
        pageSize,
        filteredLevel,
        startDate,
        endDate,
        message,
        tableEffect,
        action,
        keyword
      );
      setTotal(res.data.total || 0);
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
            action: trace.tableEffect || "",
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
            action: metadata.tableEffect || "",
            terminalCode: metadata.terminalCode || "",
            requestId: metadata.requestId || "",
          };
        }
      });
      setRowData(processedData);
      if (isActionRef.current !== "action") {
        if (processedData.length <= 0) {
          showWarning(mes("nofind")); // Không tìm thấy
        } else {
          showSuccess(mes("successs")); // Tải dữ liệu thành công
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
            fetchDataCus(currentPage, pageSize);
          }}
          disabled={loading}
        >
          <AiOutlineLoading3Quarters size={20} className="loading-icon" />
          {t("query")}
        </Button>
      </div>
    ),
  };

  return (
    <div className="apiHistory-container">
      <LayoutContent
        layoutType={3}
        content1={
          <Form
            form={form}
            layout="vertical"
            initialValues={{
              startDate: dayjs().startOf("day").toISOString(),
              endDate: dayjs().endOf("day").toISOString(),
            }}
          >
            <Row gutter={[12, 12]}>
              <Col span={8}>
                <Form.Item style={{ margin: 0 }}>
                  <CRangePicker
                    placeholder={[t("startDate"), t("endDate")]}
                    style={{ width: "100%", height: "36px" }}
                    format={"DD/MM/YYYY HH:mm:ss"}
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
                    showSearch
                    label="Trạng thái"
                    allowClear
                    options={LEVEL_OPTIONS}
                  />
                </Form.Item>
              </Col>
              <Col span={4}>
                <Form.Item name="action" style={{ padding: 0, margin: 0 }}>
                  <Cselect
                    showSearch
                    label={t("action")}
                    allowClear
                    options={ACTION_OPTIONS}
                  />
                </Form.Item>
              </Col>
              <Col span={4}>
                <Form.Item name="tableEffect" style={{ padding: 0, margin: 0 }}>
                  <Cselect
                    showSearch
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
          <div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              rowSelection="multiple"
              maxRowsVisible={14}
              loading={loading}
              pagination={true}
              total={total}
              paginationPageSize={pageSize}
              onChangePage={(currentPage, pageSize) => {
                setCurrentPage(currentPage);
                setPageSize(pageSize);
                fetchDataCus(currentPage, pageSize);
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
