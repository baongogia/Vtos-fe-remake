/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showInfo } from "@/hooks/useNotification";
import { getBaoCaoSanLuongXepDoContTheoSaLan } from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";

interface SumCont {
  sum20f: number;
  sum20e: number;
  sum40f: number;
  sum40e: number;
  sum45f: number;
  sum45e: number;
  sum20frf: number;
  sum20erf: number;
  sum40erf: number;
  sum40frf: number;
  totalContainers: number;
  totalTeu: number;
  totalWeight: number;
}

interface DetailsProps {
  filter: any;
  onSubmit: number;
  setFullData: (data: SumCont) => void;
}
export default function Details({ filter, onSubmit, setFullData }: DetailsProps) {
  const t = useTranslations("ContainerLoadingUnloadingProductivityReportBarge");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const columnDefs = [
    { headerName: t("containerNumber"), field: "containerNo" },
    { headerName: t("operator"), field: "operationCode" },
    { headerName: t("size"), field: "sizeType" },
    { headerName: t("isoSize"), field: "isoSizeType" },
    { headerName: t("feIndicator"), field: "status" },
    { headerName: t("shipName"), field: "shipName" },
    { headerName: t("receiptDate"), field: "berthDate" },
    { headerName: t("inboundTrip"), field: "imVoy" },
    { headerName: t("outboundTrip"), field: "exVoy" },
    { headerName: t("cargoType"), field: "cargoTypeName" },
    { headerName: t("cargo"), field: "cmdId" },
    { headerName: t("temperature"), field: "temperature" },
    { headerName: t("class"), field: "class" },
    { headerName: t("pod"), field: "pod" },
    { headerName: t("fpod"), field: "fpod" },
    { headerName: t("bargeNameYearTrip"), field: "bargeInfo" },
    { headerName: t("weight"), field: "cmdWeight" },
    { headerName: t("sealNumber"), field: "sealNo" },
    { headerName: t("domesticInternational"), field: "isLocal" },
    { headerName: t("status"), field: "status" },
    { headerName: t("yardPosition"), field: "yardPosition" },
    { headerName: t("completionDate"), field: "fDate" },
    { headerName: t("method"), field: "cjModeOutCd" },
    { headerName: t("gnMethod"), field: "dMethodOutCd" },
    { headerName: t("bookingNumber"), field: "bookingNo" },
    { headerName: t("billOfLading"), field: "blNo" },
    { headerName: t("owner"), field: "cusName" },
    { headerName: t("customsStatus"), field: "ctlhq" },
    { headerName: t("note"), field: "note" },
    { headerName: t("transferPort"), field: "transist" },
    { headerName: t("deliveryPort"), field: "terminalCode" },
  ];
  const [rowData, setRowData] = useState([]);
  const fetchData = React.useCallback(
    async (
      operationCode: string,
      cntrClassCd: string,
      cargoTypeName: string,
      sizeType: string,
      isLocal: string,
      fe: string,
      terminalCode: string,
      deliverType: string,
      shipKey: string,
      rdOin: string,
      fromDate: string,
      toDate: string,
      cbQuy: string
    ) => {
      try {
        const res = await getBaoCaoSanLuongXepDoContTheoSaLan(
          operationCode,
          cntrClassCd,
          cargoTypeName,
          sizeType,
          isLocal,
          fe,
          terminalCode,
          deliverType,
          shipKey,
          rdOin,
          fromDate,
          toDate,
          cbQuy
        );
        const allData = res.data.data;
        setRowData(allData);
      setFullData(res.data.sumCont);
        showInfo(mes("successs"));
      } catch (error: any) {
        showError(error.message);
      }
    },
    []
  );

  useEffect(() => {
    if (onSubmit > 0) {
      fetchData(
        filter.operationCode,
        filter.cntrClassCd,
        filter.cargoTypeName,
        filter.sizeType,
        filter.isLocal,
        filter.fe,
        filter.terminalCode,
        filter.deliverType,
        filter.selectedShip,
        filter.rdOin,
        filter.fromDate,
        filter.toDate,
        ""
      );
    }
  }, [onSubmit, fetchData, filter]);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  return (
    <AgGridComponent
      rowData={rowData}
      columnDefs={columnDefs}
      maxRowsVisible={42}
      columnFlex={0}
      gridRef={React.createRef()}
      showSearch={false}
      inputSearchProps={{
        id: "filter-text-box",
        placeholder: ("Tìm kiếm..."),
        onInput: onFilterTextBoxChanged,
      }}
    />
  );
}
