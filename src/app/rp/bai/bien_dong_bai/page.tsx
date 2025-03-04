/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import React, { useState } from "react";
import "./style.scss";
import { Button, Col, DatePicker, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
import { getBienDongBai } from "@/services/rp/api";

interface SizeCheckboxes {
  all: boolean;
  "20": boolean;
  "20HC": boolean;
  "45": boolean;
  "40": boolean;
  "40HC": boolean;
  "48": boolean;
}

function YardFluctuationReport() {
  const [form] = Form.useForm();
  const t = useTranslations("YardFluctuationReport");
  // Handle size checkboxes
  const [sizeCheckboxes, setSizeCheckboxes] = useState({
    all: false,
    "20": false,
    "20HC": false,
    "45": false,
    "40": false,
    "40HC": false,
    "48": false,
  });
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const handleSizeChange = (key: keyof SizeCheckboxes) => {
    let updatedSizes = [...selectedSizes];

    if (key === "all") {
      const allSizes = ["20", "20HC", "45", "40", "40HC", "48"];
      updatedSizes = sizeCheckboxes.all ? [] : allSizes;
      setSizeCheckboxes((prev) => ({
        ...prev,
        all: !prev.all,
        ...Object.fromEntries(allSizes.map((size) => [size, !prev.all])),
      }));
    } else {
      if (updatedSizes.includes(key)) {
        updatedSizes = updatedSizes.filter((size) => size !== key);
      } else {
        updatedSizes.push(key);
      }

      setSizeCheckboxes((prev) => ({
        ...prev,
        [key]: !prev[key],
        all: updatedSizes.length === 6,
      }));
    }

    setSelectedSizes(updatedSizes);
  };
  // Ag-Grid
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
  // Handle ship selection
  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };
  // Fetch data
  const fetchData = async (filters: {
    fromDate: string;
    toDate: string;
    shipKey?: string;
    operationCode?: string;
    loaiBienDong?: string;
    cargoType?: string;
    cmStatus?: string;
    containerClass?: string;
    status?: string;
    dongRut?: string;
    isLocal?: string;
    cjModeCode?: string;
    dMethodCode?: string;
    cjModeOutCode?: string;
    dMethodOutCode?: string;
    isoSizeType?: string[];
  }) => {
    try {
      const res = await getBienDongBai(
        filters.fromDate,
        filters.toDate,
        filters.shipKey,
        filters.operationCode,
        filters.loaiBienDong,
        filters.cargoType,
        filters.cmStatus,
        filters.containerClass,
        filters.status,
        filters.dongRut,
        filters.isLocal,
        filters.cjModeCode,
        filters.dMethodCode,
        filters.cjModeOutCode,
        filters.dMethodOutCode,
        filters.isoSizeType
      );
      const allData = res.data.data;
      if (allData.length === 0) {
        toast.warning("No data found");
        return;
      } else {
        toast.success("Data fetched successfully");
      }
    } catch (error: any) {
      toast.error(error.response.message);
    }
  };
  // Handle filter form submission
  const onFinish = (values: any) => {
    const { dateRange, ...filteredValues } = values;
    const fromDate = dateRange ? dateRange[0].toISOString() : null;
    const toDate = dateRange ? dateRange[1].toISOString() : null;

    const requestData = {
      ...filteredValues,
      isoSizeType: selectedSizes,
      fromDate,
      toDate,
    };
    if (!fromDate || !toDate) {
      toast.warning("Please select date range");
      return;
    } else {
      fetchData(requestData);
    }
  };

  return (
    <LayoutContent
      layoutType={10}
      content1={
        <Form form={form} onFinish={onFinish}>
          <Row
            style={{ display: "flex", alignItems: "center" }}
            gutter={[12, 12]}
          >
            <Col span={8}>
              <Form.Item name="shipKey" style={{ margin: 0 }}>
                <InputShip onSelectShip={handleSelectShip} />
              </Form.Item>
            </Col>

            <Col span={7}>
              <Form.Item name="dateRange" style={{ margin: 0 }}>
                <DatePicker.RangePicker
                  showTime={{ format: "HH:mm" }}
                  format="YYYY-MM-DD HH:mm"
                  style={{ width: "100%", height: "36px" }}
                />
              </Form.Item>
            </Col>

            <Col style={{ alignSelf: "flex-start" }} span={2}>
              <Col span={24}>
                <p style={{ fontWeight: 600 }}>{t("size")}</p>
              </Col>
              <Col span={24}>
                <CcheckBox
                  className="custom-checkbox"
                  checked={sizeCheckboxes.all}
                  onChange={() => handleSizeChange("all")}
                >
                  {t("all")}
                </CcheckBox>
              </Col>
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
            <Col span={2}>
              <Button
                className="btn-query"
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
                  width: "100%",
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
          <Row gutter={[12, 12]}>
            <Col span={24}>
              <Form.Item name="operationCode" style={{ margin: 0 }}>
                <Cselect className="full" label={t("operator")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="loaiBienDong" style={{ margin: 0 }}>
                <Cselect className="full" label={t("changeType")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="cargoType" style={{ margin: 0 }}>
                <Cselect className="full" label={t("cargoType")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="cmStatus" style={{ margin: 0 }}>
                <Cselect className="full" label={t("status")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="containerClass" style={{ margin: 0 }}>
                <Cselect className="full" label={t("direction")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="status" style={{ margin: 0 }}>
                <Cselect
                  className="full"
                  label={t("F/E")}
                  allowClear
                  options={[
                    { label: "*", value: "" },
                    { label: "Full", value: "F" },
                    { label: "Empty", value: "E" },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="dongRut" style={{ margin: 0 }}>
                <Cselect className="full" label={t("loadUnload")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="isLocal" style={{ margin: 0 }}>
                <Cselect className="full" label={t("domesticForeign")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="cjModeCode" style={{ margin: 0 }}>
                <Cselect className="full" label={t("entryPlan")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="dMethodCode" style={{ margin: 0 }}>
                <Cselect className="full" label={t("entryMethod")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="cjModeOutCode" style={{ margin: 0 }}>
                <Cselect className="full" label={t("exitPlan")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="dMethodOutCode" style={{ margin: 0 }}>
                <Cselect className="full" label={t("exitMethod")} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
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
