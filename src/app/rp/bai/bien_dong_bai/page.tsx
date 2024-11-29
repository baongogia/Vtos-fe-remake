"use client";
import LayoutContent from "@/components/layoutContent";
import React, { useState } from "react";
import "./style.scss";
import CdatePicker from "@/components/basicUI/CdatePicker";
import { Col, Divider, Row } from "antd";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
function YardFluctuationReport() {
  const t = useTranslations("YardFluctuationReport");
  const [selectedSize, setSelectedSize] = useState<"20" | "40">("20");
  const [sizeCheckboxes, setSizeCheckboxes] = useState({
    all: false,
    "20": false,
    "20HC": false,
    "45": false,
    "40": false,
    "40HC": false,
    "48": false,
  });
  // Handle changes for size checkboxes
  interface SizeCheckboxes {
    all: boolean;
    "20": boolean;
    "20HC": boolean;
    "45": boolean;
    "40": boolean;
    "40HC": boolean;
    "48": boolean;
  }

  const handleSizeChange = (key: keyof SizeCheckboxes) => {
    if (key === "all") {
      const newValue = !sizeCheckboxes.all;
      setSizeCheckboxes({
        all: newValue,
        "20": newValue,
        "20HC": newValue,
        "45": newValue,
        "40": newValue,
        "40HC": newValue,
        "48": newValue,
      });
    } else {
      const updatedCheckboxes: SizeCheckboxes = {
        ...sizeCheckboxes,
        [key]: !sizeCheckboxes[key],
        all: false, // Reset "all" when individual checkbox changes
      };
      if (Object.values(updatedCheckboxes).every((value) => value)) {
        updatedCheckboxes.all = true;
      }
      setSizeCheckboxes(updatedCheckboxes);
    }
  };

  const columnDefs = [
    { headerName: t("container"), field: "container" },
    { headerName: t("size"), field: "kichCo" },
    { headerName: t("ISO size"), field: "kichCoISO" },
    { headerName: t("operator"), field: "hangKhaiThac" },
    { headerName: t("shipName"), field: "tenTau" },
    { headerName: t("importTrip"), field: "chuyenNhap" },
    { headerName: t("exportTrip"), field: "chuyenXuat" },
    { headerName: t("entryDate"), field: "ngayVaoBai" },
    { headerName: t("exitDate"), field: "ngayRaBai" },
    { headerName: t("truckNumber"), field: "soXe" },
    { headerName: t("entryPlan"), field: "phuongAnVao" },
    { headerName: t("entryMethod"), field: "phuongThucVao" },
    { headerName: t("exitPlan"), field: "phuongAnRa" },
    { headerName: t("exitMethod"), field: "phuongThucRa" },
    { headerName: t("direction"), field: "huong" },
    { headerName: t("F/E"), field: "fe" },
    { headerName: t("status"), field: "trangThai" },
    { headerName: t("yardPosition"), field: "viTriBai" },
    { headerName: t("cargoType"), field: "loaiHang" },
    { headerName: t("weight"), field: "trongLuong" },
    { headerName: t("VGM"), field: "vgm" },
    { headerName: t("temperature"), field: "nhietDo" },
    { headerName: t("dangerous"), field: "nguyHiem" },
    { headerName: t("cargo"), field: "hangHoa" },
    { headerName: t("owner"), field: "chuHang" },
    { headerName: t("bookingNumber"), field: "soBooking" },
    { headerName: t("BLNumber"), field: "soBL" },
    { headerName: t("sealNumber"), field: "soNiemChi" },
    { headerName: t("customsWeight"), field: "tlhq" },
    { headerName: t("note"), field: "ghiChu" },
    { headerName: t("domesticForeign"), field: "hangNoiNgoai" },
  ];

  const rowData = [
    {
      container: "SMTK2222221",
      kichCo: "20DC",
      kichCoISO: "22G0",
      hangKhaiThac: "HAC",
      tenTau: "SM TOKYO",
      chuyenNhap: "H1",
      chuyenXuat: "H2",
      ngayVaoBai: "24/11/2023 3:31:29 CH",
      ngayRaBai: "26/11/2024 10:24:50 SA",
      soXe: "",
      phuongAnVao: "NHẬP TÀU",
      phuongThucVao: "TAU-BAI",
      phuongAnRa: "CHUYỂN TÀU",
      phuongThucRa: "BAI-BAI",
      huong: "IMPORT",
      fe: "F",
      trangThai: "DELIVERY",
      viTriBai: "E1-03-02-2",
      loaiHang: "GENERAL",
      trongLuong: 12.0,
      vgm: 1,
      nhietDo: "",
      nguyHiem: "",
      hangHoa: "",
      chuHang: "",
      soBooking: "BG",
      soBL: "1",
      soNiemChi: "HOLD",
      tlhq: "A",
      ghiChu: "",
      hangNoiNgoai: "HÀNG NGOẠI",
    },
    {
      container: "FBLU4203565",
      kichCo: "40OT",
      kichCoISO: "42U1",
      hangKhaiThac: "SML",
      tenTau: "STORAGE",
      chuyenNhap: "CN",
      chuyenXuat: "CX",
      ngayVaoBai: "24/08/2023 4:38:27 CH",
      ngayRaBai: "26/11/2024 10:21:18 SA",
      soXe: "15C16325",
      phuongAnVao: "TRẢ RỖNG",
      phuongThucVao: "BAI-XE",
      phuongAnRa: "CHUYỂN TÀU",
      phuongThucRa: "BAI-BAI",
      huong: "STORAGE EMPTY",
      fe: "E",
      trangThai: "DELIVERY",
      viTriBai: "C2-38-05-2",
      loaiHang: "EMPTY",
      trongLuong: 3.5,
      vgm: 0,
      nhietDo: "",
      nguyHiem: "",
      hangHoa: "",
      chuHang: "",
      soBooking: "",
      soBL: "1",
      soNiemChi: "RELEASE",
      tlhq: "",
      ghiChu: "CO 19 XA, SAN BAN BUI VE SINH QI",
      hangNoiNgoai: "HÀNG NỘI",
    },
    {
      container: "DYLU2109337",
      kichCo: "20DC",
      kichCoISO: "22G0",
      hangKhaiThac: "DYS",
      tenTau: "STORAGE",
      chuyenNhap: "CN",
      chuyenXuat: "CX",
      ngayVaoBai: "23/08/2023 6:57:13 CH",
      ngayRaBai: "26/11/2024 10:19:42 SA",
      soXe: "",
      phuongAnVao: "RÚT HÀNG",
      phuongThucVao: "CONT-OTO",
      phuongAnRa: "CHUYỂN TÀU",
      phuongThucRa: "BAI-BAI",
      huong: "STORAGE EMPTY",
      fe: "E",
      trangThai: "DELIVERY",
      viTriBai: "D4-17-03-1",
      loaiHang: "EMPTY",
      trongLuong: 2.2,
      vgm: 0,
      nhietDo: "",
      nguyHiem: "",
      hangHoa: "",
      chuHang: "",
      soBooking: "",
      soBL: "1",
      soNiemChi: "RELEASE",
      tlhq: "",
      ghiChu: "SAN DAT VSN, TAM THU 150.000, V",
      hangNoiNgoai: "HÀNG NGOẠI",
    },
    {
      container: "SMTK2222221",
      kichCo: "20DC",
      kichCoISO: "22G0",
      hangKhaiThac: "HAC",
      tenTau: "SM TOKYO",
      chuyenNhap: "H1",
      chuyenXuat: "H2",
      ngayVaoBai: "24/11/2023 3:31:29 CH",
      ngayRaBai: "26/11/2024 10:24:50 SA",
      soXe: "",
      phuongAnVao: "NHẬP TÀU",
      phuongThucVao: "TAU-BAI",
      phuongAnRa: "CHUYỂN TÀU",
      phuongThucRa: "BAI-BAI",
      huong: "IMPORT",
      fe: "F",
      trangThai: "DELIVERY",
      viTriBai: "E1-03-02-2",
      loaiHang: "GENERAL",
      trongLuong: 12.0,
      vgm: 1,
      nhietDo: "",
      nguyHiem: "",
      hangHoa: "",
      chuHang: "",
      soBooking: "BG",
      soBL: "1",
      soNiemChi: "HOLD",
      tlhq: "A",
      ghiChu: "",
      hangNoiNgoai: "HÀNG NGOẠI",
    },
    {
      container: "FBLU4203565",
      kichCo: "40OT",
      kichCoISO: "42U1",
      hangKhaiThac: "SML",
      tenTau: "STORAGE",
      chuyenNhap: "CN",
      chuyenXuat: "CX",
      ngayVaoBai: "24/08/2023 4:38:27 CH",
      ngayRaBai: "26/11/2024 10:21:18 SA",
      soXe: "15C16325",
      phuongAnVao: "TRẢ RỖNG",
      phuongThucVao: "BAI-XE",
      phuongAnRa: "CHUYỂN TÀU",
      phuongThucRa: "BAI-BAI",
      huong: "STORAGE EMPTY",
      fe: "E",
      trangThai: "DELIVERY",
      viTriBai: "C2-38-05-2",
      loaiHang: "EMPTY",
      trongLuong: 3.5,
      vgm: 0,
      nhietDo: "",
      nguyHiem: "",
      hangHoa: "",
      chuHang: "",
      soBooking: "",
      soBL: "1",
      soNiemChi: "RELEASE",
      tlhq: "",
      ghiChu: "CO 19 XA, SAN BAN BUI VE SINH QI",
      hangNoiNgoai: "HÀNG NỘI",
    },
    {
      container: "DYLU2109337",
      kichCo: "20DC",
      kichCoISO: "22G0",
      hangKhaiThac: "DYS",
      tenTau: "STORAGE",
      chuyenNhap: "CN",
      chuyenXuat: "CX",
      ngayVaoBai: "23/08/2023 6:57:13 CH",
      ngayRaBai: "26/11/2024 10:19:42 SA",
      soXe: "",
      phuongAnVao: "RÚT HÀNG",
      phuongThucVao: "CONT-OTO",
      phuongAnRa: "CHUYỂN TÀU",
      phuongThucRa: "BAI-BAI",
      huong: "STORAGE EMPTY",
      fe: "E",
      trangThai: "DELIVERY",
      viTriBai: "D4-17-03-1",
      loaiHang: "EMPTY",
      trongLuong: 2.2,
      vgm: 0,
      nhietDo: "",
      nguyHiem: "",
      hangHoa: "",
      chuHang: "",
      soBooking: "",
      soBL: "1",
      soNiemChi: "RELEASE",
      tlhq: "",
      ghiChu: "SAN DAT VSN, TAM THU 150.000, V",
      hangNoiNgoai: "HÀNG NGOẠI",
    },
    {
      container: "SMTK2222221",
      kichCo: "20DC",
      kichCoISO: "22G0",
      hangKhaiThac: "HAC",
      tenTau: "SM TOKYO",
      chuyenNhap: "H1",
      chuyenXuat: "H2",
      ngayVaoBai: "24/11/2023 3:31:29 CH",
      ngayRaBai: "26/11/2024 10:24:50 SA",
      soXe: "",
      phuongAnVao: "NHẬP TÀU",
      phuongThucVao: "TAU-BAI",
      phuongAnRa: "CHUYỂN TÀU",
      phuongThucRa: "BAI-BAI",
      huong: "IMPORT",
      fe: "F",
      trangThai: "DELIVERY",
      viTriBai: "E1-03-02-2",
      loaiHang: "GENERAL",
      trongLuong: 12.0,
      vgm: 1,
      nhietDo: "",
      nguyHiem: "",
      hangHoa: "",
      chuHang: "",
      soBooking: "BG",
      soBL: "1",
      soNiemChi: "HOLD",
      tlhq: "A",
      ghiChu: "",
      hangNoiNgoai: "HÀNG NGOẠI",
    },
    {
      container: "FBLU4203565",
      kichCo: "40OT",
      kichCoISO: "42U1",
      hangKhaiThac: "SML",
      tenTau: "STORAGE",
      chuyenNhap: "CN",
      chuyenXuat: "CX",
      ngayVaoBai: "24/08/2023 4:38:27 CH",
      ngayRaBai: "26/11/2024 10:21:18 SA",
      soXe: "15C16325",
      phuongAnVao: "TRẢ RỖNG",
      phuongThucVao: "BAI-XE",
      phuongAnRa: "CHUYỂN TÀU",
      phuongThucRa: "BAI-BAI",
      huong: "STORAGE EMPTY",
      fe: "E",
      trangThai: "DELIVERY",
      viTriBai: "C2-38-05-2",
      loaiHang: "EMPTY",
      trongLuong: 3.5,
      vgm: 0,
      nhietDo: "",
      nguyHiem: "",
      hangHoa: "",
      chuHang: "",
      soBooking: "",
      soBL: "1",
      soNiemChi: "RELEASE",
      tlhq: "",
      ghiChu: "CO 19 XA, SAN BAN BUI VE SINH QI",
      hangNoiNgoai: "HÀNG NỘI",
    },
    {
      container: "DYLU2109337",
      kichCo: "20DC",
      kichCoISO: "22G0",
      hangKhaiThac: "DYS",
      tenTau: "STORAGE",
      chuyenNhap: "CN",
      chuyenXuat: "CX",
      ngayVaoBai: "23/08/2023 6:57:13 CH",
      ngayRaBai: "26/11/2024 10:19:42 SA",
      soXe: "",
      phuongAnVao: "RÚT HÀNG",
      phuongThucVao: "CONT-OTO",
      phuongAnRa: "CHUYỂN TÀU",
      phuongThucRa: "BAI-BAI",
      huong: "STORAGE EMPTY",
      fe: "E",
      trangThai: "DELIVERY",
      viTriBai: "D4-17-03-1",
      loaiHang: "EMPTY",
      trongLuong: 2.2,
      vgm: 0,
      nhietDo: "",
      nguyHiem: "",
      hangHoa: "",
      chuHang: "",
      soBooking: "",
      soBL: "1",
      soNiemChi: "RELEASE",
      tlhq: "",
      ghiChu: "SAN DAT VSN, TAM THU 150.000, V",
      hangNoiNgoai: "HÀNG NGOẠI",
    },
  ];

  return (
    <LayoutContent
      layoutType={10}
      content1={
        <Row
          style={{ display: "flex", alignItems: "center" }}
          gutter={[12, 12]}
        >
          <Col span={8}>
            <Row gutter={[12, 12]}>
              <Col span={24}>
                <InputShip />
              </Col>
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
                    onClick={() => setSelectedSize("20")}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 7,
                      width: "50%",
                      height: 36,
                      backgroundColor:
                        selectedSize === "20" ? "#5DC9EF" : "#fff",
                      borderTopLeftRadius: 8,
                      borderBottomLeftRadius: 8,
                      display: "flex",
                      fontWeight: 600,
                      justifyContent: "center",
                      border: "1px solid #ccc",
                      alignItems: "center",
                      color: selectedSize === "20" ? "#fff" : "#ccc",
                    }}
                    className=""
                  >
                    {t("shipArrivingPort")}
                  </div>
                  <div
                    onClick={() => setSelectedSize("40")}
                    style={{
                      position: "absolute",
                      top: 0,
                      right: 7,
                      width: "50%",
                      height: 36,
                      border: "1px solid #ccc",
                      backgroundColor:
                        selectedSize === "40" ? "#5DC9EF" : "#fff",
                      borderTopRightRadius: 8,
                      borderBottomRightRadius: 8,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      fontWeight: 600,
                      color: selectedSize === "40" ? "#fff" : "#ccc",
                    }}
                  >
                    {t("shipLeavingPort")}
                  </div>
                </div>
              </Col>
            </Row>
          </Col>

          <Col span={8}>
            <Row gutter={[12, 12]}>
              <Col span={24}>
                <CdatePicker
                  className="full"
                  label={t("fromday")}
                  placeholder={""}
                ></CdatePicker>
              </Col>
              <Col span={24}>
                <CdatePicker
                  className="full"
                  label={t("today")}
                  placeholder={""}
                ></CdatePicker>
              </Col>
            </Row>
          </Col>

          <Col className="gutter-row" span={0.5}>
            <Divider
              type="vertical"
              style={{
                height: 90,
                margin: 0,
                marginRight: 30,
              }}
            />
          </Col>

          <Col style={{ alignSelf: "flex-start" }} span={2}>
            <p style={{ fontWeight: 600, marginBottom: 16 }}>{t("size")}</p>
            <CcheckBox
              className="custom-checkbox"
              checked={sizeCheckboxes.all}
              onChange={() => handleSizeChange("all")}
            >
              {t("all")}
            </CcheckBox>
          </Col>

          <Col span={5}>
            <Row gutter={[12, 4]}>
              <Col span={8}>
                <CcheckBox
                  className="custom-checkbox"
                  checked={sizeCheckboxes["20"]}
                  onChange={() => handleSizeChange("20")}
                >
                  {"20'"}
                </CcheckBox>
              </Col>
              <Col span={8}>
                <CcheckBox
                  className="custom-checkbox"
                  checked={sizeCheckboxes["20HC"]}
                  onChange={() => handleSizeChange("20HC")}
                >
                  {"20'HC"}
                </CcheckBox>
              </Col>
              <Col span={8}>
                <CcheckBox
                  className="custom-checkbox"
                  checked={sizeCheckboxes["45"]}
                  onChange={() => handleSizeChange("45")}
                >
                  {"45'"}
                </CcheckBox>
              </Col>
              <Col span={8}>
                <CcheckBox
                  className="custom-checkbox"
                  checked={sizeCheckboxes["40"]}
                  onChange={() => handleSizeChange("40")}
                >
                  {"40'"}
                </CcheckBox>
              </Col>
              <Col span={8}>
                <CcheckBox
                  className="custom-checkbox"
                  checked={sizeCheckboxes["40HC"]}
                  onChange={() => handleSizeChange("40HC")}
                >
                  {"40'HC"}
                </CcheckBox>
              </Col>
              <Col span={8}>
                <CcheckBox
                  className="custom-checkbox"
                  checked={sizeCheckboxes["48"]}
                  onChange={() => handleSizeChange("48")}
                >
                  {"48'"}
                </CcheckBox>
              </Col>
            </Row>
          </Col>
        </Row>
      }
      content2={
        <Row gutter={[12, 12]}>
          <Col span={24}>
            <Cselect className="full" label={t("operator")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("changeType")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("cargoType")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("status")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("direction")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("F/E")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("loadUnload")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("domesticForeign")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("entryPlan")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("entryMethod")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("exitPlan")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("exitMethod")} />
          </Col>
        </Row>
      }
      content3={
        <>
          {" "}
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={12}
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

export default YardFluctuationReport;
