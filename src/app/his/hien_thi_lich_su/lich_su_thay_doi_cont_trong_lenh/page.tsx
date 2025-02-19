/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Form, Button, Radio } from "antd"; // Import Modal và InputNumber từ Ant Design
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import "./index.scss";
import CRangePicker from "@/components/basicUI/CrangePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CRadio from "@/components/basicUI/Cradio";
import { RadioChangeEvent } from "antd/lib";

// Định nghĩa interface ContainerChangeHistoryInOrder
export interface ContainerChangeHistoryInOrder {
  oldCtnNo: string; // Số container cũ
  ctnNo: string; // Số ctn
  changedAt: string; // thay đổi tại
  changedBy: string; // Người thay đổi
  operation: string; // Thao tác
  commandNo: string; // Số lệnh
  ship: string; // Tàu
  direction: string; // Hướng
  operator: string; // Hãng khai thác
  internalCode: string; // Mã nội bộ
  isoCode: string; // Mã ISO
  bookingNo: string; // Số booking
  status: string; // Trạng thái
  loadingPort: string; // Cảng xếp
  pod: string; // POD
  pol: string; // POL
  temperature: string; // Nhiệt độ
  class: string;
  unNo: string; // UNNO
  cargoType: string; // Loại hàng
  cargo: string; // Hàng hóa
  shellWeight: string; // Trọng lượng vỏ
  cargoWeight: string; // Trọng lượng hàng
  sealNumber: string; // Số niêm chì
  sealNumber1: string; // Số niêm chì 1
  sealNumber2: string; // Số niêm chì 2
  domesticOrForeign: string; // Hàng nội/ngoại
  solution: string; // Phương án
  deliveryMethod: string; // Phương thức giao nhận
  transportVehicle: string; // Phương tiện vận chuyển
  bargeCode: string; // Mã sà lan
  bargeYear: number; // Năm
  bargeVoy: string; // Chuyến
  oogTop: string; // OOG Trên
  oogLeft: string; // OOG Trái
  oogRight: string; // OOG Phải
  oogBack: string; // OOG Sau
  oogFront: string; // OOG Trước
  customerType: string; // Loại khách hàng
  paymentType: string; // Loại thanh toán
  orderNote: string; // Ghi chú lệnh
  blNum: string; // Số vận đơn
  transit: string; // Vận chuyển
  ventilation: string; // Hệ thống thông khí
  ventilationUnit: string; // Bộ phận hệ thống thông khí
}

const ContainerChangeHistoryInOrder: React.FC = () => {
  const t = useTranslations("ContainerChangeHistoryInOrder"); // Use translations for ContainerChangeHistoryInOrder
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [value, setValue] = useState<string | undefined>();
  const [rowData] = useState<ContainerChangeHistoryInOrder[]>(
    Array.from({ length: 10 }, (_, index) => ({
      oldCtnNo: `OLD_CTN${index + 1}`, // Số container cũ
      ctnNo: `CTN${index + 1}`, // Số ctn
      changedAt: `Location ${index + 1}`, // Thay đổi tại
      changedBy: `User ${index + 1}`, // Người thay đổi
      operation: "Load", // Thao tác
      commandNo: `CMD${index + 1}`, // Số lệnh
      ship: `Ship ${index + 1}`, // Tàu
      direction: "Forward", // Hướng
      operator: "Operator A", // Hãng khai thác
      internalCode: `INT${index + 1}`, // Mã nội bộ
      isoCode: `ISO${index + 1}`, // Mã ISO
      bookingNo: `BOOK${index + 1}`, // Số booking
      status: "Active", // Trạng thái
      loadingPort: "Port A", // Cảng xếp
      pod: "POD B", // POD
      pol: "POL C", // POL
      temperature: "25°C", // Nhiệt độ
      class: "Class 1", // Class
      unNo: "UN1234", // UNNO
      cargoType: "Type A", // Loại hàng
      cargo: "Cargo X", // Hàng hóa
      shellWeight: "1000kg", // Trọng lượng vỏ
      cargoWeight: "2000kg", // Trọng lượng hàng
      sealNumber: "SN123", // Số niêm chì
      sealNumber1: "SN124", // Số niêm chì 1
      sealNumber2: "SN125", // Số niêm chì 2
      domesticOrForeign: "Domestic", // Hàng nội/ngoại
      solution: "Solution 1", // Phương án
      deliveryMethod: "Direct", // Phương thức giao nhận
      transportVehicle: "Truck", // Phương tiện vận chuyển
      bargeCode: "BARGE001", // Mã sà lan
      bargeYear: 2024, // Năm
      bargeVoy: "Voy1", // Chuyến
      oogTop: "10cm", // OOG Trên
      oogLeft: "5cm", // OOG Trái
      oogRight: "5cm", // OOG Phải
      oogBack: "2cm", // OOG Sau
      oogFront: "3cm", // OOG Trước
      customerType: "Retail", // Loại khách hàng
      paymentType: "Credit", // Loại thanh toán
      orderNote: "Note X", // Ghi chú lệnh
      blNum: `BL${index + 1}`, // Số vận đơn
      transit: "Transit A", // Vận chuyển
      ventilation: "System A", // Hệ thống thông khí
      ventilationUnit: "Unit A", // Bộ phận hệ thống thông khí
    }))
  );

  const [columnDefs] = useState<ColDef[]>([
    { field: "oldCtnNo", headerName: t("oldCtnNo"), editable: true },
    { field: "ctnNo", headerName: t("ctnNo"), editable: true },
    { field: "changedAt", headerName: t("changedAt"), editable: true },
    { field: "changedBy", headerName: t("changedBy"), editable: true },
    { field: "operation", headerName: t("operation"), editable: true },
    { field: "commandNo", headerName: t("commandNo"), editable: true },
    { field: "ship", headerName: t("ship"), editable: true },
    { field: "direction", headerName: t("direction"), editable: true },
    { field: "operator", headerName: t("operator"), editable: true },
    { field: "internalCode", headerName: t("internalCode"), editable: true },
    { field: "isoCode", headerName: t("isoCode"), editable: true },
    { field: "bookingNo", headerName: t("bookingNo"), editable: true },
    { field: "status", headerName: t("status"), editable: true },
    { field: "loadingPort", headerName: t("loadingPort"), editable: true },
    { field: "pod", headerName: t("pod"), editable: true },
    { field: "pol", headerName: t("pol"), editable: true },
    { field: "temperature", headerName: t("temperature"), editable: true },
    { field: "class", headerName: t("class"), editable: true },
    { field: "unNo", headerName: t("unNo"), editable: true },
    { field: "cargoType", headerName: t("cargoType"), editable: true },
    { field: "cargo", headerName: t("cargo"), editable: true },
    { field: "shellWeight", headerName: t("shellWeight"), editable: true },
    { field: "cargoWeight", headerName: t("cargoWeight"), editable: true },
    { field: "sealNumber", headerName: t("sealNumber"), editable: true },
    { field: "sealNumber1", headerName: t("sealNumber1"), editable: true },
    { field: "sealNumber2", headerName: t("sealNumber2"), editable: true },
    {
      field: "domesticOrForeign",
      headerName: t("domesticOrForeign"),
      editable: true,
    },
    { field: "solution", headerName: t("solution"), editable: true },
    {
      field: "deliveryMethod",
      headerName: t("deliveryMethod"),
      editable: true,
    },
    {
      field: "transportVehicle",
      headerName: t("transportVehicle"),
      editable: true,
    },
    { field: "bargeCode", headerName: t("bargeCode"), editable: true },
    { field: "bargeYear", headerName: t("bargeYear"), editable: true },
    { field: "bargeVoy", headerName: t("bargeVoy"), editable: true },
    { field: "oogTop", headerName: t("oogTop"), editable: true },
    { field: "oogLeft", headerName: t("oogLeft"), editable: true },
    { field: "oogRight", headerName: t("oogRight"), editable: true },
    { field: "oogBack", headerName: t("oogBack"), editable: true },
    { field: "oogFront", headerName: t("oogFront"), editable: true },
    { field: "customerType", headerName: t("customerType"), editable: true },
    { field: "paymentType", headerName: t("paymentType"), editable: true },
    { field: "orderNote", headerName: t("orderNote"), editable: true },
    { field: "blNum", headerName: t("blNum"), editable: true },
    { field: "transit", headerName: t("transit"), editable: true },
    { field: "ventilation", headerName: t("ventilation"), editable: true },
    {
      field: "ventilationUnit",
      headerName: t("ventilationUnit"),
      editable: true,
    },
  ]);

  const onChangeRadio = (e: RadioChangeEvent) => {
    setValue(e.target.value);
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

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="containerChangeHistoryInOrder-area">
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Form form={form} layout="vertical">
              <div className="filter-container">
                <div style={{ width: "25%" }}>
                  <Form.Item name="filterDateRange">
                    <CRangePicker
                      placeholder={[t("fromDate"), t("toDate")]}
                      className="input-field"
                    />
                  </Form.Item>
                </div>
                <div style={{ width: "22%" }}>
                  <Form.Item name="commandNo">
                    <CInputLabel label={t("commandNo")} />
                  </Form.Item>
                </div>
                <div style={{ width: "22%" }}>
                  <Form.Item name="cntrNo">
                    <CInputLabel label={t("ctnNo")} />
                  </Form.Item>
                </div>
                <div style={{ width: "22%" }}>
                  <div className="vessel-schedule">
                    {/* <h4>{t("vesselSchedule")}</h4> */}
                    <Form.Item name="vesselSchedule">
                      <Radio.Group
                        onChange={onChangeRadio}
                        value={value}
                        className="radioGroup"
                        defaultValue="emptyReleaseOrder"
                      >
                        <CRadio
                          className="radioFirst"
                          value={"emptyReleaseOrder"}
                        >
                          {t("emptyReleaseOrder")}
                        </CRadio>
                        <CRadio value={"stuffingOrder"}>
                          {t("stuffingOrder")}
                        </CRadio>
                      </Radio.Group>
                    </Form.Item>
                  </div>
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

export default ContainerChangeHistoryInOrder;
