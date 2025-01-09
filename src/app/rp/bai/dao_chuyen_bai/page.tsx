"use client";
import LayoutContent from "@/components/layoutContent";
import React from "react";
import "./style.scss";
import { Col, DatePicker, Divider, Row } from "antd";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { DatePickerProps } from "antd/lib";
import { RangePickerProps } from "antd/es/date-picker";
function YardTransferOperations() {
  const t = useTranslations("YardTransferOperations");
  const onOk = (
    value: DatePickerProps["value"] | RangePickerProps["value"]
  ) => {
    console.log("onOk: ", value);
  };
  const columnDefs = [
    { headerName: t("container"), field: "container" },
    { headerName: t("operator"), field: "hangKhaiThac" },
    { headerName: t("ISO size"), field: "kichCoISO" },
    { headerName: t("F/E"), field: "fe" },
    { headerName: t("direction"), field: "huong" },
    { headerName: t("jobType"), field: "loaiCongViec" },
    { headerName: t("fromPosition"), field: "tuViTri" },
    { headerName: t("toPosition"), field: "denViTri" },
    { headerName: t("shipYearTrip"), field: "tauNamChuyen" },
    { headerName: t("yardCrane"), field: "cauBai" },
    { headerName: t("tractor"), field: "xeKeo" },
    { headerName: t("completionDate"), field: "ngayHoanTat" },
    { headerName: t("note"), field: "ghiChu" },
  ];
  const rowData = [
    {
      container: "BURU6654098",
      hangKhaiThac: "HAC",
      kichCoISO: "22G0",
      fe: "E",
      huong: "STORAGE EMP",
      loaiCongViec: "YY",
      tuViTri: "E3-09-13-2",
      denViTri: "E3-09-14-2",
      tauNamChuyen: "STORAGE/0000/0000",
      cauBai: "DC",
      xeKeo: "",
      ngayHoanTat: "25/11/2023 10:45:33 SA",
      ghiChu: "",
    },
    {
      container: "DRYU4568901",
      hangKhaiThac: "HAC",
      kichCoISO: "22G0",
      fe: "E",
      huong: "STORAGE EMP",
      loaiCongViec: "YY",
      tuViTri: "E3-09-15-2",
      denViTri: "E3-09-14-2",
      tauNamChuyen: "STORAGE/0000/0000",
      cauBai: "DC",
      xeKeo: "",
      ngayHoanTat: "25/11/2023 10:46:02 SA",
      ghiChu: "",
    },
    {
      container: "BMOU5588993",
      hangKhaiThac: "DYS",
      kichCoISO: "45G0",
      fe: "F",
      huong: "IMPORT",
      loaiCongViec: "YY",
      tuViTri: "A5-14-03-1",
      denViTri: "APRON",
      tauNamChuyen: "SMTK/2023/0016",
      cauBai: "HA10",
      xeKeo: "",
      ngayHoanTat: "25/11/2023 10:51:59 SA",
      ghiChu: "",
    },
    {
      container: "CBHU4130241",
      hangKhaiThac: "OCL",
      kichCoISO: "22G0",
      fe: "F",
      huong: "IMPORT",
      loaiCongViec: "YY",
      tuViTri: "A4-03-03-1",
      denViTri: "A4-03-04-3",
      tauNamChuyen: "HAWT/2023/0005",
      cauBai: "HA14",
      xeKeo: "",
      ngayHoanTat: "25/11/2023 11:41:07 SA",
      ghiChu: "",
    },
    {
      container: "SEGU5088096",
      hangKhaiThac: "HAL",
      kichCoISO: "22G0",
      fe: "F",
      huong: "IMPORT",
      loaiCongViec: "YY",
      tuViTri: "A4-03-03-2",
      denViTri: "A4-05-01-3",
      tauNamChuyen: "HAWT/2023/0005",
      cauBai: "HA14",
      xeKeo: "",
      ngayHoanTat: "25/11/2023 11:41:07 SA",
      ghiChu: "",
    },
    {
      container: "CSLU2050214",
      hangKhaiThac: "OCL",
      kichCoISO: "22G0",
      fe: "F",
      huong: "IMPORT",
      loaiCongViec: "YY",
      tuViTri: "A4-09-01-1",
      denViTri: "A4-05-05-3",
      tauNamChuyen: "HAWT/2023/0018",
      cauBai: "HA11",
      xeKeo: "",
      ngayHoanTat: "27/11/2023 15:45:00 CH",
      ghiChu: "",
    },
    {
      container: "BMOU5508947",
      hangKhaiThac: "SOC",
      kichCoISO: "22G0",
      fe: "E",
      huong: "STORAGE EMP",
      loaiCongViec: "XX",
      tuViTri: "E2-09-13-2",
      denViTri: "E2-09-14-1",
      tauNamChuyen: "STORAGE/2023/0001",
      cauBai: "DC",
      xeKeo: "",
      ngayHoanTat: "25/11/2023 10:50:33 SA",
      ghiChu: "Hàng hóa chuyển tiếp",
    },
    {
      container: "TMSU4000923",
      hangKhaiThac: "SOC",
      kichCoISO: "40HC",
      fe: "F",
      huong: "IMPORT",
      loaiCongViec: "YY",
      tuViTri: "A5-04-01-3",
      denViTri: "A4-03-01-1",
      tauNamChuyen: "HAWT/2023/0019",
      cauBai: "HA10",
      xeKeo: "",
      ngayHoanTat: "27/11/2023 16:20:00 CH",
      ghiChu: "Đang kiểm tra lại",
    },
    {
      container: "DRYU4568099",
      hangKhaiThac: "HAC",
      kichCoISO: "22G0",
      fe: "E",
      huong: "STORAGE EMP",
      loaiCongViec: "YY",
      tuViTri: "E3-09-14-2",
      denViTri: "E3-09-15-2",
      tauNamChuyen: "STORAGE/2023/0010",
      cauBai: "DC",
      xeKeo: "",
      ngayHoanTat: "25/11/2023 10:47:30 SA",
      ghiChu: "",
    },
    {
      container: "BURU6654100",
      hangKhaiThac: "HAC",
      kichCoISO: "22G0",
      fe: "E",
      huong: "STORAGE EMP",
      loaiCongViec: "YY",
      tuViTri: "E3-09-12-2",
      denViTri: "E3-09-11-2",
      tauNamChuyen: "STORAGE/2023/0008",
      cauBai: "DC",
      xeKeo: "",
      ngayHoanTat: "25/11/2023 10:48:12 SA",
      ghiChu: "",
    },
  ];
  return (
    <LayoutContent
      layoutType={9}
      content1={
        <Row style={{ display: "flex", alignItems: "center" }} gutter={12}>
          <Col span={7}>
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

          <Col className="gutter-row" span={0.5}>
            <Divider
              type="vertical"
              style={{
                height: 36,
                margin: 0,
              }}
            />
          </Col>

          <Col span={13}>
            <Row gutter={[12, 12]}>
              <Col span={8}>
                <Cselect className="full" label={t("operator")}></Cselect>
              </Col>
              <Col span={8}>
                <Cselect className="full" label={t("size")}></Cselect>
              </Col>
              <Col span={8}>
                <Cselect className="full" label={t("F/E")}></Cselect>
              </Col>
            </Row>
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

          <Col style={{ alignSelf: "flex-start" }} span={3}>
            <Row gutter={12}>
              <Col span={24}>
                <p style={{ fontWeight: 600, marginBottom: 8 }}>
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

export default YardTransferOperations;
