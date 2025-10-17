/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { getRestowContainer } from "@/services/rp/api";
import { Button, Col, Form } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import { AgGridReact } from "@ag-grid-community/react";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import ContReport from "@/components/report/ContReport";
import dayjs from "dayjs";

interface FormValues {
  shipKey: string,
  operationCode?: string,
  fe?: string,
  jobTypeRf?: string,
}

function RestowContainerReport() {
  const t = useTranslations("RestowContainerReport");
  const mes = useTranslations("HandleNotion");
  const [fullData, setFullData] = useState<any>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);

  const fetchData = useCallback(async (
    shipKey: string,
    operationCode?: string,
    fe?: string,
    jobTypeRf?: string,
  ) => {
    if (!shipKey) {
      showWarning(mes("warning.selectShipFirst"));
      return;
    }
    try {
      const response = await getRestowContainer(
        shipKey,
        operationCode,
        fe,
        jobTypeRf,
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
    fetchData(shipKey, values.operationCode, values.fe, values.jobTypeRf);
  };

  const columnDefs = [
    { headerName: t("Operator"), field: "oprCd", editable: false },
    { headerName: "Container", field: "cntrCd", editable: false },
    { headerName: t("Size"), field: "localSzpt", editable: false },
    { headerName: t("ISO Size"), field: "isoSzpt", editable: false },
    { headerName: t("fullEmpty"), field: "status", editable: false },
    { headerName: t("Cargo Type"), field: "cargoType", editable: false },
    { headerName: t("Weight"), field: "cmdWeight", editable: false },
    { headerName: t("Loading Port"), field: "portCd", editable: false },
    { headerName: t("Discharge Port"), field: "pod", editable: false },
    { headerName: t("Destination Port"), field: "fpod", editable: false },
    { headerName: t("Old Position"), field: "oldPos", editable: false },
    { headerName: t("Yard Position"), field: "vPos", editable: false },
    { headerName: t("New Position"), field: "newPos", editable: false },
    { headerName: t("Shift Time"), field: "shiftTime", editable: false },
    {
      headerName: t("Completion Date"), field: "fdate", editable: false,
      valueFormatter: (params: any) => {
        const date = dayjs(params.value);
        return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
      },
    },
    { headerName: t("Note"), field: "note", editable: false },
    { headerName: t("Work Direction"), field: "jobTypeRf", editable: false },
  ];

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  return (
    <div className="restowContainerReport_area">
      <LayoutContent
        layoutType={3}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
          >
            <div style={{ display: "flex", alignItems: "center", width: "100%", gap: 12 }}>
              <Col style={{ width: "100%" }}>
                <Form.Item style={{ marginBottom: 0 }} name="shipKey">
                  <InputShip onSelectShip={handleSelectShip} />
                </Form.Item>
              </Col>
              <Col style={{ width: "100%" }}>
                <Form.Item style={{ marginBottom: 0 }} name="operationCode">
                  <CoperatorSelect
                    isOpr
                    style={{ width: "100%", height: 36 }}
                    label={t("Operator")}
                  />
                </Form.Item>
              </Col>
              <Col style={{ width: "100%" }}>
                <Form.Item name="fe">
                  <CFESelect style={{ width: "100%", height: 36 }} label={"F/E"} />
                </Form.Item>
              </Col>
              <Col style={{ width: "100%" }}>
                <Form.Item name="jobTypeRf">
                  <Cselect
                    style={{ width: "100%", height: 36 }}
                    label={t("Work Direction")}
                    options={[
                      { value: null, label: "*" },
                      { value: "SL", label: "Shifting Loading" },
                      { value: "SD", label: "Shifting Discharge" },
                      { value: "SS", label: "Shifting In Bay" },
                    ]}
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
                    width: "100%",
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
        }
        content2={
          <div className="restowContainerReport_ct2">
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
    </div>
  );
}

export default RestowContainerReport;
