/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Form, Button } from "antd"; // Import Modal và InputNumber từ Ant Design
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import "./index.scss";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import { getHoldContainer } from "@/services/his/api";
import dayjs from "dayjs";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

// Định nghĩa interface ContainerWarning
export interface ContainerWarning {
  ctnNo: string; // Số ctn
  operation: string; // Thao tác
  changeDate: string; // Ngày thay đổi
  changedBy: string; // Người thay đổi
  operator: string; // Hãng khai thác
  fullEmpty: string; // F/E
  expirationDate: string; // Ngày hết hiệu lực
  warningContent: string; // Nội dung cảnh cáo
}

const ContainerWarning: React.FC = () => {
  const t = useTranslations("ContainerWarning"); // Use translations for ContainerWarning
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<ContainerWarning[]>([]);

  const [columnDefs] = useState<ColDef[]>([
    { field: "cntrNo", headerName: t("ctnNo"), editable: false },
    { field: "modifiedType", headerName: t("operation"), editable: false },
    {
      field: "changeDate", // thiếu trường
      headerName: t("changeDate"),
      editable: false,
      valueFormatter: (params) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    { field: "changedBy", headerName: t("changedBy"), editable: false }, // thiếu trường
    { field: "oprID", headerName: t("operator"), editable: false },
    { field: "status", headerName: t("fullEmpty"), editable: false },
    {
      field: "expDate",
      headerName: t("expirationDate"),
      editable: false,
      valueFormatter: (params) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    {
      field: "code",
      headerName: t("warningContent"),
      editable: false,
    },
  ]);

  const fetchData = async (cntrNo?: string, opr_id?: string) => {
    try {
      const res = await getHoldContainer(cntrNo, opr_id);
      const data = res.data;
      setRowData(data);
      if (data.length === 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("success.successLoaded"));
      }
    } catch (error: any) {
      showError(error.message);
    }
  };

  const onFinish = (values: any) => {
    const { cntrNo, opr_id } = values;
    fetchData(cntrNo, opr_id);
  };

  // Remove horizontal scrollbar
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="gateWork-area">
      <LayoutContent
        layoutType={3}
        content1={
          <Form onFinish={onFinish} form={form} layout="vertical">
            <div className="filter-container">
              <div style={{ width: "46%" }}>
                <Form.Item name="cntrNo">
                  <CInputLabel label={t("ctnNo")} />
                </Form.Item>
              </div>
              <div style={{ width: "46%" }}>
                <Form.Item name="opr_id">
                  <CoperatorSelect
                    isOpr
                    placeholder={t("operator")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </div>
              <div style={{ display: "flex", justifyContent: "end" }}>
                <Form.Item name="block">
                  <Button
                    className="btn-query"
                    htmlType="submit"
                    type="default"
                    style={{
                      padding: "12px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#EFB008",
                      width: "100%",
                      height: "36px",
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} />
                    {t("query")}
                  </Button>
                </Form.Item>
              </div>
            </div>
          </Form>
        }
        content2={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "12px",
              }}
            >
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              // onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={13}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              // columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};

export default ContainerWarning;
