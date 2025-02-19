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
import CRangePicker from "@/components/basicUI/CrangePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";

// Định nghĩa interface DisplaynDownloadHistory
export interface DisplaynDownloadHistory {
  ctnNo: string; // Số ctn
  changedAt: string; // thay đổi tại
  changedBy: string; // Người thay đổi
  operation: string; // Thao tác
  confirm: string; // Xác nhận
  contractNum: string; // Số hợp đồng
  operator: string; // Hãng khai thác
  direction: string; // Hướng
  size: number; // Kích cỡ nội bộ
  fullEmpty: string; // F/E
  blNum: string; // Số vận đơn
  bookingNo: string; // Số booking
  cargoOwner: string; // Chủ hàng
  cargoType: string; // Loại hàng
  cargo: string; // Hàng hóa
  shipCode: string; // Mã tàu
  solution: string; // Phương án
  method: string; // Phương thức
  weight: string; // Trọng lượng
  vgm: boolean;
  sealNumber: string; // Số niêm chì
  sealNumber1: string; // Số niêm chì 1
  sealNumber2: string; // Số niêm chì 2
  loadingPort: string; // Cảng xếp
  dischargePort: string; // Cảng dỡ
  destinationPort: string; // Cảng đích
  domesticOrForeign: string; // Hàng nội/ngoại
  transferPort: string; // Cảng chuyển
  deliveryPort: string; // Cảng giao nhận
  temperature: string; // Nhiệt độ
  ventilation: string; // Hệ thống thông khí
  class: string;
  unNo: string; // UNNO
  oogTop: string; // OOG Trên
  oogLeft: string; // OOG Trái
  oogRight: string; // OOG Phải
  oogBack: string; // OOG Sau
  oogFront: string; // OOG Trước
  note: string; // Ghi chú
}

const DisplaynDownloadHistory: React.FC = () => {
  const t = useTranslations("DisplaynDownloadHistory"); // Use translations for DisplaynDownloadHistoryStatus
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [rowData] = useState<DisplaynDownloadHistory[]>(
    Array.from({ length: 10 }, (_, index) => ({
      ctnNo: `CTN${index + 1}`, // Số container
      changedAt: `Location ${index + 1}`, // Thay đổi tại
      changedBy: `User ${index + 1}`, // Người thay đổi
      operation: `Operation ${index + 1}`, // Thao tác
      confirm: `Confirm ${index + 1}`, // Xác nhận
      contractNum: `Contract ${index + 1}`, // Số hợp đồng
      operator: `Operator ${index + 1}`, // Hãng khai thác
      direction: `Direction ${index + 1}`, // Hướng
      size: index + 1, // Kích cỡ nội bộ
      fullEmpty: `Full/Empty ${index + 1}`, // F/E
      blNum: `BL${index + 1}`, // Số vận đơn
      bookingNo: `Booking ${index + 1}`, // Số booking
      cargoOwner: `Cargo Owner ${index + 1}`, // Chủ hàng
      cargoType: `Cargo Type ${index + 1}`, // Loại hàng
      cargo: `Cargo ${index + 1}`, // Hàng hóa
      shipCode: `Ship Code ${index + 1}`, // Mã tàu
      solution: `Solution ${index + 1}`, // Phương án
      method: `Method ${index + 1}`, // Phương thức
      weight: `Weight ${index + 1}`, // Trọng lượng
      vgm: true, // VGM
      sealNumber: `Seal Number ${index + 1}`, // Số niêm chì
      sealNumber1: `Seal Number 1 ${index + 1}`, // Số niêm chì 1
      sealNumber2: `Seal Number 2 ${index + 1}`, // Số niêm chì 2
      loadingPort: `Loading Port ${index + 1}`, // Cảng xếp
      dischargePort: `Discharge Port ${index + 1}`, // Cảng dỡ
      destinationPort: `Destination Port ${index + 1}`, // Cảng đích
      domesticOrForeign: `Domestic/Foreign ${index + 1}`, // Hàng nội/ngoại
      transferPort: `Transfer Port ${index + 1}`, // Cảng chuyển
      deliveryPort: `Delivery Port ${index + 1}`, // Cảng giao nhận
      temperature: `Temperature ${index + 1}`, // Nhiệt độ
      ventilation: `Ventilation ${index + 1}`, // Hệ thống thông khí
      class: `Class ${index + 1}`,
      unNo: `UNNO ${index + 1}`, // UNNO
      oogTop: `OOG Top ${index + 1}`, // OOG Trên
      oogLeft: `OOG Left ${index + 1}`, // OOG Trái
      oogRight: `OOG Right ${index + 1}`, // OOG Phải
      oogBack: `OOG Back ${index + 1}`, // OOG Sau
      oogFront: `OOG Front ${index + 1}`, // OOG Trước
      note: `Note ${index + 1}`, // Ghi chú
    }))
  );

  const [columnDefs] = useState<ColDef[]>([
    { field: "ctnNo", headerName: t("ctnNo"), editable: false },
    { field: "changedAt", headerName: t("changedAt"), editable: false },
    { field: "changedBy", headerName: t("changedBy"), editable: false },
    { field: "operation", headerName: t("operation"), editable: false },
    { field: "confirm", headerName: t("confirm"), editable: false },
    { field: "contractNum", headerName: t("contractNum"), editable: false },
    { field: "operator", headerName: t("operator"), editable: false },
    { field: "direction", headerName: t("direction"), editable: false },
    { field: "size", headerName: t("size"), editable: false },
    { field: "fullEmpty", headerName: t("fullEmpty"), editable: false },
    { field: "blNum", headerName: t("blNum"), editable: false },
    { field: "bookingNo", headerName: t("bookingNo"), editable: false },
    { field: "cargoOwner", headerName: t("cargoOwner"), editable: false },
    { field: "cargoType", headerName: t("cargoType"), editable: false },
    { field: "cargo", headerName: t("cargo"), editable: false },
    { field: "shipCode", headerName: t("shipCode"), editable: false },
    { field: "solution", headerName: t("solution"), editable: false },
    { field: "method", headerName: t("method"), editable: false },
    { field: "weight", headerName: t("weight"), editable: false },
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
      field: "domesticOrForeign",
      headerName: t("domesticOrForeign"),
      editable: false,
    },
    { field: "transferPort", headerName: t("transferPort"), editable: false },
    { field: "deliveryPort", headerName: t("deliveryPort"), editable: false },
    { field: "temperature", headerName: t("temperature"), editable: false },
    { field: "ventilation", headerName: t("ventilation"), editable: false },
    { field: "class", headerName: t("class"), editable: false },
    { field: "unNo", headerName: t("unNo"), editable: false },
    { field: "oogTop", headerName: t("oogTop"), editable: false },
    { field: "oogLeft", headerName: t("oogLeft"), editable: false },
    { field: "oogRight", headerName: t("oogRight"), editable: false },
    { field: "oogBack", headerName: t("oogBack"), editable: false },
    { field: "oogFront", headerName: t("oogFront"), editable: false },
    { field: "note", headerName: t("note"), editable: false },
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
    <div className="displaynDownloadHistory-area">
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Form form={form} layout="vertical">
              <div className="filter-container">
                <div style={{ width: "31%" }}>
                  <Form.Item name="filterDateRange">
                    <CRangePicker
                      placeholder={[t("fromDate"), t("toDate")]}
                      className="input-field"
                    />
                  </Form.Item>
                </div>
                <div style={{ width: "15%" }}>
                  <Form.Item name="ctnNo">
                    <CInputLabel label={t("ctnNo")} />
                  </Form.Item>
                </div>
                <div style={{ width: "15%" }}>
                  <Form.Item name="bookingNo">
                    <CInputLabel label={t("blNum")} />
                  </Form.Item>
                </div>
                <div style={{ width: "15%" }}>
                  <Form.Item name="cntrNo">
                    <CInputLabel label={t("bookingNo")} />
                  </Form.Item>
                </div>
                <div style={{ width: "15%" }}>
                  <Form.Item name="classMode">
                    <CntrClassSelect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={`${t("direction")}`}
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

export default DisplaynDownloadHistory;
