/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Form, Button, Row, Col } from "antd"; // Import Modal và InputNumber từ Ant Design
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
import { getHisGateMonitor } from "@/services/his/api";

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
  const [rowData, setRowData] = useState<GateWork[]>([]);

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

  const handleSelectedShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const fetchData = async (
    cntrNo?: string, 
    shipKey?: string,
    fromDate?: string,
    toDate?: string
  ) => {
    try {
      const res = await getHisGateMonitor(cntrNo, shipKey, fromDate, toDate);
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
          <Form onFinish={onFinish} form={form} layout="vertical">
            <Row gutter={12}>
              <Col span={8}>
                <Form.Item name="shipKey">
                  <InputShip onSelectShip={handleSelectedShip} />
                </Form.Item>
              </Col>
              <Col span={7}>
                <Form.Item name="cntrNo">
                  <CInputLabel label={t("ctnNo")} />
                </Form.Item>
              </Col>
              <Col span={7}>
                <Form.Item name="DateRange">
                  <CRangePicker
                    placeholder={[t("fromDate"), t("toDate")]}
                    style={{ width: "100%", height: 36 }}
                  />
                </Form.Item>
              </Col>
              <Col span={2}>
                <Button
                  className="btn-query"
                  htmlType="submit"
                  type="default"
                  style={{
                    padding: "12px",
                    height: "36px",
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
              </Col>
            </Row>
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
