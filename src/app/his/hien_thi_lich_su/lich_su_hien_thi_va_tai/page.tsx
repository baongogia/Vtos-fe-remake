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
import { getDisplaynDownloadHistory } from "@/services/his/api";
import InputShip from "@/components/chooseShip";
import dayjs from "dayjs";
import { showError } from "@/hooks/useNotification";

// Định nghĩa interface DisplaynDownloadHistory
export interface DisplaynDownloadHistory {
  cntrNo: string; // Số ctn
  changeDate: string; // thay đổi tại
  changedBy: string; // Người thay đổi
  modifiedBy: string; // Thao tác
  hasCompared: string; // Xác nhận
  soHopDong: string; // Số hợp đồng
  oprCD: string; // Hãng khai thác
  cntrClass: string; // Hướng
  localSztp: number; // Kích cỡ nội bộ
  isoSztp: number; // Kích cỡ iso
  status: string; // F/E
  blNo: string; // Số vận đơn
  bookNo: string; // Số booking
  cusCD: string; // Chủ hàng
  cargoType: string; // Loại hàng  -- chưa có
  cmdCD: string; // Hàng hóa
  shipCD: string; // Mã tàu
  cjModeCD: string; // Phương án
  dMethodCD: string; // Phương thức
  cmdWeight: string; // Trọng lượng
  vgm: boolean;
  sealNo: string; // Số niêm chì
  sealNo1: string; // Số niêm chì 1
  sealNo2: string; // Số niêm chì 2
  cCangXD: string; // Cảng xếp
  pod: string; // Cảng dỡ
  fpod: string; // Cảng đích
  isLocal: string; // Hàng nội/ngoại
  transist: string; // Cảng chuyển
  terminalCD: string; // Cảng giao nhận
  temperature: string; // Nhiệt độ
  vent: string; // Hệ thống thông khí
  class: string;
  unno: string; // UNNO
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
  const [rowData, setRowData] = useState<any[]>([]);

  const fetchData = async (
    fromDate: string,
    toDate: string,
    shipKey?: string,
    blNo?: string,
    bookNo?: string,
    cntrNo?: string,
    cntrClass?: string
  ) => {
    try {
      const res = await getDisplaynDownloadHistory(
        fromDate,
        toDate,
        shipKey,
        blNo,
        bookNo,
        cntrNo,
        cntrClass
      );
      const data = res.data;
      setRowData(data);
      // if (data.length === 0) {
      //   toast.warning("Không có dữ liệu");
      // } else {
      //   toast.success("Lấy dữ liệu thành công");
      // }
    } catch (error: any) {
      showError(error.message);
    }
  };

  const onFinish = (values: any) => {
    const { DateRange, shipKey, blNo, bookNo, cntrNo, cntrClass } = values;
    const fromDate = DateRange[0] ? DateRange[0].toISOString() : "";
    const toDate = DateRange[1] ? DateRange[1].toISOString() : "";
    fetchData(fromDate, toDate, shipKey, blNo, bookNo, cntrNo, cntrClass);
  };

  const handleSelectedShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const [columnDefs] = useState<ColDef[]>([
    { field: "cntrNo", headerName: t("ctnNo"), editable: false },
    {
      field: "changeDate",
      headerName: t("changedAt"),
      editable: false,
      type: "date",
      valueFormatter: (params: any) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY hh:mm:ss") : "";
      },
    },
    { field: "modifiedBy", headerName: t("changedBy"), editable: false },
    { field: "modifiedType", headerName: t("operation"), editable: false },
    { field: "hasCompared", headerName: t("confirm"), editable: false },
    { field: "soHopDong", headerName: t("contractNum"), editable: false },
    { field: "oprCD", headerName: t("operator"), editable: false },
    { field: "cntrClass", headerName: t("direction"), editable: false },
    { field: "localSztp", headerName: t("size"), editable: false },
    { field: "isoSztp", headerName: t("size"), editable: false },
    { field: "status", headerName: t("fullEmpty"), editable: false },
    { field: "blNo", headerName: t("blNum"), editable: false },
    { field: "bookNo", headerName: t("bookingNo"), editable: false },
    { field: "cusCD", headerName: t("cargoOwner"), editable: false },
    { field: "cargoType", headerName: t("cargoType"), editable: false },
    { field: "cmdCD", headerName: t("cargo"), editable: false },
    { field: "shipCD", headerName: t("shipCode"), editable: false },
    { field: "cjModeCD", headerName: t("solution"), editable: false },
    { field: "dMethodCD", headerName: t("method"), editable: false },
    { field: "cmdWeight", headerName: t("weight"), editable: false },
    { field: "vgm", headerName: t("vgm"), editable: false },
    { field: "sealNo", headerName: t("sealNumber"), editable: false },
    { field: "sealNo1", headerName: t("sealNumber1"), editable: false },
    { field: "sealNo2", headerName: t("sealNumber2"), editable: false },
    { field: "cCangXD", headerName: t("loadingPort"), editable: false },
    { field: "pod", headerName: t("dischargePort"), editable: false },
    {
      field: "fpod",
      headerName: t("destinationPort"),
      editable: false,
    },
    {
      field: "isLocal",
      headerName: t("domesticOrForeign"),
      editable: false,
    },
    { field: "transist", headerName: t("transferPort"), editable: false },
    { field: "terminalCD", headerName: t("deliveryPort"), editable: false },
    { field: "temperature", headerName: t("temperature"), editable: false },
    { field: "vent", headerName: t("ventilation"), editable: false },
    { field: "class", headerName: t("class"), editable: false },
    { field: "unno", headerName: t("unNo"), editable: false },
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
            <Form onFinish={onFinish} form={form} layout="vertical">
              <div className="filter-container">
                <div style={{ width: "15%" }}>
                  <Form.Item name="DateRange">
                    <CRangePicker
                      placeholder={[t("fromDate"), t("toDate")]}
                      className="input-field"
                      style={{ height: "36px" }}
                    />
                  </Form.Item>
                </div>
                <div style={{ width: "15%" }}>
                  <Form.Item name="shipKey">
                    <InputShip onSelectShip={handleSelectedShip} />
                  </Form.Item>
                </div>
                <div style={{ width: "15%" }}>
                  <Form.Item name="cntrNo">
                    <CInputLabel label={t("ctnNo")} />
                  </Form.Item>
                </div>
                <div style={{ width: "15%" }}>
                  <Form.Item name="blNo">
                    <CInputLabel label={t("blNum")} />
                  </Form.Item>
                </div>
                <div style={{ width: "15%" }}>
                  <Form.Item name="bookNo">
                    <CInputLabel label={t("bookingNo")} />
                  </Form.Item>
                </div>
                <div style={{ width: "15%" }}>
                  <Form.Item name="cntrClass">
                    <CntrClassSelect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={`${t("direction")}`}
                    />
                  </Form.Item>
                </div>
                <div style={{ display: "flex", justifyContent: "end" }}>
                  <Form.Item name="">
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
                        height: "36px",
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
