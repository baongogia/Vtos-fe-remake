/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Row } from "antd";
import TextArea from "antd/es/input/TextArea";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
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
  const t = useTranslations("ColdContainerHandoverRecord");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData] = useState<ColdContainer[]>([
    {
      cntrNo: "CNTR001",
      oprCD: "OP001",
      isoSize: "20RF",
      class: "IMPORT",
      sealNo: "S001",
      sealNo1: "S001A",
      sealNo2: "S001B",
      pod: "SGN",
      CangXep: "TanCang",
      setUpTem: "5°C",
      realTem1: "4.8°C",
      realTem2: "5.1°C",
      realTem3: "5.0°C",
      note: "Container in good condition",
    },
    {
      cntrNo: "CNTR002",
      oprCD: "OP002",
      isoSize: "40RH",
      class: "IMPORT",
      sealNo: "S002",
      sealNo1: "S002A",
      sealNo2: "S002B",
      pod: "HPH",
      CangXep: "HaiPhong",
      setUpTem: "-18°C",
      realTem1: "-18.2°C",
      realTem2: "-18.1°C",
      realTem3: "-18.0°C",
      note: "No issues reported",
    },
    {
      cntrNo: "CNTR003",
      oprCD: "OP003",
      isoSize: "20RF",
      class: "IMPORT",
      sealNo: "S003",
      sealNo1: "S003A",
      sealNo2: "S003B",
      pod: "DAD",
      CangXep: "DaNang",
      setUpTem: "0°C",
      realTem1: "-0.2°C",
      realTem2: "0.1°C",
      realTem3: "0.0°C",
      note: "Minor temperature fluctuations",
    },
    {
      cntrNo: "CNTR004",
      oprCD: "OP004",
      isoSize: "40RH",
      class: "IMPORT",
      sealNo: "S004",
      sealNo1: "S004A",
      sealNo2: "S004B",
      pod: "VUT",
      CangXep: "VungTau",
      setUpTem: "-20°C",
      realTem1: "-20.1°C",
      realTem2: "-20.0°C",
      realTem3: "-20.2°C",
      note: "Stable temperature",
    },
    {
      cntrNo: "CNTR005",
      oprCD: "OP005",
      isoSize: "20RF",
      class: "IMPORT",
      sealNo: "S005",
      sealNo1: "S005A",
      sealNo2: "S005B",
      pod: "SGN",
      CangXep: "TanCang",
      setUpTem: "10°C",
      realTem1: "9.8°C",
      realTem2: "10.2°C",
      realTem3: "10.1°C",
      note: "Temperature slightly fluctuating",
    },
    {
      cntrNo: "CNTR006",
      oprCD: "OP006",
      isoSize: "40RH",
      class: "IMPORT",
      sealNo: "S006",
      sealNo1: "S006A",
      sealNo2: "S006B",
      pod: "HPH",
      CangXep: "HaiPhong",
      setUpTem: "-25°C",
      realTem1: "-25.2°C",
      realTem2: "-25.1°C",
      realTem3: "-25.0°C",
      note: "Good performance",
    },
    {
      cntrNo: "CNTR007",
      oprCD: "OP007",
      isoSize: "20RF",
      class: "IMPORT",
      sealNo: "S007",
      sealNo1: "S007A",
      sealNo2: "S007B",
      pod: "DAD",
      CangXep: "DaNang",
      setUpTem: "15°C",
      realTem1: "15.0°C",
      realTem2: "14.9°C",
      realTem3: "15.1°C",
      note: "All parameters normal",
    },
    {
      cntrNo: "CNTR008",
      oprCD: "OP008",
      isoSize: "40RH",
      class: "IMPORT",
      sealNo: "S008",
      sealNo1: "S008A",
      sealNo2: "S008B",
      pod: "VUT",
      CangXep: "VungTau",
      setUpTem: "7°C",
      realTem1: "6.8°C",
      realTem2: "7.1°C",
      realTem3: "7.0°C",
      note: "Minor deviations observed",
    },
    {
      cntrNo: "CNTR009",
      oprCD: "OP009",
      isoSize: "20RF",
      class: "IMPORT",
      sealNo: "S009",
      sealNo1: "S009A",
      sealNo2: "S009B",
      pod: "SGN",
      CangXep: "TanCang",
      setUpTem: "0°C",
      realTem1: "0.1°C",
      realTem2: "-0.1°C",
      realTem3: "0.0°C",
      note: "Container inspected",
    },
    {
      cntrNo: "CNTR010",
      oprCD: "OP010",
      isoSize: "40RH",
      class: "IMPORT",
      sealNo: "S010",
      sealNo1: "S010A",
      sealNo2: "S010B",
      pod: "HPH",
      CangXep: "HaiPhong",
      setUpTem: "-22°C",
      realTem1: "-22.1°C",
      realTem2: "-22.0°C",
      realTem3: "-22.2°C",
      note: "No anomalies found",
    },
  ]);
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("containerNumber") },
      { field: "oprCD", headerName: t("operatorCode") },
      { field: "isoSize", headerName: t("isoSize") },
      { field: "class", headerName: t("class") },
      { field: "sealNo", headerName: t("sealNumber") },
      { field: "sealNo1", headerName: t("sealNumber1") },
      { field: "sealNo2", headerName: t("sealNumber2") },
      { field: "pod", headerName: t("portOfDestination") },
      { field: "CangXep", headerName: t("loadingPort") },
      { field: "setUpTem", headerName: t("setUpTemperature") },
      { field: "realTem1", headerName: t("realTemperature1") },
      { field: "realTem2", headerName: t("realTemperature2") },
      { field: "realTem3", headerName: t("realTemperature3") },
      { field: "note", headerName: t("note") },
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

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <LayoutContent
      layoutType={9}
      content1={
        <>
          <Form style={{ display: "flex", alignItems: "center" }}>
            <div style={{ width: "60%", height: "auto" }}>
              <Row
                gutter={12}
                style={{
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <Col className="gutter-row" span={12}>
                  <Form.Item style={{ margin: 0, marginBottom: "12px" }}>
                    <InputShip />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={12}>
                  <Form.Item style={{ margin: 0, marginBottom: "12px" }}>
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
                  <Form.Item style={{ margin: 0 }}>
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
                  <Form.Item style={{ margin: 0 }}>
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
                width: "38.5%",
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
                  <Form.Item style={{ margin: 0 }}>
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
                    style={{
                      padding: "18px",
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
          <div style={{ marginBottom: "12px" }}>
            <InputSearch placeholder={t("search")} />
          </div>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={8}
            columnFlex={0}
            gridRef={gridRef}
          />
        </>
      }
      // content3={<TotalComponent />}
    />
  );
}

export default ColdContainerHandoverRecord;
