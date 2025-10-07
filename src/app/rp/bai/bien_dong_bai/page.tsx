/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import React, { useCallback, useRef, useState } from "react";
import "./style.scss";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { getBienDongBai } from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import CRangePicker from "@/components/basicUI/CrangePicker";
import dayjs from "dayjs";
import { SumCont } from "@/model/rp/dtoSumCont";
import ContReport from "@/components/report/ContReport";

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
  const gridRef = useRef<AgGridReact>(null);
    const [rowData, setRowData] = useState<any[]>([]);
    const mes = useTranslations("HandleNotion");
const [fullData, setFullData] = useState<SumCont>({}); // khởi tạo object rỗng ok
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
    dayjs().startOf("day")
  );
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
    dayjs().endOf("day")
  );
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
      
            if (allData.length > 0) {
              setRowData(allData);
              showSuccess(mes("successs"));
            } else {
              setRowData([]);
              showWarning(mes("nofind"));
            }
      
            setFullData(res.data.sumCont);
    } catch (error: any) {
      showError(error.response.message);
    }
  };
  // Handle filter form submission
  const onFinish = (values: any) => {
    const { ...filteredValues } = values;
    const fromDate = startDate ? dayjs(startDate).toISOString() : "";
        const toDate = endDate ? dayjs(endDate).toISOString() : "";

    const requestData = {
      ...filteredValues,
      isoSizeType: selectedSizes,
      fromDate,
      toDate,
    };
    if (!fromDate || !toDate) {
      showWarning(t("pleaseSelectDateRange"));
      return;
    } else {
      fetchData(requestData);
    }
  };
  
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  return (
    <div className="yardFluctuationReport_area">
    <LayoutContent
      layoutType={5}
        option={{ sizeAdjust: [3, 7] }}
      content1={
        <Form 
        form={form} 
        onFinish={onFinish}
        initialValues={{
                      filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
                    }}
        >
          <Row
            style={{ display: "flex", alignItems: "center" }}
            gutter={[12, 12]}
          >
             <Col span={24}>
              <Form.Item name="filterDateRange">
                  <CRangePicker
                    label={[t("fromday"), t("toDate")]}
                    className="input-field"
                    onChange={(dates) => {
                      if (dates && dates[0] && dates[1]) {
                        // Lấy giá trị timeIn và timeOut dưới dạng ISO string
                        setStartDate(dates[0]);
                        setEndDate(dates[1]);
                      } else {
                        setStartDate(null);
                        setEndDate(null);
                      }
                    }}
                    style={{ width: "100%", height: 36 }}
                  />
                </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="shipKey" style={{ margin: 0 }}>
                <InputShip onSelectShip={handleSelectShip} />
              </Form.Item>
            </Col>
            <Col style={{ alignSelf: "flex-start" }} span={24}>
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

            <Col span={24}>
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
                    { label: t("full"), value: "F" },
                    { label: t("empty"), value: "E" },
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
            <Col span={24} style={{ textAlign: "center" }}>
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
          <ContReport
                        fullData={fullData}
                        hiddenItems={["20r", "40r", "45r"]}
                      />
        </>
      }
    />
    </div>
  );
}

export default YardFluctuationReport;
