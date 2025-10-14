/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import ContReport from "@/components/report/ContReport";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getOOGHandoverRecord } from "@/services/rp/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";

interface FormValues {
  shipKey: string,
  cntrClass?: string,
  oprCD?: string,
  status?: string,
}

function OOGContainerHandoverRecord() {
  const t = useTranslations("OOGContainerHandoverRecord");
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
    const [fullData, setFullData] = useState<any>(null);
  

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
      const response = await getOOGHandoverRecord(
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

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("containerNumber"), cellEditorParams: { maxLength: 11 } },
      { field: "oprCD", headerName: t("operatorCode") },
      { field: "localSztp", headerName: t("localSize") },
      { field: "isoSztp", headerName: t("isoSize") },
      { field: "status", headerName: t("status") },
      { field: "cntrClass", headerName: t("class") },
      { field: "cargoType", headerName: t("cargoType") },
      { field: "cmdWeight", headerName: t("weight") },
      { field: "sealNo", headerName: t("sealNumber") },
      { field: "oogTop", headerName: t("oogTop") },
      { field: "oogLeft", headerName: t("oogLeft") },
      { field: "oogRight", headerName: t("oogRight") },
      { field: "oogFront", headerName: t("oogFront") },
      { field: "oogBack", headerName: t("oogBack") },
      { field: "pod", headerName: t("portOfDestination") },
      { field: "shipLocations", headerName: t("shipPosition") },
      { field: "fdate", headerName: t("finishDate") },
      { field: "bookingNo", headerName: t("bookingNumber") },
      { field: "cmdCD", headerName: t("cargo") },
      { field: "remark", headerName: t("note") },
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
    <LayoutContent
      layoutType={3}
      content1={
        <>
          <Form
            form={form}
            onFinish={onFinish}
          >
          <div style={{ display: "flex", alignItems: "center", width: "100%", gap: 12 }}>
              <Col className="gutter-row" style={{ width: "100%" }}>
                <Form.Item style={{ marginBottom: 0 }} name="shipKey">
                  <InputShip onSelectShip={handleSelectShip} />
                </Form.Item>
              </Col>
              <Col className="gutter-row" style={{ width: "100%" }}>
                <Form.Item style={{ marginBottom: 0 }} name="cntrClass">
                  <CntrClassSelect
                    label={t("class")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" style={{ width: "100%" }}>
                <Form.Item style={{ marginBottom: 0 }} name="oprCD">
                  <CoperatorSelect
                  isOpr
                    label={t("operatorCode")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" style={{ width: "100%" }}>
                <Form.Item style={{ marginBottom: 0 }} name="status">
                  <CFESelect
                    label={t("status")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row">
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
                    color: "#EFB008",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                </Button>
              </Col>
            </div>
          </Form>
        </>
      }
      content2={
        <div className="OOGContainerHandoverRecord_ct2">
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={10}
            columnFlex={0}
            gridRef={gridRef}
            showSearch={true}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: t("search"),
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

export default OOGContainerHandoverRecord;
