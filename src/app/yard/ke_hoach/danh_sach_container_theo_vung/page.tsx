/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Row, Form } from "antd"; // Import Modal và InputNumber từ Ant Design
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
// import InputSearch from "@/components/basicUI/InputSearch";
import "./index.scss";
import { getArea } from "@/services/om/api";
import { getContainerListByArea } from "@/services/yard/api";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

// Định nghĩa interface ContainerListByRegion
export interface ContainerListByRegion {
  shipCode: string;
  shipYear: number;
  shipVoy: number;
  imVoy: string;
  exVoy: string;
  ctnNo: string;
  sizeIso: string;
  fullEmpty: string;
  direction: string;
  loadingPort: string;
  dischargePort: string;
  destinationPort: string;
  cargoType: string;
  temperature: string;
}

const ContainerListByRegion: React.FC = () => {
  const t = useTranslations("ContainerListByRegion");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  const isActionRef = useRef("");
  const [area, setArea] = useState<{ value: string; label: string }[]>([]);
  const [selectedArea, setSelectedArea] = useState<string>("");
  const [rowData, setRowData] = useState<ContainerListByRegion[]>([]);

  const getOptions = async () => {
    const trip = await getArea();
    setArea(
      trip.data.data.map((item: any) => {
        return { value: item.area, label: item.area };
      })
    );
  };

  const fetchDataCus = useCallback(async () => {
    if (!selectedArea) {
      return;
    }
    try {
      const res = await getContainerListByArea(selectedArea);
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
  }, [mes, selectedArea]);

  useEffect(() => {
    getOptions();
  }, []);

  useEffect(() => {
    fetchDataCus();
  }, [fetchDataCus]);

  const [columnDefs] = useState<ColDef[]>([
    { field: "shipCD", headerName: t("shipCode"), editable: true },
    { field: "shipYear", headerName: t("shipYear"), editable: true },
    { field: "shipVoy", headerName: t("shipVoy"), editable: true },
    { field: "imVoy", headerName: t("imVoy"), editable: true },
    { field: "exVoy", headerName: t("exVoy"), editable: true },
    { field: "cntrNo", headerName: t("ctnNo"), editable: true, cellEditorParams: { maxLength: 11 } },
    { field: "isoSztp", headerName: t("sizeIso"), editable: true },
    { field: "status", headerName: t("fullEmpty"), editable: true },
    { field: "cntrClass", headerName: t("direction"), editable: true },
    { field: "pol", headerName: t("loadingPort"), editable: true },
    { field: "pod", headerName: t("dischargePort"), editable: true },
    {
      field: "fpod",
      headerName: t("destinationPort"),
      editable: true,
    },
    { field: "cargoType", headerName: t("cargoType"), editable: true },
    { field: "temperature", headerName: t("temperature"), editable: true },
  ]);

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
    <div className="container_list_by_region-area">
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <div style={{ padding: "0px 12px" }}>
              <Row gutter={24} className="filter-area">
                <Form.Item name="area">
                  <Cselect
                    label={t("area")}
                    style={{
                      width: "350px",
                      height: "36px",
                      borderRadius: "4px",
                    }}
                    showSearch
                    options={area}
                    onChange={(value) => {
                      setSelectedArea(value);
                    }}
                  />
                </Form.Item>
                <div className="stack-infor">
                  <span>Stack(20/20HC/40/40HC/45/48): (0/0/0/0/0/0)</span>
                </div>
              </Row>
            </div>
          </>
        }
        content2={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "12px",
              }}
            >
              {/* <InputSearch placeholder={t("search")} /> */}
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              // onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={13}
              // columnFlex={1}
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
    </div>
  );
};

export default ContainerListByRegion;
