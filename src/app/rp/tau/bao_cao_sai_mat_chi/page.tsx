/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import "./style.scss";
import React, { useState } from "react";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
import { getBaoCaoSaiMatChi } from "@/services/rp/api";

function SealMissingDamageReport() {
  const t = useTranslations("SealMissingDamageReport");
  const [form] = Form.useForm();
  const [selectedMethod, setSelectedMethod] = useState<"IN" | "OUT">("IN");
  const columnDefs = [
    { headerName: t("Container"), field: "cntrNo" },
    { headerName: t("Operator"), field: "hangKhaiThac" },
    { headerName: t("Internal Size"), field: "localSztp" },
    { headerName: t("ISO Size"), field: "isoSztp" },
    { headerName: t("F/E"), field: "status" },
    { headerName: t("Manifest Seal"), field: "mnf_seal" },
    {
      headerName: t("QuayJob Seal"),
      field: "q_seal",
      cellStyle: { backgroundColor: "red" },
    },
    { headerName: t("Yard Seal"), field: "cd_seal" },
  ];
  const [rowData, setRowData] = useState([]);
  const mes = useTranslations("HandleNotion");
  const handleSelectedShip = (values: any) => {
    form.setFieldsValue({ selectedShip: values.shipKey });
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
    if (!shipKey) {
      toast.warning("Please select a ship !");
      return;
    }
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
      if (allData.length <= 0) {
        toast.warning(mes("nofind"));
      } else {
        toast.success(mes("successs"));
      }
      setRowData(allData);
    } catch (error: any) {
      toast.error(error.response?.data || "Error fetching worker data");
    }
  };
  const onFinish = (values: any) => {
    fetchData(
      values.selectedShip,
      selectedMethod === "IN" ? "true" : "false",
      selectedMethod === "OUT" ? "true" : "false",
      values.operationCode,
      values.fe,
      values.isoSztp,
      values.cntrNo
    );
  };
  return (
    <LayoutContent
      layoutType={9}
      content1={
        <Form form={form} onFinish={onFinish}>
          <Row gutter={[12, 12]}>
            <Col span={8}>
              <Form.Item style={{ margin: 0 }} name="selectedShip">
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
                  {t("Seal Lost")}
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
                  {t("Seal Mismatch")}
                </div>
              </div>
            </Col>

            <Col span={8}>
              <Form.Item style={{ margin: 0 }} name="cntrNo">
                <CInputLabel className="full" label={t("Container Number")} />
              </Form.Item>
            </Col>

            <Col span={6}>
              <Form.Item style={{ margin: 0 }} name="operationCode">
                <Cselect className="full" label={t("Operator")} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item style={{ margin: 0 }} name="fe">
                <Cselect
                  className="full"
                  label={t("F/E")}
                  options={[
                    { value: "F", label: "Full" },
                    { value: "E", label: "Empty" },
                  ]}
                />
              </Form.Item>
            </Col>

            <Col span={6}>
              <Form.Item style={{ margin: 0 }} name="cntrClass">
                <Cselect className="full" label={t("Direction")} />
              </Form.Item>
            </Col>
            <Col span={4}>
              <Form.Item style={{ margin: 0 }} name="isoSztp">
                <Cselect className="full" label={t("Size")} />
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
          />
        </>
      }
      content3={
        <Row gutter={[12, 12]}>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>20 F: 1</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>40 F: 0</p>
          </Col>
          <Col span={6}>
            <p style={{ fontWeight: 600 }}>45 F: 0</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>{t("totalContainers")}: 4</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>20 E: 1</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>40 E: 1</p>
          </Col>
          <Col span={6}>
            <p style={{ fontWeight: 600 }}>45 E: 1</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>{t("totalTEU")}: 4</p>
          </Col>
          <Col
            style={{
              display: "flex",
              justifyContent: "flex-end",
            }}
            span={24}
          >
            <p style={{ fontWeight: 600 }}>{t("totalWeight")}: 88,0</p>
          </Col>
        </Row>
      }
    />
  );
}

export default SealMissingDamageReport;
