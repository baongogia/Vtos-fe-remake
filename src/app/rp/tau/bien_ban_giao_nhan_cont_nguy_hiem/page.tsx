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
import { getHandoverRecordDangerousContainer } from "@/services/rp/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";

interface DangerousContainer {
  oprCD: string;
  cntrNo: string;
  localSize: string;
  isoSize: string;
  status: string;
  cargoType: string;
  weight: string;
  sealNo: string;
  sealNo1: string;
  sealNo2: string;
  class: string;
  unno: string;
  pod: string;
  yardPosition: string;
  shipPosition: string;
  fDate: Date;
  cargo: string;
  note: string;
}

function DangerousGoodsContainerHandoverRecord() {
  const t = useTranslations("DangerousGoodsContainerHandoverRecord");
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<DangerousContainer[]>([]);
  const [fullData, setFullData] = useState<any>();

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "oprCD", headerName: t("operatorCode"), editable: false },
      { field: "cntrNo", headerName: t("containerNumber"), cellEditorParams: { maxLength: 11 }, editable: false },
      { field: "localSize", headerName: t("localSize"), editable: false },
      { field: "isoSize", headerName: t("isoSize"), editable: false },
      { field: "status", headerName: t("status"), editable: false },
      { field: "cargoType", headerName: t("cargoType"), editable: false },
      { field: "weight", headerName: t("weight"), editable: false },
      { field: "sealNo", headerName: t("sealNumber"), editable: false },
      { field: "sealNo1", headerName: t("sealNumber1"), editable: false },
      { field: "sealNo2", headerName: t("sealNumber2"), editable: false },
      { field: "class", headerName: t("class"), editable: false },
      { field: "unno", headerName: t("unno"), editable: false },
      { field: "pod", headerName: t("portOfDestination"), editable: false },
      { field: "yardPosition", headerName: t("yardPosition"), editable: false },
      { field: "shipPosition", headerName: t("shipPosition"), editable: false },
      { field: "fDate", headerName: t("finishDate"), editable: false },
      { field: "cargo", headerName: t("cargo"), editable: false },
      { field: "note", headerName: t("note"), editable: false },
    ],
    [t]
  );
  const handleSelectedShip = (ship: any) => {
    form.setFieldsValue({
      shipKey: ship.shipKey,
    });
  };

  const fetchData = useCallback(
    async (
      shipKey?: string,
      contClass?: string,
      operationCode?: string,
      status?: string
    ) => {
      try {
        const response = await getHandoverRecordDangerousContainer(
          shipKey,
          contClass,
          operationCode,
          status
        );
        const allData = response.data.data;
        setRowData(allData);
        setFullData(response.data.sumCont);

        if (allData.length === 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
      } catch (error: any) {
        showError(error?.message);
      }
    },
    [mes]
  );

  const onFinish = async (values: any) => {
    const { shipKey, contClass, operationCode, status } = values;
    fetchData(shipKey, contClass, operationCode, status);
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
      layoutType={3}
      content1={
        <div className="dangerContainerHandoverRecord_area-ct1">
          <Form form={form} onFinish={onFinish}>
            <div style={{ display: "flex", alignItems: "center", width: "100%", gap: 12 }}>

              <Col className="gutter-row" style={{ width: "100%" }}>
                <Form.Item name={"shipKey"} style={{ marginBottom: 0 }}>
                  <InputShip onSelectShip={handleSelectedShip} />
                </Form.Item>
              </Col>
              <Col className="gutter-row" style={{ width: "100%" }}>
                <Form.Item name={"status"} style={{ marginBottom: 0 }}>
                  <CFESelect
                    label={t("status")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" style={{ width: "100%" }}>
                <Form.Item name={"contClass"} style={{ marginBottom: 0 }}>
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
                <Form.Item name={"operationCode"} style={{ marginBottom: 0 }}>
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
                    textAlign: "center",
                    color: "#EFB008",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                    marginLeft: "0px !important"
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                </Button>
              </Col>
            </div>
          </Form>
        </div>
      }
      content2={
        <div className="dangerContainerHandoverRecord_area-ct2">
          <ContReport
            fullData={fullData}
            hiddenItems={["20r", "40r", "45r"]}
          />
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
        </div>
      }
    />
  );
}

export default DangerousGoodsContainerHandoverRecord;
