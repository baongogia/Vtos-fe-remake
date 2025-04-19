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
  const [rowData, setRowData] = useState<any[]>([]);

  const [columnDefs] = useState<ColDef[]>([
    { field: "ctnNo", headerName: t("ctnNo"), editable: false },
    { field: "updatedAt", headerName: t("changedAt"), editable: false },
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
    { field: "modifiedType", headerName: t("operation"), editable: false },  // chưa biết
    { field: "oprCD", headerName: t("operator"), editable: false },
    { field: "cntrClass", headerName: t("direction"), editable: false },
    { field: "localSztp", headerName: t("size"), editable: false },
    { field: "isoSztp", headerName: t("sizeIso"), editable: false },
    { field: "status", headerName: t("fullEmpty"), editable: false },
    { field: "cmStatus", headerName: t("ctnStatus"), editable: false },
    { field: "viTriBai", headerName: t("shipYearVoy"), editable: false },   // chưa biết
    { field: "imExVoy", headerName: t("tripNX"), editable: false },
    {
      field: "dateIn",
      headerName: t("enteredYardDate"),
      editable: false,
      valueFormatter: (params) => {
        const date = moment(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY") : "";
      },
    },
    {
      field: "dateOut",
      headerName: t("exitedYardDate"),
      editable: false,
      valueFormatter: (params) => {
        const date = moment(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY") : "";
      },
    },
    { field: "cjModeOutCD", headerName: t("exportSolution"), editable: false, },
    { field: "dMethodOutCD", headerName: t("exportMethod"), editable: false },
    { field: "bookingNo", headerName: t("bookingNo"), editable: false },
    { field: "cmdCD", headerName: t("commandNo"), editable: false },
    { field: "cWeight", headerName: t("cargoWeight"), editable: false },
    { field: "vgm", headerName: t("vgm"), editable: false },
    { field: "wgtGrp", headerName: t("weightGroup"), editable: false },
    { field: "viTriBai", headerName: t("yardPosition"), editable: false },   // chưa biết
    { field: "vPos", headerName: t("shipPosition"), editable: false },   // chưa biết
    { field: "sealNo", headerName: t("sealNumber"), editable: false },
    { field: "sealNo1", headerName: t("sealNumber1"), editable: false },
    { field: "portCD", headerName: t("loadingPort"), editable: false },
    { field: "pod", headerName: t("dischargePort"), editable: false },
    { field: "fpod", headerName: t("destinationPort"), editable: false, },
    { field: "cjModeCD", headerName: t("solution"), editable: false },
    { field: "dMethodCD", headerName: t("deliverySolution"), editable: false, },
    { field: "cusCD", headerName: t("cargoOwner"), editable: false },
    { field: "cargoType", headerName: t("cargoType"), editable: false },
    { field: "cmdCD", headerName: t("cargo"), editable: false },
    { field: "class", headerName: t("class"), editable: false },
    { field: "unno", headerName: t("unNo"), editable: false },
    { field: "temperature", headerName: t("temperature"), editable: false },
    { field: "isLocal", headerName: t("domesticOrForeign"), editable: false, },
    { field: "note", headerName: t("note"), editable: false },
    { field: "internalNote", headerName: t("internalNote"), editable: false }, // chưa biết
    { field: "oogTop", headerName: t("oogTop"), editable: false },
    { field: "oogLeft", headerName: t("oogLeft"), editable: false },
    { field: "oogRight", headerName: t("oogRight"), editable: false },
    { field: "oogBack", headerName: t("oogBack"), editable: false },
    { field: "oogFront", headerName: t("oogFront"), editable: false },
    { field: "term", headerName: t("paymentTerms"), editable: false },
    { field: "stt", headerName: t("stt"), editable: false },
    { field: "sttMnf", headerName: t("transit"), editable: false },
    { field: "cTLHQ", headerName: t("tlhq"), editable: false },
    { field: "terHoldCHK", headerName: t("hold"), editable: false },
    { field: "shellStatus", headerName: t("shellStatus"), editable: false }, // chưa biết
    { field: "loadUnloadGuide", headerName: t("loadUnloadGuide"), editable: false, },  // chưa biết
    { field: "declaration", headerName: t("declaration"), editable: false }, // chưa biết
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
      const res = await getHisCont(cntrNo, shipKey, fromDate, toDate);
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
