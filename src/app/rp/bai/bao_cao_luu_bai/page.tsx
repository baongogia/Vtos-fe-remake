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
import { getYardStorage } from "@/services/rp/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
  Button,
  Checkbox,
  Col,
  Form,
  GetProp,
  Radio,
  Row,
  Tooltip,
} from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import { showError } from "@/hooks/useNotification";

interface FormValues {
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
}

function YardStorageReport() {
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [fullData, setFullData] = useState<any>(null);
  const t = useTranslations("YardStorageReport");
  const [form] = Form.useForm();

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
      );
      if (res.data && res.data.data) {
        setRowData(res.data.data);
      } else {
        console.error("🚨 API response is missing data:", res);
      }

      setFullData(res.data.sumCont);
      console.log("fullData", res.data.sumCont);
    } catch (error: any) {
      showError(error.response.data);
    }
  };

  const [actionCheckboxes, setActionCheckboxes] = useState({
    traLaiCheck: false,
    contTinhLuuBaiCheck: false,
  });

  const handleSizeChange = (key: "traLaiCheck" | "contTinhLuuBaiCheck") => {
    setActionCheckboxes((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const onChange: GetProp<typeof Checkbox.Group, "onChange"> = (
    checkedValues
  ) => {
    console.log("checked = ", checkedValues);
  };

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const onFinish = (values: FormValues) => {
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");
    const traLai = actionCheckboxes.traLaiCheck === true ? "1" : "0";
    const contTinhLuuBai = actionCheckboxes.contTinhLuuBaiCheck === true ? "1" : "0";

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
    );
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "containerNo", headerName: t("cntrNo"), editable: true },
      { field: "shipCode", headerName: t("shipKey"), editable: true },
      { field: "shipName", headerName: t("shipName"), editable: true },
      { field: "shipYear", headerName: t("shipYear"), editable: true },
      { field: "shipVoy", headerName: t("trip"), editable: true },
      { field: "berthDate", headerName: t("atb"), editable: true, type: "date" },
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

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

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
    <LayoutContent
      layoutType={9}
      content1={
        <Form
          form={form}
          onFinish={onFinish}
        >
          {/* Filter */}
          <Row gutter={12}>
            <Col className="gutter-row" style={{width: "20%"}}>
              <Form.Item name="shipKey">
                <InputShip onSelectShip={handleSelectShip} />
              </Form.Item>
            </Col>
            <Col className="gutter-row" style={{width: "20%"}}>
              <Form.Item style={{ marginBottom: 12 }}>
                <CRangePicker
                  placeholder={[t("fromDate"), t("toDate")]}
                  className="input-field"
                  onChange={(dates) => {
                    if (dates && dates[0] && dates[1]) {
                      // Lấy giá trị fromDate và toDate dưới dạng ISO string
                      const fromDate = dates[0].toISOString();
                      const toDate = dates[1].toISOString();
                      // Cập nhật lại giá trị form với ngày đã chuyển đổi
                      form.setFieldsValue({
                        fromDate,
                        toDate,
                      });
                    }
                  }}
                  style={{ width: "100%", height: 36 }}
                />
              </Form.Item>
            </Col>
            <Col className="gutter-row" style={{width: "20%"}}>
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
            <Col className="gutter-row" style={{width: "20%"}}>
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
                />
              </Form.Item>
            </Col>
            <Col className="gutter-row" style={{width: "20%"}}>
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
          </Row>

          <Row gutter={[12, 12]}>
            {/* Select */}
            <Col className="gutter-row" span={6}>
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
            <Col className="gutter-row" span={6}>
              <Form.Item style={{ margin: 0 }} name="isoSize">
                <Cselect
                  label={t("isoSztp")}
                  style={{
                    width: "100%",
                    height: "36px",
                  }}
                  options={[
                    {
                      value: null,
                      label: "*",
                    },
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
                />
              </Form.Item>
            </Col>
            <Col className="gutter-row" span={6}>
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
            <Col className="gutter-row" span={6}>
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
            <Col style={{ paddingLeft: 6 }} className="gutter-row" span={6}>
              <div
                style={{
                  width: "100%",
                  border: "1px solid #d9d9d9",
                  padding: "0px 6px",
                  borderRadius: "4px",
                  display: "flex",
                  gap: "20px",
                  alignItems: "center"
                }}
              >
                <h4>{t("statusInYard")}</h4>
                <Form.Item style={{ margin: 0 }} name="trangThai">
                  <Checkbox.Group
                    options={[
                      { label: "Stacking", value: "Stacking" },
                      { label: "Delivery", value: "Delivery" }
                    ]}
                    onChange={onChange}
                  />
                </Form.Item>
              </div>
            </Col>

            <Col className="gutter-row" span={6}>
              <div
                style={{
                  width: "100%",
                  border: "1px solid #d9d9d9",
                  padding: "0px 6px",
                  borderRadius: "4px",
                  display: "flex",
                  gap: "20px",
                  alignItems: "center"
                }}
              >
                <h4>{t("statusInYard")}</h4>
                <div style={{ display: "flex", gap: "12px" }}>
                  <Col span={12}>
                    <Form.Item name="traLai"
                      style={{ width: "max-content" }}
                    >
                      <CcheckBox
                        className="custom-checkbox"
                        checked={actionCheckboxes.traLaiCheck}
                        onChange={() => handleSizeChange("traLaiCheck")}
                      >
                        {t("return")}
                      </CcheckBox>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="contTinhLuuBai"
                      style={{ width: "max-content" }}
                    >
                      <CcheckBox
                        className="custom-checkbox"
                        checked={actionCheckboxes.contTinhLuuBaiCheck}
                        onChange={() => handleSizeChange("contTinhLuuBaiCheck")}
                      >
                        {t("saveYard")}
                      </CcheckBox>
                    </Form.Item>
                  </Col>
                </div>
              </div>
            </Col>

            <Col className="gutter-row" span={6}>
  <div
    style={{
      border: "1px solid #d9d9d9",
      padding: "0px 6px",
      borderRadius: "4px",
      display: "flex",
      gap: "20px",
      alignItems: "center",
    }}
  >
    <h4>{t("isLocal")}</h4>
    <Form.Item name="isLocal" style={{ margin: 0 }}>
      <Radio.Group
        style={{
          display: "flex",
          gap: "12px",
          width: "100%",
        }}
      >
        <Radio value={null}>{"*"}</Radio>
        <Radio value="L">{t("domestic")}</Radio>
        <Radio value="F">{t("foreign")}</Radio>
      </Radio.Group>
    </Form.Item>
  </div>
</Col>

<Col className="gutter-row" span={4}>
  <div
    style={{
      border: "1px solid #d9d9d9",
      padding: "0px 6px",
      borderRadius: "4px",
      display: "flex",
      gap: "20px",
      alignItems: "center",
    }}
  >
    <h4>{t("status")}</h4>
    <Form.Item name="fe" style={{ margin: 0 }}>
      <Radio.Group
        style={{
          display: "flex",
          gap: "12px",
          width: "100%",
        }}
      >
        <Radio value={null}>{"*"}</Radio>
        <Radio value="F">F</Radio>
        <Radio value="E">E</Radio>
      </Radio.Group>
    </Form.Item>
  </div>
</Col>
<Col className="gutter-row" span={2}>
              <Form.Item style={{ margin: 0 }}>
                <Button
                  className="btn-query"
                  htmlType="submit"
                  type="default"
                  style={{
                    padding: "18px",
                    width: "100%",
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
        <>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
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
                onInput: onFilterTextBoxChanged,
              }}
            />
          </div>
        </>
      }
      content3={
        <div
          style={{ display: "flex", flexDirection: "column", gap: "24px" }}
          className=""
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "16px",
            }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
              }}>

              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>20F:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum20f" initialValue={0} noStyle>
                      <span>{fullData?.sum20f ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>20E:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum20e" initialValue={0} noStyle>
                      <span>{fullData?.sum20e ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
              }}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>40F:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum40f" initialValue={0} noStyle>
                      <span>{fullData?.sum40f ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>40E:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum40e" initialValue={0} noStyle>
                      <span>{fullData?.sum40e ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
              }}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>45F:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum45f" initialValue={0} noStyle>
                      <span>{fullData?.sum45f ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>45E:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum45e" initialValue={0} noStyle>
                      <span>{fullData?.sum45e ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
              }}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>{t("totalcont")}:</b></span>
                <span>
                  <b>
                    <Form.Item name="totalContainers" initialValue={0} noStyle>
                      <span>{fullData?.totalContainers ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>{t("totalteu")}:</b></span>
                <span>
                  <b>
                    <Form.Item name="totalTeu" initialValue={0} noStyle>
                      <span>{fullData?.totalTeu ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "2px",
            }}
            className=""
          >
            <div style={{ display: "flex", gap: "12px" }}>
              <span><b>{t("totalweight")}:</b></span>
              <span>
                <b>
                  <Form.Item name="totalWeight" initialValue={0} noStyle>
                    <span>{fullData?.totalWeight ?? 1}</span>
                  </Form.Item>
                </b>
              </span>
            </div>
          </div>
        </div>
      }
    />
  );
}

export default YardStorageReport;
