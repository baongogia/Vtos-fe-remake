/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Form, Button } from "antd"; // Import Modal và InputNumber từ Ant Design
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import "./index.scss";
import InputShip from "@/components/chooseShip";
import CRangePicker from "@/components/basicUI/CrangePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import moment from "moment";
import { toast } from "react-toastify";
import { getYardWork } from "@/services/his/api";

// Định nghĩa interface YardWork
export interface YardWork {
  ctnNo: string; // Số ctn
  changedAt: string; // thay đổi tại
  changeDate: string; // Ngày thay đổi
  changedBy: string; // Người thay đổi
  operation: string; // Thao tác
  shipYearVoy: string; // Tàu/Năm/Chuyến
  tripNX: string; // Chuyến nhập / xuất
  workType: string; // Loại công việc
  operator: string; // Hãng khai thác
  direction: string; // Hướng
  sizeIso: number; // Kích thước ISO
  fullEmpty: string; // F/E
  workStatus: string; //Trạng thái công việc
  weight: string; // Trọng lượng
  dischargePort: string; // Cảng dỡ
  destinationPort: string; // Cảng đích
  solution: string; // Phương án
  deliveryMethod: string; // Phương thức giao nhận
  note: string; // Ghi chú
  oogTop: string; // OOG Trên
  oogLeft: string; // OOG Trái
  oogRight: string; // OOG Phải
  oogBack: string; // OOG Sau
  oogFront: string; // OOG Trước
  transit: string; // Vận chuyển
  commandNo: string; // Số lệnh
  yardCrane: string; // Cẩu bãi
  vesselCrane: string; // Cẩu tàu
  loadingPort: string; // Cảng xếp
  yardPosition: string; // Vị trí bãi
  dtttCode: string; // Mã DTTT
  httt: string; // HTTT
  trailer: string; // Xe kéo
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
        toast.warning("Không có dữ liệu");
      } else {
        toast.success("Lấy dữ liệu thành công");
      }
    } catch (error: any) {
      toast.error(error.message);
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
    { field: "changedAt", headerName: t("changedAt"), editable: false },  // chưa biết
    {
      field: "changeDate",
      headerName: t("changeDate"),
      editable: false,
      valueFormatter: (params) => {
        const date = moment(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    { field: "changedBy", headerName: t("changedBy"), editable: false },
    { field: "oprCD", headerName: t("operation"), editable: false },
    { field: "shipCD" + "-" + "shipYear" + "-" + "shipVoy", headerName: t("shipYearVoy"), editable: false },
    { field: "imVoy" + "-" + "exVoy", headerName: t("tripNX"), editable: false },
    { field: "modifiedType", headerName: t("workType"), editable: false }, // chưa biết
    { field: "oprCD", headerName: t("operator"), editable: false },
    { field: "direction", headerName: t("direction"), editable: false },
    { field: "sizeIso", headerName: t("sizeIso"), editable: false },
    { field: "fullEmpty", headerName: t("fullEmpty"), editable: false },
    { field: "cJobStatus", headerName: t("workStatus"), editable: false },
    { field: "cWeight", headerName: t("weight"), editable: false },
    { field: "pod", headerName: t("dischargePort"), editable: false },
    {
      field: "fpod",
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
    { field: "transit", headerName: t("transit"), editable: false }, // chưa biết
    { field: "cmdCD", headerName: t("commandNo"), editable: false },
    { field: "yardCrane", headerName: t("yardCrane"), editable: false }, // chưa biết
    { field: "vesselCrane", headerName: t("vesselCrane"), editable: false }, // chưa biết
    { field: "portCD", headerName: t("loadingPort"), editable: false },
    { field: "yardPosition", headerName: t("yardPosition"), editable: false }, // chưa biết
    { field: "dtttCode", headerName: t("dtttCode"), editable: false }, // chưa biết
    { field: "httt", headerName: t("httt"), editable: false }, // chưa biết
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
                      placeholder={[t("fromDate"), t("toDate")]}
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
              <InputSearch placeholder={t("search")} />
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={13}
            // columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};

export default YardWork;
