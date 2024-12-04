"use client";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Row } from "antd";
import { useTranslations } from "next-intl";
import React from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
function ColdContainerLoadingUnloadingReport() {
  const t = useTranslations("ColdContainerLoadingUnloadingReport");
  const columnDefs = [
    { headerName: t("Operator"), field: "hangKt" },
    { headerName: t("Container Number"), field: "soContainer" },
    { headerName: t("Internal Size"), field: "kichCoNoiBo" },
    { headerName: t("ISO Size"), field: "kichCoISO" },
    { headerName: t("F/E"), field: "fe" },
    { headerName: t("Direction"), field: "huong" },
    { headerName: t("Cargo Type"), field: "loaiHang" },
    { headerName: t("Weight"), field: "trongLuong" },
    { headerName: t("Seal Number"), field: "soNiemChi" },
    { headerName: t("Set Temp"), field: "setTemp" },
    { headerName: t("Actual Temp"), field: "actualTemp" },
    { headerName: t("Vent"), field: "vent" },
    { headerName: t("Vent Unit"), field: "ventUnit" },
    { headerName: t("Plug-In"), field: "plugIn" },
    { headerName: t("Plug-Out"), field: "plugOut" },
    { headerName: t("Plugging Time"), field: "pluggingTime" },
    { headerName: t("POD"), field: "pod" },
    { headerName: t("Vessel Position"), field: "viTriTau" },
    { headerName: t("Loading Date"), field: "loadingDate" },
    { headerName: t("Booking Number"), field: "soBooking" },
    { headerName: t("Cargo"), field: "hangHoa" },
    { headerName: t("Notes"), field: "ghiChu" },
  ];
  const rowData = [
    {
      hangKt: "POS",
      soContainer: "TEMU9643390",
      kichCoNoiBo: "40RF",
      kichCoISO: "45R0",
      fe: "FULL",
      huong: "EXPORT",
      loaiHang: "REEFER",
      trongLuong: 10.0,
      soNiemChi: "POS886595",
      setTemp: "",
      actualTemp: "",
      vent: "",
      ventUnit: "",
      plugIn: "28/09/2023 10:16:00",
      plugOut: "",
      pluggingTime: "",
      pod: "HKHKG",
      viTriTau: "22-03-82",
      loadingDate: "11/10/2023 2:50:01 CH",
      soBooking: "HAHPH23090042EX",
      hangHoa: "",
      ghiChu: "",
    },
    {
      hangKt: "POS",
      soContainer: "TEMU9643410",
      kichCoNoiBo: "40RF",
      kichCoISO: "45R0",
      fe: "FULL",
      huong: "EXPORT",
      loaiHang: "REEFER",
      trongLuong: 9.0,
      soNiemChi: "POS886594",
      setTemp: "",
      actualTemp: "",
      vent: "",
      ventUnit: "",
      plugIn: "28/09/2023 10:14:32",
      plugOut: "",
      pluggingTime: "",
      pod: "HKHKG",
      viTriTau: "14-01-02",
      loadingDate: "11/10/2023 2:19:58 CH",
      soBooking: "HAHPH23090042EX",
      hangHoa: "",
      ghiChu: "",
    },
    {
      hangKt: "POS",
      soContainer: "TEMU9643425",
      kichCoNoiBo: "40RF",
      kichCoISO: "45R0",
      fe: "FULL",
      huong: "EXPORT",
      loaiHang: "REEFER",
      trongLuong: 9.0,
      soNiemChi: "POS886596",
      setTemp: "",
      actualTemp: "",
      vent: "",
      ventUnit: "",
      plugIn: "28/09/2023 10:07:35",
      plugOut: "",
      pluggingTime: "",
      pod: "HKHKG",
      viTriTau: "14-05-04",
      loadingDate: "11/10/2023 2:20:46 CH",
      soBooking: "HAHPH23090042EX",
      hangHoa: "",
      ghiChu: "",
    },
    {
      hangKt: "AOS",
      soContainer: "AVNU9000705",
      kichCoNoiBo: "40RF",
      kichCoISO: "45R0",
      fe: "FULL",
      huong: "EXPORT",
      loaiHang: "REEFER",
      trongLuong: 34.69,
      soNiemChi: "A00169",
      setTemp: "",
      actualTemp: "",
      vent: "",
      ventUnit: "",
      plugIn: "28/09/2023 4:28:56",
      plugOut: "",
      pluggingTime: "",
      pod: "HKHKG",
      viTriTau: "14-02-04",
      loadingDate: "11/10/2023 2:04:14 CH",
      soBooking: "AOEXP23000228",
      hangHoa: "",
      ghiChu: "GHI CHU",
    },
    {
      hangKt: "AOS",
      soContainer: "AVNU9000290",
      kichCoNoiBo: "40RF",
      kichCoISO: "45R0",
      fe: "FULL",
      huong: "EXPORT",
      loaiHang: "REEFER",
      trongLuong: 29.03,
      soNiemChi: "A00164",
      setTemp: "",
      actualTemp: "",
      vent: "",
      ventUnit: "",
      plugIn: "28/09/2023 3:15:25",
      plugOut: "",
      pluggingTime: "",
      pod: "HKHKG",
      viTriTau: "14-02-02",
      loadingDate: "11/10/2023 2:19:33 CH",
      soBooking: "AOEXP23000228",
      hangHoa: "",
      ghiChu: "",
    },
    {
      hangKt: "DHL1",
      soContainer: "EISU5702293",
      kichCoNoiBo: "40RF",
      kichCoISO: "45R0",
      fe: "FULL",
      huong: "EXPORT",
      loaiHang: "REEFER",
      trongLuong: 33.47,
      soNiemChi: "DH001475",
      setTemp: "",
      actualTemp: "",
      vent: "",
      ventUnit: "",
      plugIn: "28/09/2023 1:23:32",
      plugOut: "",
      pluggingTime: "",
      pod: "HKHKG",
      viTriTau: "14-02-82",
      loadingDate: "11/10/2023 2:04:56 CH",
      soBooking: "DHHKGR2309003",
      hangHoa: "",
      ghiChu: "1",
    },
    {
      hangKt: "APL",
      soContainer: "APL8643251",
      kichCoNoiBo: "40RF",
      kichCoISO: "45R1",
      fe: "FULL",
      huong: "EXPORT",
      loaiHang: "REEFER",
      trongLuong: 32.0,
      soNiemChi: "APL00123",
      setTemp: "",
      actualTemp: "",
      vent: "",
      ventUnit: "",
      plugIn: "28/09/2023 2:14:32",
      plugOut: "",
      pluggingTime: "",
      pod: "HKHKG",
      viTriTau: "14-04-02",
      loadingDate: "11/10/2023 2:14:32 CH",
      soBooking: "APLHKR2304001",
      hangHoa: "",
      ghiChu: "",
    },
    {
      hangKt: "CMA",
      soContainer: "CMA7654321",
      kichCoNoiBo: "40RF",
      kichCoISO: "45R0",
      fe: "FULL",
      huong: "EXPORT",
      loaiHang: "REEFER",
      trongLuong: 31.8,
      soNiemChi: "CMA12345",
      setTemp: "",
      actualTemp: "",
      vent: "",
      ventUnit: "",
      plugIn: "28/09/2023 3:15:00",
      plugOut: "",
      pluggingTime: "",
      pod: "HKHKG",
      viTriTau: "14-01-32",
      loadingDate: "11/10/2023 2:15:00 CH",
      soBooking: "CMAHKR2305001",
      hangHoa: "",
      ghiChu: "",
    },
    {
      hangKt: "MSC",
      soContainer: "MSC8765432",
      kichCoNoiBo: "40RF",
      kichCoISO: "45R1",
      fe: "FULL",
      huong: "EXPORT",
      loaiHang: "REEFER",
      trongLuong: 35.0,
      soNiemChi: "MSC45678",
      setTemp: "",
      actualTemp: "",
      vent: "",
      ventUnit: "",
      plugIn: "28/09/2023 1:45:12",
      plugOut: "",
      pluggingTime: "",
      pod: "HKHKG",
      viTriTau: "14-02-41",
      loadingDate: "11/10/2023 2:45:12 CH",
      soBooking: "MSCHKR2306002",
      hangHoa: "",
      ghiChu: "",
    },
    {
      hangKt: "MSC",
      soContainer: "MSC8765432",
      kichCoNoiBo: "40RF",
      kichCoISO: "45R1",
      fe: "FULL",
      huong: "EXPORT",
      loaiHang: "REEFER",
      trongLuong: 35.0,
      soNiemChi: "MSC45678",
      setTemp: "",
      actualTemp: "",
      vent: "",
      ventUnit: "",
      plugIn: "28/09/2023 1:45:12",
      plugOut: "",
      pluggingTime: "",
      pod: "HKHKG",
      viTriTau: "14-02-41",
      loadingDate: "11/10/2023 2:45:12 CH",
      soBooking: "MSCHKR2306002",
      hangHoa: "",
      ghiChu: "",
    },
  ];
  return (
    <LayoutContent
      layoutType={9}
      content1={
        <Row gutter={12}>
          <Col span={6}>
            <InputShip />
          </Col>
          <Col span={6}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("Operator")}
            />
          </Col>
          <Col span={5}>
            <Cselect style={{ width: "100%", height: 36 }} label={"F/E"} />
          </Col>
          <Col span={5}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("Direction")}
            />
          </Col>
          <Col span={2}>
            <Button
              className="btn-query"
              type="default"
              style={{
                padding: "17px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                marginLeft: 25,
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
      }
      content2={
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={11}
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

export default ColdContainerLoadingUnloadingReport;
