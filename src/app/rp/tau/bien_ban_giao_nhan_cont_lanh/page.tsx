/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import ContReport from "@/components/report/ContReport";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getColdContainerHandover } from "@/services/rp/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Tooltip } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CSizeMultiSelect from "@/components/basicUI/CapiSelect/SizeMultiSelect";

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
  const [fullData, setFullData] = useState<any>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("containerNumber"), cellEditorParams: { maxLength: 11 } },
      { field: "oprCd", headerName: t("operatorCode") },
      { field: "isoSztp", headerName: t("isoSize") },
      { field: "cntrClass", headerName: t("class") },
      { field: "sealNo", headerName: t("sealNumber") },
      { field: "sealNo1", headerName: t("sealNumber1") },
      { field: "sealNo2", headerName: t("sealNumber2") },
      { field: "pod", headerName: t("portOfDestination") },
      { field: "portCd", headerName: t("loadingPort") },
      { field: "temperature", headerName: t("setUpTemperature") },
      { field: "inTemp", headerName: t("realTemperature1") },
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
      setFullData(res.data.sumCont);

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
    <div>
      <LayoutContent
        layoutType={3}
        content1={
          <div className="restowContainerReport_ct1">
            <Form
              form={form}
              onFinish={onFinish}
              style={{ display: "flex", alignItems: "center" }}
            >
              <div style={{ display: "flex", alignItems: "center", width: "100%", gap: 12 }}>
                <Col className="gutter-row" style={{ width: "100%" }}>
                  <Form.Item
                    name={"shipKey"}
                  >
                    <InputShip onSelectShip={handleSelectedShip} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "100%" }}>
                  <Form.Item
                    name={"isoSize"}
                  >
                    <CSizeMultiSelect
                      label={t("isoSize")}
                      mode="multiple"
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                      maxTagCount="responsive" // Đảm bảo số lượng thẻ hiển thị phù hợp
                      maxTagPlaceholder={(omittedValues) => (
                        <Tooltip
                          overlayStyle={{ pointerEvents: "none" }}
                          title={omittedValues
                            .map(({ label }) => label)
                            .join(", ")}
                        >
                          <span>+{omittedValues.length} more</span>
                        </Tooltip>
                      )}
                      allowClear
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "100%" }}>
                  <Form.Item name="cntrClass" style={{ margin: 0 }}>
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
                  <Form.Item name={"oprCd"} style={{ margin: 0 }}>
                    <CoperatorSelect
                      label={t("operatorCode")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                      isOpr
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
                      color: "#EFB008",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                  </Button>
                </Col>
                {/* </Row> */}
              </div>

            </Form>
          </div>
        }
        content2={
          <div className="restowContainerReport_ct2">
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
            <ContReport
              fullData={fullData}
              hiddenItems={["20r", "40r", "45r"]}
            />
          </div>
        }
      />
    </div>
  );
}

export default ColdContainerHandoverRecord;
