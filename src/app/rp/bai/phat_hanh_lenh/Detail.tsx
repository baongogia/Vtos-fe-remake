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
import { containerOrderDetails } from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";

function Detail({
  filter,
  onSubmit,
  activeTabKey,
  // setFullData,
}: {
  filter: any;
  onSubmit: number;
  activeTabKey: string;
  // setFullData: (data: SumCont) => void;  // Sửa lại kiểu dữ liệu
}) {
  const t = useTranslations("OrderIssuance");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [fullData, setFullData] = useState<SumCont>({}); // khởi tạo object rỗng ok

  const fetchData = useCallback(async () => {
    if (!filter.fromDate || !filter.toDate) {
      showWarning(t("pleaseSelectDate"));
      return;
    } else {
      try {
        const response = await containerOrderDetails(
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
          filter.terminal,
          filter.createdBy,
          filter.eirNo,
          filter.cjModeCode,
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
        const msg =
                error?.response?.data?.message ??
                error?.response?.data ??
                error?.message ??
                JSON.stringify(error);
              showError(msg);
      }
    }
  }, [filter, mes, t]);

  const columnDefsDetails = [
    { headerName: t("containerNumber"), field: "containerNo", editable: false },
    { headerName: t("orderNumber"), field: "eirNo", editable: false },
    { headerName: t("electricityConnectionDate"), field: "datePlugIn", editable: false },
    { headerName: t("orderDate"), field: "issueDate", editable: false },
    { headerName: t("electricityUsageLimit"), field: "expPluginDate", editable: false },
    { headerName: t("passThroughPort"), field: "bXnvc", type: "boolean", editable: false },
    { headerName: t("operator"), field: "operationCode", editable: false },
    { headerName: t("internalSize"), field: "kichCoNoiBo", editable: false },
    { headerName: t("ISOSize"), field: "localSizeType", editable: false },
    { headerName: t("cargoType"), field: "isoSizeType", editable: false },
    { headerName: t("F/E"), field: "status", editable: false },
    { headerName: t("shipName"), field: "shipName", editable: false },
    { headerName: t("year"), field: "shipYear", editable: false },
    { headerName: t("voyage"), field: "shipVoy", editable: false },
    { headerName: t("plan"), field: "cjModeCode", editable: false },
    { headerName: t("method"), field: "dMethodCode", editable: false },
    { headerName: t("vehicle"), field: "isTruckBarge", editable: false },
    { headerName: t("weight"), field: "cmdWeight", editable: false },
    { headerName: t("billNumber"), field: "blNo", editable: false },
    { headerName: t("bookingNumber"), field: "bookingNo", editable: false },
    { headerName: t("sealNumber"), field: "sealNo", editable: false },
    { headerName: t("sealNumber1"), field: "sealNo1", editable: false },
    { headerName: t("sealNumber2"), field: "sealNo2", editable: false },
    { headerName: t("containerReturnPlace"), field: "retLocation", editable: false },
    { headerName: t("domesticOrForeign"), field: "isLocal", editable: false },
    { headerName: t("paymentObjectType"), field: "payerType", editable: false },
    { headerName: t("paymentObject"), field: "cusName", editable: false },
    { headerName: t("paymentMethod"), field: "paymentType", editable: false },
    { headerName: t("note"), field: "note", editable: false },
    { headerName: t("orderIssuer"), field: "createdBy", editable: false },
    { headerName: t("billingTicketNumber"), field: "draftInvNo", editable: false },
    { headerName: t("invoiceNumber"), field: "invNo", editable: false },
    { headerName: t("issueDate"), field: "berthDate", editable: false },
    { headerName: t("orderHandler"), field: "nameDd", editable: false },
    { headerName: t("phoneNumber"), field: "personalCode", editable: false },
    { headerName: t("dischargePort"), field: "pod", editable: false },
    { headerName: t("destinationPort"), field: "fpol", editable: false },
  ];

  useEffect(() => {
    if (onSubmit > 0 && activeTabKey === "1") {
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
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefsDetails}
        maxRowsVisible={15}
        columnFlex={0}
        gridRef={React.createRef()}
        showSearch={true}
        inputSearchProps={{
          id: "filter-text-box",
          placeholder: "Tìm kiếm...",
          onInput: onFilterTextBoxChanged,
        }}
      />
      <ContReport
        fullData={fullData}
        hiddenItems={["20r", "40r", "45r"]}
      />
    </>
  );
}

export default Detail;
