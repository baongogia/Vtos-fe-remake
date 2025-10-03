/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import AgGridComponent from "@/components/basicUI/cTableAG";
import "./style.scss";
import { ColDef } from "@ag-grid-community/core";
import { getYardDropOffOrPickupStatistics } from "@/services/rp/api";
import CRangePicker from "@/components/basicUI/CrangePicker";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CLFSelect from "@/components/basicUI/CapiSelect/LocalForeignSelect";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import { AgGridReact } from "@ag-grid-community/react";
import { showError } from "@/hooks/useNotification";
import { SumCont } from "@/model/rp/dtoSumCont";
import ContReport from "@/components/report/ContReport";
import dayjs from "dayjs";

interface FormValues {
  fromDate: string;
  toDate: string;
  isInOut: string;
  operationCode?: string;
  isLocal?: string;
  containerClass?: string;
  status?: string;
}

function YardDropOffOrPickupStatistics() {
  const t = useTranslations("YardDropOffOrPickupStatistics");
  const [selectedMethod, setSelectedMethod] = useState<"I" | "O">("I");
  const [rowData, setRowData] = useState<any[]>([]);
  // const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [fullData, setFullData] = useState<SumCont>({}); // khởi tạo object rỗng ok
  const gridRef = useRef<AgGridReact>(null);
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
    dayjs().startOf("day")
  );
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
    dayjs().endOf("day")
  );

  const fetchDataCus = async (
    fromDate: string,
    toDate: string,
    isInOut: string,
    operationCode?: string,
    isLocal?: string,
    containerClass?: string,
    status?: string
  ) => {
    try {
      // const searchFilter: any = [];
      const res = await getYardDropOffOrPickupStatistics(
        // searchFilter,
        fromDate,
        toDate,
        isInOut,
        operationCode,
        isLocal,
        containerClass,
        status
      );
      if (res.data && res.data.data) {
        setRowData(res.data.data);
      } else {
        console.error("🚨 API response is missing data:", res);
      }

      setFullData(res.data.sumCont);
      console.log("fullData", res.data.sumCont);
    } catch (error: any) {
      showError(error.response.data);
    }
  };

  const onFinish = (values: FormValues) => {
    const fromDate = startDate ? dayjs(startDate).toISOString() : "";
    const toDate = endDate ? dayjs(endDate).toISOString() : "";

    fetchDataCus(
      fromDate,
      toDate,
      selectedMethod,
      values.operationCode,
      values.isLocal,
      values.containerClass,
      values.status
    );
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("operator"), field: "operationCode" },
      { headerName: t("containerNumber"), field: "containerNo" },
      { headerName: t("size"), field: "size" },
      { headerName: t("TP"), field: "tp" },
      { headerName: t("F/E"), field: "status" },
      { headerName: t("sealNumber"), field: "sealNo" },
      { headerName: t("weight"), field: "cmdWeight" },
      { headerName: t("VGM"), field: "vgm", type: "boolean" },
      { headerName: t("billNumber"), field: "blNo" },
      { headerName: t("dischargePort"), field: "pod" },
      { headerName: t("destinationPort"), field: "fpod" },
      { headerName: t("personal"), field: "personal" },
      { headerName: t("customer"), field: "cusName" },
      { headerName: t("vesselVoyage"), field: "vsl" },
      { headerName: t("refDate"), field: "issDate" },
      { headerName: t("containerIntoYard"), field: "dateIn" },
      { headerName: t("containerOutOfYard"), field: "dateOut" },
      { headerName: t("containerStatus"), field: "contCondition" },
      { headerName: t("yardPosition"), field: "yardPosition" },
      { headerName: t("truckNumber"), field: "truckNo" },
      { headerName: t("trailerNumber"), field: "trailersNo" },
      { headerName: t("invoiceNumber"), field: "invoiceNo" },
      { headerName: t("note"), field: "note" },
    ],
    [t]
  );

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  return (
    <LayoutContent
      layoutType={5}
      option={{ sizeAdjust: [3, 7] }}
      content1={
        <Form
          form={form}
          onFinish={onFinish}
          initialValues={{
            filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
          }}
        >
          <Row
            style={{ display: "flex", alignItems: "center" }}
            gutter={[12, 12]}
          >
            <Col span={24}>
              <Form.Item name="isInOut">
                <div style={{ width: "100%", height: 36 }} className="">
                  <div
                    onClick={() => setSelectedMethod("I")}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "50%",
                      height: 36,
                      backgroundColor:
                        selectedMethod === "I" ? "#5DC9EF" : "#fff",
                      borderTopLeftRadius: 8,
                      borderBottomLeftRadius: 8,
                      display: "flex",
                      fontWeight: 600,
                      justifyContent: "center",
                      border: "1px solid #ccc",
                      alignItems: "center",
                      color: selectedMethod === "I" ? "#fff" : "#ccc",
                    }}
                    className=""
                  >
                    IN
                  </div>
                  <div
                    onClick={() => setSelectedMethod("O")}
                    style={{
                      position: "absolute",
                      top: 0,
                      right: 0,
                      width: "50%",
                      height: 36,
                      border: "1px solid #ccc",
                      backgroundColor:
                        selectedMethod === "O" ? "#5DC9EF" : "#fff",
                      borderTopRightRadius: 8,
                      borderBottomRightRadius: 8,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      fontWeight: 600,
                      color: selectedMethod === "O" ? "#fff" : "#ccc",
                    }}
                  >
                    OUT
                  </div>
                </div>
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="filterDateRange" style={{ margin: 0 }}>
                <CRangePicker
                  label={[t("fromDate"), t("toDate")]}
                  className="input-field"
                  onChange={(dates) => {
                    if (dates && dates[0] && dates[1]) {
                      setStartDate(dates[0]);
                      setEndDate(dates[1]);
                    } else {
                      setStartDate(null);
                      setEndDate(null);
                    }
                  }}
                  style={{ width: "100%", height: "36px" }}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="operationCode">
                <CoperatorSelect
                  style={{ width: "100%", height: 36 }}
                  label={t("operator")}
                  isOpr
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="containerClass">
                <CntrClassSelect
                  style={{ width: "100%", height: 36 }}
                  label={t("position")}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="isLocal">
                <CLFSelect
                  style={{ width: "100%", height: 36 }}
                  label={t("domesticOrForeign")}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="status">
                <CFESelect
                  style={{ width: "100%", height: 36 }}
                  label={t("F/E")}
                />
              </Form.Item>
            </Col>
            <Col span={24} style={{ textAlign: "center" }}>
              <Button
                className="btn-query"
                htmlType="submit"
                style={{
                  padding: "17px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  color: "#EFB008",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("query")}
              </Button>
            </Col>
          </Row>
        </Form>
      }
      content2={
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={12}
            columnFlex={0}
            gridRef={React.createRef()}
            showSearch={true}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: "Tìm kiếm...",
              onInput: onFilterTextBoxChanged,
            }}
          />
          <ContReport
            fullData={fullData}
            hiddenItems={["20r", "40r", "45r"]}
          />
        </>
      }
    />
  );
}

export default YardDropOffOrPickupStatistics;
