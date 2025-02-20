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

// Định nghĩa interface Container
export interface Container {
  ctnNo: string; // Số ctn
  changedAt: string; // thay đổi tại
  changeDate: string; // Ngày thay đổi
  changedBy: string; // Người thay đổi
  operation: string; // Thao tác
  operator: string; // Hãng khai thác
  direction: string; // Hướng
  size: number; // Kích thước
  sizeIso: number; // Kích thước ISO
  fullEmpty: string; // F/E
  ctnStatus: string; // Trạng thái container
  shipYearVoy: string; // Tàu/Năm/Chuyến
  tripNX: string; // Chuyến NX
  enteredYardDate: Date; // Ngày vào bãi
  exitedYardDate: Date; // Ngày ra bãi
  exportSolution: string; // Phương án xuất
  exportMethod: string; // Phương thức ra
  bookingNo: string; // Số booking
  commandNo: string; // Số lệnh
  cargoWeight: string; // Trọng lượng hàng
  vgm: boolean;
  weightGroup: string; // Nhóm trọng lượng
  yardPosition: string; // Vị trí bãi
  shipPosition: string; // Vị trí tàu
  sealNumber: string; // Số niêm chì
  sealNumber1: string; // Số niêm chì 1
  loadingPort: string; // Cảng xếp
  dischargePort: string; // Cảng dỡ
  destinationPort: string; // Cảng đích
  solution: string; // Phương án
  deliverySolution: string; // Phương án giao nhận
  cargoOwner: string; // Chủ hàng
  cargoType: string; // Loại hàng
  cargo: string; // Hang hóa
  class: string;
  unNo: string; // UNNO
  temperature: string; // Nhiệt độ
  domesticOrForeign: string; // Hàng nội/ngoại
  note: string; // Ghi chú
  internalNote: string; // Ghi chú nội bộ
  oogTop: string; // OOG Trên
  oogLeft: string; // OOG Trái
  oogRight: string; // OOG Phải
  oogBack: string; // OOG Sau
  oogFront: string; // OOG Trước
  paymentTerms: string; // Điều khoản thanh toán
  stt: string; // ????
  transit: string; // Vận chuyển
  tlhq: string; // TLHQ
  hold: string; // Giữ
  shellStatus: string; // Tình trạng vỏ
  loadUnloadGuide: string; // Hướng dẫn xếp dỡ
  declaration: string; // Tờ khai
}

const Container: React.FC = () => {
  const t = useTranslations("Container"); // Use translations for ContainerStatus
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [rowData] = useState<Container[]>(
    Array.from({ length: 10 }, (_, index) => ({
      ctnNo: `CTN${index + 1}`, // Số container
      changedAt: `Location ${index + 1}`, // Thay đổi tại
      changeDate: new Date().toISOString(), // Ngày thay đổi
      changedBy: `User ${index + 1}`, // Người thay đổi
      operation: "Operation Example", // Thao tác
      operator: "Operator Example", // Hãng khai thác
      direction: index % 2 === 0 ? "Import" : "Export", // Hướng
      size: index % 3 === 0 ? 20 : 40, // Kích thước
      sizeIso: 22, // Kích thước ISO
      fullEmpty: index % 2 === 0 ? "Full" : "Empty", // F/E
      ctnStatus: "Available", // Trạng thái container
      shipYearVoy: `DH/2023/${String(index + 1).padStart(4, "0")}`, // Tàu/Năm/Chuyến
      tripNX: `Trip ${index + 1}`, // Chuyến NX
      enteredYardDate: new Date(), // Ngày vào bãi
      exitedYardDate: new Date(), // Ngày ra bãi
      exportSolution: "Solution Example", // Phương án xuất
      exportMethod: "By Ship", // Phương thức ra
      bookingNo: `BK${String(index + 1).padStart(4, "0")}`, // Số booking
      commandNo: `CMD${String(index + 1).padStart(4, "0")}`, // Số lệnh
      cargoWeight: `${1000 + index * 100} KG`, // Trọng lượng hàng
      vgm: true, // Xác nhận VGM
      weightGroup: "Light", // Nhóm trọng lượng
      yardPosition: `Yard ${index + 1}`, // Vị trí bãi
      shipPosition: `Position ${index + 1}`, // Vị trí tàu
      sealNumber: `SN${index + 1}`, // Số niêm chì
      sealNumber1: `SN1${index + 1}`, // Số niêm chì 1
      loadingPort: "Port A", // Cảng xếp
      dischargePort: "Port B", // Cảng dỡ
      destinationPort: "Port C", // Cảng đích
      solution: "Solution 1", // Phương án
      deliverySolution: "Delivery Plan", // Phương án giao nhận
      cargoOwner: "Owner Name", // Chủ hàng
      cargoType: "Type A", // Loại hàng
      cargo: "Goods A", // Hàng hóa
      class: "Class 1", // Lớp
      unNo: "UN1234", // UNNO
      temperature: "20°C", // Nhiệt độ
      domesticOrForeign: index % 2 === 0 ? "Domestic" : "Foreign", // Hàng nội/ngoại
      note: "General note", // Ghi chú
      internalNote: "Internal note", // Ghi chú nội bộ
      oogTop: "0", // OOG Trên
      oogLeft: "0", // OOG Trái
      oogRight: "0", // OOG Phải
      oogBack: "0", // OOG Sau
      oogFront: "0", // OOG Trước
      paymentTerms: "Payment on Delivery", // Điều khoản thanh toán
      stt: "1", // STT
      transit: "In Transit", // Vận chuyển
      tlhq: "HQ1234", // TLHQ
      hold: "No", // Giữ
      shellStatus: "Good", // Tình trạng vỏ
      loadUnloadGuide: "Follow Plan", // Hướng dẫn xếp dỡ
      declaration: "Dec1234", // Tờ khai
    }))
  );

  const [columnDefs] = useState<ColDef[]>([
    { field: "ctnNo", headerName: t("ctnNo"), editable: false },
    { field: "changedAt", headerName: t("changedAt"), editable: false },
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
    { field: "operation", headerName: t("operation"), editable: false },
    { field: "operator", headerName: t("operator"), editable: false },
    { field: "direction", headerName: t("direction"), editable: false },
    { field: "size", headerName: t("size"), editable: false },
    { field: "sizeIso", headerName: t("sizeIso"), editable: false },
    { field: "fullEmpty", headerName: t("fullEmpty"), editable: false },
    { field: "ctnStatus", headerName: t("ctnStatus"), editable: false },
    { field: "shipYearVoy", headerName: t("shipYearVoy"), editable: false },
    { field: "tripNX", headerName: t("tripNX"), editable: false },
    {
      field: "enteredYardDate",
      headerName: t("enteredYardDate"),
      editable: false,
      valueFormatter: (params) => {
        const date = moment(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY") : "";
      },
    },
    {
      field: "exitedYardDate",
      headerName: t("exitedYardDate"),
      editable: false,
      valueFormatter: (params) => {
        const date = moment(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY") : "";
      },
    },
    {
      field: "exportSolution",
      headerName: t("exportSolution"),
      editable: false,
    },
    { field: "exportMethod", headerName: t("exportMethod"), editable: false },
    { field: "bookingNo", headerName: t("bookingNo"), editable: false },
    { field: "commandNo", headerName: t("commandNo"), editable: false },
    { field: "cargoWeight", headerName: t("cargoWeight"), editable: false },
    { field: "vgm", headerName: t("vgm"), editable: false },
    { field: "weightGroup", headerName: t("weightGroup"), editable: false },
    { field: "yardPosition", headerName: t("yardPosition"), editable: false },
    { field: "shipPosition", headerName: t("shipPosition"), editable: false },
    { field: "sealNumber", headerName: t("sealNumber"), editable: false },
    { field: "sealNumber1", headerName: t("sealNumber1"), editable: false },
    { field: "loadingPort", headerName: t("loadingPort"), editable: false },
    { field: "dischargePort", headerName: t("dischargePort"), editable: false },
    {
      field: "destinationPort",
      headerName: t("destinationPort"),
      editable: false,
    },
    { field: "solution", headerName: t("solution"), editable: false },
    {
      field: "deliverySolution",
      headerName: t("deliverySolution"),
      editable: false,
    },
    { field: "cargoOwner", headerName: t("cargoOwner"), editable: false },
    { field: "cargoType", headerName: t("cargoType"), editable: false },
    { field: "cargo", headerName: t("cargo"), editable: false },
    { field: "class", headerName: t("class"), editable: false },
    { field: "unNo", headerName: t("unNo"), editable: false },
    { field: "temperature", headerName: t("temperature"), editable: false },
    {
      field: "domesticOrForeign",
      headerName: t("domesticOrForeign"),
      editable: false,
    },
    { field: "note", headerName: t("note"), editable: false },
    { field: "internalNote", headerName: t("internalNote"), editable: false },
    { field: "oogTop", headerName: t("oogTop"), editable: false },
    { field: "oogLeft", headerName: t("oogLeft"), editable: false },
    { field: "oogRight", headerName: t("oogRight"), editable: false },
    { field: "oogBack", headerName: t("oogBack"), editable: false },
    { field: "oogFront", headerName: t("oogFront"), editable: false },
    { field: "paymentTerms", headerName: t("paymentTerms"), editable: false },
    { field: "stt", headerName: t("stt"), editable: false },
    { field: "transit", headerName: t("transit"), editable: false },
    { field: "tlhq", headerName: t("tlhq"), editable: false },
    { field: "hold", headerName: t("hold"), editable: false },
    { field: "shellStatus", headerName: t("shellStatus"), editable: false },
    {
      field: "loadUnloadGuide",
      headerName: t("loadUnloadGuide"),
      editable: false,
    },
    { field: "declaration", headerName: t("declaration"), editable: false },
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
    <div className="container-area">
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

export default Container;
