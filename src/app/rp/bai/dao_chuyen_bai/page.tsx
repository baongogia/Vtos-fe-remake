/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import React, { useCallback, useMemo, useRef, useState } from "react";
import "./style.scss";
import { Button, Col, Divider, Form, Radio, Row } from "antd";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import CRangePicker from "@/components/basicUI/CrangePicker";
import { getYardTransferOperations } from "@/services/rp/api";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { AgGridReact } from "@ag-grid-community/react";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import ContReport from "@/components/report/ContReport";
import { SumCont } from "@/model/rp/dtoSumCont";
import dayjs from "dayjs";

interface FormValues {
  fromDate: string,
  toDate: string,
  operationCode?: string,
  isoSizeType?: string,
  fullEmpty?: string,
  yardJob?: string,
}

function YardTransferOperations() {
  const t = useTranslations("YardTransferOperations");
  const mes = useTranslations("HandleNotion");
  const [rowData, setRowData] = useState<any[]>([]);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [fullData, setFullData] = useState<SumCont>({}); // khởi tạo object rỗng ok
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
    dayjs().startOf("day")
  );
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
    dayjs().endOf("day")
  );

  const fetchDataCus = async (
    fromDate: string,
    toDate: string,
    operationCode?: string,
    isoSizeType?: string,
    fullEmpty?: string,
    yardJob?: string,
  ) => {
    try {
      const searchFilter: any = [];
      const res = await getYardTransferOperations(
        searchFilter,
        fromDate,
        toDate,
        operationCode,
        isoSizeType,
        fullEmpty,
        yardJob,
      );
      const allData = res.data.data;

      if (allData.length > 0) {
        setRowData(allData);
        showSuccess(mes("successs"));
      } else {
        setRowData([]);
        showWarning(mes("nofind"));
      }

      setFullData(res.data.sumCont);
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ??
        error?.response?.data ??
        error?.message ??
        JSON.stringify(error);
      showError(msg);
    }
  };



  const onFinish = (values: FormValues) => {
    const fromDate = startDate ? dayjs(startDate).toISOString() : "";
    const toDate = endDate ? dayjs(endDate).toISOString() : "";

    fetchDataCus(
      fromDate,
      toDate,
      values.operationCode,
      values.isoSizeType,
      values.fullEmpty,
      values.yardJob,
    );
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("container"), field: "containerNo" },
      { headerName: t("operator"), field: "operationCode" },
      { headerName: t("ISO size"), field: "isoSizeType" },
      { headerName: t("fullEmpty"), field: "status" },
      { headerName: t("direction"), field: "containerClass" },
      { headerName: t("jobType"), field: "cYardJob" },
      { headerName: t("fromPosition"), field: "oldYardPos" },
      { headerName: t("toPosition"), field: "yardPosistion" },
      { headerName: t("shipYearTrip"), field: "shipValue" },
      { headerName: t("yardCrane"), field: "equPre" },
      { headerName: t("tractor"), field: "ctractor" },
      { headerName: t("completionDate"), field: "fdate" },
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
    <div className="yardTransferOperations-area">
      <LayoutContent
        layoutType={3}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            initialValues={{
              filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
              yardJob: "CUNGBAY",
            }}
          >
            <Row style={{ display: "flex", alignItems: "center" }} gutter={12}>
              <Col style={{ width: "100%" }}>
                <Form.Item name="filterDateRange">
                  <CRangePicker
                    label={[t("fromday"), t("toDate")]}
                    className="input-field"
                    onChange={(dates) => {
                      if (dates && dates[0] && dates[1]) {
                        // Lấy giá trị timeIn và timeOut dưới dạng ISO string
                        setStartDate(dates[0]);
                        setEndDate(dates[1]);
                      } else {
                        setStartDate(null);
                        setEndDate(null);
                      }
                    }}
                    style={{ width: "100%", height: 36 }}
                  />
                </Form.Item>
              </Col>

              <Col style={{ width: "100%" }}>
                <Form.Item name="operationCode">
                  <CoperatorSelect
                    style={{ width: "100%", height: 36 }}
                    label={t("operator")}
                    isOpr
                  />
                </Form.Item>
              </Col>
              <Col style={{ width: "100%" }}>
                <Form.Item style={{ margin: 0 }} name="isoSizeType">
                  <Cselect
                    label={t("size")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                    options={[
                      { value: null, label: "*" },
                      { value: "20", label: "20" },
                      { value: "40", label: "40" },
                      { value: "45", label: "45" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col style={{ width: "100%" }}>
                <Form.Item name="fullEmpty">
                  <CFESelect
                    style={{ width: "100%", height: 36 }}
                    label="F/E"
                  />
                </Form.Item>
              </Col>

              <Col className="gutter-row" span={0.5}>
                <Divider
                  type="vertical"
                  style={{
                    height: 36,
                    margin: 0,
                  }}
                />
              </Col>

              <Col style={{ width: "max-content", display: "flex", flexDirection: "column" }} >
                <div style={{ width: "max-content" }}>
                  <p style={{ fontWeight: 600 }}>
                    {t("transferType")}
                  </p>
                </div>
                <Form.Item name="yardJob" style={{ margin: 0, width: "max-content" }}>
                  <Radio.Group style={{ display: "flex", gap: 10 }} >
                    <Radio value={"CUNGBAY"}>{t("sameBAY")}</Radio>
                    <Radio value={"KHACBAY"}>{t("differentBAY")}</Radio>
                  </Radio.Group>
                </Form.Item>
              </Col>
              <Col>
                <Button
                  className="btn-query"
                  htmlType="submit"
                  style={{
                    // width: "100%",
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
                placeholder: ("Tìm kiếm..."),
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
    </div>
  );
}

export default YardTransferOperations;
