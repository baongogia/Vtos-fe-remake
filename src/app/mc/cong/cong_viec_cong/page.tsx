/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getGateJob } from "@/services/mc/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineDelete, AiOutlineLoading3Quarters } from "react-icons/ai";

interface Gate {
  commandNo: string;
  containerNo: string;
  typeOfGateJob: string;
  vessel: string;
  yardPosition: string;
  vehicleNumber: string;
  direction: string;
  isoSize: string;
  fe: string;
  incomingVehicle: string;
  gtt: string;
  entranceGate: string;
}

function GateJob() {
  const t = useTranslations("GateJob");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<Gate[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const isActionRef = useRef("");

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "eirNo", headerName: t("commandNo"), editable: true },
      { field: "cntrNo", headerName: t("containerNo"), editable: true, cellEditorParams: { maxLength: 11 } },
      {
        field: "cGateJob",
        headerName: t("typeOfGateJob"),
        editable: true,
      },
      { field: "shipCD", headerName: t("vessel"), editable: true },
      { field: "yardPos", headerName: t("yardPosition"), editable: true },
      {
        field: "truckNo",
        headerName: t("vehicleNumber"),
        editable: true,
      },
      { field: "cntrClass", headerName: t("direction"), editable: true },
      { field: "isoSztp", headerName: t("isoSize"), editable: true },
      { status: "fe", headerName: t("fe"), editable: true },
      {
        field: "gateInName",
        headerName: t("incomingVehicle"),
        editable: true,
      },
      {
        field: "GTT",
        headerName: "GTT",
        editable: true,
      },
      { field: "yardArea", headerName: t("entranceGate"), editable: true },
    ],
    [t]
  );

  const fetchData = async () => {
    try {
      const res = await getGateJob();
      const data = res.data.data;
      setRowData(data);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu:", error);
      showError(t("APIError"));
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onFinish = useCallback(
    async (values: any) => {
      try {
        console.log(
          `Truy vấn API: eirNo=${values.eirNo}, cntrNo=${values.cntrNo}, cGateJob=${values.cGateJob}`
        );
        const res = await getGateJob(
          [],
          values.eirNo,
          values.cntrNo,
          values.cGateJob
        );
        const allData = res.data.data;
        setRowData(allData);

        if (isActionRef.current !== "action") {
          if (allData.length <= 0) {
            showWarning(mes("nofind"));
          } else {
            showSuccess(mes("successs"));
          }
        }
      } catch (error: any) {
        showError(error.response.data);
      }
    },
    [mes]
  );

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }
  return (
    <LayoutContent
      layoutType={3}
      content1={
        <div
          className="cargo-container"
          style={{ width: "100%", height: "100%" }}
        >
          <Form form={form} onFinish={onFinish}>
            <Row gutter={12}>
              <Col className="gutter-row" span={7}>
                <Form.Item style={{ margin: 0 }} name="eirNo">
                  <CInputLabel label={t("commandNo")} />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={6}>
                <Form.Item style={{ margin: 0 }} name="cntrNo">
                  <CInputLabel label={t("containerNo")} />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={6}>
                <Form.Item style={{ margin: 0 }} name="cGateJob">
                  <CInputLabel label={t("typeOfGateJob")} />
                </Form.Item>
              </Col>
              <Col
                style={{ display: "flex", gap: 12 }}
                className="gutter-row"
                span={3}
              >
                <Button
                  className="query-button"
                  icon={<AiOutlineLoading3Quarters />}
                  style={{
                    padding: "18px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                  }}
                  onClick={() => {
                    form.submit();
                  }}
                >
                  {t("query")}
                </Button>
                <Button
                  className="cancel-button"
                  icon={<AiOutlineDelete />}
                  style={{
                    padding: "18px",
                    border: "1px solid #D83232",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#D83232",
                  }}
                >
                  {t("cancelJob")}
                </Button>
              </Col>
            </Row>
          </Form>
        </div>
      }
      content2={
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            gridRef={gridRef}
            maxRowsVisible={12}
            showExportExcel={true}
            exportFileName="Mẫu-công-việc-cổng.xlsx"
            showSearch={true}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: t("search"),
              onInput: onFilterTextBoxChanged,
            }}
          />
        </>
      }
    />
  );
}

export default GateJob;
