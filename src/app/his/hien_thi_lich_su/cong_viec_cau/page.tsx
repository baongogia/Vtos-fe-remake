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
import { getQuayJobHis } from "@/services/his/api";
import dayjs from "dayjs";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

export interface CraneWork {
  cntrNo: string;
  screen: string; // Màn hình  -- Chưa biết
  updateAt: string; // Ngày cập nhật
  changeBy: string; // Thay đổi bởi
  oprCD: string; // Thao tác
  shipCD: string; // Tàu
  shipYear: number; // Năm
  shipVoy: string; // Chuyến
  imVoy: string; // Chuyến nhập
  exVoy: string; // Chuyến xuất
  cntrClass: string; // Hướng
  shipPosition: string; // Vị trí tàu
  fullEmpty: string; // F/E
  loadingPort: string; // Cảng xếp
  dischargePort: string; // Cảng dỡ
  destinationPort: string; // Cảng đích
  sizeIso: number; // Kích thước ISO
  operator: string; // Hãng khai thác
  workType: string; //Loại công việc
  workStatus: string; // Tình trạng công việc
  startDate: string; // Ngày bắt đầu
  completionDate: string; // Ngày hoàn tất
  equipment: string; // Thiết bị
  tractorTruckTitle: string; // Xe đầu kéo
  note: string; // Ghi chú
  solution: string; // Phương án
  exportSolution: string; // Phương án ra
  sealNumber: string; // Số niêm chì
  sealNumber1: string; // Số niêm chì 1
  sealNumber2: string; // Số niêm chì 2
  transferPort: string; // Cảng chuyển
  ctnCondition: string; // Điều kiện container
  weight: string; // Trọng lượng
}

const CraneWork: React.FC = () => {
  const t = useTranslations("CraneWork"); // Use translations for CraneWork
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<CraneWork[]>([]);

  const [columnDefs] = useState<ColDef[]>([
    { field: "cntrNo", headerName: t("ctnNo"), editable: false },
    { field: "changeBy", headerName: t("screen"), editable: false },
    {
      field: "updateAt",
      headerName: t("updateAt"),
      editable: false,
      valueFormatter: (params) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    { field: "iModifiedBy", headerName: t("changeBy"), editable: false },
    { field: "modifiedType", headerName: t("operation"), editable: false },
    { field: "shipCD", headerName: t("ship"), editable: false },
    { field: "shipYear", headerName: t("year"), editable: false },
    { field: "shipVoy", headerName: t("voy"), editable: false },
    { field: "imVoy", headerName: t("imVoy"), editable: false },
    { field: "exVoy", headerName: t("exVoy"), editable: false },
    { field: "cntrClass", headerName: t("direction"), editable: false },
    {
      field: "cBay" + "-" + "cRow" + "-" + "cTier",
      headerName: t("shipPosition"),
      editable: false,
    },
    { field: "status", headerName: t("fullEmpty"), editable: false },
    { field: "poLoading", headerName: t("loadingPort"), editable: false },
    { field: "poDischarge", headerName: t("dischargePort"), editable: false },
    {
      field: "fpoDischarge",
      headerName: t("destinationPort"),
      editable: false,
    },
    { field: "isoSztp", headerName: t("sizeIso"), editable: false },
    { field: "oprCD", headerName: t("operator"), editable: false },
    { field: "jobTypeRF", headerName: t("workType"), editable: false },
    { field: "jobStatus", headerName: t("workStatus"), editable: false },
    {
      field: "startDate",
      headerName: t("startDate"),
      editable: false,
      valueFormatter: (params) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    {
      field: "fdate",
      headerName: t("completionDate"),
      editable: false,
      valueFormatter: (params) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    { field: "cMaLoaiPT1", headerName: t("equipment"), editable: false },
    {
      field: "cMaLoaiPT2",
      headerName: t("tractorTruckTitle"),
      editable: false,
    },
    { field: "remark", headerName: t("note"), editable: false },
    { field: "cjModeCD", headerName: t("solution"), editable: false },
    {
      field: "cjModeOutCD",
      headerName: t("exportSolution"),
      editable: false,
    },
    { field: "sealNo", headerName: t("sealNumber"), editable: false },
    { field: "sealNo1", headerName: t("sealNumber1"), editable: false },
    { field: "sealNo2", headerName: t("sealNumber2"), editable: false },
    { field: "transist", headerName: t("transferPort"), editable: false },
    { field: "contCondition", headerName: t("ctnCondition"), editable: false },
    { field: "cmdWeight", headerName: t("weight"), editable: false },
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
      const res = await getQuayJobHis(cntrNo, shipKey, fromDate, toDate);
      const data = res.data.data;
      setRowData(data);
      if (data.length === 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("success.successLoaded"));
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
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="craneWork-area">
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

export default CraneWork;
