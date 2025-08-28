/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { getColdContainerLoading } from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
interface FormValues {
  shipKey: string,
  cntrClass?: string,
  oprCD?: string,
  status?: string
}
function ColdContainerLoadingUnloadingReport() {
  const t = useTranslations("ColdContainerLoadingUnloadingReport");
  const mes = useTranslations("HandleNotion");
  const [fullData, setFullData] = useState<any>();
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);

  const fetchData = useCallback(async (
    shipKey: string,
    cntrClass?: string,
    oprCD?: string,
    status?: string,
  ) => {
    if (!shipKey) {
      showWarning(mes("warning.selectShipFirst"));
      return;
    }
    try {
      const response = await getColdContainerLoading(
        shipKey,
        cntrClass,
        oprCD,
        status,
      )
      const allData = response.data.data;
      setRowData(allData);
      setFullData(response.data.sumCont);

      if (allData.length === 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (error: any) {
      showError(error.response.data.message);
    }
  }, [mes]);

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const onFinish = (values: FormValues) => {
    const shipKey = form.getFieldValue("shipKey");
    fetchData(shipKey, values.cntrClass, values.oprCD, values.status);
  };

  const columnDefs = [
    { headerName: t("Operator"), field: "oprCD" },
    { headerName: t("Container Number"), field: "cntrNo", cellEditorParams: { maxLength: 11 } },
    { headerName: t("Internal Size"), field: "localSztp" },
    { headerName: t("ISO Size"), field: "isoSztp" },
    { headerName: t("F/E"), field: "status" },
    { headerName: t("Direction"), field: "cntrClass" },
    { headerName: t("Cargo Type"), field: "cargoType" },
    { headerName: t("Weight"), field: "cmdWeight" },
    { headerName: t("Seal Number"), field: "sealNo" },
    { headerName: t("Set Temp"), field: "temperature_cntr" },
    { headerName: t("Actual Temp"), field: "temperature_rf" },
    { headerName: t("Vent"), field: "vent" },
    { headerName: t("Vent Unit"), field: "ventUnit" },
    { headerName: t("Plug-In"), field: "datePlugIn" },
    { headerName: t("Plug-Out"), field: "datePlugOut" },
    { headerName: t("Plugging Time"), field: "pluggingTime" },
    { headerName: t("POD"), field: "pod" },
    { headerName: t("Vessel Position"), field: "shipLocations" },
    { headerName: t("Loading Date"), field: "fdate" },
    { headerName: t("Booking Number"), field: "bookingNo" },
    { headerName: t("Cargo"), field: "cmdCD" },
    { headerName: t("Notes"), field: "remark" },
  ];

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
      layoutType={9}
      content1={
        <Form
          form={form}
          onFinish={onFinish}
        >
          <Row gutter={12} className="coldContainerLoadingUnloading_area">
            <Col span={6}>
              <Form.Item name="shipKey">
                <InputShip onSelectShip={handleSelectShip} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="oprCD">
                <CoperatorSelect
                  style={{ width: "100%", height: 36 }}
                  label={t("Operator")}
                />
              </Form.Item>
            </Col>
            <Col span={5}>
              <Form.Item name="status">
                <CFESelect style={{ width: "100%", height: 36 }} label={"F/E"} />
              </Form.Item>
            </Col>
            <Col span={5}>
              <Form.Item name="cntrClass">
                <CntrClassSelect
                  style={{ width: "100%", height: 36 }}
                  label={t("Direction")}
                />
              </Form.Item>
            </Col>
            <Col span={2}>
              <Button
                className="btn-query"
                type="default"
                htmlType="submit"
                style={{
                  padding: "17px",
                  border: "1px solid #EFB008",
                  width: "100%",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  textAlign: "center",
                  color: "#EFB008",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("Query")}
              </Button>
            </Col>
          </Row>
        </Form>
      }
      content2={
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={11}
            columnFlex={0}
            gridRef={React.createRef()}
            showSearch={false}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: ("Tìm kiếm..."),
              onInput: onFilterTextBoxChanged,
            }}
          />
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
                <span><b>{t("totalContainers")}:</b></span>
                <span>
                  <b>
                    <Form.Item name="totalContainers" initialValue={0} noStyle>
                      <span>{fullData?.totalContainers ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>{t("totalTEU")}:</b></span>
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
              <span><b>{t("totalWeight")}:</b></span>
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

export default ColdContainerLoadingUnloadingReport;
