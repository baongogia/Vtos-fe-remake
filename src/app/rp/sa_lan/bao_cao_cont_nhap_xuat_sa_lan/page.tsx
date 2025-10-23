/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import DeliveryMethodSelect from "@/components/basicUI/CapiSelect/DeliveryMethod";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CLFSelect from "@/components/basicUI/CapiSelect/LocalForeignSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CSolutionSelect from "@/components/basicUI/CapiSelect/SolutionSelect";
import Cbutton from "@/components/basicUI/Cbutton";
import CRangePicker from "@/components/basicUI/CrangePicker";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import ContReport from "@/components/report/ContReport";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { gerReportContExImBarge } from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { IoPrint } from "react-icons/io5";
import "./index.scss";
import dayjs from "dayjs";

function BargeImportExportContainerReport() {
  const t = useTranslations("BargeImportExportContainerReport");
  const mes = useTranslations("HandleNotion");
  const [selectedMethod, setSelectedMethod] = useState<"Im" | "Ex">("Im");
  const [rowData, setRowData] = useState<any[]>([]);
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [fullData, setFullData] = useState<any>();

  // Api tra ve thieu hoac sai !?
  const columnDefs = [
    {
      headerName: t("in"),
      field: "",
      editable: false,
      checkboxSelection: true,
      filter: false,
      width: 100,
      align: "center",
      // cellEditor: "agCheckboxCellEditor",
    },
    { headerName: t("containerNumber"), field: "containerNo" },
    { headerName: t("operator"), field: "operationCode" },
    { headerName: t("size"), field: "localSizeType" },
    { headerName: t("isoSize"), field: "isoSizeType" },
    { headerName: t("fe"), field: "fe" },
    { headerName: t("vesselName"), field: "shipName" },
    {
      headerName: t("issueDate"), field: "berthDate",
      valueFormatter: (params: any) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
      },
    },
    { headerName: t("importVoyage"), field: "imVoy" },
    { headerName: t("exportVoyage"), field: "exVoy" },
    { headerName: t("cargoType"), field: "cargoType" },
    { headerName: t("cargo"), field: "cargo" },
    { headerName: t("temperature"), field: "temperature" },
    { headerName: t("sealNumber"), field: "sealNo" },
    { headerName: t("domesticForeign"), field: "isLocal" },
    { headerName: t("status"), field: "cmStatus" },
    { headerName: t("yardLocation"), field: "yardPosition" },
    { headerName: t("berthPosition"), field: "cXTier" },
    {
      headerName: t("entryDate"),
      field: "dateIn",
    },
    {
      headerName: t("exitDate"),
      field: "dateOut",
    },
    { headerName: t("equipment"), field: "cMaLoaiPT1" },
    { headerName: t("plan"), field: "cjModeOutCD" },
    { headerName: t("ptGn"), field: "dMethodOutCD" },
    { headerName: t("bookingNumber"), field: "bookingNo" },
    { headerName: t("billOfLading"), field: "blNo" },
    { headerName: t("customer"), field: "customer" },
    { headerName: t("customStatus"), field: "thanhLyHaiQuan" },
    { headerName: t("note"), field: "note" },
    { headerName: t("transferPort"), field: "transitName" },
    { headerName: t("receivingPort"), field: "terminalCD" },
  ];

  const handleSelectedShip = (ship: any) => {
    form.setFieldsValue({
      shipKey: ship.shipKey,
    });
  };

  const fetchData = useCallback(
    async (
      nhapXuat?: string,
      shipKey?: string,
      operationCode?: string,
      dMethodOutCode?: string,
      jobStatus?: string,
      cargoType?: string,
      cjModeCode?: string,
      isLocal?: string,
      cmStatus?: string,
      fe?: string,
      isoSt?: string,
      equipment?: string
    ) => {
      try {
        const res = await gerReportContExImBarge(
          nhapXuat || "",
          shipKey || "",
          operationCode || "",
          dMethodOutCode || "",
          jobStatus || "",
          cargoType || "",
          cjModeCode || "",
          isLocal || "",
          cmStatus || "",
          fe || "",
          isoSt || "",
          equipment || ""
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
        showError(error.response?.data || "Error fetching worker data");
      }
    },
    [mes]
  );

  const onFinish = (values: any) => {
    const shipKey = values.shipKey;
    fetchData(
      selectedMethod,
      shipKey || "",
      values.operationCode || "",
      values.dMethodOutCode || "",
      values.jobStatus || "",
      values.cargoType || "",
      values.cjModeCode || "",
      values.isLocal || "",
      values.cmStatus || "",
      values.fe || "",
      values.isoSt || "",
      values.equipment || ""
    );
  };

  const buttonProps = {
    return: (
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Cbutton
          // htmlType="submit"
          type="default"
        >
          <IoPrint size={20} /> {t("EIRprint")}
        </Cbutton>
      </div>
    ),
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
    <LayoutContent
      layoutType={5}
      option={{ sizeAdjust: [3, 7] }}
      content1={
        <div className="bargeImportExportContainerReport_area-ct1">
          <Form form={form} onFinish={onFinish}>
            <Row gutter={[12, 12]} className="filter_area">
              <Col
                style={{
                  position: "relative",
                  borderRadius: 8,
                  cursor: "pointer",
                  marginBottom: "12px",
                }}
                span={24}
              >
                <div style={{ width: "100%", height: 36 }}>
                  <Form.Item style={{ margin: 0, width: "100%" }} name="inOut">
                    <div
                      onClick={() => setSelectedMethod("Im")}
                      style={{
                        backgroundColor:
                          selectedMethod === "Im" ? "#5DC9EF" : "#fff",
                        color: selectedMethod === "Im" ? "#fff" : "#ccc",
                      }}
                      className="select-button-left"
                    >
                      {t("import")}
                    </div>
                    <div
                      onClick={() => setSelectedMethod("Ex")}
                      style={{
                        backgroundColor:
                          selectedMethod === "Ex" ? "#5DC9EF" : "#fff",
                        color: selectedMethod === "Ex" ? "#fff" : "#ccc",
                      }}
                       className="select-button-right"
                    >
                      {t("export")}
                    </div>
                  </Form.Item>
                </div>
              </Col>
              <Col span={24} className="filter-field">
                <Form.Item style={{ margin: 0 }} name="shipKey">
                  <InputShip onSelectShip={handleSelectedShip} isBarge allowClear/>
                </Form.Item>
              </Col>
              <Col span={24} className="filter-field">
                <Form.Item style={{ margin: 0 }} name="operationCode">
                  <CoperatorSelect
                  isOpr
                    style={{ width: "100%", height: 36 }}
                    label={t("operator")}
                  />
                </Form.Item>
              </Col>
              <Col span={24} className="filter-field">
                <Form.Item style={{ margin: 0 }} name="dMethodOutCode">
                  <DeliveryMethodSelect
                    style={{ width: "100%", height: 36 }}
                    label={t("deliveryMethod")}
                  />
                </Form.Item>
              </Col>
              
              <Col span={24} className="filter-field">
                <Form.Item style={{ margin: 0 }} name="cargoType">
                  <CcargoTypeSelect
                    style={{ width: "100%", height: 36 }}
                    label={t("cargoType")}
                  />
                </Form.Item>
              </Col>
              <Col span={24} className="filter-field">
                <Form.Item style={{ margin: 0 }} name="cjModeCode">
                  <CSolutionSelect
                    style={{ width: "100%", height: 36 }}
                    label={t("plan")}
                  />
                </Form.Item>
              </Col>
              <Col span={12} className="filter-field">
                <Form.Item style={{ margin: 0 }} name="jobStatus">
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("jobStatus")}
                    options={[
                      {
                        value: null,
                        label: "*",
                      },
                      {
                        value: "unfinish",
                        label: t("notCompleted"),
                      },
                      {
                        value: "finish",
                        label: t("completed"),
                      },
                    ]}
                    allowClear
                  />
                </Form.Item>
              </Col>
              <Col span={12} className="filter-field">
                <Form.Item style={{ margin: 0 }} name="isLocal">
                  <CLFSelect
                    style={{ width: "100%", height: 36 }}
                    label={t("domesticOrForeign")}
                  />
                </Form.Item>
              </Col>
              <Col span={12} className="filter-field">
                <Form.Item style={{ margin: 0 }} name="cmStatus">
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("status")}
                    options={[
                      {
                        value: "Reserved",
                        label: "Reserved",
                      },
                      {
                        value: "Baplie Reserved",
                        label: "Baplie Reserved",
                      },
                      {
                        value: "Stacking",
                        label: "Stacking",
                      },
                      {
                        value: "Outgoing",
                        label: "Outgoing",
                      },
                      {
                        value: "Incoming",
                        label: "Incoming",
                      },
                      {
                        value: "Delivery",
                        label: "Delivery",
                      },
                      {
                        value: "Remashalling",
                        label: "Remashalling",
                      },
                    ]}
                    allowClear
                  />
                </Form.Item>
              </Col>
              <Col span={12} className="filter-field">
                <Form.Item style={{ margin: 0 }} name="fe">
                  <CFESelect
                    style={{ width: "100%", height: 36 }}
                    label={t("fe")}
                    allowClear
                  />
                </Form.Item>
              </Col>
              <Col span={12} className="filter-field">
                <Form.Item style={{ margin: 0 }} name="isoSt">
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("size")}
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
                    allowClear
                  />
                </Form.Item>
              </Col>
              <Col span={12} className="filter-field">
                <Form.Item style={{ margin: 0 }} name="equipment">
                   <Cselect
                    className="full"
                    label={t("equipment")}
                    allowClear
                    options={[
                      // {
                      //   value: null,
                      //   label: t("all"),
                      // },
                      {
                        value: "QC1",
                        label: "QC1",
                      },
                      {
                        value: "QC2",
                        label: "QC2",
                      },
                      {
                        value: "QC3",
                        label: "QC3",
                      },
                      {
                        value: "QC4",
                        label: "QC4",
                      },
                      {
                        value: "QC5",
                        label: "QC5",
                      },
                      {
                        value: "QC6",
                        label: "QC6",
                      },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={24} className="filter-field">
                <Form.Item style={{ margin: 0 }} name="dateRange">
                  <CRangePicker
                    label={[t("fromDate"), t("toDate")]}
                    placeholder={["", ""]}
                    className="input-field"
                    disabled
                    onChange={(dates) => {
                      if (dates && dates[0] && dates[1]) {
                        const fromDate = dates[0].toISOString();
                        const toDate = dates[1].toISOString();
                        form.setFieldsValue({
                          fromDate,
                          toDate,
                        });
                      }
                    }}
                  />
                </Form.Item>
              </Col>
              <Col
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 12,
                }}
                span={24}
              >
                <Button
                  className="btn-query"
                  type="default"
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
        </div>
      }
      content2={
        <div className="bargeImportExportContainerReport_area-ct2">
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={8}
            columnFlex={0}
            gridRef={gridRef}
            showSearch={true}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: mes("search"),
              onInput: onFilterTextBoxChanged,
            }}
            showActionButtons={true}
            actionButtonsProps={{
              hideAdd: true,
              hideDelete: true,
              hideSave: true,
              hideDivider: true,
              showAddRowsModal: false,
              modalInitialCount: 1,
              buttonProps: buttonProps,
            }}
          />
          <ContReport
            fullData={fullData}
            hiddenItems={["20r", "40r", "45r"]}
          />
        </div>
      }
    />
  );
}

export default BargeImportExportContainerReport;
