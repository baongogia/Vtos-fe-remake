/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { getOOGHandoverRecord } from "@/services/rp/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";

interface FormValues {
  shipKey: string,
  cntrClass?: string,
  oprCD?: string,
  status?: string,
}

interface SumCont {
  sum20f: number;
  sum20e: number;
  sum40f: number;
  sum40e: number;
  sum45f: number;
  sum45e: number;
  totalContainers: number;
  totalTeu: number;
  totalWeight: number;
}

function OOGContainerHandoverRecord() {
  const t = useTranslations("OOGContainerHandoverRecord");
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
    const [rowData, setRowData] = useState<any[]>([]);
    const [fullData, setFullData] = useState<SumCont>({
      sum20f: 0,
      sum20e: 0,
      sum40f: 0,
      sum40e: 0,
      sum45f: 0,
      sum45e: 0,
      totalContainers: 0,
      totalTeu: 0,
      totalWeight: 0,
    });

    const fetchData = useCallback(async (
      shipKey: string,
      cntrClass?: string,
      oprCD?: string,
      status?: string,
    ) => {
      if (!shipKey) {
        toast.warning(mes("warning.selectShipFirst"));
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
              toast.warning(mes("nofind"));
            } else {
              toast.success(mes("successs"));
            }
          } catch (error: any) {
            toast.error(error.response.data.message);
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
      { field: "cntrNo", headerName: t("containerNumber") },
      { field: "oprCD", headerName: t("operatorCode") },
      { field: "localSize", headerName: t("localSize") },
      { field: "isoSize", headerName: t("isoSize") },
      { field: "status", headerName: t("status") },
      { field: "class", headerName: t("class") },
      { field: "cargoType", headerName: t("cargoType") },
      { field: "weight", headerName: t("weight") },
      { field: "sealNo", headerName: t("sealNumber") },
      { field: "oogTop", headerName: t("oogTop") },
      { field: "oogLeft", headerName: t("oogLeft") },
      { field: "oogRight", headerName: t("oogRight") },
      { field: "oogFront", headerName: t("oogFront") },
      { field: "oogBack", headerName: t("oogBack") },
      { field: "pod", headerName: t("portOfDestination") },
      { field: "shipPosition", headerName: t("shipPosition") },
      { field: "fDate", headerName: t("finishDate") },
      { field: "bookNo", headerName: t("bookingNumber") },
      { field: "cargo", headerName: t("cargo") },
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
          <Form
          form={form}
          onFinish={onFinish}
          >
            <Row gutter={12} style={{ display: "flex", alignItems: "center" }}>
              <Col className="gutter-row" span={6}>
                <Form.Item style={{ marginBottom: 0 }} name="shipKey">
                <InputShip onSelectShip={handleSelectShip} />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={6}>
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
              <Col className="gutter-row" span={5}>
                <Form.Item style={{ marginBottom: 0 }} name="oprCD">
                  <CoperatorSelect
                    label={t("operatorCode")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={5}>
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
              <Col className="gutter-row" span={2}>
                <Button
                  className="btn-query"
                  type="default"
                  htmlType="submit"
                  style={{
                    padding: "18px",
                    width: "100%",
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
            maxRowsVisible={10}
            columnFlex={0}
            gridRef={gridRef}
          />
        </>
      }
      content3={
              <>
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
                        <span><b>{t("totalcont")}:</b></span>
                        <span>
                          <b>
                            <Form.Item name="totalContainers" initialValue={0} noStyle>
                              <span>{fullData?.totalContainers ?? 1}</span>
                            </Form.Item>
                          </b>
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: "12px" }}>
                        <span><b>{t("totalteu")}:</b></span>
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
                      <span><b>{t("totalweight")}:</b></span>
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
              </>
            }
    />
  );
}

export default OOGContainerHandoverRecord;
