/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Form, Button, Radio } from "antd"; // Import Modal và InputNumber từ Ant Design
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import "./index.scss";
import CRangePicker from "@/components/basicUI/CrangePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CRadio from "@/components/basicUI/Cradio";
import { RadioChangeEvent } from "antd/lib";
import moment from "moment";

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
  const t = useTranslations("WeightStationHistory"); // Use translations for WeightStationHistory
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [value, setValue] = useState<string | undefined>();
  const [rowData] = useState<WeightStationHistory[]>(
    Array.from({ length: 10 }, (_, index) => ({
      ctnNo: `CTN${index + 1}`, // Số ctn
      ctnNo2: `CTN2_${index + 1}`, // Số ctn 2
      weighingSolution: `Solution ${index + 1}`, // Phương án cân
      weighingStartTime: new Date().toISOString(), // Thời gian bắt đầu cân
      weighingEndTime: new Date().toISOString(), // Thời gian kết thúc cân
      shellWeight: `${index * 100}kg`, // Trọng lượng vỏ
      cargoNShellWeight: `${index * 200}kg`, // Trọng lượng hàng và vỏ
      truckNo: `Truck_${index + 1}`, // Số xe
      romoocNo: `Romooc_${index + 1}`, // Số romooc
      note: `Note ${index + 1}`, // Ghi chú
    }))
  );

  const [columnDefs] = useState<ColDef[]>([
    { field: "ctnNo", headerName: t("ctnNo"), editable: false },
    { field: "ctnNo2", headerName: t("ctnNo2"), editable: false },
    {
      field: "weighingSolution",
      headerName: t("weighingSolution"),
      editable: false,
    },
    {
      field: "weighingStartTime",
      headerName: t("weighingStartTime"),
      editable: false,
      valueFormatter: (params) => {
        const date = moment(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    {
      field: "weighingEndTime",
      headerName: t("weighingEndTime"),
      editable: false,
      valueFormatter: (params) => {
        const date = moment(params.value);
        return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
      },
    },
    { field: "shellWeight", headerName: t("shellWeight"), editable: false },
    {
      field: "cargoNShellWeight",
      headerName: t("cargoNShellWeight"),
      editable: false,
    },
    { field: "truckNo", headerName: t("truckNo"), editable: false },
    { field: "romoocNo", headerName: t("romoocNo"), editable: false },
    { field: "note", headerName: t("note"), editable: false },
  ]);

  const onChangeRadio = (e: RadioChangeEvent) => {
    setValue(e.target.value);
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

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="weightStationHistory-area">
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Form form={form} layout="vertical">
              <div className="filter-container">
                <div style={{ width: "31%" }}>
                  <div className="vessel-schedule">
                    {/* <h4>{t("vesselSchedule")}</h4> */}
                    <Form.Item name="vesselSchedule">
                      <Radio.Group
                        onChange={onChangeRadio}
                        value={value}
                        className="radioGroup"
                        defaultValue="emptyReleaseOrder"
                      >
                        <CRadio
                          className="radioFirst"
                          value={"yardDropContainerWeighing"}
                        >
                          {t("yardDropContainerWeighing")}
                        </CRadio>
                        <CRadio value={"serviceWeighing"}>
                          {t("serviceWeighing")}
                        </CRadio>
                      </Radio.Group>
                    </Form.Item>
                  </div>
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

export default WeightStationHistory;
