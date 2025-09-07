/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getGateInOut_Detail } from "@/services/rp/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ContReport from "./ContReport";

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
  const t = useTranslations("GateInOut");
  const [isClient, setIsClient] = useState(false);
  const mes = useTranslations("HandleNotion");
  const [rowData, setRowData] = useState<any[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [fullData, setFullData] = useState<SumCont>({
    sum20f: 0,
    sum20e: 0,
    sum40f: 0,
    sum40e: 0,
    sum45f: 0,
    sum45e: 0,
    sum20frf: 0,
    sum20erf: 0,
    sum40erf: 0,
    sum40frf: 0,
    totalContainers: 0,
    totalTeu: 0,
    totalWeight: 0,
  });

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: t("containerNumber"),
        field: "cntrNo",
        cellEditorParams: { maxLength: 11 },
        pinned: "left" as const,
      },
      {
        headerName: t("orderNumber"), field: "eirNo",
        pinned: "left" as const
      },
      {
        headerName: t("shipSchedule"),
        field: "lichTrinhTau",
        pinned: "left" as const, // thiếu
      },
      {
        headerName: t("operator"),
        field: "oprCD",
        pinned: "left" as const,
      },
      {
        headerName: t("internalSize"),
        field: "localSztp",
        pinned: "left" as const,
      },
      { headerName: t("ISOSize"), field: "isoSztp" },
      { headerName: t("F/E"), field: "status" },
      { headerName: t("weight"), field: "cmdWeight" },
      { headerName: t("VGM"), field: "vgm", type: "boolean" },
      { headerName: t("class"), field: "class" },
      { headerName: t("temperature"), field: "temperature" },
      { headerName: t("vent"), field: "vent" },
      { headerName: t("sealNumber"), field: "sealNo" },
      { headerName: t("sealNumber1"), field: "sealNo1" },
      { headerName: t("sealNumber2"), field: "sealNo2" },
      { headerName: t("containerCondition"), field: "contCondition" },
      { headerName: t("inOut"), field: "IsInOut" },
      { headerName: t("containerIntoYard"), field: "containerVaoBai" }, // thiếu 
      { headerName: t("containerOutOfYard"), field: "containerRaBai" }, // thiếu  
      { headerName: t("truckEnterGate"), field: "xeVaoCong" }, // thiếu 
      { headerName: t("truckExitGate"), field: "xeRaCong" }, // thiếu 
      { headerName: t("yardStorageDays"), field: "soNgayLuuBai" }, // thiếu  
      { headerName: t("vehicle"), field: "isTruckBarge" },
      { headerName: t("truckOrBargeNumber"), field: "TruckNo" },
      { headerName: t("trailerNumber"), field: "trailersNumber" },
      { headerName: t("equipment"), field: "thietBi" }, // thiếu  
      { headerName: t("yardPosition"), field: "viTriBai" }, // thiếu 
      { headerName: t("plan"), field: "cjModeCD" },
      { headerName: t("owner"), field: "cusCD" },
      { headerName: t("cargo"), field: "cmdCD" },
      { headerName: t("cargoType"), field: "cargoType" },
      { headerName: t("billNumber"), field: "blNo" },
      { headerName: t("bookingNumber"), field: "bookingNo" },
      { headerName: t("domesticOrForeign"), field: "isLocal" },
      { headerName: t("transshipmentPort"), field: "transist" },
      { headerName: t("deliveryPort"), field: "terminalCD" },
      { headerName: t("note"), field: "note" },
      { headerName: t("TLHQ"), field: "cTLHQ" },
      { headerName: t("TKHNXN"), field: "tkhnxn" }, // thiếu 
      { headerName: t("dischargePort"), field: "pod" },
      { headerName: t("destinationPort"), field: "fpod" },
      { headerName: t("UNNO"), field: "unno" },
      { headerName: t("enterGate"), field: "gateInName" },
      { headerName: t("exitGate"), field: "gateOutName" },
      { headerName: t("PTGN"), field: "dMethodCD" },
      { headerName: t("DTTT"), field: "dttt" }, // thiếu 
      { headerName: t("paymentMethod"), field: "paymentType" },
      { headerName: t("invoiceNumber"), field: "invNo" },
      { headerName: t("PTCNumber"), field: "soPtc" }, // thiếu 
      { headerName: t("lateOrderDelivery"), field: "giaoQuaHanLenh", type: "boolean", }, // thiếu 
    ],
    [t]
  );

  const fetchData = useCallback(async () => {
    if (!filter.timeIn || !filter.timeOut) {
      showWarning(t("pleaseSelectDate"));
      return;
    } else {
      try {
        const response = await getGateInOut_Detail(
          filter.timeIn,
          filter.timeOut,
          filter.chkIn,
          filter.chkOut,
          filter.operationCode,
          filter.cargoType,
          filter.cjModeCD,
          filter.dMethodCD,
          filter.isLocal,
          filter.isTruckBarge,
          filter.paymentType,
          filter.chkQuaHanLenh,
          filter.cmStatus,
          filter.status,
          filter.transistCD,
          filter.terminalCD,
          filter.isoSztp,
          filter.chkStuffUnStuff,
          filter.shipKey,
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
        showError(error.response.data.message);
      }
    }
  }, [filter, mes]);

  useEffect(() => {
    if (onSubmit > 0 && activeTabKey === "1") {
      fetchData();
    }
  }, [onSubmit, fetchData, activeTabKey]);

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
    <>
      <ContReport
        fullData={fullData}
        hiddenItems={["20r", "40r", "45r"]}
      />
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        maxRowsVisible={15}
        columnFlex={0}
        gridRef={gridRef}
        showSearch={true}
      // inputSearchProps={{
      //   id: "filter-text-box",
      //   placeholder: t("search"),
      //   onInput: onFilterTextBoxChanged,
      // }}
      />
    </>
  );
}
export default Detail;
