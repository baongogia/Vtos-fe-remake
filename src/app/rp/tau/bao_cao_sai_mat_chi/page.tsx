/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import "./style.scss";
import React, { useCallback, useRef, useState } from "react";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { getBaoCaoSaiMatChi } from "@/services/rp/api";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import { AgGridReact } from "@ag-grid-community/react";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

function SealMissingDamageReport() {
  const t = useTranslations("SealMissingDamageReport");
  const [form] = Form.useForm();
  const [selectedMethod, setSelectedMethod] = useState<"IN" | "OUT">("IN");
  const [fullData, setFullData] = useState<any>({});
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs = [
    { headerName: t("containerNumber"), field: "cntrNo", cellEditorParams: { maxLength: 11 } },
    { headerName: t("operator"), field: "hangKhaiThac" }, // thiếu trường
    { headerName: t("internalSize"), field: "localSztp" },
    { headerName: t("isoSize"), field: "isoSztp" },
    { headerName: t("fullEmpty"), field: "status" },
    { headerName: t("manifestSeal"), field: "mnf_seal" },
    {
      headerName: t("quayJobSeal"),
      field: "q_seal",
      cellStyle: { backgroundColor: "red" },
    },
    { headerName: t("yardSeal"), field: "cd_seal" },
  ];
  const [rowData, setRowData] = useState([]);
  const mes = useTranslations("HandleNotion");
  const handleSelectedShip = (values: any) => {
    form.setFieldsValue({ shipKey: values.shipKey });
  };
  const fetchData = async (
    shipKey: string,
    isMiss?: string,
    isWrong?: string,
    operationCode?: string,
    fe?: string,
    isoSztp?: string,
    cntrNo?: string
  ) => {
    try {
      const res = await getBaoCaoSaiMatChi(
        shipKey,
        isMiss,
        isWrong,
        operationCode,
        fe,
        isoSztp,
        cntrNo
      );
      const allData = res.data.data;
      setFullData(res.data.sumCont);

      if (allData.length <= 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
      setRowData(allData);
    } catch (error: any) {
      showError(error.response?.data || "Error fetching worker data");
    }
  };
  const onFinish = (values: any) => {
    if (!values.shipKey) {
      showWarning(mes("warning.selectShipFirst"));
      return;
    }
    const shipKey = form.getFieldValue("shipKey");
 
    fetchData(
      shipKey,
      selectedMethod === "IN" ? "true" : "false",
      selectedMethod === "OUT" ? "true" : "false",
      values.operationCode,
      values.fe,
      values.isoSztp,
      values.cntrNo
    );
  };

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
          <Row gutter={[12, 12]}>
            <Col span={8}>
              <Form.Item style={{ margin: 0 }} name="shipKey">
                <InputShip onSelectShip={handleSelectedShip} />
              </Form.Item>
            </Col>

            <Col
              style={{
                position: "relative",
                borderRadius: 8,
                cursor: "pointer",
              }}
              span={8}
            >
              <div style={{ width: "100%", height: 36 }} className="">
                <div
                  onClick={() => setSelectedMethod("IN")}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "50%",
                    height: 36,
                    backgroundColor:
                      selectedMethod === "IN" ? "#5DC9EF" : "#fff",
                    borderTopLeftRadius: 8,
                    borderBottomLeftRadius: 8,
                    display: "flex",
                    fontWeight: 600,
                    justifyContent: "center",
                    border: "1px solid #ccc",
                    alignItems: "center",
                    color: selectedMethod === "IN" ? "#fff" : "#ccc",
                  }}
                  className=""
                >
                  {t("sealLost")}
                </div>
                <div
                  onClick={() => setSelectedMethod("OUT")}
                  style={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    width: "50%",
                    height: 36,
                    border: "1px solid #ccc",
                    backgroundColor:
                      selectedMethod === "OUT" ? "#5DC9EF" : "#fff",
                    borderTopRightRadius: 8,
                    borderBottomRightRadius: 8,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    fontWeight: 600,
                    color: selectedMethod === "OUT" ? "#fff" : "#ccc",
                  }}
                >
                  {t("sealMismatch")}
                </div>
              </div>
            </Col>

            <Col span={8}>
              <Form.Item style={{ margin: 0 }} name="cntrNo">
                <CInputLabel className="full" label={t("containerNumber")} />
              </Form.Item>
            </Col>

            <Col span={6}>
              <Form.Item style={{ margin: 0 }} name="operationCode">
                <CoperatorSelect className="full" label={t("operator")} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item style={{ margin: 0 }} name="fe">
                <CFESelect
                  className="full"
                  label={t("fullEmpty")}
                />
              </Form.Item>
            </Col>

            <Col span={6}>
              <Form.Item style={{ margin: 0 }} name="cntrClass">
                <CntrClassSelect className="full" label={t("direction")} />
              </Form.Item>
            </Col>
            <Col span={4}>
              <Form.Item style={{ margin: 0 }} name="isoSztp">
                <Cselect className="full" label={t("size")}
                  options={[
                    {
                      value: null,
                      label: "*",
                    },
                    {
                      value: "20",
                      label: "20",
                    },
                    {
                      value: "40",
                      label: "40",
                    },
                    {
                      value: "45",
                      label: "45",
                    },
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
                  fontWeight: "bold",
                  backgroundColor: "white",
                  textAlign: "center",
                  color: "#EFB008",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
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
            columnFlex={1}
            gridRef={React.createRef()}
            showSearch={true}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: mes("search"),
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
                <span><b>20F RF:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum20frf" initialValue={0} noStyle>
                      <span>{fullData?.sum20frf ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>20E RF:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum20erf" initialValue={0} noStyle>
                      <span>{fullData?.sum20erf ?? 1}</span>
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
                <span><b>40F RF:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum40frf" initialValue={0} noStyle>
                      <span>{fullData?.sum40frf ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>40E RF:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum40erf" initialValue={0} noStyle>
                      <span>{fullData?.sum40erf ?? 1}</span>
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
                <span><b>{t("totalTeu")}:</b></span>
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

export default SealMissingDamageReport;
