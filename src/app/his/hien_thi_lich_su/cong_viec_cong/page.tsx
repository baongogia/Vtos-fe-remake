/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Form, Button, Row, Col } from "antd"; // Import Modal và InputNumber từ Ant Design
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import "./index.scss";
import InputShip from "@/components/chooseShip";
import CRangePicker from "@/components/basicUI/CrangePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { getHisGateMonitor } from "@/services/his/api";
import dayjs from "dayjs";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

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
  electricityExpDate: string; // Hạn lệnh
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
    { field: "shipCD", headerName: t("ship"), editable: false },
    { field: "imVoy", headerName: t("imVoy"), editable: false },
    { field: "exVoy", headerName: t("exVoy"), editable: false },
    { field: "oprCD", headerName: t("operator"), editable: false },
    { field: "cntrClass", headerName: t("direction"), editable: false },
    { field: "localSztp", headerName: t("size"), editable: false },
    { field: "isoSztp", headerName: t("sizeIso"), editable: false },
    { field: "blNo", headerName: t("blNo"), editable: false },
    { field: "bookingNo", headerName: t("bookingNo"), editable: false },
    { field: "eirNo", headerName: t("commandNo"), editable: false },
    { field: "vgm", headerName: t("vgm"), editable: false },
    { field: "sealNo", headerName: t("sealNumber"), editable: false },
    { field: "sealNo1", headerName: t("sealNumber1"), editable: false },
    { field: "sealNo2", headerName: t("sealNumber2"), editable: false },
    { field: "portCD", headerName: t("loadingPort"), editable: false },
    { field: "pod", headerName: t("dischargePort"), editable: false },
    {
      field: "fpod",
      headerName: t("destinationPort"),
      editable: false,
    },
    {
      field: "cjModeCD",
      headerName: t("deliverySolution"),
      editable: false,
    },
    {
      field: "dMethodCD",
      headerName: t("deliveryMethod"),
      editable: false,
    },
    { field: "cargoType", headerName: t("cargoType"), editable: false },
    { field: "cmdCD", headerName: t("cargo"), editable: false },
    { field: "unno", headerName: t("unNo"), editable: false },
    { field: "temperature", headerName: t("temperature"), editable: false },
    { field: "vent", headerName: t("ventilation"), editable: false },
    { field: "ventUnit", headerName: t("dvt"), editable: false },
    {
      field: "isLocal",
      headerName: t("domesticOrForeign"),
      editable: false,
    },
    { field: "note", headerName: t("note"), editable: false },
    { field: "oogTop", headerName: t("oogTop"), editable: false },
    { field: "oogLeft", headerName: t("oogLeft"), editable: false },
    { field: "oogRight", headerName: t("oogRight"), editable: false },
    { field: "oogBack", headerName: t("oogBack"), editable: false },
    { field: "oogFront", headerName: t("oogFront"), editable: false },
    { field: "terminalCD", headerName: t("deliveryPort"), editable: false },
    { field: "transist", headerName: t("portTransfer"), editable: false },
    { field: "cntrNo2", headerName: t("ctnNo2"), editable: false },
    {
      field: "berthDate",
      headerName: t("importDate"),
      editable: false,
      valueFormatter: (params) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    {
      field: "issueDate",
      headerName: t("commandDate"),
      editable: false,
      valueFormatter: (params) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY") : "";
      },
    },
    { field: "expDate", headerName: t("expiryDate"), editable: false },
    { field: "invNo", headerName: t("invNo"), editable: false },
    { field: "dgCD", headerName: t("dgCD"), editable: false },
    {
      field: "retLocation",
      headerName: t("emptyReturnLocation"),
      editable: false,
    },
    { field: "chkClear", headerName: t("chkClear"), editable: false },
    { field: "chkRepair", headerName: t("chkRepair"), editable: false },
    { field: "gatePlate", headerName: t("gatePlate"), editable: false },
    {
      field: "expPluginDate",
      headerName: t("electricityExpDate"),
      editable: false,
      valueFormatter: (params) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    { field: "isInOut", headerName: t("inOutbound"), editable: false },
    { field: "gateInName", headerName: t("gateIn"), editable: false },
    {
      field: "timeIn",
      headerName: t("incomingVehicle"),
      editable: false,
    },
    { field: "gateOutName", headerName: t("gateOut"), editable: false },
    { field: "timeOut", headerName: t("entranceGate"), editable: false },
    { field: "isTruckBarge", headerName: t("device"), editable: false },
    { field: "truckNo", headerName: t("transportNo"), editable: false },
    { field: "equNo", headerName: t("equNo"), editable: false },
    { field: "cGateJob", headerName: t("gateWorkType"), editable: false },
    { field: "paymentType", headerName: t("httt"), editable: false },
    { field: "trailersNumber", headerName: t("romoocNo"), editable: false },
    { field: "pinCode", headerName: t("pinCode"), editable: false },
    { field: "cBlock", headerName: t("block"), editable: false },
    { field: "cBay", headerName: t("bay"), editable: false },
    { field: "cRow", headerName: t("row"), editable: false },
    { field: "cTier", headerName: t("tier"), editable: false },
    { field: "cArea", headerName: t("yardPosition"), editable: false },
    { field: "bargeCode", headerName: t("bargeCode"), editable: false },
    { field: "bargeYear", headerName: t("bargeYear"), editable: false },
    { field: "bargeCallSeq", headerName: t("bargeVoy"), editable: false },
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
                    label={[t("fromDate"), t("toDate")]}
                    placeholder={["", ""]}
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
            ></div>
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

export default GateWork;
