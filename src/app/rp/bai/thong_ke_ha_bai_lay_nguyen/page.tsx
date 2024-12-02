"use client";
import LayoutContent from "@/components/layoutContent";
import React, { useState } from "react";
import { Col, DatePicker, Row } from "antd";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { Col, Row, Switch } from "antd";
import { useTranslations } from "next-intl";
import React from "react";
import "./style.scss";
import { DatePickerProps } from "antd/lib";
import { RangePickerProps } from "antd/es/date-picker";
function YardDropOffOrPickupStatistics() {
  const t = useTranslations("YardDropOffOrPickupStatistics");
  const [selectedMethod, setSelectedMethod] = useState<"IN" | "OUT">("IN");
  const onOk = (
    value: DatePickerProps["value"] | RangePickerProps["value"]
  ) => {
    console.log("onOk: ", value);
  };
  const columnDefs = [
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
  ];
  const rowData = [
    {
      hangKT: "ONE",
      soContainer: "HAPP3132230",
      sz: "20",
      tp: "DC",
      fe: "E",
      soNiemChi: "SEAL35",
      trongLuong: 2.3,
      vgm: true,
      soBill: "2112",
      cangDo: "",
      cangDich: "",
      personal: "",
      customer: "HAFR",
      vslVoy: "HAFR/2112/2112",
      refDate: "15/11/2023 5:25:02 CH",
      containerVaoBai: "15/11/2023 5:41:22 CH",
      containerRaBai: "15/11/2023 5:41:22 CH",
      tinhTrangContainer: "",
      viTriBai: "",
      soXe: "15H00001",
      soRoMooc: "15R00001",
      invoiceNo: "K23THA97",
      ghiChu: "",
    },
    {
      hangKT: "ONE",
      soContainer: "HAPP3132235",
      sz: "20",
      tp: "TK",
      fe: "F",
      soNiemChi: "SEAL44",
      trongLuong: 15.0,
      vgm: true,
      soBill: "2112",
      cangDo: "",
      cangDich: "",
      personal: "",
      customer: "HAFR",
      vslVoy: "HAFR/2112/2112",
      refDate: "15/11/2023 5:25:09 CH",
      containerVaoBai: "15/11/2023 5:41:23 CH",
      containerRaBai: "15/11/2023 5:41:23 CH",
      tinhTrangContainer: "",
      viTriBai: "",
      soXe: "15H00001",
      soRoMooc: "15R00001",
      invoiceNo: "K23THA15",
      ghiChu: "",
    },
    {
      hangKT: "HAC",
      soContainer: "NAMH1234567",
      sz: "40",
      tp: "DC",
      fe: "F",
      soNiemChi: "A1",
      trongLuong: 15.0,
      vgm: true,
      soBill: "2112",
      cangDo: "",
      cangDich: "",
      personal: "",
      customer: "HABL",
      vslVoy: "HABL/287N/288S",
      refDate: "15/11/2023 5:32:01 CH",
      containerVaoBai: "15/11/2023 5:41:23 CH",
      containerRaBai: "15/11/2023 5:41:23 CH",
      tinhTrangContainer: "",
      viTriBai: "",
      soXe: "",
      soRoMooc: "",
      invoiceNo: "",
      ghiChu: "",
    },
    {
      hangKT: "HAC",
      soContainer: "NGTH2424141",
      sz: "20",
      tp: "DC",
      fe: "F",
      soNiemChi: "005",
      trongLuong: 11.0,
      vgm: true,
      soBill: "",
      cangDo: "",
      cangDich: "",
      personal: "",
      customer: "HABL",
      vslVoy: "HABL/239N/240E",
      refDate: "15/11/2023 5:41:23 CH",
      containerVaoBai: "15/11/2023 5:42:30 CH",
      containerRaBai: "15/11/2023 5:42:30 CH",
      tinhTrangContainer: "",
      viTriBai: "",
      soXe: "",
      soRoMooc: "",
      invoiceNo: "",
      ghiChu: "",
    },
    {
      hangKT: "HAC",
      soContainer: "XGTH1111009",
      sz: "20",
      tp: "DC",
      fe: "F",
      soNiemChi: "2",
      trongLuong: 12.0,
      vgm: true,
      soBill: "2",
      cangDo: "",
      cangDich: "",
      personal: "",
      customer: "HAPK",
      vslVoy: "HAPK/364N/365E",
      refDate: "15/11/2023 6:26:03 CH",
      containerVaoBai: "15/11/2023 6:26:03 CH",
      containerRaBai: "15/11/2023 6:26:03 CH",
      tinhTrangContainer: "",
      viTriBai: "",
      soXe: "",
      soRoMooc: "",
      invoiceNo: "",
      ghiChu: "",
    },
    {
      hangKT: "HAAL",
      soContainer: "SIM0000033",
      sz: "40",
      tp: "DC",
      fe: "F",
      soNiemChi: "033",
      trongLuong: 20.0,
      vgm: true,
      soBill: "2112",
      cangDo: "",
      cangDich: "",
      personal: "",
      customer: "TCVR",
      vslVoy: "TCVR/TC1/TC2",
      refDate: "15/11/2023 5:41:23 CH",
      containerVaoBai: "15/11/2023 5:42:30 CH",
      containerRaBai: "15/11/2023 5:42:30 CH",
      tinhTrangContainer: "",
      viTriBai: "",
      soXe: "",
      soRoMooc: "",
      invoiceNo: "",
      ghiChu: "",
    },
    {
      hangKT: "HAC",
      soContainer: "XGTH1111007",
      sz: "20",
      tp: "DC",
      fe: "F",
      soNiemChi: "2",
      trongLuong: 12.0,
      vgm: true,
      soBill: "BG",
      cangDo: "",
      cangDich: "",
      personal: "",
      customer: "HAFR",
      vslVoy: "HAFR/2112/2112",
      refDate: "15/11/2023 5:42:30 CH",
      containerVaoBai: "15/11/2023 5:42:30 CH",
      containerRaBai: "15/11/2023 5:42:30 CH",
      tinhTrangContainer: "",
      viTriBai: "",
      soXe: "",
      soRoMooc: "",
      invoiceNo: "",
      ghiChu: "",
    },
    {
      hangKT: "ONE",
      soContainer: "HAPP3132218",
      sz: "20",
      tp: "RF",
      fe: "F",
      soNiemChi: "SEAL18",
      trongLuong: 15.0,
      vgm: true,
      soBill: "2112",
      cangDo: "",
      cangDich: "",
      personal: "",
      customer: "ALLIED CONTAINER",
      vslVoy: "HAFR/2112/2112",
      refDate: "15/11/2023 5:42:30 CH",
      containerVaoBai: "15/11/2023 5:42:30 CH",
      containerRaBai: "15/11/2023 5:42:30 CH",
      tinhTrangContainer: "",
      viTriBai: "",
      soXe: "15H00001",
      soRoMooc: "15R00001",
      invoiceNo: "",
      ghiChu: "",
    },
  ];
  return (
    <LayoutContent
      layoutType={9}
      content1={
        <Row style={{ display: "flex", alignItems: "center" }} gutter={12}>
          <Col span={8}>
            <Row gutter={[12, 12]}>
              <Col span={24}>
                <Col
                  style={{
                    position: "relative",
                    borderRadius: 8,
                    cursor: "pointer",
                  }}
                  span={24}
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
                      IN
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
                      OUT
                    </div>
                  </div>
                </Col>
              </Col>
              <Col span={24}>
                <DatePicker.RangePicker
                  showTime={{ format: "HH:mm" }}
                  format="YYYY-MM-DD HH:mm"
                  onChange={(dateString) => {
                    console.log("Formatted Selected Time: ", dateString);
                  }}
                  onOk={onOk}
                  style={{ width: "100%", height: "36px" }}
                />
              </Col>
            </Row>
          </Col>

          <Col span={8}>
            <Row gutter={[12, 12]}>
              <Col span={24}>
                <Cselect className="full" label={t("operator")}></Cselect>
              </Col>
              <Col span={24}>
                <Cselect
                  className="full"
                  label={t("domesticOrForeign")}
                ></Cselect>
              </Col>
            </Row>
          </Col>
          <Col span={8}>
            <Row gutter={[12, 12]}>
              <Col span={24}>
                <Cselect className="full" label={t("position")}></Cselect>
              </Col>
              <Col span={24}>
                <Cselect className="full" label={t("F/E")}></Cselect>
              </Col>
            </Row>
          </Col>
        </Row>
      }
      content2={
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={12}
            columnFlex={0}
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
              justifyContent: "center",
            }}
            span={24}
          >
            <p style={{ fontWeight: 600 }}>{t("totalWeight")}: 4</p>
          </Col>
        </Row>
      }
    />
  );
}

export default YardDropOffOrPickupStatistics;
