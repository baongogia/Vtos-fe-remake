/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Checkbox, Col, Form, Radio, Row, Tooltip } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CLFSelect from "@/components/basicUI/CapiSelect/LocalForeignSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CYardSelect from "@/components/basicUI/CapiSelect/YardSelect";
import CTransferPortSelect from "@/components/basicUI/CapiSelect/TransferPortSelect";
import CDeliveryPortSelect from "@/components/basicUI/CapiSelect/DeliveryPortSelect";
import CSolutionSelect from "@/components/basicUI/CapiSelect/SolutionSelect";
import CareaMultiSelect from "@/components/basicUI/CapiSelect/AreaMultiSelect";
import CBlockMultiSelect from "@/components/basicUI/CapiSelect/BlockMultiSelect";
import CSizeMultiSelect from "@/components/basicUI/CapiSelect/SizeMultiSelect";
import CcargoTypeMultiSelect from "@/components/basicUI/CapiSelect/CargoTypeMultiSelect";
import { getYardInventoryStatistics } from "@/services/rp/api";
import { toast } from "react-toastify";
import { FilterOperationType } from "@chax-at/prisma-filter-common";

interface FormValues {
  blockArea: string,
  operationCd: string,
  contClass: string,
  shipK: string,
  carType: string,
  contCond: string,
  pod: string,
  portCd: string,
  dateTime: Date,
  storageDay?: number,
  // shipKey?: string,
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
}

function Detail() {
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const t = useTranslations("YardInventoryStatistics_Detail");
  const mes = useTranslations("HandleNotion");
  const [rowData, setRowData] = useState<any[]>([]);
  const [form] = Form.useForm();

  const fetchDataCus = async (
    blockArea: string,
    operationCd: string,
    contClass: string,
    shipK: string,
    carType: string,
    contCond: string,
    pod: string,
    portCd: string,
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
  ) => {
    if (!shipKey) {
      if (!toast.isActive("selectShipFirst")) {
        toast.warning(mes("warning.selectShipFirst"), {
          toastId: "selectShipFirst",
        });
      }
      return;
    }
    try {
      const searchFilter: any = [];
      if (shipKey)
        searchFilter.push({
          key: "shipKey",
          type: "ilike",
          value: shipKey,
        });
      if (storageDay)
        searchFilter.push({
          key: "storageDay",
          type: FilterOperationType.IContains,
          value: storageDay,
        });
      if (block)
        searchFilter.push({
          key: "block",
          type: FilterOperationType.IContains,
          value: block,
        });
      if (area)
        searchFilter.push({
          key: "area",
          type: FilterOperationType.IContains,
          value: area,
        });
      if (transist)
        searchFilter.push({
          key: "transist",
          type: FilterOperationType.IContains,
          value: transist,
        });
      if (terminalCode)
        searchFilter.push({
          key: "terminalCode",
          type: FilterOperationType.IContains,
          value: terminalCode,
        });
      if (isoSizeType)
        searchFilter.push({
          key: "isoSizeType",
          type: FilterOperationType.IContains,
          value: isoSizeType,
        });
      if (cargoType)
        searchFilter.push({
          key: "cargoType",
          type: FilterOperationType.IContains,
          value: cargoType,
        });
      if (containerClass)
        searchFilter.push({
          key: "containerClass",
          type: FilterOperationType.IContains,
          value: containerClass,
        });
      if (operationCode)
        searchFilter.push({
          key: "operationCode",
          type: FilterOperationType.IContains,
          value: operationCode,
        });
      if (fe)
        searchFilter.push({
          key: "fe",
          type: FilterOperationType.IContains,
          value: fe,
        });
      if (cjModeCode)
        searchFilter.push({
          key: "cjModeCode",
          type: FilterOperationType.IContains,
          value: cjModeCode,
        });
      if (isLocal)
        searchFilter.push({
          key: "isLocal",
          type: FilterOperationType.IContains,
          value: isLocal,
        });
      if (contCondition)
        searchFilter.push({
          key: "contCondition",
          type: FilterOperationType.IContains,
          value: contCondition,
        });
      if (portCode)
        searchFilter.push({
          key: "portCode",
          type: FilterOperationType.IContains,
          value: portCode,
        });
      if (fpod)
        searchFilter.push({
          key: "fpod",
          type: FilterOperationType.IContains,
          value: fpod,
        });
      const res = await getYardInventoryStatistics(
        searchFilter,
        blockArea,
        operationCd,
        contClass,
        shipK,
        carType,
        contCond,
        pod,
        portCd,
        dateTime,
      );
      const allData = res.data.data; // Retrieve all data
      setRowData(allData);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };

  const onFinish = (values: FormValues) => {
    const blockArea = form.getFieldValue("blockArea");
    const operationCd = form.getFieldValue("operationCd");
    const contClass = form.getFieldValue("contClass");
    const shipK = form.getFieldValue("shipK");
    const carType = form.getFieldValue("carType");
    const contCond = form.getFieldValue("contCond");
    const pod = form.getFieldValue("pod");
    const portCd = form.getFieldValue("portCd");
    const dateTime = form.getFieldValue("dateTime");
    const shipKey = form.getFieldValue("shipKey");

    fetchDataCus(
      blockArea,
      operationCd,
      contClass,
      shipK,
      carType,
      contCond,
      pod,
      portCd,
      dateTime,
      values.storageDay,
      shipKey,
      values.block,
      values.area,
      values.transist,
      values.terminalCode,
      values.isoSizeType,
      values.cargoType,
      values.containerClass,
      values.operationCode,
      values.fe,
      values.cjModeCode,
      values.isLocal,
      values.contCondition,
      values.portCode,
      values.fpod,
    );
  };

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("cntrNo"), editable: true },
      { field: "oprCD", headerName: t("oprCD"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "sizeIso", headerName: t("sizeIso"), editable: true },
      { field: "imVoy", headerName: t("imVoy"), editable: true },
      { field: "exVoy", headerName: t("exVoy"), editable: true },
      { field: "cntrClass", headerName: t("cntrClass"), editable: true },
      { field: "cntrStatus", headerName: t("cntrStatus"), editable: true },
      { field: "fullEmpty", headerName: t("fullEmpty"), editable: true },
      { field: "solution", headerName: t("solution"), editable: true },
      { field: "yardPosition", headerName: t("yardPosition"), editable: true },
      { field: "loadingPort", headerName: t("loadingPort"), editable: true },
      {
        field: "dischargePort",
        headerName: t("dischargePort"),
        editable: true,
      },
      {
        field: "destinationPort",
        headerName: t("destinationPort"),
        editable: true,
      },
      { field: "imYardDate", headerName: t("imYardDate"), editable: true },
      { field: "exYardDate", headerName: t("exYardDate"), editable: true },
      { field: "inGateDate", headerName: t("inGateDate"), editable: true },
      { field: "outGateDate", headerName: t("outGateDate"), editable: true },
      {
        field: "YardStorageDate",
        headerName: t("YardStorageDate"),
        editable: true,
      },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      { field: "cargo", headerName: t("cargo"), editable: true },
      { field: "weight", headerName: t("weight"), editable: true },
      { field: "vgm", headerName: t("vgm"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "class", headerName: t("class"), editable: true },
      { field: "owner", headerName: t("owner"), editable: true },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      { field: "blNo", headerName: t("blNo"), editable: true },
      { field: "sealNumber", headerName: t("sealNumber"), editable: true },
      { field: "sealNumber1", headerName: t("sealNumber1"), editable: true },
      { field: "sealNumber2", headerName: t("sealNumber2"), editable: true },
      { field: "shellStatus", headerName: t("shellStatus"), editable: true },
      {
        field: "liquidationCustomDutiy",
        headerName: t("liquidationCustomDutiy"),
        editable: true,
      },
      {
        field: "domesticOrForeign",
        headerName: t("domesticOrForeign"),
        editable: true,
      },
      { field: "note", headerName: t("note"), editable: true },
      { field: "transferPort", headerName: t("transferPort"), editable: true },
      { field: "deliveryPort", headerName: t("deliveryPort"), editable: true },
      { field: "commandNo", headerName: t("commandNo"), editable: true },
      { field: "ventilation", headerName: t("ventilation"), editable: true },
      {
        field: "dvtVentilation",
        headerName: t("dvtVentilation"),
        editable: true,
      },
      { field: "internalNote", headerName: t("internalNote"), editable: true },
      {
        field: "manufactureYear",
        headerName: t("manufactureYear"),
        editable: true,
      },
      { field: "unNo", headerName: t("unNo"), editable: true },
      {
        field: "declarationNum",
        headerName: t("declarationNum"),
        editable: true,
      },
    ],
    [t]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  const handleCheckboxChange = (checkedValues: any) => {
    if (checkedValues.includes("all")) {
      setSelectedValues([
        "all",
        "good",
        "normal",
        "minorDamage",
        "severeDamage",
      ]);
    } else {
      setSelectedValues(checkedValues.filter((value: any) => value !== "all"));
    }
  };

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }
  return (
    <div className="yardInventoryStatistics_Detail-area">
      <LayoutContent
        layoutType={4}
        content1={
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                // marginTop: "-30px",
              }}
              className=""
            >
              {/* Select */}
              <Form
                form={form}
                onFinish={onFinish}
              >
                <div style={{ marginBottom: "-1px" }} className="">
                  {/* Select */}
                  <Row
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      height: "auto",
                      gap: "12px",
                    }}
                    gutter={12}
                  >
                    <div style={{ display: "flex", width: "100%", gap: "6px" }}>
                      <div style={{ width: "17.7%" }}>
                        {/* <Col span={4}
                        style={{
                          border: "1px solid #d9d9d9",
                          padding: "5px 12px 12px 12px",
                          height: "80%",
                          borderRadius: "4px",
                          display: "flex",
                          flexDirection: "column",
                          gap: "6px",
                          width: "100%"
                        }}> */}
                        <div
                          style={{
                            border: "1px solid #d9d9d9",
                            padding: "5px 12px 12px 12px",
                            height: "100%",
                            borderRadius: "8px",
                            display: "flex",
                            flexDirection: "column",
                            gap: "6px",
                            width: "100%",
                          }}
                        >
                          {/* <h4>{t("time")}</h4> */}
                          <Form.Item
                            name="time"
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
                                gap: "12px",
                                width: "100%",
                              }}
                            >
                              <Radio.Group
                                style={{
                                  display: "flex",
                                  gap: "12px",
                                  width: "100%",
                                }}
                              >
                                <Radio
                                  value="nowDate"
                                  style={{ width: "100%" }}
                                >
                                  {t("nowDate")}
                                </Radio>
                                <Radio
                                  value="reportDate"
                                  style={{ width: "100%" }}
                                >
                                  {t("reportDate")}
                                </Radio>
                              </Radio.Group>
                              <CdatePicker
                                defaultValue={dayjs()}
                                style={{ width: "100%" }}
                              />
                            </div>
                          </Form.Item>
                        </div>
                        {/* </Col> */}
                      </div>
                      <div
                        style={{
                          width: "82%",
                          display: "flex",
                          gap: "12px",
                          flexDirection: "column",
                          justifyContent: "end",
                        }}
                      >
                        <div style={{ width: "auto", display: "flex" }}>
                          <Col style={{ width: "20%" }}>
                            <Form.Item name="statusSelected">
                              <InputShip />
                            </Form.Item>
                          </Col>
                          <Col style={{ width: "20%" }}>
                            <Form.Item name="size">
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

                          <Col style={{ width: "20%" }}>
                            <Form.Item name="cargoTypeCD">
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
                          <Col style={{ width: "20%" }}>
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
                          <Col style={{ width: "20%" }}>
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
                        </div>
                        <div style={{ width: "auto", display: "flex" }}>
                          <Col style={{ width: "20%" }}>
                            <Form.Item name="yard">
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
                          <Col style={{ width: "20%" }}>
                            <Form.Item name="class">
                              <CntrClassSelect
                                style={{ width: "100%", height: "36px" }}
                                label={t("class")}
                              />
                            </Form.Item>
                          </Col>
                          <Col style={{ width: "20%" }}>
                            <Form.Item name="fe">
                              <CFESelect
                                style={{ width: "100%", height: "36px" }}
                                label={t("fullEmpty")}
                              />
                            </Form.Item>
                          </Col>
                          <Col style={{ width: "20%" }}>
                            <Form.Item name="domesticForeign">
                              <CLFSelect
                                style={{ width: "100%", height: "36px" }}
                                label={`${t("domesticForeign")}`}
                              />
                            </Form.Item>
                          </Col>
                          <Col style={{ width: "20%" }}>
                            <Form.Item name="operator">
                              <CoperatorSelect
                                style={{ width: "100%", height: "36px" }}
                                label={`${t("operator")}`}
                              />
                            </Form.Item>
                          </Col>
                        </div>
                      </div>
                    </div>
                    <div style={{ width: "100%", display: "flex" }}>
                      <Col style={{ width: "18%" }}>
                        <Form.Item name="daysOfYardStorage">
                          <CInputLabel
                            label={t("daysOfYardStorage")}
                            type="number"
                          />
                          {/* >=  */}
                        </Form.Item>
                      </Col>

                      <Col style={{ width: "16.4%" }}>
                        <Form.Item name="solution">
                          <CSolutionSelect
                            style={{ width: "100%", height: "36px" }}
                            label={t("solution")}
                          />
                        </Form.Item>
                      </Col>

                      <Col style={{ width: "16.4%" }}>
                        <Form.Item name="transferPort">
                          <CTransferPortSelect
                            style={{ width: "100%", height: "36px" }}
                            label={`${t("transferPort")}`}
                          />
                        </Form.Item>
                      </Col>
                      <Col style={{ width: "16.4%" }}>
                        <Form.Item name="deliveryPort">
                          <CDeliveryPortSelect
                            style={{ width: "100%", height: "36px" }}
                            label={`${t("transferPort")}`}
                          />
                        </Form.Item>
                      </Col>
                      <Col style={{ width: "16.4%" }}>
                        <Form.Item name="pod">
                          <CPodSelect
                            style={{ width: "100%", height: "36px" }}
                            label={`${t("loadingPort")}`}
                          />
                        </Form.Item>
                      </Col>
                      <Col style={{ width: "16.4%" }}>
                        <Form.Item name="fpod">
                          <CportFpodSelect
                            style={{ width: "100%", height: "36px" }}
                            label={`${t("destinationPort")}`}
                          />
                        </Form.Item>
                      </Col>
                    </div>
                    <Col style={{ width: "34.4%" }}>
                      <div
                        style={{
                          border: "1px solid #d9d9d9",
                          padding: "6px 12px",
                          height: "auto",
                          borderRadius: "4px",
                          display: "flex",
                          flexDirection: "column",
                          gap: "6px",
                          width: "100%",
                        }}
                      >
                        <h4>{t("shellStatus")}</h4>
                        <Form.Item
                          name="time"
                          style={{ display: "flex", gap: "12px" }}
                        >
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "12px",
                            }}
                          >
                            <Checkbox.Group
                              style={{ display: "flex", gap: "12px" }}
                              value={selectedValues}
                              onChange={handleCheckboxChange}
                            >
                              <CcheckBox value="all">{t("all")}</CcheckBox>
                              <CcheckBox value="good">{t("good")}</CcheckBox>
                              <CcheckBox value="normal">
                                {t("normal")}
                              </CcheckBox>
                              <CcheckBox value="minorDamage">
                                {t("minorDamage")}
                              </CcheckBox>
                              <CcheckBox value="severeDamage">
                                {t("severeDamage")}
                              </CcheckBox>
                            </Checkbox.Group>
                          </div>
                        </Form.Item>
                      </div>
                    </Col>
                    <Col
                      span={2}
                      style={{
                        // marginTop: ".16.5px",
                        display: "flex",
                        justifyContent: "flex-end",
                      }}
                    >
                      <Button
                        className="btn-query"
                        type="default"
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
                    </Col>
                  </Row>
                </div>
              </Form>

              {/* Button */}
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <InputSearch placeholder={t("search")} />
              </div>

              {/* Table */}
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                // onCellValueChanged={onCellValueChanged}
                gridRef={gridRef}
                maxRowsVisible={12}
              // columnFlex={1}
              />
            </div>
          </>
        }
        content2={
          <div
            style={{ display: "flex", flexDirection: "column", gap: "24px" }}
            className=""
          >
            <div
              className=""
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>20F: 0</b>
                </span>
                <span>
                  <b>20E: 0</b>
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>40F: 0</b>
                </span>
                <span>
                  <b>40E: 0</b>
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>45F: 0</b>
                </span>
                <span>
                  <b>45E: 0</b>
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  textAlign: "left",
                  gap: "16px",
                }}
              >
                <span>
                  <b>{t("totalcont")}: 0</b>
                </span>
                <span
                  style={{
                    textAlign: "left",
                  }}
                >
                  <b>{t("totalteu")}: </b>0.0000
                </span>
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
              <b> {t("totalweight")}: 0</b>
            </div>
          </div>
        }
      />
    </div>
  );
}

export default Detail;
