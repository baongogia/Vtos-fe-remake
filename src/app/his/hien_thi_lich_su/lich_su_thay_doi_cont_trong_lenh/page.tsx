/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Form, Button, Radio } from "antd"; // Import Modal và InputNumber từ Ant Design
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import "./index.scss";
import CRangePicker from "@/components/basicUI/CrangePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CRadio from "@/components/basicUI/Cradio";
import { RadioChangeEvent } from "antd/lib";
import { getContainerChangeHistoryInOrder } from "@/services/his/api";
import { showError } from "@/hooks/useNotification";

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
  const [rowData, setRowData] = useState<any[]>([]);

  const fetchData = async (
    fromDate: string,
    toDate: string,
    cntrNo: string,
    IsChecked: string,
    eirNo: string,
  ) => {
    try {
      const res = await getContainerChangeHistoryInOrder(fromDate, toDate, cntrNo, IsChecked, eirNo);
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
    const { DateRange, cntrNo, IsChecked, eirNo } = values;
    const fromDate = DateRange[0] ? DateRange[0].toISOString() : "";
    const toDate = DateRange[1] ? DateRange[1].toISOString() : "";
    fetchData(fromDate, toDate, cntrNo, IsChecked, eirNo);
  };

  const [columnDefs] = useState<ColDef[]>([
    { field: "oldCtnNo", headerName: t("oldCtnNo"), editable: true },  // chưa biết 
    { field: "cntrNo", headerName: t("ctnNo"), editable: true },
    { field: "changeDate", headerName: t("changedAt"), editable: true },
    { field: "changedBy", headerName: t("changedBy"), editable: true },
    { field: "modifiedType", headerName: t("operation"), editable: true },  
    { field: "eirNo", headerName: t("commandNo"), editable: true },
    { field: "shipCD", headerName: t("ship"), editable: true },
    { field: "cntrClass", headerName: t("direction"), editable: true },
    { field: "oprCD", headerName: t("operator"), editable: true },
    { field: "localSztp", headerName: t("internalCode"), editable: true },
    { field: "isoSztp", headerName: t("isoCode"), editable: true },
    { field: "bookingNo", headerName: t("bookingNo"), editable: true },
    { field: "status", headerName: t("status"), editable: true },
    { field: "portCD", headerName: t("loadingPort"), editable: true },
    { field: "pod", headerName: t("pod"), editable: true },
    { field: "fpod", headerName: t("pol"), editable: true },
    { field: "temperature", headerName: t("temperature"), editable: true },
    { field: "cntrClass", headerName: t("class"), editable: true },
    { field: "unno", headerName: t("unNo"), editable: true },
    { field: "cargoType", headerName: t("cargoType"), editable: true },
    { field: "cmdCD", headerName: t("cargo"), editable: true },
    { field: "cWeight", headerName: t("shellWeight"), editable: true },
    { field: "cmdWeight", headerName: t("cargoWeight"), editable: true },
    { field: "sealNo", headerName: t("sealNumber"), editable: true },
    { field: "sealNo1", headerName: t("sealNumber1"), editable: true },
    { field: "sealNo2", headerName: t("sealNumber2"), editable: true },
    {
      field: "isLocal",
      headerName: t("domesticOrForeign"),
      editable: true,
    },
    { field: "cjModeCD", headerName: t("solution"), editable: true },
    {
      field: "dMethodCD",
      headerName: t("deliveryMethod"),
      editable: true,
    },
    {
      field: "isTruckBarge",
      headerName: t("transportVehicle"),
      editable: true,
    },
    { field: "bargeCD", headerName: t("bargeCode"), editable: true },
    { field: "bargeYear", headerName: t("bargeYear"), editable: true },
    { field: "bargeCallSeq", headerName: t("bargeVoy"), editable: true },
    { field: "oogTop", headerName: t("oogTop"), editable: true },
    { field: "oogLeft", headerName: t("oogLeft"), editable: true },
    { field: "oogRight", headerName: t("oogRight"), editable: true },
    { field: "oogBack", headerName: t("oogBack"), editable: true },
    { field: "oogFront", headerName: t("oogFront"), editable: true },
    { field: "payerType", headerName: t("customerType"), editable: true },  // chưa biết
    { field: "paymentType", headerName: t("paymentType"), editable: true },
    { field: "note", headerName: t("orderNote"), editable: true },   // chưa biết
    { field: "blNo", headerName: t("blNum"), editable: true },
    { field: "transist", headerName: t("transit"), editable: true },
    { field: "vent", headerName: t("ventilation"), editable: true },
    {
      field: "ventUnit",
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
    <div className="containerChangeHistoryInOrder-area">
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Form onFinish={onFinish} form={form} layout="vertical">
              <div className="filter-container">
                <div style={{ width: "22.75%" }}>
                  <Form.Item name="DateRange">
                    <CRangePicker
                      // placeholder={[t("fromDate"), t("toDate")]}
                      className="input-field"
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </div>
                <div style={{ width: "22.75%" }}>
                  <Form.Item name="eirNo">
                    <CInputLabel label={t("commandNo")} />
                  </Form.Item>
                </div>
                <div style={{ width: "22.75%" }}>
                  <Form.Item name="cntrNo">
                    <CInputLabel label={t("ctnNo")} />
                  </Form.Item>
                </div>
                <div style={{ width: "23.75%" }}>
                  <div className="vessel-schedule">
                    {/* <h4>{t("vesselSchedule")}</h4> */}
                    <Form.Item name="IsChecked">
                      <Radio.Group
                        onChange={onChangeRadio}
                        value={value}
                        className="radioGroup"
                        defaultValue="emptyReleaseOrder"
                      >
                        <CRadio
                          className="radioFirst"
                          value="True"
                        >
                          {t("emptyReleaseOrder")}
                        </CRadio>
                        <CRadio value="False">
                          {t("stuffingOrder")}
                        </CRadio>
                      </Radio.Group>
                    </Form.Item>
                  </div>
                </div>
                <div style={{ width: "9%" }}>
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
                        height: "36px"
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
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={13}
            // columnFlex={1}
            showSearch={true}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: t("search"),
              onInput: onFilterTextBoxChanged,
            }}
            />
          </>
        }
      />
    </div>
  );
};

export default ContainerChangeHistoryInOrder;
