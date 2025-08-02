/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "./style.scss";
import CcheckBox from "@/components/basicUI/CcheckBox";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getBaoCaoDongRut } from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, DatePicker, Divider, Row } from "antd";
import { Form } from "antd";
import { RangePickerProps } from "antd/es/date-picker";
import { DatePickerProps } from "antd/lib";
import { useTranslations } from "next-intl";
import React, { useCallback, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

interface Checkboxes {
  allcheck: boolean;
  row: boolean;
  withdraw: boolean;
}

interface SizeCheckboxes {
  all: boolean;
  "20": boolean;
  "20HC": boolean;
  "45": boolean;
  "40": boolean;
  "40HC": boolean;
  "48": boolean;
}

interface HttCheckboxes {
  all: boolean;
  payNow: boolean;
  payLater: boolean;
}

function StuffingUnstuffingReport() {
  const t = useTranslations("StuffingUnstuffingReport");
  const onOk = (
    value: DatePickerProps["value"] | RangePickerProps["value"]
  ) => {
    console.log("onOk: ", value);
  };

  const [sizeCheckboxes, setSizeCheckboxes] = useState<SizeCheckboxes>({
    all: false,
    "20": false,
    "20HC": false,
    "45": false,
    "40": false,
    "40HC": false,
    "48": false,
  });

  const [httCheckboxes, setHttCheckboxes] = useState<HttCheckboxes>({
    all: false,
    payNow: false,
    payLater: false,
  });

  const [Checkboxes, setCheckboxes] = useState<Checkboxes>({
    allcheck: false,
    row: false,
    withdraw: false,
  });

  const handleCheckboxs = (key: keyof Checkboxes) => {
    if (key === "allcheck") {
      const newValue = !Checkboxes.allcheck;
      setCheckboxes({
        allcheck: newValue,
        row: newValue,
        withdraw: newValue,
      });
    } else {
      const updatedCheckboxes: Checkboxes = {
        ...Checkboxes,
        [key]: !Checkboxes[key],
        allcheck: false, // Reset "allcheck" when an individual checkbox changes
      };
      // If all individual checkboxes are selected, set "allcheck" to true
      if (
        Object.values(updatedCheckboxes).every(
          (value, idx) => idx === 0 || value
        )
      ) {
        updatedCheckboxes.allcheck = true;
      }
      setCheckboxes(updatedCheckboxes);
    }
  };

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
        all: false, // Reset "all" when an individual checkbox changes
      };
      // If all individual checkboxes are selected, set "all" to true
      if (
        Object.values(updatedCheckboxes).every(
          (value, idx) => idx === 0 || value
        )
      ) {
        updatedCheckboxes.all = true;
      }
      setSizeCheckboxes(updatedCheckboxes);
    }
  };

  const handleHttChange = (key: keyof HttCheckboxes) => {
    if (key === "all") {
      const newValue = !httCheckboxes.all;
      setHttCheckboxes({
        all: newValue,
        payNow: newValue,
        payLater: newValue,
      });
    } else {
      const updatedCheckboxes: HttCheckboxes = {
        ...httCheckboxes,
        [key]: !httCheckboxes[key],
        all: false, // Reset "all" when an individual checkbox changes
      };
      // If all individual checkboxes are selected, set "all" to true
      if (
        Object.values(updatedCheckboxes).every(
          (value, idx) => idx === 0 || value
        )
      ) {
        updatedCheckboxes.all = true;
      }
      setHttCheckboxes(updatedCheckboxes);
    }
  };
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs = [
    { headerName: t("row"), field: "dong", type: "boolean" },
    { headerName: t("withdraw"), field: "rut", type: "boolean" },
    { headerName: t("container"), field: "container" },
    { headerName: t("operator"), field: "hangKhaiThac" },
    { headerName: t("ISO size"), field: "kichCoISO" },
    { headerName: t("size"), field: "kichCo" },
    { headerName: t("direction"), field: "huong" },
    { headerName: t("shipSchedule"), field: "lichTrinhTau" },
    { headerName: t("fullEmpty"), field: "fe" },
    { headerName: t("weight"), field: "trongLuong" },
    { headerName: t("cargo"), field: "hangHoa" },
    { headerName: t("cargoType"), field: "loaiHang" },
    { headerName: t("owner"), field: "chuHang" },
    { headerName: t("billOfLading"), field: "soVanDon" },
    { headerName: t("bookingNumber"), field: "soBooking" },
    { headerName: t("orderNumber"), field: "soLenh" },
    { headerName: t("plan"), field: "phuongAn" },
    { headerName: t("yardPosition"), field: "viTriTrenBai" },
    { headerName: t("entryDate"), field: "ngayNhapBai" },
    { headerName: t("exitDate"), field: "ngayRaBai" },
    { headerName: t("completionDate"), field: "ngayHoanTat" },
    { headerName: t("domesticForeign"), field: "hangNoiNgoai" },
    { headerName: t("containerCondition"), field: "tinhTrangVo" },
    { headerName: t("dischargePort"), field: "cangDo" },
    { headerName: t("loadingPort"), field: "cangXep" },
    { headerName: t("destinationPort"), field: "cangDich" },
    { headerName: t("note"), field: "ghiChu" },
    { headerName: t("FL1"), field: "fl1" },
    { headerName: t("FL2"), field: "fl2" },
    { headerName: t("FL3"), field: "fl3" },
    { headerName: t("workerTeam"), field: "toDoiCongNhan" },
    { headerName: t("sealNumber"), field: "soNiemChi" },
    { headerName: t("sealNumber1"), field: "soNiemChi1" },
    { headerName: t("sealNumber2"), field: "soNiemChi2" },
    { headerName: t("DTTT"), field: "dttt" },
  ];

  const rowData = [
    {
      dong: true,
      rut: false,
      container: "BEAU2514937",
      hangKhaiThac: "ZIM",
      kichCoISO: "22G0",
      kichCo: "20DC",
      huong: "EXPORT",
      lichTrinhTau: "PEGASUS TERA/2321",
      fe: "F",
      trongLuong: 12.0,
      hangHoa: "HH",
      loaiHang: "GENERAL",
      chuHang: "TNAM",
      soVanDon: "2112",
      soBooking: "2310050002",
      soLenh: "2310050002",
      phuongAn: "ĐÓNG HÀNG",
      viTriTrenBai: "A7-33-03-1",
      ngayNhapBai: "13/11/2023 4:14:16 CH",
      ngayRaBai: "13/11/2023 4:14:16 CH",
      ngayHoanTat: "05/10/2023 1:11:36 CH",
      hangNoiNgoai: "HÀNG NỘI",
      tinhTrangVo: "",
      cangDo: "HKHKG",
      cangXep: "VNHIA",
      cangDich: "HKHKG",
      ghiChu: "",
      fl1: "SA",
      fl2: "",
      fl3: "",
      toDoiCongNhan: "SA",
      soNiemChi: "SA",
      soNiemChi1: "SEL000123",
      soNiemChi2: "",
      dttt: "0200580975-003",
    },
    {
      dong: true,
      rut: false,
      container: "TTNU3724055",
      hangKhaiThac: "HAC",
      kichCoISO: "22G0",
      kichCo: "20DC",
      huong: "EXPORT",
      lichTrinhTau: "PEGASUS TERA/2321",
      fe: "F",
      trongLuong: 31.0,
      hangHoa: "GẠO",
      loaiHang: "GENERAL",
      chuHang: "TNAM",
      soVanDon: "2112",
      soBooking: "2310050001",
      soLenh: "2310050001",
      phuongAn: "ĐÓNG HÀNG",
      viTriTrenBai: "A7-35-03-3",
      ngayNhapBai: "05/10/2023 11:44:58 SA",
      ngayRaBai: "05/10/2023 11:44:58 SA",
      ngayHoanTat: "05/10/2023 11:44:58 SA",
      hangNoiNgoai: "HÀNG NỘI",
      tinhTrangVo: "",
      cangDo: "HKHKG",
      cangXep: "VNHIA",
      cangDich: "HKHKG",
      ghiChu: "",
      fl1: "SEL00021",
      fl2: "",
      fl3: "",
      toDoiCongNhan: "SA",
      soNiemChi: "SEL00021",
      soNiemChi1: "",
      soNiemChi2: "",
      dttt: "0200580975-003",
    },
    {
      dong: true,
      rut: false,
      container: "BMOU1218257",
      hangKhaiThac: "HAC",
      kichCoISO: "22G0",
      kichCo: "20DC",
      huong: "EXPORT",
      lichTrinhTau: "PEGASUS TERA/2321",
      fe: "F",
      trongLuong: 12.0,
      hangHoa: "GẠO",
      loaiHang: "GENERAL",
      chuHang: "TNAM",
      soVanDon: "2112",
      soBooking: "2310050002",
      soLenh: "2310050002",
      phuongAn: "ĐÓNG HÀNG",
      viTriTrenBai: "B5-53-04-1",
      ngayNhapBai: "31/10/2023 12:09:40 CH",
      ngayRaBai: "31/10/2023 12:09:40 CH",
      ngayHoanTat: "31/10/2023 2:47:03 CH",
      hangNoiNgoai: "HÀNG NỘI",
      tinhTrangVo: "",
      cangDo: "HKHKG",
      cangXep: "VNHIA",
      cangDich: "HKHKG",
      ghiChu: "",
      fl1: "12222",
      fl2: "",
      fl3: "",
      toDoiCongNhan: "SA",
      soNiemChi: "12222",
      soNiemChi1: "",
      soNiemChi2: "",
      dttt: "0200580975-003",
    },
    {
      dong: true,
      rut: false,
      container: "BMOU1219340",
      hangKhaiThac: "HAC",
      kichCoISO: "22G0",
      kichCo: "20DC",
      huong: "EXPORT",
      lichTrinhTau: "HAIAN ROSE/017E/0",
      fe: "F",
      trongLuong: 12.0,
      hangHoa: "HH",
      loaiHang: "GENERAL",
      chuHang: "123",
      soVanDon: "2112",
      soBooking: "DH1511001",
      soLenh: "2310050002",
      phuongAn: "ĐÓNG HÀNG",
      viTriTrenBai: "B1-45-02-3",
      ngayNhapBai: "15/11/2023 2:18:23 CH",
      ngayRaBai: "15/11/2023 2:18:23 CH",
      ngayHoanTat: "15/11/2023 2:18:23 CH",
      hangNoiNgoai: "HÀNG NỘI",
      tinhTrangVo: "",
      cangDo: "HKHKG",
      cangXep: "VNHIA",
      cangDich: "HKHKG",
      ghiChu: "GC",
      fl1: "SA",
      fl2: "",
      fl3: "",
      toDoiCongNhan: "SA",
      soNiemChi: "SA",
      soNiemChi1: "SEL00123",
      soNiemChi2: "",
      dttt: "0200580975-003",
    },
    {
      dong: true,
      rut: false,
      container: "BEAU2514937",
      hangKhaiThac: "ZIM",
      kichCoISO: "22G0",
      kichCo: "20DC",
      huong: "EXPORT",
      lichTrinhTau: "PEGASUS TERA/2321",
      fe: "F",
      trongLuong: 12.0,
      hangHoa: "HH",
      loaiHang: "GENERAL",
      chuHang: "TNAM",
      soVanDon: "2112",
      soBooking: "2310050002",
      soLenh: "2310050002",
      phuongAn: "ĐÓNG HÀNG",
      viTriTrenBai: "A7-33-03-1",
      ngayNhapBai: "13/11/2023 4:14:16 CH",
      ngayRaBai: "13/11/2023 4:14:16 CH",
      ngayHoanTat: "05/10/2023 1:11:36 CH",
      hangNoiNgoai: "HÀNG NỘI",
      tinhTrangVo: "",
      cangDo: "HKHKG",
      cangXep: "VNHIA",
      cangDich: "HKHKG",
      ghiChu: "",
      fl1: "SA",
      fl2: "",
      fl3: "",
      toDoiCongNhan: "SA",
      soNiemChi: "SA",
      soNiemChi1: "SEL000123",
      soNiemChi2: "",
      dttt: "0200580975-003",
    },
    {
      dong: true,
      rut: false,
      container: "TTNU3724055",
      hangKhaiThac: "HAC",
      kichCoISO: "22G0",
      kichCo: "20DC",
      huong: "EXPORT",
      lichTrinhTau: "PEGASUS TERA/2321",
      fe: "F",
      trongLuong: 31.0,
      hangHoa: "GẠO",
      loaiHang: "GENERAL",
      chuHang: "TNAM",
      soVanDon: "2112",
      soBooking: "2310050001",
      soLenh: "2310050001",
      phuongAn: "ĐÓNG HÀNG",
      viTriTrenBai: "A7-35-03-3",
      ngayNhapBai: "05/10/2023 11:44:58 SA",
      ngayRaBai: "05/10/2023 11:44:58 SA",
      ngayHoanTat: "05/10/2023 11:44:58 SA",
      hangNoiNgoai: "HÀNG NỘI",
      tinhTrangVo: "",
      cangDo: "HKHKG",
      cangXep: "VNHIA",
      cangDich: "HKHKG",
      ghiChu: "",
      fl1: "SEL00021",
      fl2: "",
      fl3: "",
      toDoiCongNhan: "SA",
      soNiemChi: "SEL00021",
      soNiemChi1: "",
      soNiemChi2: "",
      dttt: "0200580975-003",
    },
    {
      dong: true,
      rut: false,
      container: "BMOU1218257",
      hangKhaiThac: "HAC",
      kichCoISO: "22G0",
      kichCo: "20DC",
      huong: "EXPORT",
      lichTrinhTau: "PEGASUS TERA/2321",
      fe: "F",
      trongLuong: 12.0,
      hangHoa: "GẠO",
      loaiHang: "GENERAL",
      chuHang: "TNAM",
      soVanDon: "2112",
      soBooking: "2310050002",
      soLenh: "2310050002",
      phuongAn: "ĐÓNG HÀNG",
      viTriTrenBai: "B5-53-04-1",
      ngayNhapBai: "31/10/2023 12:09:40 CH",
      ngayRaBai: "31/10/2023 12:09:40 CH",
      ngayHoanTat: "31/10/2023 2:47:03 CH",
      hangNoiNgoai: "HÀNG NỘI",
      tinhTrangVo: "",
      cangDo: "HKHKG",
      cangXep: "VNHIA",
      cangDich: "HKHKG",
      ghiChu: "",
      fl1: "12222",
      fl2: "",
      fl3: "",
      toDoiCongNhan: "SA",
      soNiemChi: "12222",
      soNiemChi1: "",
      soNiemChi2: "",
      dttt: "0200580975-003",
    },
    {
      dong: true,
      rut: false,
      container: "BMOU1219340",
      hangKhaiThac: "HAC",
      kichCoISO: "22G0",
      kichCo: "20DC",
      huong: "EXPORT",
      lichTrinhTau: "HAIAN ROSE/017E/0",
      fe: "F",
      trongLuong: 12.0,
      hangHoa: "HH",
      loaiHang: "GENERAL",
      chuHang: "123",
      soVanDon: "2112",
      soBooking: "DH1511001",
      soLenh: "2310050002",
      phuongAn: "ĐÓNG HÀNG",
      viTriTrenBai: "B1-45-02-3",
      ngayNhapBai: "15/11/2023 2:18:23 CH",
      ngayRaBai: "15/11/2023 2:18:23 CH",
      ngayHoanTat: "15/11/2023 2:18:23 CH",
      hangNoiNgoai: "HÀNG NỘI",
      tinhTrangVo: "",
      cangDo: "HKHKG",
      cangXep: "VNHIA",
      cangDich: "HKHKG",
      ghiChu: "GC",
      fl1: "SA",
      fl2: "",
      fl3: "",
      toDoiCongNhan: "SA",
      soNiemChi: "SA",
      soNiemChi1: "SEL00123",
      soNiemChi2: "",
      dttt: "0200580975-003",
    },
  ];

  const fetchData = async (
    fromDate: string,
    toDate: string,
    selectType?: string,
    operationCode?: string,
    cjModeCode?: string,
    dMethodCode?: string,
    isoSizeType?: Array<string>,
    isLocal?: string,
    paymentType?: string
  ) => {
    try {
      const res = await getBaoCaoDongRut(
        fromDate,
        toDate,
        selectType,
        operationCode,
        cjModeCode,
        dMethodCode,
        isoSizeType,
        isLocal,
        paymentType
      );
      const allData = res.data.data;
      console.log("allData: ", allData);
      showSuccess(t("fetchSuccess"));
    } catch (error: any) {
      showError(error.message);
    }
  };

  const [form] = Form.useForm();
  const onFinish = (values: any) => {
    if (!values.dateRange) {
      showWarning(t("pleaseSelectDateRange"));
      return;
      } else {
        // Date
      const startDate = values.dateRange[0].toISOString();
      const endDate = values.dateRange[1].toISOString();
      // Option
      const selectedTypes = [];
      if (Checkboxes.row) selectedTypes.push("Đóng hàng");
      if (Checkboxes.withdraw) selectedTypes.push("Rút hàng");
      if (selectedTypes.length === 2) {
        selectedTypes.length = 0;
      }
      // Size
      const selectedSizes = Object.keys(sizeCheckboxes).filter(
        (key) => sizeCheckboxes[key as keyof SizeCheckboxes]
      );
      // Payment
      const selectedPaymentTypes = [];
      if (httCheckboxes.payNow) selectedPaymentTypes.push("M");
      if (httCheckboxes.payLater) selectedPaymentTypes.push("C");
      if (selectedPaymentTypes.length === 2) {
        selectedPaymentTypes.length = 0;
      }
      fetchData(
        startDate,
        endDate,
        selectedTypes.join(","),
        values.operationCode,
        values.cjModeCode,
        values.dMethodCode,
        selectedSizes,
        values.domesticForeign,
        selectedPaymentTypes.join(",")
      );
    }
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
        <Form
          form={form}
          onFinish={onFinish}
          layout="vertical"
          style={{ width: "100%" }}
        >
          <Row
            style={{ display: "flex", alignItems: "center" }}
            gutter={[12, 12]}
          >
            <Col span={6}>
              <Row gutter={[12, 12]}>
                <Col span={24}>
                  <Form.Item name="dateRange" style={{ margin: 0 }}>
                    <DatePicker.RangePicker
                      showTime={{ format: "HH:mm" }}
                      format="YYYY-MM-DD HH:mm"
                      placeholder={[t("startDate"), t("endDate")]}
                      onChange={(dateString) => {
                        console.log("Formatted Selected Time: ", dateString);
                      }}
                      onOk={onOk}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
                {/* Check box */}
                <Col span={24}>
                  <Row
                    style={{
                      height: 36,
                      display: "flex",
                      justifyContent: "space-around",
                      alignItems: "center",
                    }}
                    gutter={12}
                  >
                    <CcheckBox
                      className="custom-checkbox"
                      checked={Checkboxes.allcheck}
                      onChange={() => handleCheckboxs("allcheck")}
                    >
                      {t("all")}
                    </CcheckBox>
                    <CcheckBox
                      className="custom-checkbox"
                      checked={Checkboxes.row}
                      onChange={() => handleCheckboxs("row")}
                    >
                      {t("loadCargo")}
                    </CcheckBox>
                    <CcheckBox
                      className="custom-checkbox"
                      checked={Checkboxes.withdraw}
                      onChange={() => handleCheckboxs("withdraw")}
                    >
                      {t("unloadCargo")}
                    </CcheckBox>
                  </Row>
                </Col>
              </Row>
            </Col>

            <Col span={7}>
              <Row gutter={[12, 12]}>
                <Col span={12}>
                  <Form.Item name="operationCode" style={{ margin: 0 }}>
                    <Cselect className="full" label={t("operator")}></Cselect>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="isLocal" style={{ margin: 0 }}>
                    <Cselect
                      className="full"
                      label={t("domestic/foreign")}
                    ></Cselect>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="cjModeCode" style={{ margin: 0 }}>
                    <Cselect className="full" label={t("option")}></Cselect>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="dMethodCode" style={{ margin: 0 }}>
                    <Cselect className="full" label={t("method")}></Cselect>
                  </Form.Item>
                </Col>
              </Row>
            </Col>

            <Col className="gutter-row" span={0.5}>
              <Divider
                type="vertical"
                style={{
                  height: 80,
                  margin: 0,
                }}
              />
            </Col>

            <Col style={{ alignSelf: "flex-start" }} span={1.5}>
              <p style={{ fontWeight: 600, marginBottom: 14 }}>{t("size")}</p>
              <CcheckBox
                className="custom-checkbox"
                checked={sizeCheckboxes.all}
                onChange={() => handleSizeChange("all")}
              >
                {t("all")}
              </CcheckBox>
            </Col>

            <Col style={{ transform: "translateX(20px)" }} span={5}>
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
                <Col style={{ transform: "translateX(20px)" }} span={8}>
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
                <Col style={{ transform: "translateX(20px)" }} span={8}>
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

            <Col className="gutter-row" span={0.5}>
              <Divider
                type="vertical"
                style={{
                  height: 80,
                  margin: 0,
                }}
              />
            </Col>

            <Col
              style={{ alignSelf: "flex-start", transform: "translateX(20px)" }}
              span={4.5}
            >
              <Row gutter={[12, 4]}>
                <Col style={{ marginBottom: 8 }} span={24}>
                  <p style={{ fontWeight: 600 }}>HTTT</p>
                </Col>
                <Col span={8}>
                  <CcheckBox
                    className="custom-checkbox"
                    checked={httCheckboxes.all}
                    onChange={() => handleHttChange("all")}
                  >
                    {t("all")}
                  </CcheckBox>
                </Col>
                <Col span={8}>
                  <CcheckBox
                    className="custom-checkbox"
                    checked={httCheckboxes.payNow}
                    onChange={() => handleHttChange("payNow")}
                  >
                    {t("pay now")}
                  </CcheckBox>
                </Col>
                <Col span={8}>
                  <CcheckBox
                    className="custom-checkbox"
                    checked={httCheckboxes.payLater}
                    onChange={() => handleHttChange("payLater")}
                  >
                    {t("pay later")}
                  </CcheckBox>
                </Col>
              </Row>
            </Col>
            <Col
              style={{ display: "flex", justifyContent: "flex-end" }}
              span={24}
            >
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
                  width: "8%",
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

export default StuffingUnstuffingReport;
