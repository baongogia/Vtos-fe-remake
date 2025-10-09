/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import React, { useCallback, useEffect, useRef, useState } from "react";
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
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CLFSelect from "@/components/basicUI/CapiSelect/LocalForeignSelect";
import CSolutionSelect from "@/components/basicUI/CapiSelect/SolutionSelect";
import { getDeliveryMethod } from "@/services/ca/api";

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
  const [fullData, setFullData] = useState<SumCont>({});
  const [deliveryMethodOptions, setDeliveryMethodOptions] = useState<
    { label: string; value: string }[]
  >([]);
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

  useEffect(() => {
    const fetchDeliveryMethodOptions = async () => {
      try {
        const res = await getDeliveryMethod();
        const options = (res?.data?.data || []).map((item: any) => ({
          label: item.dMethodName,
          value: item.dMethodCD,
        }));
        setDeliveryMethodOptions(options);
      } catch (error) {
        console.error("Error fetching Delivery Method options:", error);
        setDeliveryMethodOptions([]);
      }
    };
    fetchDeliveryMethodOptions();
  }, []);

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
    { headerName: t("container"), field: "containerNo", editable: false },
    { headerName: t("size"), field: "localSizeType", editable: false },
    { headerName: t("ISO size"), field: "isoSizeType", editable: false },
    { headerName: t("operator"), field: "operationCode", editable: false },
    { headerName: t("shipName"), field: "shipName", editable: false },
    { headerName: t("importTrip"), field: "imVoy", editable: false },
    { headerName: t("exportTrip"), field: "exVoy", editable: false },
    { headerName: t("entryDate"), field: "dateIn", editable: false,
      valueFormatter: (params: any) => {
                const date = dayjs(params.value);
                return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
              },
     },
    { headerName: t("exitDate"), field: "dateOut", editable: false,
      valueFormatter: (params: any) => {
                const date = dayjs(params.value);
                return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
              },
     },
    { headerName: t("truckNumber"), field: "truckNo", editable: false },
    { headerName: t("entryPlan"), field: "cjModeCode", editable: false },
    { headerName: t("entryMethod"), field: "dMethodCode", editable: false },
    { headerName: t("exitPlan"), field: "cjModeOutCode", editable: false },
    { headerName: t("exitMethod"), field: "dMethodOutCode", editable: false },
    { headerName: t("direction"), field: "containerClass", editable: false },
    { headerName: t("F/E"), field: "status", editable: false },
    { headerName: t("status"), field: "cmStatus", editable: false },
    { headerName: t("yardPosition"), field: "yardPosition", editable: false },
    { headerName: t("cargoType"), field: "cargoType", editable: false },
    { headerName: t("weight"), field: "cmdWeight", editable: false },
    { headerName: t("VGM"), field: "vgm", editable: false },
    { headerName: t("temperature"), field: "temperature", editable: false },
    { headerName: t("dangerous"), field: "dgChk", editable: false },  
    { headerName: t("cargo"), field: "cmdCode", editable: false },
    { headerName: t("owner"), field: "cusCode", editable: false },
    { headerName: t("bookingNumber"), field: "bookingNo", editable: false },
    { headerName: t("BLNumber"), field: "blNo", editable: false },
    { headerName: t("sealNumber"), field: "sealNo", editable: false },
    { headerName: t("customsWeight"), field: "thanhLyHaiQuan", editable: false },
    { headerName: t("note"), field: "note", editable: false },
    { headerName: t("domesticForeign"), field: "isLocal", editable: false },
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
              gutter={[12, 12]}
              className="filter_area"
            >
              <Col span={24} className="filter-field">
                <Form.Item name="filterDateRange">
                  <CRangePicker
                    label={[t("fromday"), t("today")]}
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
              <Col span={24} className="filter-field">
                <Form.Item name="shipKey" style={{ margin: 0 }}>
                  <InputShip onSelectShip={handleSelectShip} />
                </Form.Item>
              </Col>
              <Col className="gutter-row filter-field" span={24}>
                <div
                  style={{
                    border: "1px solid #d9d9d9",
                    // padding: "0px 6px",
                    borderRadius: "4px",
                    // display: "flex",
                    // gap: "20px",
                    // alignItems: "center",
                  }}
                >
                  <Form.Item name="isoSizeType" style={{ margin: 0 }}>
                    <Row gutter={[12, 12]}
                      style={{
                        // border: "1px solid #d9d9d9",
                        padding: "6px 12px",
                        // borderRadius: "4px",
                        // display: "flex",
                        // gap: "20px",
                        // alignItems: "center",
                      }}>
                      <Col span={6}>
                        <p style={{ fontWeight: 600 }}>
                          {t("size")}
                        </p>
                      </Col>
                      <Col span={6}>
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
                          checked={sizeCheckboxes["45"]}
                          onChange={() => handleSizeChange("45")}
                        >
                          {"45'"}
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
                          checked={sizeCheckboxes["48"]}
                          onChange={() => handleSizeChange("48")}
                        >
                          {"48'"}
                        </CcheckBox>
                      </Col>
                    </Row>
                  </Form.Item>
                </div>
              </Col>
              <Col span={12} className="filter-field">
                <Form.Item name="operationCode" style={{ margin: 0 }}>
                  <CoperatorSelect className="full" label={t("operator")} isOpr />
                </Form.Item>
              </Col>
              <Col span={12} className="filter-field">
                <Form.Item name="loaiBienDong" style={{ margin: 0 }}>
                  <Cselect
                    className="full"
                    label={t("changeType")}
                    options={[
                      { label: "*", value: null },
                      { label: t("nhapBai"), value: "Nhập bãi" },
                      { label: t("xuatBai"), value: "Xuất bãi" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={12} className="filter-field">
                <Form.Item name="cargoType" style={{ margin: 0 }}>
                  <CcargoTypeSelect className="full" label={t("cargoType")} />
                </Form.Item>
              </Col>
              <Col span={12} className="filter-field">
                <Form.Item name="cmStatus" style={{ margin: 0 }}>
                  <Cselect
                    className="full"
                    label={t("status")}
                    options={[
                      { label: "*", value: null },
                      { label: t("inYard"), value: "In Yard" },
                      { label: t("delivery"), value: "Delivery" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={12} className="filter-field">
                <Form.Item name="containerClass" style={{ margin: 0 }}>
                  <CntrClassSelect className="full" label={t("direction")} />
                </Form.Item>
              </Col>
              <Col span={12} className="filter-field">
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
              <Col span={12} className="filter-field">
                <Form.Item name="dongRut" style={{ margin: 0 }}>
                  <Cselect
                    className="full"
                    label={t("loadUnload")}
                    options={[
                      { label: "*", value: null },
                      { label: t("tinhHang"), value: "Chỉ tính hàng đóng rút" },
                      { label: t("khongTinhHang"), value: "Không tính hàng đóng rút" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={12} className="filter-field">
                <Form.Item name="isLocal" style={{ margin: 0 }}>
                  <CLFSelect className="full" label={t("domesticForeign")} />
                </Form.Item>
              </Col>
              <Col span={12} className="filter-field">
                <Form.Item name="cjModeCode" style={{ margin: 0 }}>
                  <CSolutionSelect className="full" label={t("entryPlan")} />
                </Form.Item>
              </Col>
               <Col span={12} className="filter-field">
                <Form.Item name="cjModeOutCode" style={{ margin: 0 }}>
                  <CSolutionSelect className="full" label={t("exitPlan")} />
                </Form.Item>
              </Col>
              <Col span={12} className="filter-field">
                <Form.Item name="dMethodCode" style={{ margin: 0 }}>
                  <Cselect
                    className="full"
                    label={t("entryMethod")}
                    options={deliveryMethodOptions}
                  />
                </Form.Item>
              </Col>
             
              <Col span={12} className="filter-field">
                <Form.Item name="dMethodOutCode" style={{ margin: 0 }}>
                  <Cselect
                    className="full"
                    label={t("exitMethod")}
                    options={deliveryMethodOptions}
                  />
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
          <div className="yardFluctuationReport_area-ct2">
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              maxRowsVisible={12}
              columnFlex={0}
              gridRef={React.createRef()}
              showSearch={true}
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
          </div>
        }
      />
    </div>
  );
}

export default YardFluctuationReport;
