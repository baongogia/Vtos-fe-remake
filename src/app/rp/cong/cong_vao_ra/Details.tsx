/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { getGateInOut_Detail } from "@/services/rp/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";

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
  setFullData,
}: {
  filter: any;
  onSubmit: number;
  activeTabKey: string;
  setFullData: (data: SumCont) => void;  // Sửa lại kiểu dữ liệu
}) {
  const t = useTranslations("GateInOut");
  const [isClient, setIsClient] = useState(false);
  const mes = useTranslations("HandleNotion");

  const [rowData, setRowData] = useState<any[]>([]);
  const gridRef = useRef<AgGridReact>(null);


  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: t("containerNumber"),
        field: "soContainer",
        pinned: "left" as const,
      },
      { headerName: t("orderNumber"), field: "soLenh", pinned: "left" as const },
      {
        headerName: t("shipSchedule"),
        field: "lichTrinhTau",
        pinned: "left" as const,
      },
      {
        headerName: t("operator"),
        field: "hangKhaiThac",
        pinned: "left" as const,
      },
      {
        headerName: t("internalSize"),
        field: "kichCoNoiBo",
        pinned: "left" as const,
      },
      { headerName: t("ISOSize"), field: "kichCoISO" },
      { headerName: t("F/E"), field: "fe" },
      { headerName: t("weight"), field: "trongLuong" },
      { headerName: t("VGM"), field: "vgm", type: "boolean" },
      { headerName: t("class"), field: "class" },
      { headerName: t("temperature"), field: "nhietDo" },
      { headerName: t("vent"), field: "vent" },
      { headerName: t("sealNumber"), field: "soNiemChi" },
      { headerName: t("sealNumber1"), field: "soNiemChi1" },
      { headerName: t("sealNumber2"), field: "soNiemChi2" },
      { headerName: t("containerCondition"), field: "tinhTrangContainer" },
      { headerName: t("inOut"), field: "vaoRa" },
      { headerName: t("containerIntoYard"), field: "containerVaoBai" },
      { headerName: t("containerOutOfYard"), field: "containerRaBai" },
      { headerName: t("truckEnterGate"), field: "xeVaoCong" },
      { headerName: t("truckExitGate"), field: "xeRaCong" },
      { headerName: t("yardStorageDays"), field: "soNgayLuuBai" },
      { headerName: t("vehicle"), field: "phuongTien" },
      { headerName: t("truckOrBargeNumber"), field: "soXe" },
      { headerName: t("trailerNumber"), field: "soRoMooc" },
      { headerName: t("equipment"), field: "thietBi" },
      { headerName: t("yardPosition"), field: "viTriBai" },
      { headerName: t("plan"), field: "phuongAn" },
      { headerName: t("owner"), field: "chuHang" },
      { headerName: t("cargo"), field: "hangHoa" },
      { headerName: t("cargoType"), field: "loaiHang" },
      { headerName: t("billNumber"), field: "soBill" },
      { headerName: t("bookingNumber"), field: "soBooking" },
      { headerName: t("domesticOrForeign"), field: "hangNoiNgoai" },
      { headerName: t("transshipmentPort"), field: "cangChuyen" },
      { headerName: t("deliveryPort"), field: "cangGiaoNhan" },
      { headerName: t("note"), field: "ghiChu" },
      { headerName: t("TLHQ"), field: "tlhq" },
      { headerName: t("TKHNXN"), field: "tkhnxn" },
      { headerName: t("dischargePort"), field: "cangDo" },
      { headerName: t("destinationPort"), field: "cangDich" },
      { headerName: t("UNNO"), field: "unno" },
      { headerName: t("enterGate"), field: "congVao" },
      { headerName: t("exitGate"), field: "congRa" },
      { headerName: t("PTGN"), field: "ptgn" },
      { headerName: t("DTTT"), field: "dttt" },
      { headerName: t("paymentMethod"), field: "httt" },
      { headerName: t("invoiceNumber"), field: "soHoaDon" },
      { headerName: t("PTCNumber"), field: "soPtc" },
      {
        headerName: t("lateOrderDelivery"),
        field: "giaoQuaHanLenh",
        type: "boolean",
      },
    ],
    [t]
  );

  const fetchData = useCallback(async () => {
    if (!filter.timeIn || !filter.timeOut) {
      toast.warning("Please select date");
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
          toast.warning(mes("nofind"));
        } else {
          toast.success(mes("successs"));
        }
      } catch (error: any) {
        toast.error(error.response.data.message);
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
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        maxRowsVisible={12}
        columnFlex={0}
        gridRef={React.createRef()}
      />
    </>
  );
}
export default Detail;
