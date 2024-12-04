"use client";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Row } from "antd";
import { useTranslations } from "next-intl";
import React from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

function RestowContainerReport() {
  const t = useTranslations("RestowContainerReport");
  const columnDefs = [
    { headerName: t("Operator"), field: "hangKhaiThac" },
    { headerName: "Container", field: "container" },
    { headerName: t("Size"), field: "kichCo" },
    { headerName: t("ISO Size"), field: "kichCoISO" },
    { headerName: "F/E", field: "fe" },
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
  const rowData = [
    {
      hangKhaiThac: "SOC",
      container: "WHLU5377425",
      kichCo: "40HC",
      kichCoISO: "45G0",
      fe: "F",
      loaiHang: "General",
      trongLuong: 24.5,
      cangXep: "VNHPH",
      cangDo: "VNHPH",
      cangDich: "VNHPH",
      viTriCu: "A5-01-02",
      viTriBai: "A5-01-03",
      viTriMoi: "A5-02-01",
      shiftTime: "2024-12-04 08:00:00",
      ngayHoanTat: "2024-12-04 09:00:00",
      ghiChu: "",
      huongCongViec: "Xếp hàng",
    },
    {
      hangKhaiThac: "YML",
      container: "YMLU1234567",
      kichCo: "20DC",
      kichCoISO: "22G1",
      fe: "E",
      loaiHang: "General",
      trongLuong: 15.0,
      cangXep: "VNSGN",
      cangDo: "VNHPH",
      cangDich: "VNHPH",
      viTriCu: "B3-01-05",
      viTriBai: "B3-01-06",
      viTriMoi: "B3-01-07",
      shiftTime: "2024-12-04 10:00:00",
      ngayHoanTat: "2024-12-04 11:00:00",
      ghiChu: "",
      huongCongViec: "Hạ hàng",
    },
    {
      hangKhaiThac: "APL",
      container: "APLU6543210",
      kichCo: "40RF",
      kichCoISO: "45R1",
      fe: "F",
      loaiHang: "Refrigerated",
      trongLuong: 30.0,
      cangXep: "VNHCM",
      cangDo: "VNHPH",
      cangDich: "VNHPH",
      viTriCu: "C2-04-01",
      viTriBai: "C2-04-02",
      viTriMoi: "C2-04-03",
      shiftTime: "2024-12-04 12:00:00",
      ngayHoanTat: "2024-12-04 13:00:00",
      ghiChu: "",
      huongCongViec: "Giao hàng",
    },
    {
      hangKhaiThac: "MAERSK",
      container: "MAEU7654321",
      kichCo: "20DC",
      kichCoISO: "22G0",
      fe: "E",
      loaiHang: "Dangerous",
      trongLuong: 18.0,
      cangXep: "VNHCM",
      cangDo: "VNHPH",
      cangDich: "VNHPH",
      viTriCu: "D1-02-01",
      viTriBai: "D1-02-02",
      viTriMoi: "D1-02-03",
      shiftTime: "2024-12-04 14:00:00",
      ngayHoanTat: "2024-12-04 15:00:00",
      ghiChu: "Cảnh báo nguy hiểm",
      huongCongViec: "Hạ hàng",
    },
    {
      hangKhaiThac: "CMA",
      container: "CMAU5432109",
      kichCo: "40HC",
      kichCoISO: "45G0",
      fe: "F",
      loaiHang: "General",
      trongLuong: 25.0,
      cangXep: "VNHCM",
      cangDo: "VNHPH",
      cangDich: "VNHPH",
      viTriCu: "E1-03-01",
      viTriBai: "E1-03-02",
      viTriMoi: "E1-03-03",
      shiftTime: "2024-12-04 16:00:00",
      ngayHoanTat: "2024-12-04 17:00:00",
      ghiChu: "",
      huongCongViec: "Xếp hàng",
    },
    {
      hangKhaiThac: "ZIM",
      container: "ZIMU6789012",
      kichCo: "40RF",
      kichCoISO: "45R1",
      fe: "F",
      loaiHang: "Refrigerated",
      trongLuong: 28.0,
      cangXep: "VNHPH",
      cangDo: "VNHPH",
      cangDich: "VNHPH",
      viTriCu: "F3-02-04",
      viTriBai: "F3-02-05",
      viTriMoi: "F3-02-06",
      shiftTime: "2024-12-04 18:00:00",
      ngayHoanTat: "2024-12-04 19:00:00",
      ghiChu: "",
      huongCongViec: "Giao hàng",
    },
    {
      hangKhaiThac: "COSCO",
      container: "COSU9876543",
      kichCo: "20DC",
      kichCoISO: "22G1",
      fe: "E",
      loaiHang: "General",
      trongLuong: 16.5,
      cangXep: "VNSGN",
      cangDo: "VNHPH",
      cangDich: "VNHPH",
      viTriCu: "G4-01-01",
      viTriBai: "G4-01-02",
      viTriMoi: "G4-01-03",
      shiftTime: "2024-12-04 20:00:00",
      ngayHoanTat: "2024-12-04 21:00:00",
      ghiChu: "",
      huongCongViec: "Hạ hàng",
    },
    {
      hangKhaiThac: "ONE",
      container: "ONEU5432109",
      kichCo: "40HC",
      kichCoISO: "45G0",
      fe: "F",
      loaiHang: "General",
      trongLuong: 26.0,
      cangXep: "VNHPH",
      cangDo: "VNHPH",
      cangDich: "VNHPH",
      viTriCu: "H5-03-01",
      viTriBai: "H5-03-02",
      viTriMoi: "H5-03-03",
      shiftTime: "2024-12-04 22:00:00",
      ngayHoanTat: "2024-12-04 23:00:00",
      ghiChu: "",
      huongCongViec: "Xếp hàng",
    },
    {
      hangKhaiThac: "HAPAG",
      container: "HAPU7654321",
      kichCo: "20DC",
      kichCoISO: "22G0",
      fe: "E",
      loaiHang: "Dangerous",
      trongLuong: 20.0,
      cangXep: "VNHPH",
      cangDo: "VNHPH",
      cangDich: "VNHPH",
      viTriCu: "I6-04-01",
      viTriBai: "I6-04-02",
      viTriMoi: "I6-04-03",
      shiftTime: "2024-12-04 00:00:00",
      ngayHoanTat: "2024-12-05 01:00:00",
      ghiChu: "Chú ý nguy hiểm",
      huongCongViec: "Giao hàng",
    },
    {
      hangKhaiThac: "MSC",
      container: "MSCU8765432",
      kichCo: "40HC",
      kichCoISO: "45G0",
      fe: "F",
      loaiHang: "General",
      trongLuong: 23.0,
      cangXep: "VNSGN",
      cangDo: "VNHPH",
      cangDich: "VNHPH",
      viTriCu: "J7-05-01",
      viTriBai: "J7-05-02",
      viTriMoi: "J7-05-03",
      shiftTime: "2024-12-05 02:00:00",
      ngayHoanTat: "2024-12-05 03:00:00",
      ghiChu: "",
      huongCongViec: "Hạ hàng",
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
              label={t("Work Direction")}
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

export default RestowContainerReport;
