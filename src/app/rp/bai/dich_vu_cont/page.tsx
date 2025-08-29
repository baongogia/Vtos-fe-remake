/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "./style.scss";
import React, { useCallback, useRef, useState } from "react";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, DatePicker, Divider, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { DatePickerProps } from "antd/lib";
import { RangePickerProps } from "antd/es/date-picker";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { getContainerService } from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import ContReport from "@/components/report/ContReport";
function ContainerServices() {
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const t = useTranslations("ContainerServices");
  const onOk = (
    value: DatePickerProps["value"] | RangePickerProps["value"]
  ) => {
    console.log("onOk: ", value);
  };

  const [sizeCheckboxes, setSizeCheckboxes] = useState({
    all: false,
    "20": false,
    "20HC": false,
    "45": false,
    "40": false,
    "40HC": false,
    "48": false,
  });

  const [httCheckboxes, setHttCheckboxes] = useState({
    all: false,
    payNow: false,
    payLater: false,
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

  // Handle changes for HTTT checkboxes
  interface HttCheckboxes {
    all: boolean;
    payNow: boolean;
    payLater: boolean;
  }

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
        all: false, // Reset "all" when individual checkbox changes
      };
      if (Object.values(updatedCheckboxes).every((value) => value)) {
        updatedCheckboxes.all = true;
      }
      setHttCheckboxes(updatedCheckboxes);
    }
  };

  const columnDefs = [
    { headerName: t("container"), field: "container" },
    { headerName: t("operator"), field: "hangKhaiThac" },
    { headerName: t("size"), field: "kichCo" },
    { headerName: t("ISO size"), field: "kichCoISO" },
    { headerName: t("direction"), field: "huong" },
    { headerName: t("weight"), field: "trongLuong" },
    { headerName: t("cargoType"), field: "loaiHang" },
    { headerName: t("cargo"), field: "hangHoa" },
    { headerName: t("owner"), field: "chuHang" },
    { headerName: t("orderNumber"), field: "soLenh" },
    { headerName: t("plan"), field: "phuongAn" },
    { headerName: t("completionDate"), field: "ngayHoanTat" },
    { headerName: t("modifiedBy"), field: "modifiedBy" },
    { headerName: t("billOfLading"), field: "soVanDon" },
    { headerName: t("bookingNumber"), field: "soBooking" },
    { headerName: t("domesticOrForeign"), field: "hangNoiNgoai" },
    { headerName: t("invoiceNumber"), field: "soHoaDon" },
    { headerName: t("paymentMethod"), field: "httt" },
    { headerName: t("yardPosition"), field: "viTriBai" },
    { headerName: t("sealNumber"), field: "soNiemChi" },
    { headerName: t("sealNumber1"), field: "soNiemChi1" },
    { headerName: t("sealNumber2"), field: "soNiemChi2" },
  ];

  const rowData = [
    {
      container: "TDTU6704433",
      hangKhaiThac: "DHL1",
      kichCo: "40RF",
      kichCoISO: "45R0",
      huong: "IMPORT",
      trongLuong: 4.6,
      loaiHang: "EMPTY REEFER",
      hangHoa: "",
      chuHang: "0100100373",
      soLenh: "2310160003",
      phuongAn: "CUỐC PTI",
      ngayHoanTat: "16/10/2023 3:06:31 CH",
      modifiedBy: "CHIENNV",
      soVanDon: "",
      soBooking: "",
      hangNoiNgoai: "HÀNG NGOẠI",
      soHoaDon: "DR/2023/000089",
      httt: "THU NGAY",
      viTriBai: "",
      soNiemChi: "213217048",
      soNiemChi1: "",
      soNiemChi2: "",
    },
    {
      container: "HMMU2103245",
      hangKhaiThac: "HMM",
      kichCo: "20DC",
      kichCoISO: "22G0",
      huong: "IMPORT",
      trongLuong: 29.25,
      loaiHang: "GENERAL",
      hangHoa: "SOSA",
      chuHang: "0105006947",
      soLenh: "2310040007",
      phuongAn: "KIỂM HÓA",
      ngayHoanTat: "04/10/2023 10:40:29 SA",
      modifiedBy: "ANHNV",
      soVanDon: "HDMUNKGA513464",
      soBooking: "",
      hangNoiNgoai: "HÀNG NGOẠI",
      soHoaDon: "K23THA31",
      httt: "THU NGAY",
      viTriBai: "",
      soNiemChi: "70263",
      soNiemChi1: "T-0004720",
      soNiemChi2: "",
    },
    {
      container: "YMLU5327155",
      hangKhaiThac: "OBS",
      kichCo: "40RF",
      kichCoISO: "45R0",
      huong: "STORAGE EMP",
      trongLuong: 5.0,
      loaiHang: "EMPTY REEFER",
      hangHoa: "",
      chuHang: "0105006947",
      soLenh: "2310160004",
      phuongAn: "CUỐC PTI",
      ngayHoanTat: "16/10/2023 12:39:06 SA",
      modifiedBy: "CHIENNV",
      soVanDon: "",
      soBooking: "",
      hangNoiNgoai: "HÀNG NỘI",
      soHoaDon: "DR/2023/000090",
      httt: "THU NGAY",
      viTriBai: "",
      soNiemChi: "",
      soNiemChi1: "",
      soNiemChi2: "",
    },
    {
      container: "TCNU7579060",
      hangKhaiThac: "YML",
      kichCo: "40HC",
      kichCoISO: "45G0",
      huong: "IMPORT",
      trongLuong: 15.0,
      loaiHang: "GENERAL",
      hangHoa: "TFC",
      chuHang: "0200508975-003",
      soLenh: "2310130001",
      phuongAn: "KIỂM HÓA",
      ngayHoanTat: "13/10/2023 8:23:21 SA",
      modifiedBy: "ANHNV",
      soVanDon: "YMLUZ580049775",
      soBooking: "",
      hangNoiNgoai: "HÀNG NGOẠI",
      soHoaDon: "K23THA43",
      httt: "THU NGAY",
      viTriBai: "",
      soNiemChi: "70263",
      soNiemChi1: "",
      soNiemChi2: "",
    },
    {
      container: "YMLU5327155",
      hangKhaiThac: "OBS",
      kichCo: "40RF",
      kichCoISO: "45R0",
      huong: "STORAGE EMP",
      trongLuong: 5.0,
      loaiHang: "EMPTY REEFER",
      hangHoa: "",
      chuHang: "0105006947",
      soLenh: "2310160004",
      phuongAn: "CUỐC PTI",
      ngayHoanTat: "16/10/2023 12:39:06 SA",
      modifiedBy: "CHIENNV",
      soVanDon: "",
      soBooking: "",
      hangNoiNgoai: "HÀNG NỘI",
      soHoaDon: "DR/2023/000090",
      httt: "THU NGAY",
      viTriBai: "",
      soNiemChi: "",
      soNiemChi1: "",
      soNiemChi2: "",
    },
    {
      container: "TCNU7579060",
      hangKhaiThac: "YML",
      kichCo: "40HC",
      kichCoISO: "45G0",
      huong: "IMPORT",
      trongLuong: 15.0,
      loaiHang: "GENERAL",
      hangHoa: "TFC",
      chuHang: "0200508975-003",
      soLenh: "2310130001",
      phuongAn: "KIỂM HÓA",
      ngayHoanTat: "13/10/2023 8:23:21 SA",
      modifiedBy: "ANHNV",
      soVanDon: "YMLUZ580049775",
      soBooking: "",
      hangNoiNgoai: "HÀNG NGOẠI",
      soHoaDon: "K23THA43",
      httt: "THU NGAY",
      viTriBai: "",
      soNiemChi: "70263",
      soNiemChi1: "",
      soNiemChi2: "",
    },
    {
      container: "YMLU5327155",
      hangKhaiThac: "OBS",
      kichCo: "40RF",
      kichCoISO: "45R0",
      huong: "STORAGE EMP",
      trongLuong: 5.0,
      loaiHang: "EMPTY REEFER",
      hangHoa: "",
      chuHang: "0105006947",
      soLenh: "2310160004",
      phuongAn: "CUỐC PTI",
      ngayHoanTat: "16/10/2023 12:39:06 SA",
      modifiedBy: "CHIENNV",
      soVanDon: "",
      soBooking: "",
      hangNoiNgoai: "HÀNG NỘI",
      soHoaDon: "DR/2023/000090",
      httt: "THU NGAY",
      viTriBai: "",
      soNiemChi: "",
      soNiemChi1: "",
      soNiemChi2: "",
    },
    {
      container: "TCNU7579060",
      hangKhaiThac: "YML",
      kichCo: "40HC",
      kichCoISO: "45G0",
      huong: "IMPORT",
      trongLuong: 15.0,
      loaiHang: "GENERAL",
      hangHoa: "TFC",
      chuHang: "0200508975-003",
      soLenh: "2310130001",
      phuongAn: "KIỂM HÓA",
      ngayHoanTat: "13/10/2023 8:23:21 SA",
      modifiedBy: "ANHNV",
      soVanDon: "YMLUZ580049775",
      soBooking: "",
      hangNoiNgoai: "HÀNG NGOẠI",
      soHoaDon: "K23THA43",
      httt: "THU NGAY",
      viTriBai: "",
      soNiemChi: "70263",
      soNiemChi1: "",
      soNiemChi2: "",
    },
    {
      container: "YMLU5327155",
      hangKhaiThac: "OBS",
      kichCo: "40RF",
      kichCoISO: "45R0",
      huong: "STORAGE EMP",
      trongLuong: 5.0,
      loaiHang: "EMPTY REEFER",
      hangHoa: "",
      chuHang: "0105006947",
      soLenh: "2310160004",
      phuongAn: "CUỐC PTI",
      ngayHoanTat: "16/10/2023 12:39:06 SA",
      modifiedBy: "CHIENNV",
      soVanDon: "",
      soBooking: "",
      hangNoiNgoai: "HÀNG NỘI",
      soHoaDon: "DR/2023/000090",
      httt: "THU NGAY",
      viTriBai: "",
      soNiemChi: "",
      soNiemChi1: "",
      soNiemChi2: "",
    },

    {
      container: "TCNU7579060",
      hangKhaiThac: "YML",
      kichCo: "40HC",
      kichCoISO: "45G0",
      huong: "IMPORT",
      trongLuong: 15.0,
      loaiHang: "GENERAL",
      hangHoa: "TFC",
      chuHang: "0200508975-003",
      soLenh: "2310130001",
      phuongAn: "KIỂM HÓA",
      ngayHoanTat: "13/10/2023 8:23:21 SA",
      modifiedBy: "ANHNV",
      soVanDon: "YMLUZ580049775",
      soBooking: "",
      hangNoiNgoai: "HÀNG NGOẠI",
      soHoaDon: "K23THA43",
      httt: "THU NGAY",
      viTriBai: "",
      soNiemChi: "70263",
      soNiemChi1: "",
      soNiemChi2: "",
    },
    {
      container: "TCNU7579060",
      hangKhaiThac: "YML",
      kichCo: "40HC",
      kichCoISO: "45G0",
      huong: "IMPORT",
      trongLuong: 15.0,
      loaiHang: "GENERAL",
      hangHoa: "TFC",
      chuHang: "0200508975-003",
      soLenh: "2310130001",
      phuongAn: "KIỂM HÓA",
      ngayHoanTat: "13/10/2023 8:23:21 SA",
      modifiedBy: "ANHNV",
      soVanDon: "YMLUZ580049775",
      soBooking: "",
      hangNoiNgoai: "HÀNG NGOẠI",
      soHoaDon: "K23THA43",
      httt: "THU NGAY",
      viTriBai: "",
      soNiemChi: "70263",
      soNiemChi1: "",
      soNiemChi2: "",
    },
  ];
  const fetchData = async (
    fromDate: string,
    toDate: string,
    operationCode?: string,
    isoSizeType?: Array<string>,
    isLocal?: string,
    cjModeCode?: string,
    containerClass?: string,
    paymentType?: string
  ) => {
    try {
      const res = await getContainerService(
        fromDate,
        toDate,
        operationCode,
        isoSizeType,
        isLocal,
        cjModeCode,
        containerClass,
        paymentType
      );
      const data = res.data.data;
      console.log("Data: ", data);
      showSuccess(t("fetchSuccess"));
    } catch (error: any) {
      showError(error.message);
    }
  };
  const onFinish = (values: any) => {
    if (!values.dateRange) {
      showWarning(t("pleaseSelectDate"));
      return;
    } else {
      // Date
      const startDate = values.dateRange[0].toISOString();
      const endDate = values.dateRange[1].toISOString();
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
        values.operationCode,
        selectedSizes,
        values.isLocal,
        values.cjModeCode,
        values.containerClass,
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
      option={{
        hideContent: 3,
      }}
      content1={
        <Form form={form} onFinish={onFinish}>
          <Row style={{ display: "flex", alignItems: "center" }} gutter={12}>
            <Col span={4}>
              <Form.Item name="dateRange" style={{ margin: 0 }}>
                <DatePicker.RangePicker
                  placeholder={[t("startDate"), t("endDate")]}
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

            <Col className="gutter-row" span={0.5}>
              <Divider
                type="vertical"
                style={{
                  height: 100,
                  margin: 0,
                }}
              />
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
                  <Form.Item name="containerClass" style={{ margin: 0 }}>
                    <Cselect className="full" label={t("direction")}></Cselect>
                  </Form.Item>
                </Col>
              </Row>
            </Col>

            <Col className="gutter-row" span={0.5}>
              <Divider
                type="vertical"
                style={{
                  height: 100,
                  margin: 0,
                }}
              />
            </Col>

            <Col style={{ alignSelf: "flex-start" }} span={2}>
              <p style={{ fontWeight: 600, marginBottom: 8 }}>{t("size")}</p>
              <CcheckBox
                className="custom-checkbox"
                checked={sizeCheckboxes.all}
                onChange={() => handleSizeChange("all")}
              >
                {t("all")}
              </CcheckBox>
            </Col>

            <Col style={{ transform: "translateX(-30px)" }} span={5}>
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

            <Col
              style={{ transform: "translateX(-30px)" }}
              className="gutter-row"
              span={0.5}
            >
              <Divider
                type="vertical"
                style={{
                  height: 100,
                  margin: 0,
                }}
              />
            </Col>

            <Col style={{ alignSelf: "flex-start" }} span={5}>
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
        <div style={{ position: "relative", height: "100%" }}>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={12}
            columnFlex={0}
            gridRef={React.createRef()}
            showSearch={true}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: "Tìm kiếm...",
              onInput: onFilterTextBoxChanged,
            }}
          />
          <ContReport
            fullData={{
              totalContainers: 100,
              totalTeu: 100,
              totalWeight: 100,
            }}
            hiddenItems={["20r", "40r", "45r"]}
          />
        </div>
      }
      content3={
        <Row gutter={[12, 12]}>
          <Col span={11}>
            <p style={{ fontWeight: 600 }}>20 F: 1</p>
          </Col>
          <Col span={11}>
            <p style={{ fontWeight: 600 }}>20 E: 0</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>{t("totalContainers")}: 4</p>
          </Col>
          <Col span={11}>
            <p style={{ fontWeight: 600 }}>20 F: 1</p>
          </Col>
          <Col span={11}>
            <p style={{ fontWeight: 600 }}>20 F: 1</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>{t("totalTEU")}: 4</p>
          </Col>
          <Col span={11}>
            <p style={{ fontWeight: 600 }}>20 F: 1</p>
          </Col>
          <Col span={11}>
            <p style={{ fontWeight: 600 }}>20 F: 1</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>{t("totalWeight")}: 4</p>
          </Col>
        </Row>
      }
    />
  );
}

export default ContainerServices;
