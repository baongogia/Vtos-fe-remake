/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { getRestowContainer } from "@/services/rp/api";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import { AgGridReact } from "@ag-grid-community/react";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

interface FormValues {
  shipKey: string,
  operationCode?: string,
  fe?: string,
  jobTypeRf?: string,
}

function RestowContainerReport() {
  const t = useTranslations("RestowContainerReport");
  const mes = useTranslations("HandleNotion");
  const [fullData, setFullData] = useState<any>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);

  const fetchData = useCallback(async (
    shipKey: string,
    operationCode?: string,
  fe?: string,
  jobTypeRf?: string,
  ) => {
    if (!shipKey) {
      showWarning(mes("warning.selectShipFirst"));
      return;
    }
    try {
      const response = await getRestowContainer(
        shipKey,
        operationCode,
        fe,
        jobTypeRf,
      )
      const allData = response.data.data;
      setRowData(allData);
      setFullData(response.data.sumCont);

      if (allData.length === 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (error: any) {
      showError(error.response.data.message);
    }

  }, [mes]);

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const onFinish = (values: FormValues) => {
    const shipKey = form.getFieldValue("shipKey");
    fetchData(shipKey, values.operationCode, values.fe, values.jobTypeRf);
  };

  const columnDefs = [
    { headerName: t("Operator"), field: "hangKhaiThac" },
    { headerName: "Container", field: "container" },
    { headerName: t("Size"), field: "kichCo" },
    { headerName: t("ISO Size"), field: "kichCoISO" },
    { headerName: t("fullEmpty"), field: "fe" },
    { headerName: t("Cargo Type"), field: "loaiHang" },
    { headerName: t("Weight"), field: "trongLuong" },
    { headerName: t("Loading Port"), field: "cangXep" },
    { headerName: t("Discharge Port"), field: "cangDo" },
    { headerName: t("Destination Port"), field: "cangDich" },
    { headerName: t("Old Position"), field: "viTriCu" },
    { headerName: t("Yard Position"), field: "viTriBai" },
    { headerName: t("New Position"), field: "viTriMoi" },
    { headerName: t("Shift Time"), field: "shiftTime" },
    { headerName: t("Completion Date"), field: "ngayHoanTat" },
    { headerName: t("Note"), field: "ghiChu" },
    { headerName: t("Work Direction"), field: "huongCongViec" },
  ];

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
          <Row gutter={12}>
            <Col span={6}>
              <Form.Item style={{ marginBottom: 0 }} name="shipKey">
                <InputShip onSelectShip={handleSelectShip} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item style={{ marginBottom: 0 }} name="operationCode">
                <CoperatorSelect
                  style={{ width: "100%", height: 36 }}
                  label={t("Operator")}
                />
              </Form.Item>
            </Col>
            <Col span={5}>
              <Form.Item name="fe">
                <CFESelect style={{ width: "100%", height: 36 }} label={"F/E"} />
              </Form.Item>
            </Col>
            <Col span={5}>
              <Form.Item name="jobTypeRf">
                <Cselect
                  style={{ width: "100%", height: 36 }}
                  label={t("Work Direction")}
                  options={[
                    { value: null, label: "*" },
                    { value: "SL", label: "Shifting Loading" },
                    { value: "SD", label: "Shifting Discharge" },
                    { value: "SS", label: "Shifting In Bay" },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={2}>
              <Button
                className="btn-query"
                type="default"
                htmlType="submit"
                style={{
                  padding: "17px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  width: "100%",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  textAlign: "center",
                  color: "#EFB008",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("Query")}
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
            maxRowsVisible={11}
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

export default RestowContainerReport;
