/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Form, Button, Row, Col } from "antd";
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
import { getHisCont } from "@/services/his/api";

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
  const t = useTranslations("Container");
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<Container[]>([]);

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

  const handleSelectedShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const fetchData = async (cntrNo?: string, shipKey?: string) => {
    try {
      const res = await getHisCont(cntrNo, shipKey);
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
      const fromDate = DateRange[0] ? moment(DateRange[0]).toISOString() : "";
      const toDate = DateRange[1] ? moment(DateRange[1]).toISOString() : "";
      console.log(fromDate, toDate);
    }
    fetchData(cntrNo, shipKey);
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
    <div className="container-area">
      <LayoutContent
        layoutType={3}
        content1={
          <Form
            onFinish={onFinish}
            onFinishFailed={(e) => console.log("Form Failed", e)}
            form={form}
            layout="vertical"
          >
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
              gridRef={gridRef}
              maxRowsVisible={13}
            />
          </>
        }
      />
    </div>
  );
};

export default Container;
