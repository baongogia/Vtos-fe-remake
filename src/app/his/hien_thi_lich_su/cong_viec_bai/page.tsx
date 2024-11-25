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
  const [rowData] = useState<YardWork[]>(
    Array.from({ length: 10 }, (_, index) => ({
      ctnNo: `CTN${index + 1}`, // Số container
      changedAt: `Location ${index + 1}`, // Thay đổi tại
      changeDate: new Date().toISOString(), // Ngày thay đổi
      changedBy: `User ${index + 1}`, // Người thay đổi
      operation: "Operation Example", // Thao tác
      shipYearVoy: `Ship/2024/Voy${index + 1}`, // Tàu/Năm/Chuyến
      tripNX: index % 2 === 0 ? "Nhập" : "Xuất", // Chuyến nhập/xuất
      workType: "Work Type Example", // Loại công việc
      operator: `Operator ${index + 1}`, // Hãng khai thác
      direction: index % 2 === 0 ? "North" : "South", // Hướng
      sizeIso: 40, // Kích thước ISO
      fullEmpty: index % 2 === 0 ? "Full" : "Empty", // F/E
      workStatus: "In Progress", // Trạng thái công việc
      weight: `${1000 + index * 100} kg`, // Trọng lượng
      dischargePort: `DischargePort ${index + 1}`, // Cảng dỡ
      destinationPort: `DestinationPort ${index + 1}`, // Cảng đích
      solution: "Solution Example", // Phương án
      deliveryMethod: "Delivery Method Example", // Phương thức giao nhận
      note: "Note Example", // Ghi chú
      oogTop: `${index + 1} cm`, // OOG Trên
      oogLeft: `${index + 2} cm`, // OOG Trái
      oogRight: `${index + 3} cm`, // OOG Phải
      oogBack: `${index + 4} cm`, // OOG Sau
      oogFront: `${index + 5} cm`, // OOG Trước
      transit: "Transit Example", // Vận chuyển
      commandNo: `CMD${index + 1}`, // Số lệnh
      yardCrane: `Yard Crane ${index + 1}`, // Cẩu bãi
      vesselCrane: `Vessel Crane ${index + 1}`, // Cẩu tàu
      loadingPort: `LoadingPort ${index + 1}`, // Cảng xếp
      yardPosition: `Position ${index + 1}`, // Vị trí bãi
      dtttCode: `DTTT${index + 1}`, // Mã DTTT
      httt: "HTTT Example", // HTTT
      trailer: `Trailer ${index + 1}`, // Xe kéo
      remark: "Remark Example" // Nhận xét
    }))
  );
  
  const [columnDefs] = useState<ColDef[]>([
    { field: "ctnNo", headerName: t("ctnNo"), editable: true },
    { field: "changedAt", headerName: t("changedAt"), editable: true },
    { field: "changeDate", headerName: t("changeDate"), editable: true },
    { field: "changedBy", headerName: t("changedBy"), editable: true },
    { field: "operation", headerName: t("operation"), editable: true },
    { field: "shipYearVoy", headerName: t("shipYearVoy"), editable: true },
    { field: "tripNX", headerName: t("tripNX"), editable: true },
    { field: "workType", headerName: t("workType"), editable: true },
    { field: "operator", headerName: t("operator"), editable: true },
    { field: "direction", headerName: t("direction"), editable: true },
    { field: "sizeIso", headerName: t("sizeIso"), editable: true },
    { field: "fullEmpty", headerName: t("fullEmpty"), editable: true },
    { field: "workStatus", headerName: t("workStatus"), editable: true },
    { field: "weight", headerName: t("weight"), editable: true },
    { field: "dischargePort", headerName: t("dischargePort"), editable: true },
    { field: "destinationPort", headerName: t("destinationPort"), editable: true },
    { field: "solution", headerName: t("solution"), editable: true },
    { field: "deliveryMethod", headerName: t("deliveryMethod"), editable: true },
    { field: "note", headerName: t("note"), editable: true },
    { field: "oogTop", headerName: t("oogTop"), editable: true },
    { field: "oogLeft", headerName: t("oogLeft"), editable: true },
    { field: "oogRight", headerName: t("oogRight"), editable: true },
    { field: "oogBack", headerName: t("oogBack"), editable: true },
    { field: "oogFront", headerName: t("oogFront"), editable: true },
    { field: "transit", headerName: t("transit"), editable: true },
    { field: "commandNo", headerName: t("commandNo"), editable: true },
    { field: "yardCrane", headerName: t("yardCrane"), editable: true },
    { field: "vesselCrane", headerName: t("vesselCrane"), editable: true },
    { field: "loadingPort", headerName: t("loadingPort"), editable: true },
    { field: "yardPosition", headerName: t("yardPosition"), editable: true },
    { field: "dtttCode", headerName: t("dtttCode"), editable: true },
    { field: "httt", headerName: t("httt"), editable: true },
    { field: "trailer", headerName: t("trailer"), editable: true },
    { field: "remark", headerName: t("remark"), editable: true }
  ]);
  
    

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
            <Form
              form={form}
              layout="vertical"
            >
              <div className="filter-container">
                <div style={{ width: "31%" }}>
                  <Form.Item name="vslVoy">
                    <InputShip />
                  </Form.Item>
                </div>
                <div style={{ width: "31%" }}>
                  <Form.Item name="filterDateRange">
                    <CRangePicker placeholder={[t("fromDate"), t("toDate")]} className="input-field" />
                  </Form.Item>
                </div>
                <div style={{ width: "31%" }}>
                  <Form.Item name="cntrNo">
                    <CInputLabel label={t("ctnNo")} />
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
                        width: "100%"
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
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
              <InputSearch placeholder={t("search")} />
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              // onCellValueChanged={onCellValueChanged}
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