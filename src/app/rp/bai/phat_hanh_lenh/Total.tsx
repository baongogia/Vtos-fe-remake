/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "./style.scss";
import AgGridComponent from "@/components/basicUI/cTableAG";
import ContReport from "@/components/report/ContReport";
import {
  showError,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { SumCont } from "@/model/rp/dtoSumCont";
import {
  containerOrder,
} from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { FaChartBar } from "react-icons/fa";
import { GrDocumentText } from "react-icons/gr";

function Total({
    filter,
    onSubmit,
    activeTabKey,
    // fullData,
  }: {
    filter: any;
    onSubmit: number;
    activeTabKey: string;
    // fullData?: SumCont;
  }) {  
  const t = useTranslations("OrderIssuance");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
    const [toggleViewMode, setToggleViewMode] = useState("doc");
  const [rowData, setRowData] = useState<any[]>([]);
  const [fullData, setFullData] = useState<SumCont>({}); // khởi tạo object rỗng ok

  
  const columnDefs = [
    { headerName: t("orderIssuer"), field: "createdBy", editable: false },
    { headerName: t("orderNumber"), field: "eirNo", editable: false },
    { headerName: t("operator"), field: "operationCode", editable: false },
    { headerName: t("internalSize"), field: "localSizeType", editable: false },
    { headerName: t("ISOSize"), field: "isoSizeType", editable: false },
    { headerName: t("cargoType"), field: "cargoType", editable: false },
    { headerName: t("F/E"), field: "status", editable: false },
    { headerName: t("shipCode"), field: "shipCode", editable: false },
    { headerName: t("year"), field: "shipYear", editable: false },
    { headerName: t("voyage"), field: "shipVoy", editable: false },
    { headerName: t("plan"), field: "cjModeName", editable: false },
    // { headerName: t("paymentObject"), field: "", editable: false },
    { headerName: t("paymentMethod"), field: "paymentType", editable: false },
    { headerName: t("billingTicketNumber"), field: "draftInvNo", editable: false },
  ];

    const fetchData = useCallback(async () => {
      if (!filter.timeIn || !filter.timeOut) {
        showWarning(t("pleaseSelectDate"));
        return;
      }
  
      try {
        const response = await containerOrder(
          filter.hoanTat,
          filter.fromDate,
          filter.toDate,
          filter.shipKey,
          filter.cargoType,
          filter.operationCode,
          filter.transist,
          filter.bookingNo,
          filter.blNo,
          filter.isoSize,
          filter.paymentType,
          filter.createdBy,
          filter.eirNo,
          filter.cjModeCode,
        );
  
        let allData = response?.data?.data;
        if (!Array.isArray(allData)) {
          allData = [];
        }
  
        setRowData(allData);
        setFullData(response.data.sumCont);
        if (allData.length === 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
      } catch (error: any) {
        const msg =
                error?.response?.data?.message ??
                error?.response?.data ??
                error?.message ??
                JSON.stringify(error);
              showError(msg);
      }
    }, [filter, mes, t]);

      useEffect(() => {
        if (onSubmit > 0 && activeTabKey === "2") {
          fetchData();
        }
      }, [onSubmit, fetchData, activeTabKey]);

      const onFilterTextBoxChanged = useCallback(() => {
          gridRef.current!.api.setGridOption(
            "quickFilterText",
            (document.getElementById("filter-text-box") as HTMLInputElement).value
          );
        }, []);

  return (
    <>
          {toggleViewMode === "chart" && Array.isArray(rowData) && rowData.length > 0 ? (
            <div style={{ position: "relative" }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                {/* {renderPieChart(pieChartData.vaoCong, "Vào Cổng")}
                {renderPieChart(pieChartData.raCong, "Ra Cổng")} */}
              </div>
            </div>
          ) : toggleViewMode === "doc" ? (
            <>
              <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={12}
            columnFlex={0}
            gridRef={React.createRef()}
            showSearch={false}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: "Tìm kiếm...",
              onInput: onFilterTextBoxChanged,
            }}
          />
              <ContReport fullData={fullData} hiddenItems={["20r", "40r", "45r"]} />
            </>
          ) : null}
    
          <div className="toggle-button-container">
            <div className="toggle-button gd">
              <div className="btn btn-rect" id="custom-switch">
                <input
                  onClick={() => {
                    const newMode = toggleViewMode === "chart" ? "doc" : "chart";
                    setToggleViewMode(newMode);
                  }}
                  type="checkbox"
                  className="checkbox"
                />
                <div className="knob">
                  <span>{toggleViewMode === "chart" ? <FaChartBar color="white" /> : <GrDocumentText color="white" />}</span>
                </div>
                <div className="btn-bg" />
              </div>
            </div>
          </div>
        </>
  );
}

export default Total;
