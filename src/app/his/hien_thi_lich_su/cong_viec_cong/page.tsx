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

// Định nghĩa interface GateWork
export interface GateWork {
  ctnNo: string; // Số ctn
  changedAt: string; // thay đổi tại
  changeDate: string; // Ngày thay đổi
  changedBy: string; // Người thay đổi
  operation: string; // Thao tác
  ship: string; // Tàu
  imVoy: string; // Chuyến nhập
  exVoy: string; // Chuyến xuất
  operator: string; // Hãng khai thác
  direction: string; // Hướng
  size: number; // Kích cỡ
  sizeIso: number; // Kích cỡ ISO
  blNo: string; // Số BL
  bookingNo: string; // Số booking
  commandNo: string; // Số lệnh
  vgm: boolean;
  sealNumber: string; // Số niêm chì
  sealNumber1: string; // Số niêm chì 1
  sealNumber2: string; // Số niêm chì 2
  loadingPort: string; // Cảng xếp
  dischargePort: string; // Cảng dỡ
  destinationPort: string; // Cảng đích
  deliverySolution: string; // Phương án giao nhận
  deliveryMethod: string; // Phương thức giao nhận
  cargoType: string; // Loại hàng
  cargo: string; // Hang hóa
  unNo: string; // UNNO
  temperature: string; // Nhiệt độ
  ventilation: string; // Hệ thống thông khí
  dvt: string; // ĐVT
  domesticOrForeign: string; // Hàng nội/ngoại
  note: string; // Ghi chú
  oogTop: string; // OOG Trên
  oogLeft: string; // OOG Trái
  oogRight: string; // OOG Phải
  oogBack: string; // OOG Sau
  oogFront: string; // OOG Trước
  deliveryPort: string; // Cảng giao nhận
  portTransfer: string; // Chuyển cảng
  ctnNo2: string; // Số ctn 2
  importDate: Date; // Ngày cập
  commandDate: Date; // Ngày lệnh
  expiryDate: Date; // Ngày hạn lệnh
  invNo: string; // Hóa đơn
  dgCD: string; // Mã nguy hiểm
  emptyReturnLocation: string; // Nơi trả rỗng
  chkClear: string; // ChkClear
  chkRepair: string; // ChkRepair
  electricityExpDate: string; // Hạn điện
  inOutbound: string; // Vào/ra
  gateIn: string; // Cổng vào
  incomingVehicle: string; // Xe vào
  gateOut: string; // Cổng ra
  entranceGate: string; // Xe ra
  device: string; // Phương tiện
  transportNo: string; // Số xe
  equNo: string; // Số thiết bị
  gateWorkType: string; // Loại công việc cổng
  httt: string; // HTTTT
  romoocNo: string; // Số rơ mooc
  pinCode: string; // Mã pin
  block: string; // Block
  bay: string; // Bay
  row: string; // Row
  tier: string; // Tier
  yardPosition: string; // Vị trí bãi
  bargeCode: string; // Mã sà lan
  bargeYear: string; // Năm
  bargeVoy: string; // Chuyến
}

const GateWork: React.FC = () => {
  const t = useTranslations("GateWork"); // Use translations for GateWork
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [rowData] = useState<GateWork[]>(
    Array.from({ length: 10 }, (_, index) => ({
      ctnNo: `CTN${index + 1}`, // Số container
      changedAt: `Location ${index + 1}`, // Thay đổi tại
      changeDate: new Date().toISOString(), // Ngày thay đổi
      changedBy: `User ${index + 1}`, // Người thay đổi
      operation: "Operation Example", // Thao tác
      ship: `Ship ${index + 1}`, // Tàu
      imVoy: `IMVoy ${index + 1}`, // Chuyến nhập
      exVoy: `EXVoy ${index + 1}`, // Chuyến xuất
      operator: `Operator ${index + 1}`, // Hãng khai thác
      direction: "North", // Hướng
      size: 20, // Kích cỡ
      sizeIso: 22, // Kích cỡ ISO
      blNo: `BL${index + 100}`, // Số BL
      bookingNo: `BK${index + 1}`, // Số booking
      commandNo: `CMD${index + 1}`, // Số lệnh
      vgm: index % 2 === 0, // VGM
      sealNumber: `Seal${index + 1}`, // Số niêm chì
      sealNumber1: `Seal1-${index + 1}`, // Số niêm chì 1
      sealNumber2: `Seal2-${index + 1}`, // Số niêm chì 2
      loadingPort: `Port ${index + 1}`, // Cảng xếp
      dischargePort: `DischargePort ${index + 1}`, // Cảng dỡ
      destinationPort: `DestinationPort ${index + 1}`, // Cảng đích
      deliverySolution: "Direct", // Phương án giao nhận
      deliveryMethod: "Truck", // Phương thức giao nhận
      cargoType: "General", // Loại hàng
      cargo: `Cargo ${index + 1}`, // Hàng hóa
      unNo: `UN${index + 1}`, // UNNO
      temperature: "22°C", // Nhiệt độ
      ventilation: "Ventilated", // Hệ thống thông khí
      dvt: "Unit", // ĐVT
      domesticOrForeign: "Domestic", // Hàng nội/ngoại
      note: "Sample Note", // Ghi chú
      oogTop: "10cm", // OOG Trên
      oogLeft: "5cm", // OOG Trái
      oogRight: "5cm", // OOG Phải
      oogBack: "10cm", // OOG Sau
      oogFront: "10cm", // OOG Trước
      deliveryPort: `DeliveryPort ${index + 1}`, // Cảng giao nhận
      portTransfer: `TransferPort ${index + 1}`, // Chuyển cảng
      ctnNo2: `CTN2-${index + 1}`, // Số ctn 2
      importDate: new Date(), // Ngày cập
      commandDate: new Date(), // Ngày lệnh
      expiryDate: new Date(), // Ngày hạn lệnh
      invNo: `INV${index + 1}`, // Hóa đơn
      dgCD: `DGC${index + 1}`, // Mã nguy hiểm
      emptyReturnLocation: `EmptyReturn ${index + 1}`, // Nơi trả rỗng
      chkClear: "Yes", // ChkClear
      chkRepair: "No", // ChkRepair
      electricityExpDate: new Date().toISOString(), // Hạn điện
      inOutbound: "In", // Vào/ra
      gateIn: "GateIn1", // Cổng vào
      incomingVehicle: `Vehicle ${index + 1}`, // Xe vào
      gateOut: "GateOut1", // Cổng ra
      entranceGate: "GateExit", // Xe ra
      device: "Crane", // Phương tiện
      transportNo: `TransNo ${index + 1}`, // Số xe
      equNo: `EquipNo ${index + 1}`, // Số thiết bị
      gateWorkType: "Load", // Loại công việc cổng
      httt: "HTTT1", // HTTT
      romoocNo: `Romooc ${index + 1}`, // Số rơ mooc
      pinCode: `PIN${index + 1}`, // Mã pin
      block: "BlockA", // Block
      bay: "Bay1", // Bay
      row: "Row2", // Row
      tier: "Tier1", // Tier
      yardPosition: "Position1", // Vị trí bãi
      bargeCode: "Barge1", // Mã sà lan
      bargeYear: "2024", // Năm
      bargeVoy: `Voy${index + 1}`, // Chuyến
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
    { field: "ship", headerName: t("ship"), editable: false },
    { field: "imVoy", headerName: t("imVoy"), editable: false },
    { field: "exVoy", headerName: t("exVoy"), editable: false },
    { field: "operator", headerName: t("operator"), editable: false },
    { field: "direction", headerName: t("direction"), editable: false },
    { field: "size", headerName: t("size"), editable: false },
    { field: "sizeIso", headerName: t("sizeIso"), editable: false },
    { field: "blNo", headerName: t("blNo"), editable: false },
    { field: "bookingNo", headerName: t("bookingNo"), editable: false },
    { field: "commandNo", headerName: t("commandNo"), editable: false },
    { field: "vgm", headerName: t("vgm"), editable: false },
    { field: "sealNumber", headerName: t("sealNumber"), editable: false },
    { field: "sealNumber1", headerName: t("sealNumber1"), editable: false },
    { field: "sealNumber2", headerName: t("sealNumber2"), editable: false },
    { field: "loadingPort", headerName: t("loadingPort"), editable: false },
    { field: "dischargePort", headerName: t("dischargePort"), editable: false },
    {
      field: "destinationPort",
      headerName: t("destinationPort"),
      editable: false,
    },
    {
      field: "deliverySolution",
      headerName: t("deliverySolution"),
      editable: false,
    },
    {
      field: "deliveryMethod",
      headerName: t("deliveryMethod"),
      editable: false,
    },
    { field: "cargoType", headerName: t("cargoType"), editable: false },
    { field: "cargo", headerName: t("cargo"), editable: false },
    { field: "unNo", headerName: t("unNo"), editable: false },
    { field: "temperature", headerName: t("temperature"), editable: false },
    { field: "ventilation", headerName: t("ventilation"), editable: false },
    { field: "dvt", headerName: t("dvt"), editable: false },
    {
      field: "domesticOrForeign",
      headerName: t("domesticOrForeign"),
      editable: false,
    },
    { field: "note", headerName: t("note"), editable: false },
    { field: "oogTop", headerName: t("oogTop"), editable: false },
    { field: "oogLeft", headerName: t("oogLeft"), editable: false },
    { field: "oogRight", headerName: t("oogRight"), editable: false },
    { field: "oogBack", headerName: t("oogBack"), editable: false },
    { field: "oogFront", headerName: t("oogFront"), editable: false },
    { field: "deliveryPort", headerName: t("deliveryPort"), editable: false },
    { field: "portTransfer", headerName: t("portTransfer"), editable: false },
    { field: "ctnNo2", headerName: t("ctnNo2"), editable: false },
    {
      field: "importDate",
      headerName: t("importDate"),
      editable: false,
      valueFormatter: (params) => {
        const date = moment(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    {
      field: "commandDate",
      headerName: t("commandDate"),
      editable: false,
      valueFormatter: (params) => {
        const date = moment(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY") : "";
      },
    },
    { field: "expiryDate", headerName: t("expiryDate"), editable: false },
    { field: "invNo", headerName: t("invNo"), editable: false },
    { field: "dgCD", headerName: t("dgCD"), editable: false },
    {
      field: "emptyReturnLocation",
      headerName: t("emptyReturnLocation"),
      editable: false,
    },
    { field: "chkClear", headerName: t("chkClear"), editable: false },
    { field: "chkRepair", headerName: t("chkRepair"), editable: false },
    {
      field: "electricityExpDate",
      headerName: t("electricityExpDate"),
      editable: false,
      valueFormatter: (params) => {
        const date = moment(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    { field: "inOutbound", headerName: t("inOutbound"), editable: false },
    { field: "gateIn", headerName: t("gateIn"), editable: false },
    {
      field: "incomingVehicle",
      headerName: t("incomingVehicle"),
      editable: false,
    },
    { field: "gateOut", headerName: t("gateOut"), editable: false },
    { field: "entranceGate", headerName: t("entranceGate"), editable: false },
    { field: "device", headerName: t("device"), editable: false },
    { field: "transportNo", headerName: t("transportNo"), editable: false },
    { field: "equNo", headerName: t("equNo"), editable: false },
    { field: "gateWorkType", headerName: t("gateWorkType"), editable: false },
    { field: "httt", headerName: t("httt"), editable: false },
    { field: "romoocNo", headerName: t("romoocNo"), editable: false },
    { field: "pinCode", headerName: t("pinCode"), editable: false },
    { field: "block", headerName: t("block"), editable: false },
    { field: "bay", headerName: t("bay"), editable: false },
    { field: "row", headerName: t("row"), editable: false },
    { field: "tier", headerName: t("tier"), editable: false },
    { field: "yardPosition", headerName: t("yardPosition"), editable: false },
    { field: "bargeCode", headerName: t("bargeCode"), editable: false },
    { field: "bargeYear", headerName: t("bargeYear"), editable: false },
    { field: "bargeVoy", headerName: t("bargeVoy"), editable: false },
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
    <div className="gateWork-area">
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

export default GateWork;
