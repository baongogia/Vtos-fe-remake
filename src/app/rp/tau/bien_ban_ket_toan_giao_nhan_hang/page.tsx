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
import { toast } from "react-toastify";
import { getBaoCaoBienBanKetToanGiaoNhanHang } from "@/services/rp/api";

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
  const [shipCD, setShipCD] = useState<string>("");
  const [form] = Form.useForm();
  const [rowData, setRowData] = useState<Import[]>([]);

  const columnDefsImport: ColDef[] = useMemo(
    () => [
      { field: "c_cang_xd", headerName: t("portcd"), editable: false },
      {
        headerName: t("containersDeclaredManifest"),
        minWidth: 150,
        children: [
          // {
          //   field: "blNoToblNo",
          //   headerName: t("blNoToblNo"),
          //   children: [{ field: "2F_MNF", headerName: t("blNoToblNoUnit") }],
          // },
          {
            field: "size20",
            headerName: "20'",
            minWidth: 80,
            children: [
              { field: "2F_MNF", headerName: "LD" },
              { field: "2E_MNF", headerName: "MT" },
            ],
          },
          {
            field: "size40",
            headerName: "40'",
            minWidth: 80,
            children: [
              { field: "4F_MNF", headerName: "LD" },
              { field: "4E_MNF", headerName: "MT" },
            ],
          },
          {
            field: "TL_MNF",
            headerName: t("weight"),
          },
        ],
      },
      {
        headerName: t("containersActuallyImported"),
        children: [
          {
            field: "size20",
            headerName: "20'",
            minWidth: 80,
            children: [
              { field: "2F_QUAY", headerName: "LD" },
              { field: "2E_QUAY", headerName: "MT" },
            ],
          },
          {
            field: "size40",
            headerName: "40'",
            minWidth: 80,
            children: [
              { field: "4F_QUAY", headerName: "LD" },
              { field: "4E_QUAY", headerName: "MT" },
            ],
          },
          {
            field: "TL_QUAY",
            headerName: t("weight"),
          },
        ],
      },
    ],
    [t]
  );

  const handleSelectShip = (value: any) => {
    form.setFieldsValue({ shipSelected: value.shipKey });
    setShipCD(value.shipCD);
  };

  const fetchData = async (
    shipKey: string,
    shipCD?: string,
    imEx?: string,
    atw?: string,
    atcd?: string,
    atwl?: string,
    atc?: string
  ) => {
    try {
      const res = await getBaoCaoBienBanKetToanGiaoNhanHang(
        shipKey,
        shipCD,
        imEx,
        atw,
        atcd,
        atwl,
        atc
      );
      const allData = res.data.data;
      setRowData(allData);
      if (allData.length === 0) {
        toast.warning("No data found");
      } else {
        toast.success("Data loaded successfully !");
      }
    } catch (error: any) {
      toast.error(error);
    }
  };

  const onFinish = (values: any) => {
    const atw = values.atw ? values.atw.toISOString() : "";
    const atcd = values.atcd ? values.atcd.toISOString() : "";
    const atwl = values.atwl ? values.atwl.toISOString() : "";
    const atc = values.atc ? values.atc.toISOString() : "";
    console.log("🚀 values", atw, atcd);
    if (!values.shipSelected) {
      toast.warning("Please select ship");
      return;
    } else {
      fetchData(
        values.shipSelected,
        shipCD,
        selectedType === "import" ? "I" : "E",
        atw,
        atcd,
        atwl,
        atc
      );
    }
  };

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
            <div style={{ width: "100%" }}>
              <Form form={form} onFinish={onFinish}>
                <div style={{ marginBottom: "-1px" }}>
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
                    <div style={{ display: "flex", width: "100%" }}>
                      <Col style={{ width: "19%" }}>
                        <Form.Item name="shipSelected">
                          <InputShip onSelectShip={handleSelectShip} />
                        </Form.Item>
                      </Col>
                      <Col style={{ width: "19%" }} className="gutter-row">
                        <div
                          style={{
                            border: "1px solid #d9d9d9",
                            height: "36px",
                            borderRadius: "8px",
                          }}
                        >
                          <Form.Item name="event">
                            <Radio.Group
                              onChange={(e) => setSelectedType(e.target.value)}
                              style={{
                                display: "flex",
                                gap: "12px",
                                textAlign: "center",
                                justifyContent: "space-around",
                              }}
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
                          marginTop: "1px",
                        }}
                      />
                      {/* </Col> */}
                      <Col style={{ width: "19%" }}>
                        <Form.Item name="atw">
                          <CdatePicker
                            label={t("dischargingCommenced")}
                            disabled={false}
                            style={{ width: "100%", height: "36px" }}
                          />
                        </Form.Item>
                      </Col>
                      <Col style={{ width: "19%" }}>
                        <Form.Item name="atcd">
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
                          marginTop: "1px",
                        }}
                      />
                      {/* </Col> */}
                      <Col style={{ width: "19%" }}>
                        <Form.Item name="atwl">
                          <CdatePicker
                            label={t("loadingCommenced")}
                            disabled={false}
                            style={{ width: "100%", height: "36px" }}
                          />
                        </Form.Item>
                      </Col>
                      <Col style={{ width: "19%" }}>
                        <Form.Item name="atc">
                          <CdatePicker
                            label={t("loadingCompleted")}
                            disabled={false}
                            style={{ width: "100%", height: "36px" }}
                          />
                        </Form.Item>
                      </Col>
                      <Col style={{ width: "9%" }}>
                        <Form.Item name="">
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
                  gap: "12px",
                }}
                className=""
              >
                <AgGridComponent
                  rowData={rowData}
                  columnDefs={columnDefsImport}
                  gridRef={gridRef}
                  maxRowsVisible={10}
                />
              </div>
            </>
          }
          content3={
            <div
              style={{ display: "flex", flexDirection: "column", gap: "24px" }}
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
