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
import { Button, Col, Form } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import ContReport from "@/components/report/ContReport";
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
    { headerName: t("Operator"), field: "oprCD", editable: false },
    { headerName: t("Container Number"), field: "cntrNo", cellEditorParams: { maxLength: 11 }, editable: false },
    { headerName: t("Internal Size"), field: "localSztp", editable: false },
    { headerName: t("ISO Size"), field: "isoSztp", editable: false },
    { headerName: t("F/E"), field: "status", editable: false },
    { headerName: t("Direction"), field: "cntrClass", editable: false },
    { headerName: t("Cargo Type"), field: "cargoType", editable: false },
    { headerName: t("Weight"), field: "cmdWeight", editable: false },
    { headerName: t("Seal Number"), field: "sealNo", editable: false },
    { headerName: t("Set Temp"), field: "temperature_cntr", editable: false },
    { headerName: t("Actual Temp"), field: "temperature_rf", editable: false },
    { headerName: t("Vent"), field: "vent", editable: false },
    { headerName: t("Vent Unit"), field: "ventUnit", editable: false },
    { headerName: t("Plug-In"), field: "datePlugIn", editable: false },
    { headerName: t("Plug-Out"), field: "datePlugOut", editable: false },
    { headerName: t("Plugging Time"), field: "pluggingTime", editable: false },
    { headerName: t("POD"), field: "pod", editable: false },
    { headerName: t("Vessel Position"), field: "shipLocations", editable: false },
    { headerName: t("Loading Date"), field: "fdate", editable: false },
    { headerName: t("Booking Number"), field: "bookingNo", editable: false },
    { headerName: t("Cargo"), field: "cmdCD", editable: false },
    { headerName: t("Notes"), field: "remark", editable: false },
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
      layoutType={3}
      content1={
        <div className="coldContainerLoadingUnloading_area-ct1">
          <Form
            form={form}
            onFinish={onFinish}
          >
            <div style={{ display: "flex", alignItems: "center", width: "100%", gap: 12 }}>
              <Col style={{ width: "100%" }}>
                <Form.Item name="shipKey">
                  <InputShip onSelectShip={handleSelectShip} />
                </Form.Item>
              </Col>
              <Col style={{ width: "100%" }}>
                <Form.Item name="oprCD">
                  <CoperatorSelect
                    isOpr
                    style={{ width: "100%", height: 36 }}
                    label={t("Operator")}
                  />
                </Form.Item>
              </Col>
              <Col style={{ width: "100%" }}>
                <Form.Item name="status">
                  <CFESelect style={{ width: "100%", height: 36 }} label={"F/E"} />
                </Form.Item>
              </Col>
              <Col style={{ width: "100%" }}>
                <Form.Item name="cntrClass">
                  <CntrClassSelect
                    style={{ width: "100%", height: 36 }}
                    label={t("Direction")}
                  />
                </Form.Item>
              </Col>
              <Col>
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
                  <AiOutlineLoading3Quarters size={20} /> {t("Query")}
                </Button>
              </Col>
            </div>
          </Form>
        </div>
      }
      content2={
        <div className="coldContainerLoadingUnloading_area-ct2">
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={11}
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
  );
}

export default ColdContainerLoadingUnloadingReport;
