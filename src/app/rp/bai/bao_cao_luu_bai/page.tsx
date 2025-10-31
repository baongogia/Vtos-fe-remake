/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CDeliveryPortSelect from "@/components/basicUI/CapiSelect/DeliveryPortSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CSolutionMultiSelect from "@/components/basicUI/CapiSelect/SolutionMultiSelect";
import CTransferPortSelect from "@/components/basicUI/CapiSelect/TransferPortSelect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CRangePicker from "@/components/basicUI/CrangePicker";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import ContReport from "@/components/report/ContReport";
import { getYardStorage } from "@/services/rp/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
  Button,
  Checkbox,
  Col,
  Form,
  Radio,
  Row,
  Tooltip,
} from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import dayjs from "dayjs";
import { buildQuicksearchParams } from "@/utils/client/buildQuicksearchParams/buildQuicksearchParams";

interface FormValues {
  fromDate: string;
  toDate: string;
  traLai: string;
  contTinhLuuBai: string;
  shipKey?: string;
  trangThai?: string;
  operationCode?: string;
  cargoType?: string;
  isoSize?: string;
  fe?: string;
  isLocal?: string;
  isTruckBarge?: string;
  transist?: string;
  terminal?: string;
  cjModeCode?: string[];
}

function YardStorageReport() {
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [fullData, setFullData] = useState<any>(null);
  const t = useTranslations("YardStorageReport");
  const mes = useTranslations("HandleNotion");
  const [params, setParams] = useState<string | undefined>(undefined);
  const [quickFilter, setQuickFilter] = useState<any>({});

  const [form] = Form.useForm();
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
    dayjs().startOf("day")
  );
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
    dayjs().endOf("day")
  );

  const fetchDataCus = async (
    fromDate: string,
    toDate: string,
    traLai: string,
    contTinhLuuBai: string,
    shipKey?: string,
    trangThai?: string,
    operationCode?: string,
    cargoType?: string,
    isoSize?: string,
    fe?: string,
    isLocal?: string,
    isTruckBarge?: string,
    transist?: string,
    terminal?: string,
    cjModeCode?: string[],
    params?: string,
  ) => {
    try {
      const searchFilter: any = [];
      const res = await getYardStorage(
        searchFilter,
        fromDate,
        toDate,
        traLai,
        contTinhLuuBai,
        shipKey,
        trangThai,
        operationCode,
        cargoType,
        isoSize,
        fe,
        isLocal,
        isTruckBarge,
        transist,
        terminal,
        cjModeCode,
        params
      );
      const allData = res.data.data;
      setRowData(allData);
      setFullData(res.data.sumCont);
      if (allData.length === 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (error: any) {
      showError(error?.response?.data || String(error));
    }
  };

  const [actionCheckboxes, setActionCheckboxes] = useState({
    traLaiCheck: true,
    contTinhLuuBaiCheck: true,
  });

  const handleSizeChange = (key: "traLaiCheck" | "contTinhLuuBaiCheck") => {
    setActionCheckboxes((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const onChange = (checkedValues: any) => {
    console.log("checked = ", checkedValues);
  };

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip?.shipKey });
  };

  const onFinish = (values: FormValues) => {
    const fromDate = startDate ? dayjs(startDate).toISOString() : "";
    const toDate = endDate ? dayjs(endDate).toISOString() : "";
    const traLai = actionCheckboxes.traLaiCheck === true ? "1" : "0";
    const contTinhLuuBai =
      actionCheckboxes.contTinhLuuBaiCheck === true ? "1" : "0";

    fetchDataCus(
      fromDate,
      toDate,
      traLai,
      contTinhLuuBai,
      values.shipKey,
      values.trangThai,
      values.operationCode,
      values.cargoType,
      values.isoSize,
      values.fe,
      values.isLocal,
      values.isTruckBarge,
      values.transist,
      values.terminal,
      values.cjModeCode,
      params
    );

    // setQuickFilter bây giờ nhận object
    setQuickFilter({
      fromDate,
      toDate,
      traLai,
      contTinhLuuBai,
      shipKey: values.shipKey,
      trangThai: values.trangThai,
      operationCode: values.operationCode,
      cargoType: values.cargoType,
      isoSize: values.isoSize,
      fe: values.fe,
      isLocal: values.isLocal,
      isTruckBarge: values.isTruckBarge,
      transist: values.transist,
      terminal: values.terminal,
      cjModeCode: values.cjModeCode,
    });
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "containerNo", headerName: t("cntrNo"), editable: true },
      { field: "shipCode", headerName: t("shipKey"), editable: true },
      { field: "shipName", headerName: t("shipName"), editable: true },
      { field: "shipYear", headerName: t("shipYear"), editable: true },
      { field: "shipVoy", headerName: t("trip"), editable: true },
      {
        field: "berthDate",
        headerName: t("atb"),
        editable: true,
        type: "date",
      },
      { field: "imVoy", headerName: t("imVoy"), editable: true },
      { field: "exVoy", headerName: t("exVoy"), editable: true },
      { field: "cusCode", headerName: t("owner"), editable: true },
      { field: "operationCode", headerName: t("oprCD"), editable: true },
      { field: "isoSizeType", headerName: t("isoSztp"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      { field: "cmdCode", headerName: t("cargo"), editable: true },
      {
        field: "startDate",
        headerName: t("startDate"),
        editable: true,
        type: "date",
      },
      {
        field: "dateIn",
        headerName: t("cntrInYard"),
        editable: true,
        type: "date",
      },
      {
        field: "dateOut",
        headerName: t("cntrOutYard"),
        editable: true,
        type: "date",
      },
      {
        field: "endDate",
        headerName: t("endDate"),
        editable: true,
        type: "date",
      },
      {
        field: "ngayMienLuu",
        headerName: t("notSaveDate"),
        editable: true,
        type: "date",
      },
      {
        field: "soNgayLuuBai",
        headerName: t("totalStacking"),
        editable: true,
        type: "number",
      },
      {
        field: "soNgayMienLuuBai",
        headerName: t("freeDays"),
        editable: true,
        type: "number",
      },
      {
        field: "soNgayTinhLuuBai",
        headerName: t("stackingDays"),
        editable: true,
        type: "number",
      },
      {
        field: "overStacking",
        headerName: t("overDays"),
        editable: true,
        type: "number",
      },
      { field: "cjModeCode", headerName: t("method"), editable: true },
      { field: "blBooking", headerName: t("bookingNo"), editable: true },
      { field: "cntrClass", headerName: t("class"), editable: true },
    ],
    [t]
  );

  const handleQuicksearch = useCallback(
    (
      searchText: string | "",
      selectedFilterColumns: any[],
      filterValues: string | "",
    ) => {
      if (!searchText && !filterValues) {
        setParams(undefined);
        fetchDataCus(
          quickFilter.fromDate,
          quickFilter.toDate,
          quickFilter.traLai,
          quickFilter.contTinhLuuBai,
          quickFilter.shipKey,
          quickFilter.trangThai,
          quickFilter.operationCode,
          quickFilter.cargoType,
          quickFilter.isoSize,
          quickFilter.fe,
          quickFilter.isLocal,
          quickFilter.isTruckBarge,
          quickFilter.transist,
          quickFilter.terminal,
          quickFilter.cjModeCode,
          undefined
        );
        return;
      }
      const p = buildQuicksearchParams(
        searchText,
        selectedFilterColumns,
        filterValues,
        columnDefs
      );
      setParams(p);
      fetchDataCus(
        quickFilter.fromDate,
        quickFilter.toDate,
        quickFilter.traLai,
        quickFilter.contTinhLuuBai,
        quickFilter.shipKey,
        quickFilter.trangThai,
        quickFilter.operationCode,
        quickFilter.cargoType,
        quickFilter.isoSize,
        quickFilter.fe,
        quickFilter.isLocal,
        quickFilter.isTruckBarge,
        quickFilter.transist,
        quickFilter.terminal,
        quickFilter.cjModeCode,
        p
      );
    },
    // deps thêm filter, columnDefs, fetchDataCus
    [quickFilter, columnDefs]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }
  return (
    <div className="yardStorageReport_area">
      <LayoutContent
        layoutType={5}
        option={{ sizeAdjust: [3, 7] }}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            initialValues={{
              filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
              // traLai: false,
              // contTinhLuuBai: true,
              trangThai: "Stacking",
            }}
          >
            {/* Filter */}
            <Row gutter={[12, 12]}>
              <Col className="gutter-row" span={24}>
                <div
                  style={{
                    width: "100%",
                    border: "1px solid #d9d9d9",
                    padding: "0px 6px",
                    borderRadius: "4px",
                    display: "flex",
                    gap: "20px",
                    alignItems: "center",
                  }}
                >
                  {/* <h4>{t("statusInYard")}</h4> */}
                  <div className="radio-group" >
                    <div className="radio-item" style={{ width: "100%" }}>
                      <Form.Item name="traLai"
                        style={{
                          width: "100%",
                          display: "flex",
                          justifyContent: "center",
                        }}>
                        <CcheckBox
                          className="custom-checkbox"
                          checked={actionCheckboxes.traLaiCheck}
                          onChange={() => handleSizeChange("traLaiCheck")}
                        >
                          {t("return")}
                        </CcheckBox>
                      </Form.Item>
                    </div>
                    <div className="radio-item">
                      <Form.Item
                        name="contTinhLuuBai"
                        style={{
                          width: "100%",
                          display: "flex",
                          justifyContent: "center",
                        }}>
                        <CcheckBox
                          className="custom-checkbox"
                          checked={actionCheckboxes.contTinhLuuBaiCheck}
                          onChange={() =>
                            handleSizeChange("contTinhLuuBaiCheck")
                          }
                        >
                          {t("saveYard")}
                        </CcheckBox>
                      </Form.Item>
                    </div>
                  </div>
                </div>
              </Col>

              <Col className="gutter-row" span={24}>
                <Form.Item name="filterDateRange">
                  <CRangePicker
                    label={[t("fromDate"), t("toDate")]}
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
              <Col className="gutter-row" span={24}>
                <Form.Item name="shipKey">
                  <InputShip onSelectShip={handleSelectShip} allowClear />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={24}>
                <Form.Item style={{ margin: 0 }} name="cjModeCode">
                  <CSolutionMultiSelect
                    label={t("method")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                    isLoLo
                    isNonContSrv={false}
                    mode="multiple"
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
                <Form.Item style={{ margin: 0 }} name="isTruckBarge">
                  <Cselect
                    label={t("transport")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                    options={[
                      {
                        value: "0",
                        label: "*",
                      },
                      {
                        value: "B",
                        label: "Barge",
                      },
                      {
                        value: "T",
                        label: "Truck",
                      },
                    ]}
                    allowClear
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={24}>
                <Form.Item style={{ margin: 0 }} name="terminal">
                  <CDeliveryPortSelect
                    label={t("deliveryPod")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={24}>
                <Form.Item style={{ margin: 0 }} name="operationCode">
                  <CoperatorSelect
                    isOpr
                    label={t("oprCD")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={24}>
                <Form.Item style={{ margin: 0 }} name="isoSize">
                  <Cselect
                    label={t("isoSztp")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                    options={[
                      {
                        value: "20",
                        label: "20",
                      },
                      {
                        value: "40",
                        label: "40",
                      },
                      {
                        value: "45",
                        label: "45",
                      },
                    ]}
                    allowClear
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={24}>
                <Form.Item style={{ margin: 0 }} name="transist">
                  <CTransferPortSelect
                    label={t("cangChuyen")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={24}>
                <Form.Item style={{ margin: 0 }}>
                  <CcargoTypeSelect
                    label={t("cargoType")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                  />
                </Form.Item>
              </Col>
              {/* Check box  */}
              <Col className="gutter-row" span={24}>
                <div className="radio-label">
                  <h4 style={{ width: "20%" }}>{t("statusInYard")}</h4>
                  <Form.Item className="radio-group-label" name="trangThai">
                    <Checkbox.Group
                      style={{ width: "100%", display: "flex" }}
                      className="radio-label-item"
                      options={[
                        { label: "Stacking", value: "Stacking" },
                        { label: "Delivery", value: "Delivery" },
                      ]}
                      onChange={onChange}
                    />
                  </Form.Item>
                </div>
              </Col>
              <Col className="gutter-row" span={24}>
                <div className="radio-label">
                  <h4 style={{ width: "20%" }}>{t("isLocal")}</h4>
                  <Form.Item name="isLocal" className="radio-group-label">
                    <Radio.Group
                      style={{
                        display: "flex",
                        gap: "12px",
                        width: "100%",
                      }}
                      className="radio-label-item"
                    >
                      <Radio value={undefined} style={{ width: "100%" }}>{"*"}</Radio>
                      <Radio value="L" style={{ width: "100%" }}>{t("domestic")}</Radio>
                      <Radio value="F" style={{ width: "100%" }}>{t("foreign")}</Radio>
                    </Radio.Group>
                  </Form.Item>
                </div>
              </Col>

              <Col className="gutter-row" span={24}>
                <div className="radio-label">
                  <h4 style={{ width: "20%" }}>{t("status")}</h4>
                  <Form.Item name="fe" className="radio-group-label">
                    <Radio.Group
                      style={{
                        display: "flex",
                        gap: "12px",
                        width: "100%",
                      }}
                      className="radio-label-item"
                    >
                      <Radio value={undefined} style={{ width: "100%" }}>{"*"}</Radio>
                      <Radio value="F" style={{ width: "100%" }}>F</Radio>
                      <Radio value="E" style={{ width: "100%" }}>E</Radio>
                    </Radio.Group>
                  </Form.Item>
                </div>
              </Col>
              <Col className="gutter-row" span={24}>
                <Form.Item style={{ margin: 0, textAlign: "center" }}>
                  <Button
                    className="btn-query"
                    htmlType="submit"
                    type="default"
                    style={{
                      // width: "100%",
                      height: "34px",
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
                </Form.Item>
              </Col>
            </Row>
          </Form>
        }
        content2={
          <div className="yardStorageReport_ct2">
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              maxRowsVisible={12}
              columnFlex={0}
              gridRef={gridRef}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                // onInput: onFilterTextBoxChanged,
              }}
              onQuicksearch={handleQuicksearch}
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

export default YardStorageReport;
