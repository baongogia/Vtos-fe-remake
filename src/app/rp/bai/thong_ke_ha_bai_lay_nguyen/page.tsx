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
  const [fullData, setFullData] = useState<any>(null);
  const [totalForm] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);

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
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");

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
      { headerName: t("operator"), field: "hangKT" },
      { headerName: t("containerNumber"), field: "soContainer" },
      { headerName: t("size"), field: "sz" },
      { headerName: t("TP"), field: "tp" },
      { headerName: t("F/E"), field: "fe" },
      { headerName: t("sealNumber"), field: "soNiemChi" },
      { headerName: t("weight"), field: "trongLuong" },
      { headerName: t("VGM"), field: "vgm", type: "boolean" },
      { headerName: t("billNumber"), field: "soBill" },
      { headerName: t("dischargePort"), field: "cangDo" },
      { headerName: t("destinationPort"), field: "cangDich" },
      { headerName: t("personal"), field: "personal" },
      { headerName: t("customer"), field: "customer" },
      { headerName: t("vesselVoyage"), field: "vslVoy" },
      { headerName: t("refDate"), field: "refDate" },
      { headerName: t("containerIntoYard"), field: "containerVaoBai" },
      { headerName: t("containerOutOfYard"), field: "containerRaBai" },
      { headerName: t("containerStatus"), field: "tinhTrangContainer" },
      { headerName: t("yardPosition"), field: "viTriBai" },
      { headerName: t("truckNumber"), field: "soXe" },
      { headerName: t("trailerNumber"), field: "soRoMooc" },
      { headerName: t("invoiceNumber"), field: "invoiceNo" },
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
        <Form form={form} onFinish={onFinish}>
          <Row
            style={{ display: "flex", alignItems: "center" }}
            gutter={[12, 12]}
          >
            <Col span={8}>
              <Form.Item name="">
                <CRangePicker
                  label={[t("fromDate"), t("toDate")]}
                  placeholder={["", ""]}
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
            <Col span={8}>
              <Form.Item name="operationCode">
                <CoperatorSelect
                  style={{ width: "100%", height: 36 }}
                  label={t("operator")}
                />
              </Form.Item>
            </Col>

            <Col span={8}>
              <div style={{ display: "flex", gap: "12px", width: "100%" }}>
                {/* <Col span={24}> */}
                <div style={{ width: "80%" }}>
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
                </div>
                {/* </Col> */}
                <div style={{ width: "20%" }}>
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
                </div>
              </div>
            </Col>
            <Col span={8}>
              <Form.Item name="containerClass">
                <CntrClassSelect
                  style={{ width: "100%", height: 36 }}
                  label={t("position")}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="isLocal">
                <CLFSelect
                  style={{ width: "100%", height: 36 }}
                  label={t("domesticOrForeign")}
                />
              </Form.Item>
            </Col>

            <Col span={8}>
              <Form.Item name="status">
                <CFESelect
                  style={{ width: "100%", height: 36 }}
                  label={t("F/E")}
                />
              </Form.Item>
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
              placeholder: "Tìm kiếm...",
              onInput: onFilterTextBoxChanged,
            }}
          />
        </>
      }
      content3={
        <Form
          style={{ display: "flex", flexDirection: "column", gap: "24px" }}
          form={totalForm}
        >
          <Row gutter={[12, 12]}>
            <Col span={8}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>20F:</b>
                </span>
                <span>
                  <b>
                    <Form.Item name="sum20f" initialValue={0} noStyle>
                      <span>{fullData?.sum20f ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </Col>
            <Col span={8}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>40F:</b>
                </span>
                <span>
                  <b>
                    <Form.Item name="sum40f" initialValue={0} noStyle>
                      <span>{fullData?.sum40f ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </Col>
            <Col span={6}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>45F:</b>
                </span>
                <span>
                  <b>
                    <Form.Item name="sum45f" initialValue={0} noStyle>
                      <span>{fullData?.sum45f ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </Col>
            <Col span={2}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>{t("totalContainers")}:</b>
                </span>
                <span>
                  <b>
                    <Form.Item name="totalContainers" initialValue={0} noStyle>
                      <span>{fullData?.totalContainers ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </Col>
            <Col span={8}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>20E:</b>
                </span>
                <span>
                  <b>
                    <Form.Item name="sum20e" initialValue={0} noStyle>
                      <span>{fullData?.sum20e ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </Col>
            <Col span={8}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>40E:</b>
                </span>
                <span>
                  <b>
                    <Form.Item name="sum40e" initialValue={0} noStyle>
                      <span>{fullData?.sum40e ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </Col>
            <Col span={6}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>45E:</b>
                </span>
                <span>
                  <b>
                    <Form.Item name="sum45e" initialValue={0} noStyle>
                      <span>{fullData?.sum45e ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </Col>
            <Col span={2}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>{t("totalTEU")}:</b>
                </span>
                <span>
                  <b>
                    <Form.Item name="totalTeu" initialValue={0} noStyle>
                      <span>{fullData?.totalTeu ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </Col>
            <Col
              style={{
                display: "flex",
                justifyContent: "center",
              }}
              span={24}
            >
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>{t("totalWeight")}:</b>
                </span>
                <span>
                  <b>
                    <Form.Item name="totalWeight" initialValue={0} noStyle>
                      <span>{fullData?.totalWeight ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </Col>
          </Row>
        </Form>
      }
    />
  );
}

export default YardDropOffOrPickupStatistics;
