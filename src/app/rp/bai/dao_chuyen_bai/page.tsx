/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CRangePicker from "@/components/basicUI/CrangePicker";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import ContReport from "@/components/report/ContReport";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { SumCont } from "@/model/rp/dtoSumCont";
import { getYardTransferOperations } from "@/services/rp/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Radio, Row } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./style.scss";

interface FormValues {
  fromDate: string;
  toDate: string;
  operationCode?: string;
  isoSizeType?: string;
  fullEmpty?: string;
  yardJob?: string;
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
    yardJob?: string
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
        yardJob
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
      values.yardJob
    );
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("container"), field: "containerNo", editable: false },
      { headerName: t("operator"), field: "operationCode", editable: false },
      { headerName: t("ISO size"), field: "isoSizeType", editable: false },
      { headerName: t("fullEmpty"), field: "status", editable: false },
      { headerName: t("direction"), field: "containerClass", editable: false },
      { headerName: t("jobType"), field: "cYardJob", editable: false },
      { headerName: t("fromPosition"), field: "oldYardPos", editable: false },
      { headerName: t("toPosition"), field: "yardPosistion", editable: false },
      { headerName: t("shipYearTrip"), field: "shipValue", editable: false },
      { headerName: t("yardCrane"), field: "equPre", editable: false },
      { headerName: t("tractor"), field: "ctractor", editable: false },
      { headerName: t("completionDate"), field: "fdate", editable: false },
      { headerName: t("note"), field: "note", editable: false },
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
    <div className="yardTransferOperations_area">
      <LayoutContent
        layoutType={5}
        option={{ sizeAdjust: [3, 7] }}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            initialValues={{
              filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
              yardJob: "CUNGBAY",
            }}
          >
            <Row gutter={[12, 12]}>
              <Col span={24}>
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
              <Col span={24}>
                <Form.Item name="fullEmpty">
                  <CFESelect
                    style={{ width: "100%", height: 36 }}
                    label="F/E"
                  />
                </Form.Item>
              </Col>

              <Col className="gutter-row" span={24}>
                <div
                  style={{
                    border: "1px solid #d9d9d9",
                    padding: "0px 6px",
                    borderRadius: "4px",
                    display: "flex",
                    gap: "20px",
                    alignItems: "center",
                  }}
                >
                  <div style={{ width: "max-content", marginRight: "12px" }}>
                    <p style={{ fontWeight: 600, width: "max-content" }}>
                      {t("transferType")}
                    </p>
                  </div>
                  <Form.Item name="yardJob" style={{ margin: 0, width: "100%" }}>
                    <Radio.Group style={{ display: "flex", width: "100%", justifyContent: "space-around" }} >
                      <Radio value={"CUNGBAY"}>{t("sameBAY")}</Radio>
                      <Radio value={"KHACBAY"}>{t("differentBAY")}</Radio>
                    </Radio.Group>
                  </Form.Item>
                </div>
              </Col>
              <Col span={24} style={{ textAlign: "center" }}>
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
          <div className="yardTransferOperations_area-2">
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
          </div>
        }
      />
    </div>
  );
}

export default YardTransferOperations;
