/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Form, Button, Radio, Row, Col } from "antd";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import "./index.scss";
import CRangePicker from "@/components/basicUI/CrangePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CRadio from "@/components/basicUI/Cradio";
import { getContWeigh } from "@/services/his/api";
import dayjs from "dayjs";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

// Định nghĩa interface WeightStationHistory
export interface WeightStationHistory {
  ctnNo: string; // Số ctn
  ctnNo2: string; // Số ctn 2
  weighingSolution: string; // Phương án cân
  weighingStartTime: string; // Thời gian bắt đầu cân
  weighingEndTime: string; // Thời gian kết thúc cân
  shellWeight: string; // Trọng lượng vỏ
  cargoNShellWeight: string; // Trọng lượng hàng và vỏ
  truckNo: string; // Số xe
  romoocNo: string; // Số romooc
  note: string; // Ghi chú
}

const WeightStationHistory: React.FC = () => {
  const t = useTranslations("WeightStationHistory");
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  // const [value, setValue] = useState<any | undefined>();
  const [rowData, setRowData] = useState<WeightStationHistory[]>([]);

  const [columnDefs] = useState<ColDef[]>([
    { field: "cntrNo", headerName: t("ctnNo"), editable: false },
    { field: "cntrNo2", headerName: t("ctnNo2"), editable: false },
    {
      field: "phuongAnCan",
      headerName: t("weighingSolution"),
      editable: false,
    },
    {
      field: "weighingStartTime",
      headerName: t("weighingStartTime"),
      editable: false,
      valueFormatter: (params) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    {
      field: "weighingEndTime",
      headerName: t("weighingEndTime"),
      editable: false,
      valueFormatter: (params) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    { field: "trongLuongVo", headerName: t("shellWeight"), editable: false },
    {
      field: "commodityWeight",
      headerName: t("cargoNShellWeight"),
      editable: false,
    },
    { field: "truckNo", headerName: t("truckNo"), editable: false },
    { field: "remoocNo", headerName: t("romoocNo"), editable: false },
    { field: "note", headerName: t("note"), editable: false },
  ]);

  // const onChangeRadio = (e: RadioChangeEvent) => {
  //   setValue(e.target.value);
  // };

  const fetchData = async (
    fromDate: string,
    toDate: string,
    optionWeight?: number,
    cntrNo?: string
  ) => {
    try {
      const res = await getContWeigh(fromDate, toDate, optionWeight, cntrNo);
      const data = res.data;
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
    const { DateRange, cntrNo } = values;

    if (!DateRange) {
      showWarning(t("pleaseSelectTime"));
      return;
    }

    const fromDate = DateRange[0]?.toISOString() ?? "";
    const toDate = DateRange[1]?.toISOString() ?? "";
    const optionWeight =
      values.optionWeight !== undefined ? values.optionWeight : 0;

    fetchData(fromDate, toDate, optionWeight, cntrNo);
  };

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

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

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="weightStationHistory-area">
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Form
              onFinish={onFinish}
              onFinishFailed={(e) => console.log("Form Failed", e)}
              form={form}
              layout="vertical"
            >
              <Row gutter={12}>
                <Col span={8}>
                  <div className="vessel-schedule">
                    <Form.Item name="optionWeight" initialValue={0}>
                      <Radio.Group className="radioGroup">
                        <CRadio className="radioFirst" value={0}>
                          {t("yardDropContainerWeighing")}
                        </CRadio>
                        <CRadio value={1}>{t("serviceWeighing")}</CRadio>
                      </Radio.Group>
                    </Form.Item>
                  </div>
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
            ></div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={13}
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

export default WeightStationHistory;
