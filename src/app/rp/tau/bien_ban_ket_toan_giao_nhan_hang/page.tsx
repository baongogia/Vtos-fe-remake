/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Button, Col, Form, Radio, Row } from "antd";
import { useTranslations } from "next-intl";
import LayoutContent from "@/components/layoutContent";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import InputShip from "@/components/chooseShip";
import "./index.scss";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import CRadio from "@/components/basicUI/Cradio";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { getBaoCaoBienBanKetToanGiaoNhanHang } from "@/services/rp/api";
import CRangePicker from "@/components/basicUI/CrangePicker";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import dayjs from "dayjs";
import ContReport from "@/components/report/ContReport";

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
  const [fullData, setFullData] = useState<any>(null);
  const mes = useTranslations("HandleNotion");
  const [dischargingFromDate, setDischargingFromDate] = useState<dayjs.Dayjs | null>(
    dayjs().startOf("day")
  );
  const [dischargingToDate, setDischargingToDate] = useState<dayjs.Dayjs | null>(
    dayjs().startOf("day")
  );
  const [loadingFromDate, setLoadingFromDate] = useState<dayjs.Dayjs | null>(
    dayjs().endOf("day")
  );
  const [loadingToDate, setLoadingToDate] = useState<dayjs.Dayjs | null>(
    dayjs().endOf("day")
  );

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
      setFullData(res.data.sumCont);

      if (allData.length === 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (error: any) {
      showError(error);
    }
  };

  const onFinish = (values: any) => {
    const atw = dischargingFromDate ? dayjs(dischargingFromDate).toISOString() : "";
    const atcd = dischargingToDate ? dayjs(dischargingToDate).toISOString() : "";
    const atwl = loadingFromDate ? dayjs(loadingFromDate).toISOString() : "";
    const atc = loadingToDate ? dayjs(loadingToDate).toISOString() : "";

    if (!values.shipSelected) {
      showWarning(mes("warning.selectShipFirst"));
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
    <>
      <div className="cargoHandoverReconciliationRecord-area">
        <LayoutContent
          layoutType={3}
          content1={
            <div style={{ width: "100%" }}>
              <Form
                form={form}
                onFinish={onFinish}
                initialValues={{
                  dischargingDate: [dayjs().startOf("day"), dayjs().endOf("day")],
                  loadingDate: [dayjs().startOf("day"), dayjs().endOf("day")],
                  event: "import",
                }}
              >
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
                      <Col style={{ width: "23%" }}>
                        <Form.Item name="shipSelected">
                          <InputShip onSelectShip={handleSelectShip} />
                        </Form.Item>
                      </Col>
                      <Col style={{ width: "23%" }} className="gutter-row">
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
                      <Col style={{ width: "23%" }}>
                        <Form.Item name="dischargingDate">
                          <CRangePicker
                            label={t("dischargingDate")}
                            placeholder={[t("dateCommenced"), t("dateCompleted")]}
                            className="input-field"
                            onChange={(dates) => {
                              if (dates && dates[0] && dates[1]) {
                                // Lấy giá trị timeIn và timeOut dưới dạng ISO string
                                setDischargingFromDate(dates[0]);
                                setDischargingToDate(dates[1]);
                              } else {
                                setDischargingFromDate(null);
                                setDischargingToDate(null);
                              }
                            }}
                            style={{ width: "100%", height: 36 }}
                          />
                        </Form.Item>
                      </Col>
                      <Col style={{ width: "23%" }}>
                        <Form.Item name="loadingDate">
                          <CRangePicker
                            label={t("loadingDate")}
                            placeholder={[t("dateCommenced"), t("dateCompleted")]}
                            className="input-field"
                            onChange={(dates) => {
                              if (dates && dates[0] && dates[1]) {
                                // Lấy giá trị timeIn và timeOut dưới dạng ISO string
                                setLoadingFromDate(dates[0]);
                                setLoadingToDate(dates[1]);
                              } else {
                                setLoadingFromDate(null);
                                setLoadingToDate(null);
                              }
                            }}
                            style={{ width: "100%", height: 36 }}
                          />
                        </Form.Item>
                      </Col>
                      <Col style={{ width: "8%" }}>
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
            <div className="cargoHandoverReconciliationRecord_area-ct2">
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefsImport}
                gridRef={gridRef}
                maxRowsVisible={10}
                showSearch={true}
                inputSearchProps={{
                  id: "filter-text-box",
                  placeholder: mes("search"),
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
      </div>
    </>
  );
}

export default CargoHandoverReconciliationRecord;
