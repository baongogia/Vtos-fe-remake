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
import InputShip from "@/components/chooseShip";
import CRangePicker from "@/components/basicUI/CrangePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { getYardWork } from "@/services/his/api";
import dayjs from "dayjs";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

// Định nghĩa interface YardWork
export interface YardWork {
  cntrNo: string; // Số ctn
  changedAt: string; // thay đổi tại
  changeDate: string; // Ngày thay đổi
  changedBy: string; // Người thay đổi
  operation: string; // Thao tác   -- chưa biết
  shipCD: string; // Tàu
  shipYear: string; // Năm
  shipVoy: string; // Chuyến
  imVoy: string; // Chuyến nhập
  exVoy: string; // Chuyến xuất
  workType: string; // Loại công việc   -- chưa biết
  oprCD: string; // Hãng khai thác
  cntrClass: string; // Hướng
  isoSztp: number; // Kích thước ISO
  fullEmpty: string; // F/E     -- chưa biết
  cJobStatus: string; //Trạng thái công việc
  cWeight: string; // Trọng lượng
  cPOD: string; // Cảng dỡ
  cFPOD: string; // Cảng đích
  cjModeCD: string; // Phương án
  dMethodCD: string; // Phương thức giao nhận
  note: string; // Ghi chú
  oogTop: string; // OOG Trên
  oogLeft: string; // OOG Trái
  oogRight: string; // OOG Phải
  oogBack: string; // OOG Sau
  oogFront: string; // OOG Trước
  transist: string; // Vận chuyển
  terminalCD: string; // Số lệnh  -- chưa biết
  yardCrane: string; // Cẩu bãi  -- chưa biết
  vesselCrane: string; // Cẩu tàu  -- chưa biết
  cPOL: string; // Cảng xếp
  yardPosition: string; // Vị trí bãi  -- chưa biết
  dtttCode: string; // Mã DTTT
  httt: string; // HTTT
  ctractor: string; // Xe kéo
  remark: string; // Nhận xét
}

const YardWork: React.FC = () => {
  const t = useTranslations("YardWork"); // Use translations for YardWork
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<YardWork[]>([]);

  const fetchData = async (
    cntrNo?: string,
    shipKey?: string,
    fromDate?: string,
    toDate?: string
  ) => {
    try {
      const res = await getYardWork(cntrNo, shipKey, fromDate, toDate);
      const data = res.data.data;
      setRowData(data);
      if (data.length === 0) {
        showWarning(t("noData"));
      } else {
        showSuccess(t("success"));
      }
    } catch (error: any) {
      showError(error.message);
    }
  };

  const onFinish = (values: any) => {
    const { shipKey, cntrNo, DateRange } = values;
    if (values.DateRange) {
      const fromDate = DateRange[0] ? DateRange[0].toISOString() : "";
      const toDate = DateRange[1] ? DateRange[1].toISOString() : "";
      fetchData(cntrNo, shipKey, fromDate, toDate);
    } else {
      fetchData(cntrNo, shipKey);
    }
  };

  const handleSelectedShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const [columnDefs] = useState<ColDef[]>([
    { field: "cntrNo", headerName: t("ctnNo"), editable: false },
    { field: "changedBy", headerName: t("changedAt"), editable: false },
    {
      field: "changeDate",
      headerName: t("changeDate"),
      editable: false,
      valueFormatter: (params) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    { field: "iModifiedBy", headerName: t("changedBy"), editable: false },
    { field: "modifiedType", headerName: t("operation"), editable: false },
    { field: "vsif", headerName: t("shipYearVoy"), editable: false },
    { field: "imExVoy", headerName: t("tripNX"), editable: false },
    { field: "cYardJob", headerName: t("workType"), editable: false },
    { field: "oprCD", headerName: t("operator"), editable: false },
    { field: "cntrClass", headerName: t("direction"), editable: false },
    { field: "isoSztp", headerName: t("sizeIso"), editable: false },
    { field: "cFE", headerName: t("fullEmpty"), editable: false },
    { field: "cJobStatus", headerName: t("workStatus"), editable: false },
    { field: "cWeight", headerName: t("weight"), editable: false },
    { field: "cPOD", headerName: t("dischargePort"), editable: false },
    {
      field: "cFPOD",
      headerName: t("destinationPort"),
      editable: false,
    },
    { field: "cjModeCD", headerName: t("solution"), editable: false },
    {
      field: "dMethodCD",
      headerName: t("deliveryMethod"),
      editable: false,
    },
    { field: "note", headerName: t("note"), editable: false },
    { field: "oogTop", headerName: t("oogTop"), editable: false },
    { field: "oogLeft", headerName: t("oogLeft"), editable: false },
    { field: "oogRight", headerName: t("oogRight"), editable: false },
    { field: "oogBack", headerName: t("oogBack"), editable: false },
    { field: "oogFront", headerName: t("oogFront"), editable: false },
    { field: "transist", headerName: t("transit"), editable: false },
    { field: "terminalCD", headerName: t("commandNo"), editable: false },
    { field: "equPre", headerName: t("yardCrane"), editable: false },
    { field: "equ", headerName: t("vesselCrane"), editable: false },
    { field: "cPOL", headerName: t("loadingPort"), editable: false },
    { field: "yardPosition", headerName: t("yardPosition"), editable: false }, // thiếu trường
    { field: "payer", headerName: t("dtttCode"), editable: false },
    { field: "paymentType", headerName: t("httt"), editable: false },
    { field: "ctractor", headerName: t("trailer"), editable: false },
    { field: "remark", headerName: t("remark"), editable: false },
  ]);

  // Remove horizontal scrollbar
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="yardWork-area">
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Form onFinish={onFinish} form={form} layout="vertical">
              <div className="filter-container">
                <div style={{ width: "31%" }}>
                  <Form.Item name="shipKey">
                    <InputShip onSelectShip={handleSelectedShip} />
                  </Form.Item>
                </div>
                <div style={{ width: "31%" }}>
                  <Form.Item name="cntrNo">
                    <CInputLabel label={t("ctnNo")} />
                  </Form.Item>
                </div>
                <div style={{ width: "31%" }}>
                  <Form.Item name="DateRange">
                    <CRangePicker
                      label={[t("fromDate"), t("toDate")]}
                      placeholder={["", ""]}
                      style={{ width: "100%", height: 36 }}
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
                      }}
                    >
                      <AiOutlineLoading3Quarters size={20} />
                      {t("query")}
                    </Button>
                  </Form.Item>
                </div>
              </div>
            </Form>
          </>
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
              {/* <InputSearch placeholder={t("search")} /> */}
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={13}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              // columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};

export default YardWork;
