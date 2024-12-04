/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Button, Col, Divider, Form, Radio, Row } from "antd";
import { useTranslations } from "next-intl";
import LayoutContent from "@/components/layoutContent";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import InputShip from "@/components/chooseShip";
import "./index.scss";
import CdatePicker from "@/components/basicUI/CdatePicker";
import { useEffect, useMemo, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import CRadio from "@/components/basicUI/Cradio";
import AgGridComponent from "@/components/basicUI/cTableAG";

export interface Import {
  portcd: string; // Cảng xếp

  // Số lượng container ghi trong lược khai
  blNoToblNo: string; // Từ vận đơn số đến vận đơn số
  blNoToblNoUnit: number; // (Từ BL No đến BL No)
  size20LD: number; // Số lượng container 20' Loaded
  size20MT: number; // Số lượng container 20' Empty
  size40LD: number; // Số lượng container 40' Loaded
  size40MT: number; // Số lượng container 40' Empty
  containersDeclaredManifest_weight: number; // Tổng trọng lượng lược khai

  // Số lượng container thực nhập
  size20LDActual: number; // Số lượng container 20' Loaded thực nhập
  size20MTActual: number; // Số lượng container 20' Empty thực nhập
  size40LDActual: number; // Số lượng container 40' Loaded thực nhập
  size40MTActual: number; // Số lượng container 40' Empty thực nhập
  containersActuallyImported_weight: number; // Tổng trọng lượng thực nhập
}

export interface Export {
  pod: string; // Cảng dỡ (Port of Discharge)

  // Số lượng hàng thực giao - Full
  f20: number; // Container 20' Full
  f40: number; // Container 40' Full

  // Số lượng hàng thực giao - Empty
  e20: number; // Container 20' Empty
  e40: number; // Container 40' Empty

  // Số lượng hàng thực giao - Reefer
  r20: number; // Container 20' Reefer
  r40: number; // Container 40' Reefer

  // Số lượng hàng thực giao - Dangerous Goods
  d20: number; // Container 20' Dangerous Goods
  d40: number; // Container 40' Dangerous Goods
}



function CargoHandoverReconciliationRecord() {
  const t = useTranslations("CargoHandoverReconciliationRecord");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [selectedType, setSelectedType] = useState<string>("import"); // Quản lý trạng thái radio

  const [rowDataImport] = useState<Import[]>(
    Array.from({ length: 10 }, (_, index) => ({
      portcd: index % 2 === 0 ? "SGN" : "HAN", // Cảng xếp
  
      // Số lượng container ghi trong lược khai
      blNoToblNo: `BL${1000 + index}`,
      blNoToblNoUnit: Math.floor(Math.random() * 10),
      size20LD: Math.floor(Math.random() * 50),
      size20MT: Math.floor(Math.random() * 20),
      size40LD: Math.floor(Math.random() * 30),
      size40MT: Math.floor(Math.random() * 15),
      containersDeclaredManifest_weight: Math.floor(Math.random() * 1000),
  
      // Số lượng container thực nhập
      size20LDActual: Math.floor(Math.random() * 50),
      size20MTActual: Math.floor(Math.random() * 20),
      size40LDActual: Math.floor(Math.random() * 30),
      size40MTActual: Math.floor(Math.random() * 15),
      containersActuallyImported_weight: Math.floor(Math.random() * 1000),
    }))
  );
  
  const [rowDataExport] = useState<Export[]>(
    Array.from({ length: 10 }, (_, index) => ({
      pod: index % 2 === 0 ? "SGN" : "HAN", // Cảng dỡ
  
      // Full containers
      f20: Math.floor(Math.random() * 50),
      f40: Math.floor(Math.random() * 30),
  
      // Empty containers
      e20: Math.floor(Math.random() * 20),
      e40: Math.floor(Math.random() * 15),
  
      // Reefer containers
      r20: Math.floor(Math.random() * 10),
      r40: Math.floor(Math.random() * 10),
  
      // Dangerous goods containers
      d20: Math.floor(Math.random() * 5),
      d40: Math.floor(Math.random() * 5),
    }))
  );
  

  const columnDefsImport: ColDef[] = useMemo(
    () => [
      { field: "portcd", headerName: t("portcd"), editable: false }, // Cảng xếp
      {
        headerName: t("containersDeclaredManifest"), minWidth: 150,
        children: [
          { field: "blNoToblNo", headerName: t("blNoToblNo"),
            children: [
              { field: "blNoToblNoUnit", headerName: t("blNoToblNoUnit") },
            ],
           },
          { field: "size20", headerName: "20'", minWidth: 80,
            children: [
              { field: "size20LD", headerName: "LD" },
              { field: "size20MT", headerName: "MT" },
            ],
           },
          { field: "size40", headerName: "40'", minWidth: 80,
            children: [
              { field: "size40LD", headerName: "LD" },
              { field: "size40MT", headerName: "MT" },
            ],
           },
           { field: "containersDeclaredManifest_weight", headerName: t("weight") },
        ],
      },
      {
        headerName: t("containersActuallyImported"),
        children: [
          { field: "size20", headerName: "20'", minWidth: 80,
            children: [
              { field: "size20LD", headerName: "LD" },
              { field: "size20MT", headerName: "MT" },
            ],
           },
          { field: "size40", headerName: "40'", minWidth: 80,
            children: [
              { field: "size40LD", headerName: "LD" },
              { field: "size40MT", headerName: "MT" },
            ],
           },
           { field: "containersActuallyImported_weight", headerName: t("weight") },
        ],
      },
    ],
    [t]
  );

  const columnDefsExport: ColDef[] = useMemo(
    () => [
      { field: "pod", headerName: t("pod"), editable: false }, // Cảng xếp
      {
        headerName: t("actualQuantityGoodsDelivered"),
        children: [
          { field: "full", headerName: t("full"), minWidth: 80,
            children: [
              { field: "f20", headerName: "20" },
              { field: "f40", headerName: "40" },
            ],
           },
           { field: "empty", headerName: t("empty"), minWidth: 80,
            children: [
              { field: "e20", headerName: "20" },
              { field: "e40", headerName: "40" },
            ],
           },
           { field: "reefer", headerName: t("reefer"), minWidth: 80,
            children: [
              { field: "r20", headerName: "20" },
              { field: "r40", headerName: "40" },
            ],
           },
           { field: "danger", headerName: t("danger"), minWidth: 80,
            children: [
              { field: "d20", headerName: "20" },
              { field: "d40", headerName: "40" },
            ],
           },
        ],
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


  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <>
      <div className="cargoHandoverReconciliationRecord-area">
        <LayoutContent
          layoutType={9}
          content1={
            <div style={{width: "100%"}}>
              <Form>
                  <div style={{ marginBottom: "-1px" }} className="">
                    {/* Select */}
                    <Row
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        height: "auto",
                        gap: "12px"
                      }}
                      gutter={12}
                    >
                      <div style={{ display: "flex", width: "100%" }}>
                        <Col style={{ width: "19%" }}>
                          <Form.Item name="statusSelected">
                            <InputShip />
                          </Form.Item>
                        </Col>
                        <Col style={{ width: "19%" }} className="gutter-row">
                          <div
                            style={{
                              border: "1px solid #d9d9d9",
                              // padding: "5px",
                              height: "36px",
                              borderRadius: "8px",
                            }}
                          >
                            <Form.Item name="event">
                              <Radio.Group
                                onChange={(e) => setSelectedType(e.target.value)}
                                style={{ display: "flex", gap: "12px", textAlign: "center", justifyContent: "space-around" }}
                              >
                                  <CRadio value="import" className="radio-field">
                                    {t("import")}
                                  </CRadio>
                                  <CRadio value="export" className="radio-field">
                                    {t("export")}
                                  </CRadio>
                              </Radio.Group>
                            </Form.Item>
                          </div>
                        </Col>
                        {/* <Col> */}
                          <Divider
                            type="vertical"
                            style={{
                              height: "36px",
                              marginTop: "1px"
                            }}
                          />
                        {/* </Col> */}
                        <Col style={{ width: "19%" }}>
                          <Form.Item
                            name="operator"
                          >
                            <CdatePicker
                              label={t("dischargingCommenced")}
                              disabled={false}
                              style={{ width: "100%", height: "36px" }}
                            />
                          </Form.Item>
                        </Col>
                        <Col style={{ width: "19%" }}>
                          <Form.Item
                            name="operator"
                          >
                            <CdatePicker
                              label={t("dischargingCompleted")}
                              disabled={false}
                              style={{ width: "100%", height: "36px" }}
                            />
                          </Form.Item>
                        </Col>
                        {/* <Col> */}
                          <Divider
                            type="vertical"
                            style={{
                              height: "36px",
                              marginTop: "1px"
                            }}
                          />
                        {/* </Col> */}
                        <Col style={{ width: "19%" }}>
                          <Form.Item
                            name="operator"
                          >
                            <CdatePicker
                              label={t("loadingCommenced")}
                              disabled={false}
                              style={{ width: "100%", height: "36px" }}
                            />
                          </Form.Item>
                        </Col>
                        <Col style={{ width: "19%" }}>
                          <Form.Item
                            name="operator"
                          >
                            <CdatePicker
                              label={t("loadingCompleted")}
                              disabled={false}
                              style={{ width: "100%", height: "36px" }}
                            />
                          </Form.Item>
                        </Col>
                        <Col style={{ width: "9%" }}>
                          <Form.Item
                            name=""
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
                          </Form.Item>
                        </Col>
                      </div>
                    </Row>
                  </div>
                </Form>
            </div>
          }
          content2={
            <>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px"
                  // marginTop: "-30px",
                }}
                className=""
              >
                <AgGridComponent
                  rowData={selectedType === "import" ? rowDataImport : rowDataExport}
                  columnDefs={selectedType === "import" ? columnDefsImport : columnDefsExport}
                  gridRef={gridRef}
                  maxRowsVisible={10}
                // columnFlex={1}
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
    </>
  );
}

export default CargoHandoverReconciliationRecord;