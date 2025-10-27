/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import "./style.scss";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CRangePicker from "@/components/basicUI/CrangePicker";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import ContReport from "@/components/report/ContReport";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { SumCont } from "@/model/rp/dtoSumCont";
import { getStuffingUnstuffingReport } from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Radio, Row } from "antd";
import { Form } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CLFSelect from "@/components/basicUI/CapiSelect/LocalForeignSelect";
import { getDeliveryMethod, getMethodDelivery } from "@/services/ca/api";

// interface Checkboxes {
//   allcheck: boolean;
//   row: boolean;
//   withdraw: boolean;
// }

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
  const [rowData, setRowData] = useState<any[]>([]);
  const mes = useTranslations("HandleNotion");
  const [fullData, setFullData] = useState<SumCont>({}); // khởi tạo object rỗng ok
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
    dayjs().startOf("day")
  );
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
    dayjs().endOf("day")
  );
  const [deliveryModeOptions, setDeliveryModeOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const [deliveryMethodOptions, setDeliveryMethodOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const [httCheckboxes, setHttCheckboxes] = useState<HttCheckboxes>({
    all: false,
    payNow: false,
    payLater: false,
  });

  const [sizeCheckboxes, setSizeCheckboxes] = useState<SizeCheckboxes>({
    all: false,
    "20": false,
    "20HC": false,
    "45": false,
    "40": false,
    "40HC": false,
    "48": false,
  });


  const fetchData = async (
    fromDate: string,
    toDate: string,
    selectType?: string,
    operationCode?: string,
    cjModeCode?: string,
    dMethodCode?: string,
    isoSizeType?: string[],
    isLocal?: string,
    paymentType?: string
  ) => {
    try {
      const searchFilter: any = [];
      const res = await getStuffingUnstuffingReport(
        searchFilter,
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
      if (allData.length > 0) {
        setRowData(allData);
        showSuccess(mes("successs"));
      } else {
        setRowData([]);
        showWarning(mes("nofind"));
      }

      setFullData(res.data.sumCont);
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ??
        error?.response?.data ??
        error?.message ??
        JSON.stringify(error);
      showError(msg);
    }
  };

  useEffect(() => {
    const fetchDeliveryModeOptions = async () => {
      try {
        const res = await getMethodDelivery();
        const options = (res?.data?.data || []).map((item: any) => ({
          label: item.cjModeName,
          value: item.cjModeCD,
        }));
        console.log("DeliveryMode", res?.data?.data);

        setDeliveryModeOptions(options);
      } catch (error) {
        console.error("Error fetching Delivery Mode options:", error);
        setDeliveryModeOptions([]);
      }
    };
    fetchDeliveryModeOptions();
  }, []);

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

  const onFinish = (values: any) => {
    const fromDate = startDate ? dayjs(startDate).toISOString() : "";
    const toDate = endDate ? dayjs(endDate).toISOString() : "";
    // Option
    const selectedTypes = [];
    // if (Checkboxes.row) selectedTypes.push("Đóng hàng");
    // if (Checkboxes.withdraw) selectedTypes.push("Rút hàng");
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
      fromDate,
      toDate,
      values.selectType,
      values.operationCode,
      values.cjModeCode,
      values.dMethodCode,
      selectedSizes,
      values.domesticForeign,
    );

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
    { headerName: t("row"), field: "stuffChk", type: "boolean", editable: false, },
    { headerName: t("withdraw"), field: "unStuffChk", type: "boolean", editable: false, },
    { headerName: t("container"), field: "containerNo", editable: false, },
    { headerName: t("operator"), field: "operationCode", editable: false, },
    { headerName: t("ISO size"), field: "isoSizeType", editable: false, },
    { headerName: t("size"), field: "localSizeType", editable: false, },
    { headerName: t("direction"), field: "containerClass", editable: false, },
    { headerName: t("shipSchedule"), field: "shipKey", editable: false, },
    { headerName: t("fullEmpty"), field: "status", editable: false, },
    { headerName: t("weight"), field: "cmdWeight", editable: false, },
    { headerName: t("cargo"), field: "cmdCode", editable: false, },
    { headerName: t("cargoType"), field: "cargoType", editable: false, },
    { headerName: t("owner"), field: "shipperName", editable: false, },
    { headerName: t("billOfLading"), field: "blNo", editable: false, },
    { headerName: t("bookingNumber"), field: "bookingNo", editable: false, },
    { headerName: t("orderNumber"), field: "ssOderNo", editable: false, },
    { headerName: t("plan"), field: "cjModeCode", editable: false, },
    { headerName: t("yardPosition"), field: "yardPosition", editable: false, },
    { headerName: t("entryDate"), field: "dateIn", editable: false, },
    { headerName: t("exitDate"), field: "dateOut", editable: false, },
    { headerName: t("completionDate"), field: "fDate", editable: false, },
    { headerName: t("domesticForeign"), field: "isLocal", editable: false, },
    { headerName: t("containerCondition"), field: "contCondition", editable: false, },
    { headerName: t("dischargePort"), field: "pod", editable: false, },
    { headerName: t("loadingPort"), field: "portCode", editable: false, },
    { headerName: t("destinationPort"), field: "fpod", editable: false, },
    { headerName: t("note"), field: "note", editable: false, },
    { headerName: t("FL1"), field: "fl1", editable: false, },
    { headerName: t("FL2"), field: "fl2", editable: false, },
    { headerName: t("FL3"), field: "fl3", editable: false, },
    { headerName: t("workerTeam"), field: "workCode", editable: false, },
    { headerName: t("sealNumber"), field: "sealNo", editable: false, },
    { headerName: t("sealNumber1"), field: "sealNo1", editable: false, },
    { headerName: t("sealNumber2"), field: "sealNo2", editable: false, },
    { headerName: t("DTTT"), field: "cusCode", editable: false, },
  ];


  const [form] = Form.useForm();

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  return (
    <div className="stuffingUnstuffingReport-area">
      <LayoutContent
        layoutType={5}
        option={{ sizeAdjust: [3, 7] }}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            layout="vertical"
            style={{ width: "100%" }}
            initialValues={{
              filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
              selectType: null,
            }}
          >
            <Row gutter={[12, 12]} >
              <Col span={24}>
                <Form.Item name="selectType" style={{ margin: 0 }}>
                  <Radio.Group style={{ display: "flex", gap: 10 }} >
                    <Radio value={null} className="select-item">{t("all")}</Radio>
                    <Radio value={"Đóng hàng"} className="select-item">{t("loadCargo")}</Radio>
                    <Radio value={"Rút hàng"} className="select-item">{t("unloadCargo")}</Radio>
                  </Radio.Group>
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="filterDateRange">
                  <CRangePicker
                    label={[t("startDate"), t("endDate")]}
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
                <Form.Item name="operationCode" style={{ margin: 0, width: "100%" }}>
                  <CoperatorSelect
                    className="full"
                    label={t("operator")}
                    isOpr
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="isLocal" style={{ margin: 0, }}>
                  <CLFSelect className="full" label={t("domestic/foreign")} />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="cjModeCode" style={{ margin: 0 }}>
                  <Cselect
                    className="full"
                    label={t("option")}
                    options={deliveryModeOptions}
                    allowClear
                  >
                  </Cselect>
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="dMethodCode" style={{ margin: 0 }}>
                  <Cselect
                    className="full"
                    label={t("method")}
                    options={deliveryMethodOptions}
                    allowClear
                  ></Cselect>
                </Form.Item>
              </Col>

              <Col span={24}>
                <div
                  style={{
                    border: "1px solid #d9d9d9",
                    borderRadius: "4px",
                  }}
                >
                  <Form.Item name="isoSizeType">
                    <Row gutter={[12, 12]}
                      style={{
                        padding: "6px 12px",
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
                    </Row>
                  </Form.Item>
                </div>
              </Col>

              <Col span={24}>
                <div
                  style={{
                    border: "1px solid #d9d9d9",
                    borderRadius: "4px",
                  }}
                >
                  <Form.Item name="isoSizeType">
                    <Row gutter={[12, 12]}
                      style={{
                        padding: "6px 12px",
                      }}>
                      <Col span={24}>
                        <p style={{ fontWeight: 600 }}>
                          <p style={{ fontWeight: 600 }}>HTTT</p>
                        </p>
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
                  </Form.Item>
                </div>
              </Col>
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
          <div className="stuffingUnstuffingReport_area-ct2">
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

export default StuffingUnstuffingReport;
