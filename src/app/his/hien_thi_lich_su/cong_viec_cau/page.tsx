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

// Định nghĩa interface CraneWork
export interface CraneWork {
  ctnNo: string; // Số ctn
  screen: string; // Màn hình
  updateAt: string; // Ngày cập nhật
  changeBy: string; // Thay đổi bởi
  operation: string; // Thao tác
  ship: string; // Tàu
  year: number; // Năm
  voy: string; // Chuyến
  imVoy: string; // Chuyến nhập
  exVoy: string; // Chuyến xuất
  direction: string; // Hướng
  shipPosition: string; // Vị trí tàu
  fullEmpty: string; // F/E
  loadingPort: string; // Cảng xếp
  dischargePort: string; // Cảng dỡ
  destinationPort: string; // Cảng đích
  sizeIso: number; // Kích thước ISO
  operator: string; // Hãng khai thác
  workType: string; //Loại công việc
  workStatus: string; // Tình trạng công việc
  startDate: string; // Ngày bắt đầu
  completionDate: string; // Ngày hoàn tất
  equipment: string; // Thiết bị
  tractorTruckTitle: string; // Xe đầu kéo
  note: string; // Ghi chú
  solution: string; // Phương án
  exportSolution: string; // Phương án ra
  sealNumber: string; // Số niêm chì
  sealNumber1: string; // Số niêm chì 1
  sealNumber2: string; // Số niêm chì 2
  transferPort: string; // Cảng chuyển
  ctnCondition: string; // Điều kiện container
  weight: string; // Trọng lượng
}

const CraneWork: React.FC = () => {
  const t = useTranslations("CraneWork"); // Use translations for CraneWork
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [rowData] = useState<CraneWork[]>(
    Array.from({ length: 10 }, (_, index) => ({
      ctnNo: `CTN${index + 1}`, // Số ctn
      screen: `Screen ${index + 1}`, // Màn hình
      updateAt: new Date().toISOString(), // Ngày cập nhật
      changeBy: `User ${index + 1}`, // Thay đổi bởi
      operation: `Operation ${index + 1}`, // Thao tác
      ship: `Ship ${index + 1}`, // Tàu
      year: 2023 + (index % 3), // Năm
      voy: `Voy${index + 1}`, // Chuyến
      imVoy: `IM-Voy${index + 1}`, // Chuyến nhập
      exVoy: `EX-Voy${index + 1}`, // Chuyến xuất
      direction: `Direction ${index + 1}`, // Hướng
      shipPosition: `Position ${index + 1}`, // Vị trí tàu
      fullEmpty: index % 2 === 0 ? "Full" : "Empty", // F/E
      loadingPort: `Port ${index + 1}`, // Cảng xếp
      dischargePort: `Discharge ${index + 1}`, // Cảng dỡ
      destinationPort: `Destination ${index + 1}`, // Cảng đích
      sizeIso: 20 + (index % 2) * 20, // Kích thước ISO
      operator: `Operator ${index + 1}`, // Hãng khai thác
      workType: `WorkType ${index + 1}`, // Loại công việc
      workStatus: index % 2 === 0 ? "In Progress" : "Completed", // Tình trạng công việc
      startDate: new Date().toISOString(), // Ngày bắt đầu
      completionDate: index % 2 === 0 ? "" : new Date().toISOString(), // Ngày hoàn tất
      equipment: `Equipment ${index + 1}`, // Thiết bị
      tractorTruckTitle: `Truck ${index + 1}`, // Xe đầu kéo
      note: `Note ${index + 1}`, // Ghi chú
      solution: `Solution ${index + 1}`, // Phương án
      exportSolution: `Export Solution ${index + 1}`, // Phương án ra
      sealNumber: `SealNo${index + 1}`, // Số niêm chì
      sealNumber1: `SealNo1-${index + 1}`, // Số niêm chì 1
      sealNumber2: `SealNo2-${index + 1}`, // Số niêm chì 2
      transferPort: `TransferPort ${index + 1}`, // Cảng chuyển
      ctnCondition: index % 2 === 0 ? "Good" : "Damaged", // Điều kiện container
      weight: `${500 + index * 100} KG`, // Trọng lượng
    }))
  );

  const [columnDefs] = useState<ColDef[]>([
    { field: "ctnNo", headerName: t("ctnNo"), editable: false },
    { field: "screen", headerName: t("screen"), editable: false },
    {
      field: "updateAt",
      headerName: t("updateAt"),
      editable: false,
      valueFormatter: (params) => {
        const date = moment(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    { field: "changeBy", headerName: t("changeBy"), editable: false },
    { field: "operation", headerName: t("operation"), editable: false },
    { field: "ship", headerName: t("ship"), editable: false },
    { field: "year", headerName: t("year"), editable: false },
    { field: "voy", headerName: t("voy"), editable: false },
    { field: "imVoy", headerName: t("imVoy"), editable: false },
    { field: "exVoy", headerName: t("exVoy"), editable: false },
    { field: "direction", headerName: t("direction"), editable: false },
    { field: "shipPosition", headerName: t("shipPosition"), editable: false },
    { field: "fullEmpty", headerName: t("fullEmpty"), editable: false },
    { field: "loadingPort", headerName: t("loadingPort"), editable: false },
    { field: "dischargePort", headerName: t("dischargePort"), editable: false },
    {
      field: "destinationPort",
      headerName: t("destinationPort"),
      editable: false,
    },
    { field: "sizeIso", headerName: t("sizeIso"), editable: false },
    { field: "operator", headerName: t("operator"), editable: false },
    { field: "workType", headerName: t("workType"), editable: false },
    { field: "workStatus", headerName: t("workStatus"), editable: false },
    {
      field: "startDate",
      headerName: t("startDate"),
      editable: false,
      valueFormatter: (params) => {
        const date = moment(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    {
      field: "completionDate",
      headerName: t("completionDate"),
      editable: false,
      valueFormatter: (params) => {
        const date = moment(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    { field: "equipment", headerName: t("equipment"), editable: false },
    {
      field: "tractorTruckTitle",
      headerName: t("tractorTruckTitle"),
      editable: false,
    },
    { field: "note", headerName: t("note"), editable: false },
    { field: "solution", headerName: t("solution"), editable: false },
    {
      field: "exportSolution",
      headerName: t("exportSolution"),
      editable: false,
    },
    { field: "sealNumber", headerName: t("sealNumber"), editable: false },
    { field: "sealNumber1", headerName: t("sealNumber1"), editable: false },
    { field: "sealNumber2", headerName: t("sealNumber2"), editable: false },
    { field: "transferPort", headerName: t("transferPort"), editable: false },
    { field: "ctnCondition", headerName: t("ctnCondition"), editable: false },
    { field: "weight", headerName: t("weight"), editable: false },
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
    <div className="craneWork-area">
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Form form={form} layout="vertical">
              <div className="filter-container">
                <div style={{ width: "31%" }}>
                  <Form.Item name="vslVoy">
                    <InputShip />
                  </Form.Item>
                </div>
                <div style={{ width: "31%" }}>
                  <Form.Item name="filterDateRange">
                    <CRangePicker
                      placeholder={[t("fromDate"), t("toDate")]}
                      className="input-field"
                    />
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

export default CraneWork;
