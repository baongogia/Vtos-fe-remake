/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { gerReportContExImBarge } from "@/services/rp/api";
import { Button, Col, DatePicker, Form, Row } from "antd";
import { RangePickerProps } from "antd/es/date-picker";
import { DatePickerProps } from "antd/lib";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { IoPrint } from "react-icons/io5";
import { toast } from "react-toastify";

function BargeImportExportContainerReport() {
  const t = useTranslations("BargeImportExportContainerReport");
  const [selectedMethod, setSelectedMethod] = useState<"IN" | "OUT">("IN");
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const onOk = (
    value: DatePickerProps["value"] | RangePickerProps["value"]
  ) => {
    console.log("onOk: ", value);
  };
  // Api tra ve thieu hoac sai !?
  const columnDefs = [
    { headerName: t("in"), field: "in" },
    { headerName: t("containerNumber"), field: "containerNo" },
    { headerName: t("operator"), field: "operationCode" },
    { headerName: t("size"), field: "localSizeType" },
    { headerName: t("isoSize"), field: "isoSizeType" },
    { headerName: t("fe"), field: "fe" },
    { headerName: t("vesselName"), field: "shipName" },
    { headerName: t("issueDate"), field: "berthDate" },
    { headerName: t("importVoyage"), field: "imVoy" },
    { headerName: t("exportVoyage"), field: "exVoy" },
    { headerName: t("cargoType"), field: "cargoType" },
    { headerName: t("cargo"), field: "cargo" },
    { headerName: t("temperature"), field: "temperature" },
    { headerName: t("sealNumber"), field: "sealNo" },
    { headerName: t("domesticForeign"), field: "isLocal" },
    { headerName: t("status"), field: "cmStatus" },
    { headerName: t("yardLocation"), field: "yardPosition" },
    { headerName: t("berthPosition"), field: "cXTier" },
    { headerName: t("entryDate"), field: "dateIn" },
    { headerName: t("exitDate"), field: "dateOut" },
    { headerName: t("equipment"), field: "cMaLoaiPT1" },
    { headerName: t("plan"), field: "cjModeOutCD" },
    { headerName: t("ptGn"), field: "dMethodOutCD" },
    { headerName: t("bookingNumber"), field: "bookingNo" },
    { headerName: t("billOfLading"), field: "blNo" },
    { headerName: t("customer"), field: "customer" },
    { headerName: t("customStatus"), field: "thanhLyHaiQuan" },
    { headerName: t("note"), field: "note" },
    { headerName: t("transferPort"), field: "transitName" },
    { headerName: t("receivingPort"), field: "terminalCD" },
  ];
  const [rowData, setRowData] = useState([]);
  const fetchData = async (
    shipKey?: string,
    operationCode?: string,
    dMethodOutCode?: string,
    jobStatus?: string,
    cargoType?: string,
    cjModeCode?: string,
    isLocal?: string,
    cmStatus?: string,
    fe?: string,
    isoSt?: string,
    equipment?: string
  ) => {
    if (!shipKey) {
      toast.warning("Please select a ship !");
      return;
    }
    try {
      const res = await gerReportContExImBarge(
        shipKey,
        operationCode,
        dMethodOutCode,
        jobStatus,
        cargoType,
        cjModeCode,
        isLocal,
        cmStatus,
        fe,
        isoSt,
        equipment
      );
      const allData = res.data.data;
      setRowData(allData);
      if (allData.length <= 0) {
        toast.warning(mes("nofind"));
      } else {
        toast.success(mes("successs"));
      }
    } catch (error: any) {
      toast.error(error.response?.data || "Error fetching worker data");
    }
  };
  const handleSelectedShip = (values: any) => {
    form.setFieldsValue({ selectedShip: values.shipKey });
  };
  const onFinish = (values: any) => {
    console.log({ values });
    fetchData(
      values.selectedShip,
      values.operationCode,
      values.dMethodOutCode,
      values.jobStatus,
      values.cargoType,
      values.cjModeCode,
      values.isLocal,
      values.cmStatus,
      values.fe,
      values.isoSt,
      values.equipment
    );
  };

  return (
    <LayoutContent
      layoutType={10}
      content1={
        <Form form={form} onFinish={onFinish}>
          <Row gutter={12}>
            {/* Selected ship */}
            <Col span={7}>
              <Form.Item style={{ margin: 0 }} name="selectedShip">
                <InputShip onSelectShip={handleSelectedShip} />
              </Form.Item>
            </Col>
            {/* Import / Export */}
            <Col
              style={{
                position: "relative",
                borderRadius: 8,
                cursor: "pointer",
              }}
              span={7}
            >
              <div style={{ width: "100%", height: 36 }}>
                <Form.Item style={{ margin: 0 }} name="inOut">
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
                    {t("import")}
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
                    {t("export")}
                  </div>
                </Form.Item>
              </div>
            </Col>
            {/* Date range */}
            <Col span={6}>
              <Form.Item style={{ margin: 0 }} name="dateRange">
                <DatePicker.RangePicker
                  showTime={{ format: "HH:mm" }}
                  format="YYYY-MM-DD HH:mm"
                  onChange={(dateString) => {
                    console.log("Formatted Selected Time: ", dateString);
                  }}
                  onOk={onOk}
                  style={{ width: "100%", height: "36px" }}
                />
              </Form.Item>
            </Col>
            {/* Button */}
            <Col
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 12,
              }}
              span={4}
            >
              <Cbutton
                origin={{
                  bgcolor: "#FFF",
                  color: "#5DC9EF",
                  hoverBgColor: "#5DC9EF",
                  hoverColor: "#fff",
                  border: "1px solid #5DC9EF",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "8px 8px",
                    fontSize: 14,
                    gap: 8,
                  }}
                >
                  <IoPrint size={20} />
                  {t("EIRprint")}
                </div>
              </Cbutton>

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
        <Form form={form} onFinish={onFinish}>
          <Row
            style={{ display: "flex", justifyContent: "center" }}
            gutter={[12, 12]}
          >
            <Col span={24}>
              <Form.Item style={{ margin: 0 }} name="operationCode">
                <Cselect
                  style={{ width: "100%", height: 36 }}
                  label={t("operator")}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item style={{ margin: 0 }} name="dMethodOutCode">
                <Cselect
                  style={{ width: "100%", height: 36 }}
                  label={t("deliveryMethod")}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item style={{ margin: 0 }} name="jobStatus">
                <Cselect
                  style={{ width: "100%", height: 36 }}
                  label={t("jobStatus")}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item style={{ margin: 0 }} name="cargoType">
                <Cselect
                  style={{ width: "100%", height: 36 }}
                  label={t("cargoType")}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item style={{ margin: 0 }} name="cjModeCode">
                <Cselect
                  style={{ width: "100%", height: 36 }}
                  label={t("plan")}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item style={{ margin: 0 }} name="isLocal">
                <Cselect
                  style={{ width: "100%", height: 36 }}
                  label={t("domesticOrForeign")}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item style={{ margin: 0 }} name="cmStatus">
                <Cselect
                  style={{ width: "100%", height: 36 }}
                  label={t("status")}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item style={{ margin: 0 }} name="fe">
                <Cselect
                  style={{ width: "100%", height: 36 }}
                  label={t("fe")}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item style={{ margin: 0 }} name="isoSt">
                <Cselect
                  style={{ width: "100%", height: 36 }}
                  label={t("size")}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item style={{ margin: 0 }} name="equipment">
                <Cselect
                  style={{ width: "100%", height: 36 }}
                  label={t("equipment")}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      }
      content3={
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={8}
            columnFlex={0}
            gridRef={React.createRef()}
          />
        </>
      }
      content4={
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

export default BargeImportExportContainerReport;
