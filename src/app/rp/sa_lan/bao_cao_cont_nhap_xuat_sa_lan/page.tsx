/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import DeliveryMethodSelect from "@/components/basicUI/CapiSelect/DeliveryMethod";
import CEquipmentSelect from "@/components/basicUI/CapiSelect/EquipmentSelect";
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
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { gerReportContExImBarge } from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { IoPrint } from "react-icons/io5";

function BargeImportExportContainerReport() {
  const t = useTranslations("BargeImportExportContainerReport");
  const mes = useTranslations("HandleNotion");
  const [selectedMethod, setSelectedMethod] = useState<"IN" | "OUT">("IN");
  const [rowData, setRowData] = useState<any[]>([]);
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [fullData, setFullData] = useState<any>();

  // Api tra ve thieu hoac sai !?
  const columnDefs = [
    {
      headerName: t("in"),
      field: "in",
      editable: true,
      cellEditor: "agCheckboxCellEditor",
    },
    { headerName: t("containerNumber"), field: "containerNo" },
    { headerName: t("operator"), field: "operationCode" },
    { headerName: t("size"), field: "localSizeType" },
    { headerName: t("isoSize"), field: "isoSizeType" },
    { headerName: t("fe"), field: "fe" },
    { headerName: t("vesselName"), field: "shipName" },
    { headerName: t("issueDate"), field: "berthDate" },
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

  // const onCellValueChanged = useCallback(
  //     async (event: CellValueChangedEvent) => {
  //       const priority = event.data.priority; // Lấy id của dòng
  //       const { newValue } = event;
  //       const fieldName: any = event.colDef.field; // Tên trường
  //       console.log("fieldName", fieldName);
  //       console.log("newValue", newValue);
  //       console.log("priority", priority);
  //       console.log(" event", event.data);
  //       //kiểm tra nếu priority = true thì tăng seq lên 1 lưu seq max  ví dụ trong mãng seq max đang là 3 thì phải thăng lên 4
  //       setPriorityRowData((prev) =>
  //         prev.map((item) => {
  //           if (fieldName === "priority" && newValue === true) {
  //             const maxSeq = Math.max(...prev.map((x) => x.seq));
  //             return { ...item, seq: maxSeq + 1 };
  //           }
  //           return item;
  //         })
  //       );
  //     },
  //     []
  //   );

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
      layoutType={10}
      content1={
        <Form form={form} onFinish={onFinish}>
          <Row gutter={12}>
            {/* Selected ship */}
            <Col span={7}>
              <Form.Item style={{ margin: 0 }} name="shipKey">
                <InputShip onSelectShip={handleSelectedShip} />
              </Form.Item>
            </Col>
            {/* Import / Export */}
            <Col
              style={{
                position: "relative",
                borderRadius: 8,
                cursor: "pointer",
              }}
              span={7}
            >
              <div style={{ width: "100%", height: 36 }}>
                <Form.Item style={{ margin: 0 }} name="inOut">
                  <div
                    onClick={() => setSelectedMethod("IN")}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "50%",
                      height: 36,
                      backgroundColor:
                        selectedMethod === "IN" ? "#5DC9EF" : "#fff",
                      borderTopLeftRadius: 8,
                      borderBottomLeftRadius: 8,
                      display: "flex",
                      fontWeight: 600,
                      justifyContent: "center",
                      border: "1px solid #ccc",
                      alignItems: "center",
                      color: selectedMethod === "IN" ? "#fff" : "#ccc",
                    }}
                    className=""
                  >
                    {t("import")}
                  </div>
                  <div
                    onClick={() => setSelectedMethod("OUT")}
                    style={{
                      position: "absolute",
                      top: 0,
                      right: 0,
                      width: "50%",
                      height: 36,
                      border: "1px solid #ccc",
                      backgroundColor:
                        selectedMethod === "OUT" ? "#5DC9EF" : "#fff",
                      borderTopRightRadius: 8,
                      borderBottomRightRadius: 8,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      fontWeight: 600,
                      color: selectedMethod === "OUT" ? "#fff" : "#ccc",
                    }}
                  >
                    {t("export")}
                  </div>
                </Form.Item>
              </div>
            </Col>
            {/* Date range */}
            <Col span={6}>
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
            {/* Button */}
            <Col
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 12,
              }}
              span={4}
            >
              <Cbutton
                origin={{
                  bgcolor: "#FFF",
                  color: "#5DC9EF",
                  hoverBgColor: "#5DC9EF",
                  hoverColor: "#fff",
                  border: "1px solid #5DC9EF",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "8px 8px",
                    fontSize: 14,
                    gap: 8,
                  }}
                >
                  <IoPrint size={20} />
                  {t("EIRprint")}
                </div>
              </Cbutton>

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
      }
      content2={
        <Form form={form} onFinish={onFinish}>
          <Row
            style={{ display: "flex", justifyContent: "center" }}
            gutter={[12, 12]}
          >
            <Col span={24}>
              <Form.Item style={{ margin: 0 }} name="operationCode">
                <CoperatorSelect
                  style={{ width: "100%", height: 36 }}
                  label={t("operator")}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item style={{ margin: 0 }} name="dMethodOutCode">
                <DeliveryMethodSelect
                  style={{ width: "100%", height: 36 }}
                  label={t("deliveryMethod")}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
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
                      value: "0",
                      label: t("notCompleted"),
                    },
                    {
                      value: "1",
                      label: t("completed"),
                    },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item style={{ margin: 0 }} name="cargoType">
                <CcargoTypeSelect
                  style={{ width: "100%", height: 36 }}
                  label={t("cargoType")}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item style={{ margin: 0 }} name="cjModeCode">
                <CSolutionSelect
                  style={{ width: "100%", height: 36 }}
                  label={t("plan")}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item style={{ margin: 0 }} name="isLocal">
                <CLFSelect
                  style={{ width: "100%", height: 36 }}
                  label={t("domesticOrForeign")}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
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
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item style={{ margin: 0 }} name="fe">
                <CFESelect
                  style={{ width: "100%", height: 36 }}
                  label={t("fe")}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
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
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item style={{ margin: 0 }} name="equipment">
                <CEquipmentSelect
                  style={{ width: "100%", height: 36 }}
                  label={t("equipment")}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      }
      content3={
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={8}
            columnFlex={0}
            gridRef={gridRef}
            // onCellValueChanged={onCellValueChanged}
            showSearch={true}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: mes("search"),
              onInput: onFilterTextBoxChanged,
            }}
          />
        </>
      }
      content4={
        <div
          style={{ display: "flex", flexDirection: "column", gap: "24px" }}
          className=""
        >
          <div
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
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>20F:</b>
                </span>
                <span>
                  <b>
                    <Form.Item name="sum20f" initialValue={0} noStyle>
                      <span>{fullData?.sum20f ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>20E:</b>
                </span>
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
              }}
            >
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>40F:</b>
                </span>
                <span>
                  <b>
                    <Form.Item name="sum40f" initialValue={0} noStyle>
                      <span>{fullData?.sum40f ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>40E:</b>
                </span>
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
              }}
            >
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>45F:</b>
                </span>
                <span>
                  <b>
                    <Form.Item name="sum45f" initialValue={0} noStyle>
                      <span>{fullData?.sum45f ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>45E:</b>
                </span>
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
              }}
            >
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>{t("totalContainers")}:</b>
                </span>
                <span>
                  <b>
                    <Form.Item name="totalContainers" initialValue={0} noStyle>
                      <span>{fullData?.totalContainers ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span>
                  <b>{t("totalTEU")}:</b>
                </span>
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
              <span>
                <b>{t("totalWeight")}:</b>
              </span>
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

export default BargeImportExportContainerReport;
