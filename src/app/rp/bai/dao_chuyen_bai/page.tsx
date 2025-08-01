/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import React, { useCallback, useMemo, useRef, useState } from "react";
import "./style.scss";
import { Button, Col, Divider, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import CRangePicker from "@/components/basicUI/CrangePicker";
import { getYardTransferOperations } from "@/services/rp/api";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { AgGridReact } from "@ag-grid-community/react";
import { showError } from "@/hooks/useNotification";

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
  const [rowData, setRowData] = useState<any[]>([]);
  const [form] = Form.useForm();
  const [fullData, setFullData] = useState<any>(null);
  const gridRef = useRef<AgGridReact>(null);

  const fetchDataCus = async (
    fromDate: string,
    toDate: string,
    operationCode?: string,
    isoSizeType?: string,
    fullEmpty?: string,
    yardJob?: string,
  ) => {
    try {
      // const searchFilter: any = [];
      const res = await getYardTransferOperations(
        // searchFilter,
        fromDate,
        toDate,
        operationCode,
        isoSizeType,
        fullEmpty,
        yardJob,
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
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");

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
      { headerName: t("container"), field: "container" },
      { headerName: t("operator"), field: "hangKhaiThac" },
      { headerName: t("ISO size"), field: "kichCoISO" },
      { headerName: t("fullEmpty"), field: "fe" },
      { headerName: t("direction"), field: "huong" },
      { headerName: t("jobType"), field: "loaiCongViec" },
      { headerName: t("fromPosition"), field: "tuViTri" },
      { headerName: t("toPosition"), field: "denViTri" },
      { headerName: t("shipYearTrip"), field: "tauNamChuyen" },
      { headerName: t("yardCrane"), field: "cauBai" },
      { headerName: t("tractor"), field: "xeKeo" },
      { headerName: t("completionDate"), field: "ngayHoanTat" },
      { headerName: t("note"), field: "ghiChu" },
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
      layoutType={9}
      content1={
        <Form
          form={form}
          onFinish={onFinish}
        >
          <Row style={{ display: "flex", alignItems: "center" }} gutter={12}>
            <Col style={{ width: "21%" }}>
              <Form.Item name="">
                <CRangePicker
                  placeholder={[t("fromday"), t("toDate")]}
                  className="input-field"
                  onChange={(dates) => {
                    if (dates && dates[0] && dates[1]) {
                      // Lấy giá trị fromDate và toDate dưới dạng ISO string
                      const fromDate = dates[0].toISOString();
                      const toDate = dates[1].toISOString();
                      // Cập nhật lại giá trị form với ngày đã chuyển đổi
                      form.setFieldsValue({
                        fromDate,
                        toDate,
                      });
                    }
                  }}
                  style={{ width: "100%", height: 36 }}
                />
              </Form.Item>
            </Col>

            <Col style={{ width: "17%" }}>
              <Form.Item name="operationCode">
                <CoperatorSelect
                  style={{ width: "100%", height: 36 }}
                  label={t("operator")}
                />
              </Form.Item>
            </Col>
            <Col style={{ width: "17%" }}>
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
            <Col style={{ width: "17%" }}>
              <Form.Item name="status">
                <CFESelect
                  style={{ width: "100%", height: 36 }}
                  label={t("F/E")}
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

            <Col style={{ alignSelf: "flex-start", width: "17%" }} >
              <Row gutter={12}>
                <Col span={24}>
                  <p style={{ fontWeight: 600 }}>
                    {t("transferType")}
                  </p>
                </Col>

                <Col span={12}>
                  <CcheckBox className="custom-checkbox">
                    {t("sameBAY")}
                  </CcheckBox>
                </Col>

                <Col span={12}>
                  <CcheckBox className="custom-checkbox">
                    {t("differentBAY")}
                  </CcheckBox>
                </Col>
              </Row>
            </Col>
            <Col style={{ width: "10%" }}>
              <Button
                className="btn-query"
                htmlType="submit"
                style={{
                  width: "100%",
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
            showSearch={false}
                  inputSearchProps={{
                    id: "filter-text-box",
                    placeholder: ("Tìm kiếm..."),
                    onInput: onFilterTextBoxChanged,
                  }}
          />
        </>
      }
      content3={
        <div
          style={{ display: "flex", flexDirection: "column", gap: "24px" }}
          className=""
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "16px",
            }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
              }}>

              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>20F:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum20f" initialValue={0} noStyle>
                      <span>{fullData?.sum20f ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>20E:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum20e" initialValue={0} noStyle>
                      <span>{fullData?.sum20e ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
              }}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>40F:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum40f" initialValue={0} noStyle>
                      <span>{fullData?.sum40f ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>40E:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum40e" initialValue={0} noStyle>
                      <span>{fullData?.sum40e ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
              }}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>45F:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum45f" initialValue={0} noStyle>
                      <span>{fullData?.sum45f ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>45E:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum45e" initialValue={0} noStyle>
                      <span>{fullData?.sum45e ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
              }}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>{t("totalContainers")}:</b></span>
                <span>
                  <b>
                    <Form.Item name="totalContainers" initialValue={0} noStyle>
                      <span>{fullData?.totalContainers ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>{t("totalTEU")}:</b></span>
                <span>
                  <b>
                    <Form.Item name="totalTeu" initialValue={0} noStyle>
                      <span>{fullData?.totalTeu ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "2px",
            }}
            className=""
          >
            <div style={{ display: "flex", gap: "12px" }}>
              <span><b>{t("totalWeight")}:</b></span>
              <span>
                <b>
                  <Form.Item name="totalWeight" initialValue={0} noStyle>
                    <span>{fullData?.totalWeight ?? 1}</span>
                  </Form.Item>
                </b>
              </span>
            </div>
          </div>
        </div>
      }
    />
  );
}

export default YardTransferOperations;
