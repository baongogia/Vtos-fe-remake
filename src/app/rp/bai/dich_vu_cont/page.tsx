/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "./style.scss";
import React, { useCallback, useRef, useState } from "react";
import LayoutContent from "@/components/layoutContent";
import { Button, Card, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import CcheckBox from "@/components/basicUI/CcheckBox";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { getContainerService } from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { showError, showSuccess } from "@/hooks/useNotification";
import ContReport from "@/components/report/ContReport";
import CRangePicker from "@/components/basicUI/CrangePicker";
import dayjs from "dayjs";
import CSolutionSelect from "@/components/basicUI/CapiSelect/SolutionSelect";
import CLFSelect from "@/components/basicUI/CapiSelect/LocalForeignSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";

function ContainerServices() {
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const t = useTranslations("ContainerServices");
  const [rowData, setRowData] = useState<any[]>([]);
  const [fullData, setFullData] = useState<any>({ sumCont: {} });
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

  const fetchData = async (
    fromDate: string,
    toDate: string,
    operationCode?: string,
    isoSizeType?: string[],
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
      setRowData(data);
      setFullData(res.data.sumCont);

      showSuccess(t("fetchSuccess"));
    } catch (error: any) {
      showError(error.message);
    }
  };
  const onFinish = (values: any) => {
    // if (!values.dateRange) {
    //   showWarning(t("pleaseSelectDate"));
    //   return;
    // } else {
    //   // Date
    const fromDate = startDate ? dayjs(startDate).toISOString() : "";
    const toDate = endDate ? dayjs(endDate).toISOString() : "";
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
      fromDate,
      toDate,
      values.operationCode,
      selectedSizes,
      values.isLocal,
      values.cjModeCode,
      values.containerClass,
      selectedPaymentTypes.join(",")
    );
    // }
  };

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  return (
    <div className="containerServices_area">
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
            <Row style={{ display: "flex", alignItems: "center" }} gutter={[12, 12]}>
              <Col span={24}>
                <Form.Item name="filterDateRange" style={{ margin: 0 }}>
                  <CRangePicker
                    label={[t("fromday"), t("today")]}
                    className="input-field"
                    onChange={(dates) => {
                      if (dates && dates[0] && dates[1]) {
                        setStartDate(dates[0]);
                        setEndDate(dates[1]);
                      } else {
                        setStartDate(null);
                        setEndDate(null);
                      }
                    }}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="operationCode" style={{ margin: 0 }}>
                  <CoperatorSelect className="full" label={t("operator")} isOpr></CoperatorSelect>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="isLocal" style={{ margin: 0 }}>
                  <CLFSelect
                    className="full"
                    label={t("domestic/foreign")}
                  ></CLFSelect>
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="cjModeCode" style={{ margin: 0 }}>
                  <CSolutionSelect className="full" label={t("option")}></CSolutionSelect>
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="containerClass" style={{ margin: 0 }}>
                  <CntrClassSelect className="full" label={t("direction")}></CntrClassSelect>
                </Form.Item>
              </Col>

              <Card
                style={{
                  width: "100%",
                  borderWidth: 2,
                  overflowY: "auto",
                  border: "1px solid #d9d9d9",
                  borderRadius: "8px",
                  margin: "0px 6px",
                  padding: "12px",
                }}
              >
                <Form.Item name="isoSizeType" style={{ margin: 0 }}>
                  <Row gutter={[12, 12]}>
                    <Col span={6}>
                      <p style={{ fontWeight: 600, marginBottom: 8 }}>{t("size")}</p>
                    </Col>
                    <Col span={6} style={{ textAlign: "left" }}>
                      <CcheckBox
                        className="custom-checkbox"
                        checked={sizeCheckboxes.all}
                        onChange={() => handleSizeChange("all")}
                      >
                        {t("all")}
                      </CcheckBox>
                    </Col>
                    <Col span={6}>
                          <CcheckBox
                            className="custom-checkbox"
                            checked={sizeCheckboxes["20"]}
                            onChange={() => handleSizeChange("20")}
                          >
                            {"20'"}
                          </CcheckBox>
                        </Col>
                        <Col span={6}>
                          <CcheckBox
                            className="custom-checkbox"
                            checked={sizeCheckboxes["20HC"]}
                            onChange={() => handleSizeChange("20HC")}
                          >
                            {"20'HC"}
                          </CcheckBox>
                        </Col>
                        
                        <Col span={6}>
                          <CcheckBox
                            className="custom-checkbox"
                            checked={sizeCheckboxes["40"]}
                            onChange={() => handleSizeChange("40")}
                          >
                            {"40'"}
                          </CcheckBox>
                        </Col>
                        <Col span={6}>
                          <CcheckBox
                            className="custom-checkbox"
                            checked={sizeCheckboxes["40HC"]}
                            onChange={() => handleSizeChange("40HC")}
                          >
                            {"40'HC"}
                          </CcheckBox>
                        </Col>
                        <Col span={6}>
                          <CcheckBox
                            className="custom-checkbox"
                            checked={sizeCheckboxes["45"]}
                            onChange={() => handleSizeChange("45")}
                          >
                            {"45'"}
                          </CcheckBox>
                        </Col>
                        <Col span={6}>
                          <CcheckBox
                            className="custom-checkbox"
                            checked={sizeCheckboxes["48"]}
                            onChange={() => handleSizeChange("48")}
                          >
                            {"48'"}
                          </CcheckBox>
                        </Col>

                    {/* <Col span={24}>
                      <Row gutter={[12, 12]}>
                        
                      </Row>
                    </Col> */}
                  </Row>
                </Form.Item>
              </Card>


              <Card
                style={{
                  width: "100%",
                  borderWidth: 2,
                  overflowY: "auto",
                  border: "1px solid #d9d9d9",
                  borderRadius: "8px",
                  margin: "0px 6px",
                  padding: "12px",
                }}
              >
                <Col style={{ alignSelf: "flex-start" }} span={24}>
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
              </Card>
              <Col
                style={{ display: "flex", justifyContent: "center" }}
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
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                </Button>
              </Col>
            </Row>
          </Form>
        }
        content2={
          <div className="containerServices_area-ct2" style={{  }}>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              maxRowsVisible={15}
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
              fullData={fullData}
              hiddenItems={["20r", "40r", "45r"]}
            />
          </div>
        }
      />
    </div>
  );
}

export default ContainerServices;
