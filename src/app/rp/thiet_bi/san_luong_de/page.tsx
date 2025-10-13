/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcargoTypeMultiSelect from "@/components/basicUI/CapiSelect/CargoTypeMultiSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import DeliveryMethodSelect from "@/components/basicUI/CapiSelect/DeliveryMethod";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CRangePicker from "@/components/basicUI/CrangePicker";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import ContReport from "@/components/report/ContReport";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { SumCont } from "@/model/rp/dtoSumCont";
import { getSanLuongDe } from "@/services/rp/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Radio, Row, Tooltip } from "antd";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
dayjs.extend(utc);
import "./index.scss";

interface dtoVesselSchedule {
  shipKey: string;
}

interface Chassis {
  date: Date;
  ship: string;
  F20: string;
  E20: string;
  F40: string;
  E40: string;
  total: string;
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

function ChassisProductivity() {
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("ChassisProductivity");
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [rowData, setRowData] = useState<Chassis[]>([]);
  const [selectedRadioDate, setSelectedRadioDate] = useState("month");
  const [fullData, setFullData] = useState<SumCont>({});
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
  const handleRadioChangeDate = (value: any) => {
    setSelectedRadioDate(value);
  };
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
    dayjs().startOf("day")
  );
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
    dayjs().endOf("day")
  );

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "fdate", headerName: t("date") },
      { field: "shipName", headerName: t("ship") },
      {
        headerName: t("quantity"),
        children: [
          { field: "total20f", headerName: "20F" },
          { field: "total20e", headerName: "20E" },
          { field: "total40f", headerName: "40F" },
          { field: "total40e", headerName: "40E" },
        ],
      },
      { field: "total", headerName: t("total") },
    ],
    [t]
  );

  const handleSelectShip = (selectedShip: dtoVesselSchedule) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const fetchData = async (
    fromDate: string,
    toDate: string,
    isoSizeType?: string[],
    cargoType?: string[],
    jobType?: string,
    fe?: string,
    containerClass?: string,
    operationCode?: string,
    dMethodCode?: string,
    shipKey?: string
  ) => {
    try {
      const res = await getSanLuongDe(
        fromDate,
        toDate,
        isoSizeType,
        cargoType,
        jobType,
        fe,
        containerClass,
        operationCode,
        dMethodCode,
        shipKey
      );
      setRowData(res.data);
      setFullData(res.data.sumCont);

      if (res.data[0].shipName === null) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (e: any) {
      showError(e.response?.data?.message);
    }
  };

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

  const onFinish = (values: any) => {
    let fromDate = "";
    let toDate = "";

    if (selectedRadioDate === "month") {
      // Lấy tháng (1-12) và năm (Dayjs -> number)
      const month = values.month ?? (dayjs().month() + 1); // nếu không chọn mặc định tháng hiện tại
      const yearNum = values.year ? dayjs(values.year).year() : dayjs().year();

      // Tạo Dayjs UTC cho ngày bắt đầu (01 của tháng) và ngày kết thúc (cuối tháng)
      const startOfMonth = dayjs
        .utc(`${yearNum}-${String(month).padStart(2, "0")}-01`)
        .startOf("day");
      const endOfMonth = startOfMonth.endOf("month").endOf("day");

      // Cập nhật state (tuỳ chọn, để UI biết khoảng thời gian hiện tại)
      setStartDate(startOfMonth);
      setEndDate(endOfMonth);

      fromDate = startOfMonth.toISOString();
      toDate = endOfMonth.toISOString();
    } else {
      // Nếu chọn theo ngày (range) dùng giá trị từ state startDate / endDate
      fromDate = startDate ? dayjs(startDate).toISOString() : "";
      toDate = endDate ? dayjs(endDate).toISOString() : "";
    }

    // Gọi API với from/to đã chuẩn hoá
    fetchData(
      fromDate,
      toDate,
      selectedSizes,
      values.cargoType,
      values.jobType,
      values.fe,
      values.containerClass,
      values.operationCode,
      values.dMethodCode,
      form.getFieldValue("shipKey")
    );
  };




  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="chassisProductivity_area">
      <LayoutContent
        layoutType={5}
        option={{ sizeAdjust: [3, 7] }}
        content1={
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Select */}
              <Form
                form={form}
                onFinish={onFinish}
                initialValues={{
                  filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
                  year: dayjs().utc(),
                  month: dayjs().utc().month() + 1,
                }}
              >
                <Row gutter={[12, 12]}>
                  <Col span={24}>
                    <Row gutter={12}>
                      <Col
                        span={24}
                        style={{
                          display: "flex",
                          justifyContent: "center",
                          flexDirection: "column",
                        }}
                      >
                        <Row
                          gutter={12}
                          className="container__rows"
                          style={{
                            height: "36px",
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <Col className="gutter-row" span={12} style={{ display: "flex", justifyContent: "center" }}>
                            <Radio
                              checked={selectedRadioDate === "month"}
                              onChange={() => handleRadioChangeDate("month")}
                            />
                            <label>{t("month")}</label>
                          </Col>

                          <Col className="gutter-row" span={12} style={{ display: "flex", justifyContent: "center" }}>
                            <Radio
                              checked={selectedRadioDate === "day"}
                              onChange={() => handleRadioChangeDate("day")}
                            />
                            <label>{t("date")}</label>
                          </Col>
                        </Row>

                        <Row gutter={12}>
                          {selectedRadioDate === "month" && (
                            <>
                              <Col className="gutter-row" span={12}>
                                <Form.Item name="month" style={{ margin: 0 }}>
                                  <Cselect
                                    label={t("selectMonth")}
                                    style={{ width: "100%", height: "36px" }}
                                    showSearch
                                    options={[
                                      { value: 1, label: t("month1") },
                                      { value: 2, label: t("month2") },
                                      { value: 3, label: t("month3") },
                                      { value: 4, label: t("month4") },
                                      { value: 5, label: t("month5") },
                                      { value: 6, label: t("month6") },
                                      { value: 7, label: t("month7") },
                                      { value: 8, label: t("month8") },
                                      { value: 9, label: t("month9") },
                                      { value: 10, label: t("month10") },
                                      { value: 11, label: t("month11") },
                                      { value: 12, label: t("month12") },
                                    ]}
                                  />
                                </Form.Item>
                              </Col>
                              <Col className="gutter-row" span={12}>
                                <Form.Item name="year" style={{ margin: 0 }}>
                                  <CdatePicker
                                    placeholder="Năm"
                                    label={t("selectYear")}
                                    picker="year"
                                    style={{ width: "100%", height: "36px" }}
                                  />
                                </Form.Item>
                              </Col>
                            </>
                          )}
                          {selectedRadioDate === "day" && (
                            <>
                              <Col span={24}>
                                <Form.Item name="filterDateRange" style={{ margin: 0 }}>
                                  <CRangePicker
                                    placeholder={[t("timeIn"), t("timeOut")]}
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
                                    style={{ width: "100%", height: "36px" }}
                                  />
                                </Form.Item>
                              </Col>


                            </>
                          )}
                        </Row>
                      </Col>
                    </Row>
                  </Col>
                  <Col span={24}>
                    <InputShip onSelectShip={handleSelectShip} />
                  </Col>
                  <Col className="gutter-row filter-field" span={24}>
                    <div
                      style={{
                        border: "1px solid #d9d9d9",
                        borderRadius: "4px",
                      }}
                    >
                      <Form.Item name="isoSizeType" style={{ margin: 0 }}>
                        <Row gutter={[12, 12]}
                          style={{
                            padding: "6px 12px",
                          }}>
                          <Col span={6}>
                            <p style={{ fontWeight: 600 }}>
                              {t("isoSztp")}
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
                  <Col className="gutter-row" span={24}>
                    <Form.Item name="cargoType" style={{ margin: 0 }}>
                      <CcargoTypeMultiSelect
                        label={t("cargoType")}
                        mode="multiple"
                        style={{ height: "36px", width: "100%" }}
                        maxTagCount="responsive" // Đảm bảo số lượng thẻ hiển thị phù hợp
                        maxTagPlaceholder={(omittedValues) => (
                          <Tooltip
                            overlayStyle={{ pointerEvents: "none" }}
                            title={omittedValues
                              .map(({ label }) => label)
                              .join(", ")}
                          >
                            <span>+{omittedValues.length} more</span>
                          </Tooltip>
                        )}
                        allowClear
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={24}>
                    <Form.Item name="jobType" style={{ margin: 0 }}>
                      <Cselect
                        label={t("jobType")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                        options={[
                          { label: "SD", value: "SD" },
                          { label: "DS", value: "DS" },
                          { label: "SL", value: "SL" },
                          { label: "LD", value: "LD" },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={24}>
                    <Form.Item name="fe" style={{ margin: 0 }}>
                      <CFESelect
                        label={t("status")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row col-space" span={24}>
                    <Form.Item name="containerClass" style={{ margin: 0 }}>
                      <CntrClassSelect
                        style={{ width: "100%", height: "36px" }}
                        label={t("direction")}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row col-space" span={24}>
                    <Form.Item name="operationCode" style={{ margin: 0 }}>
                      <CoperatorSelect
                        label={t("oprCD")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                        isOpr
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row col-space" span={24}>
                    <Form.Item name="dMethodCode" style={{ margin: 0 }}>
                      <DeliveryMethodSelect
                        label={t("deliveryMethod")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row col-space" span={24} style={{ textAlign: "center" }}>
                    <Button
                      className="btn-query"
                      type="default"
                      htmlType="submit"
                      style={{
                        padding: "18px",
                        border: "1px solid #EFB008",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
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
            </div>
          </>
        }
        content2={
          <div className="chassisProductivity_ct2">
            <ContReport
              fullData={fullData}
              hiddenItems={["20r", "40r", "45r"]}
            />
            {/* Table */}
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={12}
              columnFlex={1}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
            />
          </div>
        }
      />
    </div>
  );
}

export default ChassisProductivity;
