/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CareaMultiSelect from "@/components/basicUI/CapiSelect/AreaMultiSelect";
import CBlockMultiSelect from "@/components/basicUI/CapiSelect/BlockMultiSelect";
import CcargoTypeMultiSelect from "@/components/basicUI/CapiSelect/CargoTypeMultiSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CDeliveryPortSelect from "@/components/basicUI/CapiSelect/DeliveryPortSelect";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CLFSelect from "@/components/basicUI/CapiSelect/LocalForeignSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CSizeMultiSelect from "@/components/basicUI/CapiSelect/SizeMultiSelect";
import CTransferPortSelect from "@/components/basicUI/CapiSelect/TransferPortSelect";
import CYardSelect from "@/components/basicUI/CapiSelect/YardSelect";
// import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import ContReport from "@/components/report/ContReport";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import { getYardInventoryStatisticsDetail } from "@/services/rp/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Checkbox, Col, Form, Radio, Row, Tooltip } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";

interface FormValues {
  dateTime: Date;
  storageDay?: number;
  shipKey?: string;
  block?: string[];
  area?: string[];
  transist?: string;
  terminalCode?: string;
  isoSizeType?: string[];
  cargoType?: string[];
  containerClass?: string;
  operationCode?: string;
  fe?: string;
  cjModeCode?: string;
  isLocal?: string;
  contCondition?: string[];
  portCode?: string;
  fpod?: string;
  receiveDeliveryPort?: string;
}

interface DetailProps {
  filter: FormValues;
  setFilter: (filter: FormValues) => void;
  // onSubmit: number;
  activeTabKey: string;
}

function Detail({ filter, setFilter, activeTabKey }: DetailProps) {
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  // const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const t = useTranslations("YardInventoryStatistics_Detail");
  const mes = useTranslations("HandleNotion");
  const [rowData, setRowData] = useState<any[]>([]);
  const [form] = Form.useForm();
  const [totalForm] = Form.useForm();
  const [fullData, setFullData] = useState<any>({ sumCont: {} });

  const fetchDataCus = async (
    dateTime: Date,
    storageDay?: number,
    shipKey?: string,
    block?: string[],
    area?: string[],
    transist?: string,
    terminalCode?: string,
    isoSizeType?: string[],
    cargoType?: string[],
    containerClass?: string,
    operationCode?: string,
    fe?: string,
    cjModeCode?: string,
    isLocal?: string,
    contCondition?: string[],
    portCode?: string,
    fpod?: string,
    receiveDeliveryPort?: string,
  ) => {
    try {
      const searchFilter: any = [];
      const res = await getYardInventoryStatisticsDetail(
        searchFilter,
        dateTime,
        storageDay,
        shipKey,
        block,
        area,
        transist,
        terminalCode,
        isoSizeType,
        cargoType,
        containerClass,
        operationCode,
        fe,
        cjModeCode,
        isLocal,
        contCondition,
        portCode,
        fpod,
        receiveDeliveryPort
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
      const msg =
        error?.response?.data?.message ??
        error?.response?.data ??
        error?.message ??
        JSON.stringify(error);
      showError(msg);
    }
  };

  const handleSelectShip = useCallback(
    (selectedShip: dtoVesselSchedule | null) => {
      if (selectedShip) {
        form.setFieldsValue({ shipKey: selectedShip.shipKey });
      } else {
        // Clear shipKey when ship is cleared
        form.setFieldsValue({ shipKey: undefined });
      }
    },
    [form]
  );

  const onFinish = (values: FormValues) => {
    const contCondition = Array.isArray(values.contCondition)
      ? values.contCondition
      : form.getFieldValue("contCondition") ?? [];

    const dateTimeFormat = form.getFieldValue("dateTime");
    const dateTime = dateTimeFormat.toISOString();
    const receiveDeliveryPort = values.fpod;

    const newFilter = { ...values, dateTime, contCondition, receiveDeliveryPort, };
    console.log(newFilter);
    if (JSON.stringify(newFilter) !== JSON.stringify(filter)) {
      console.log("🔍 Updating filter:", newFilter);
      setFilter(newFilter);
    } else {
      console.log("🚫 No filter change, skipping update");
    }

    console.log("contConditionForApi", contCondition);


    totalForm.setFieldsValue({
      sum20f: fullData?.sumCont?.sum20f ?? 0,
      sum20e: fullData?.sumCont?.sum20e ?? 0,
      sum40f: fullData?.sumCont?.sum40f ?? 0,
      sum40e: fullData?.sumCont?.sum40e ?? 0,
      sum45f: fullData?.sumCont?.sum45f ?? 0,
      sum45e: fullData?.sumCont?.sum45e ?? 0,
      totalContainers: fullData?.sumCont?.totalContainers ?? 0,
      totalTeu: fullData?.sumCont?.totalTeu ?? 0,
      totalWeight: fullData?.sumCont?.totalWeight ?? 0,
    });

    // fetchDataCus(
    //   dateTime,
    //   storageDay,
    //   shipKey,
    //   block,
    //   area,
    //   transist,
    //   terminalCode,
    //   isoSizeType,
    //   cargoType,
    //   containerClass,
    //   operationCode,
    //   fe,
    //   cjModeCode,
    //   isLocal,
    //   contCondition,
    //   portCode,
    //   fpod,
    //   receiveDeliveryPort,
    // );
  };
  let prevFilter = {};

  useEffect(() => {
    if (
      activeTabKey === "1" &&
      JSON.stringify(filter) !== JSON.stringify(prevFilter)
    ) {
      fetchDataCus(
        filter.dateTime,
        filter.storageDay,
        filter.shipKey,
        filter.block,
        filter.area,
        filter.transist,
        filter.terminalCode,
        filter.isoSizeType,
        filter.cargoType,
        filter.containerClass,
        filter.operationCode,
        filter.fe,
        filter.cjModeCode,
        filter.isLocal,
        filter.contCondition,
        filter.portCode,
        filter.fpod,
        filter.receiveDeliveryPort,
      );
      prevFilter = filter;
    }
  }, [filter, activeTabKey]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "containerNo",
        headerName: t("cntrNo"),
        editable: false,
        cellEditorParams: { maxLength: 11 },
      },
      { field: "operationCode", headerName: t("oprCD"), editable: false },
      { field: "localSizeType", headerName: t("size"), editable: false },
      { field: "isoSizeType", headerName: t("sizeIso"), editable: false },
      { field: "imVoy", headerName: t("imVoy"), editable: false },
      { field: "exVoy", headerName: t("exVoy"), editable: false },
      { field: "containerClass", headerName: t("cntrClass"), editable: false },
      { field: "cmStatus", headerName: t("cntrStatus"), editable: false },
      { field: "status", headerName: t("fullEmpty"), editable: false },
      { field: "cjModeCode", headerName: t("solution"), editable: false },
      { field: "yardPosition", headerName: t("yardPosition"), editable: false },
      { field: "portCode", headerName: t("loadingPort"), editable: false },
      {
        field: "pod",
        headerName: t("dischargePort"),
        editable: false,
      },
      {
        field: "fpod",
        headerName: t("destinationPort"),
        editable: false,
      },
      { field: "dateIn", headerName: t("imYardDate"), editable: false },
      { field: "dateOut", headerName: t("exYardDate"), editable: false },
      { field: "timeIn", headerName: t("inGateDate"), editable: false },
      { field: "timeOut", headerName: t("outGateDate"), editable: false },
      {
        field: "soNgayLuuBai",
        headerName: t("YardStorageDate"),
        editable: false,
      },
      { field: "cargoType", headerName: t("cargoType"), editable: false },
      { field: "cmdCode", headerName: t("cargo"), editable: false },
      { field: "cmdWeight", headerName: t("weight"), editable: false },
      { field: "vgm", headerName: t("vgm"), editable: false },
      { field: "temperature", headerName: t("temperature"), editable: false },
      { field: "class", headerName: t("class"), editable: false },
      { field: "cusCode", headerName: t("owner"), editable: false },
      { field: "bookingNo", headerName: t("bookingNo"), editable: false },
      { field: "blNo", headerName: t("blNo"), editable: false },
      { field: "sealNo", headerName: t("sealNumber"), editable: false },
      { field: "sealNo1", headerName: t("sealNumber1"), editable: false },
      { field: "sealNo2", headerName: t("sealNumber2"), editable: false },
      { field: "contCondition", headerName: t("shellStatus"), editable: false },
      {
        field: "thanhLyHaiQuan",
        headerName: t("liquidationCustomDutiy"),
        editable: false,
      },
      {
        field: "isLocal",
        headerName: t("domesticOrForeign"),
        editable: false,
      },
      { field: "note", headerName: t("note"), editable: false },
      { field: "transist", headerName: t("transferPort"), editable: false },
      { field: "terminalCode", headerName: t("deliveryPort"), editable: false },
      { field: "eirNo", headerName: t("commandNo"), editable: false },
      { field: "vent", headerName: t("ventilation"), editable: false },
      {
        field: "ventUnit",
        headerName: t("dvtVentilation"),
        editable: false,
      },
      { field: "specialWarnMsg", headerName: t("internalNote"), editable: false },
      {
        field: "ageDate",
        headerName: t("manufactureYear"),
        editable: false,
      },
      { field: "unno", headerName: t("unNo"), editable: false },
      {
        field: "soToKhaiHangXuat",
        headerName: t("declarationNum"),
        editable: false,
      },
    ],
    [t]
  );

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
    <div className="yardInventoryStatistics_Detail-area">
      <LayoutContent
        layoutType={4}
        option={{
          hideContent: 2,
        }}
        content1={
          <>
            <div
              style={{
                display: "flex",
                gap: "12px",
              }}
              className=""
            >
              <div
                style={{
                  border: "1px solid #d9d9d9",
                  padding: "5px 12px 12px 12px",
                  height: "100%",
                  borderRadius: "8px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  width: "30%",
                }}
              >
                <Form
                  form={form}
                  onFinish={onFinish}
                  initialValues={{
                    dateTime: dayjs(),
                  }}
                >
                  {/* <div style={{ width: "20%", display: "flex", flexDirection: "column", gap: "12px" }}> */}
                  <Row
                    style={{ display: "flex", justifyContent: "center" }}
                    gutter={[12, 12]}
                  >
                    <Form.Item
                      // name="storageDay"
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                        width: "100%",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          width: "100%",
                        }}
                      >
                        {/* radio được quản lý bởi Form (name="dateMode") */}
                        <Form.Item name="dateMode" initialValue="nowDate" style={{ margin: 0 }}>
                          <Radio.Group
                            style={{
                              display: "flex",
                              width: "100%",
                              justifyContent: "space-around",
                            }}
                          // nếu muốn làm thêm khi chuyển radio thì xử lý ở onChange:
                          // onChange={(e) => { if (e.target.value === 'nowDate') form.setFieldsValue({ dateTime: undefined }) }}
                          >
                            <Radio value="nowDate" style={{ width: "max-content" }}>
                              {t("nowDate")}
                            </Radio>
                            <Radio value="dateTime" style={{ width: "max-content" }}>
                              {t("reportDate")}
                            </Radio>
                          </Radio.Group>
                        </Form.Item>

                        {/* DatePicker sẽ được render lại khi dateMode thay đổi */}
                        <Form.Item shouldUpdate={(prev, curr) => prev.dateMode !== curr.dateMode} style={{ margin: 0 }}>
                          {() => {
                            const mode = form.getFieldValue("dateMode");
                            const disabled = mode === "nowDate";
                            return (
                              <Form.Item name="dateTime" style={{ marginTop: 8 }}>
                                <CdatePicker
                                  allowClear
                                  style={{ width: "100%" }}
                                  showTime
                                  format="DD/MM/YYYY HH:mm:ss"
                                  disabled={disabled}
                                />
                              </Form.Item>
                            );
                          }}
                        </Form.Item>
                      </div>
                    </Form.Item>

                    {/* </div> */}
                    <Col span={12}>
                      <Form.Item name="storageDay">
                        <CInputLabel
                          label={t("daysOfYardStorage")}
                          type="number"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="shipKey">
                        <InputShip onSelectShip={handleSelectShip} allowClear />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item name="cjModeCode">
                        <Cselect
                          className="full"
                          label={t("solution")}
                          options={[
                            { value: null, label: t("all") },
                            { value: "LAYN", label: t("layNguyen") },
                            { value: "NGTH", label: t("nhapGiaoThang") },
                            { value: "HBAI", label: t("haBai") },
                            { value: "XGTH", label: t("xuatGiaoThang") },
                            { value: "CAPR", label: t("capRong") },
                            { value: "TRAR", label: t("traRong") },
                            { value: "CTAU", label: t("chuyenTau") },
                            { value: "LURO", label: t("luuRong") },
                            { value: "NTAU", label: t("nhapTau") },
                            { value: "XTAU", label: t("xuatTau") },
                          ]}
                          allowClear
                        />
                      </Form.Item>
                    </Col>

                    <Col span={24}>
                      <Form.Item name="block">
                        <CBlockMultiSelect
                          label="Block"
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
                    <Col span={24}>
                      <Form.Item name="terminalCode">
                        <CYardSelect
                          label={t("yard")}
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
                        />
                      </Form.Item>
                    </Col>

                    <Col span={24}>
                      <Form.Item name="isoSizeType">
                        <CSizeMultiSelect
                          mode="multiple"
                          label={t("size")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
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
                    <Col span={24}>
                      <Form.Item name="area">
                        <CareaMultiSelect
                          label={t("area")}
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
                    <Col span={24}>
                      <Form.Item name="cargoType">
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
                    <Col span={12}>
                      <Form.Item name="fe">
                        <CFESelect
                          style={{ width: "100%", height: "36px" }}
                          label={t("fullEmpty")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="isLocal">
                        <CLFSelect
                          style={{ width: "100%", height: "36px" }}
                          label={`${t("domesticForeign")}`}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="containerClass">
                        <CntrClassSelect
                          style={{ width: "100%", height: "36px" }}
                          label={t("class")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="operationCode">
                        <CoperatorSelect
                          style={{ width: "100%", height: "36px" }}
                          label={`${t("operator")}`}
                          isOpr
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="transist">
                        <CTransferPortSelect
                          style={{ width: "100%", height: "36px" }}
                          label={`${t("transferPort")}`}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="receiveDeliveryPort">
                        <CDeliveryPortSelect
                          style={{ width: "100%", height: "36px" }}
                          label={`${t("deliveryPort")}`}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={12}>
                      <Form.Item name="portCode">
                        <CPodSelect
                          style={{ width: "100%", height: "36px" }}
                          label={`${t("loadingPort")}`}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="fpod">
                        <CportFpodSelect
                          style={{ width: "100%", height: "36px" }}
                          label={`${t("destinationPort")}`}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <div
                        style={{
                          border: "1px solid #d9d9d9",
                          padding: "6px 12px",
                          height: "auto",
                          display: "flex",
                          flexDirection: "column",
                          width: "100%",
                          borderRadius: "8px",
                        }}
                      >
                        <h4>{t("shellStatus")}</h4>
                        <Form.Item name="contCondition" style={{ display: "flex", gap: "12px", margin: 0 }} initialValue={[]}>
                          <Checkbox.Group
                            style={{ display: "flex", gap: "2px" }}
                            onChange={(checkedValues: string[]) => {
                              const next = checkedValues.includes("all")
                                ? ["all", "good", "normal", "minorDamage", "severeDamage"]
                                : checkedValues.filter((v) => v !== "all");
                              // cập nhật vào form — Form là nguồn truth
                              form.setFieldsValue({ contCondition: next });
                              // optional debug
                              console.log("contCondition ->", next);
                            }}
                          >
                            <div style={{ width: "100%", display: "flex", justifyContent: "space-between" }}>
                              <Checkbox value="all">{t("all")}</Checkbox>
                              <Checkbox value="good">{t("good")}</Checkbox>
                              <Checkbox value="normal">{t("normal")}</Checkbox>
                            </div>
                            <div style={{ width: "100%", display: "flex", gap: "37px" }}>
                              <Checkbox value="minorDamage">{t("minorDamage")}</Checkbox>
                              <Checkbox value="severeDamage">{t("severeDamage")}</Checkbox>
                            </div>
                          </Checkbox.Group>
                        </Form.Item>


                      </div>
                    </Col>

                    <div
                      style={{
                        width: "100%",
                        display: "flex",
                        justifyContent: "center",
                        marginTop: "12px",
                      }}
                    >
                      <Button
                        className="btn-query"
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
                          // width: "100%"
                        }}
                      >
                        <AiOutlineLoading3Quarters size={20} /> {t("query")}
                      </Button>
                    </div>
                  </Row>
                </Form>
              </div>
              {/* Table */}
              <div
                style={{ position: "relative", height: "100%", width: "70%" }}
              >
                <AgGridComponent
                  rowData={rowData}
                  columnDefs={columnDefs}
                  // onCellValueChanged={onCellValueChanged}
                  gridRef={gridRef}
                  maxRowsVisible={15}
                  // columnFlex={1}
                  showSearch={true}
                  inputSearchProps={{
                    id: "filter-text-box",
                    placeholder: mes("search"),
                    onInput: onFilterTextBoxChanged,
                  }}
                />
                <ContReport
                  fullData={fullData}
                  hiddenItems={["20r", "40r", "45r"]}
                />
              </div>
            </div>
          </>
        }
      />
    </div>
  );
}
export default Detail;
