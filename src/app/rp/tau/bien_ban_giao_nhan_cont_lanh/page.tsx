/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getColdContainerHandover } from "@/services/rp/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Row } from "antd";
import TextArea from "antd/es/input/TextArea";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

interface ColdContainer {
  cntrNo: string;
  oprCD: string;
  isoSize: string;
  class: string;
  sealNo: string;
  sealNo1: string;
  sealNo2: string;
  pod: string;
  CangXep: string;
  setUpTem: string;
  realTem1: string;
  realTem2: string;
  realTem3: string;
  note: string;
}

function ColdContainerHandoverRecord() {
  const [form] = Form.useForm();
  const t = useTranslations("ColdContainerHandoverRecord");
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<ColdContainer[]>([]);
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("containerNumber"),cellEditorParams: { maxLength: 11 } },
      { field: "oprCd", headerName: t("operatorCode") },
      { field: "isoSizeType", headerName: t("isoSize") },
      { field: "cntrClass", headerName: t("class") },
      { field: "sealNo", headerName: t("sealNumber") },
      { field: "sealNo1", headerName: t("sealNumber1") },
      { field: "sealNo2", headerName: t("sealNumber2") },
      { field: "pod", headerName: t("portOfDestination") },
      { field: "portCd", headerName: t("loadingPort") },
      { field: "temperature", headerName: t("setUpTemperature") },
      { field: "realTem1", headerName: t("realTemperature1") },
      { field: "temperature02", headerName: t("realTemperature2") },
      { field: "temperature03", headerName: t("realTemperature3") },
      { field: "note", headerName: t("note") },
    ],
    [t]
  );
  const handleSelectedShip = (ship: any) => {
    form.setFieldsValue({
      shipKey: ship.shipKey,
    });
  };

  const fetchData = async (
    shipKey: string,
    oprCd?: string,
    cntrClass?: string
  ) => {
    try {
      const res = await getColdContainerHandover(shipKey, oprCd, cntrClass);
      const data = res.data.data;
      setRowData(data);
      if (data.length === 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (error: any) {
      showError(error.message);
    }
  };

  const onFinish = (values: any) => {
    if (!values.shipKey) {
      showWarning(mes("warning.selectShipFirst"));
      return;
    }
    fetchData(values.shipKey, values.oprCd, values.cntrClass);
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
      layoutType={9}
      content1={
        <>
          <Form
            form={form}
            onFinish={onFinish}
            style={{ display: "flex", alignItems: "center" }}
          >
            <div style={{ width: "60%", height: "auto" }}>
              <Row
                gutter={12}
                style={{
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <Col className="gutter-row" span={12}>
                  <Form.Item
                    name={"shipKey"}
                    style={{ margin: 0, marginBottom: "12px" }}
                  >
                    <InputShip onSelectShip={handleSelectedShip} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={12}>
                  <Form.Item
                    name={"isoSize"}
                    style={{ margin: 0, marginBottom: "12px" }}
                  >
                    <Cselect
                      label={t("isoSize")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={12}>
                  <Form.Item name="cntrClass" style={{ margin: 0 }}>
                    <Cselect
                      label={t("class")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={12}>
                  <Form.Item name={"oprCd"} style={{ margin: 0 }}>
                    <Cselect
                      label={t("operatorCode")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </div>

            <div
              style={{
                width: "37.5%",
                height: "auto",
                paddingBottom: 12,
                marginLeft: 12,
                marginTop: 12,
              }}
            >
              <Row
                style={{ display: "flex", alignItems: "center" }}
                gutter={12}
              >
                <Col className="gutter-row" span={20}>
                  <Form.Item name={"note"} style={{ margin: 0 }}>
                    <TextArea
                      showCount
                      maxLength={200}
                      placeholder={t("note")}
                      style={{ height: 80, resize: "none" }}
                    />
                  </Form.Item>
                </Col>
                <Col
                  className="gutter-row"
                  span={4}
                  style={{ marginTop: "10px" }}
                >
                  <Button
                    className="btn-query"
                    type="default"
                    htmlType="submit"
                    style={{
                      padding: "12px",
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
              </Row>
            </div>
          </Form>
        </>
      }
      content2={
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={8}
            columnFlex={0}
            gridRef={gridRef}
            showSearch={true}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: t("search"),
              onInput: onFilterTextBoxChanged,
            }}
          />
        </>
      }
      // content3={<TotalComponent />}
    />
  );
}

export default ColdContainerHandoverRecord;
