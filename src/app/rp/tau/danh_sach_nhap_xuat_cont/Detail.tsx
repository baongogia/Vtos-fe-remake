/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./index.scss";
import { getContainerInOutDetail } from "@/services/rp/api";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

export interface Detail {
  cntrNo: string; // Số ctn
  oprCD: string; // Hãng khai thác
  size: string; // Kích cỡ
  sizeIso: string; // Kích cỡ ISO
  fullEmpty: string; // F/E
  shipName: string; // Tên tàu
  arrivalDate: Date; // Ngày cập
  imVoy: string; // Chuyến nhập
  exVoy: string; // Chuyến xuất
  cargoType: string; // Loại hàng
  cargo: string; // Hàng hóa
  temperature: string; // Nhiệt độ
  class: string; // Class
  unNo: string; // UNNO
  dischargePort: string; // Cảng dỡ
  destinationPort: string; // Cảng đích
  weight: number; // Trọng lượng
  sealNumber: string; // Số niêm chì
  sealNumber1: string; // Số niêm chì 1
  sealNumber2: string; // Số niêm chì 2
  yardPosition: string; // Vị trí bãi
  shipPosition: string; // Vị trí tàu
  imYardDate: Date; // Ngày nhập bãi
  exYardDate: Date; // Ngày ra bãi
  equipment: string; // Thiết bị
  truckTractor: string; // Xe đầu kéo
  inboundSolution: string; // Phương án vào
  inboundDeliveryMethod: string; // Phương thức giao nhận vào
  outboundSolution: string; // Phương án ra
  outboundDeliveryMethod: string; // Phương thức giao nhận ra
  owner: string; // Chủ hàng
  blNo: string; // Số vận đơn
  bookingNo: string; // Số booking
  liquidationCustomDutiy: string; // Thanh lý hải quan
  domesticOrForeign: string; // Hàng nội/ngoại
  note: string; // Ghi chú
  transferPort: string; // Cảng chuyển
  deliveryPort: string; // Cảng giao nhận
}

interface DetailProps {
  filter?: {
    direction: string;
    shipKey: string;
    operationCode?: string;
    cargoType?: string;
    isLocal?: string;
    cjModeCode?: string;
    dMethodOutCode?: string;
    cmStatus?: string;
    fe?: string;
    isoSt?: string;
    pod?: string;
    equipment?: string;
  };
  count?: number;
}

const Detail: React.FC<DetailProps> = ({ filter, count }) => {
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("ContainerImportExportList_Detail");
  const mes = useTranslations("HandleNotion")
  const [rowData, setRowData] = useState<Detail[]>(
    Array.from({ length: 10 }, (_, index) => ({
      cntrNo: `CNTR${String(index + 1).padStart(3, "0")}`, // Số container
      oprCD: `OPR${String(index + 1).padStart(3, "0")}`, // Hãng khai thác
      size: index % 2 === 0 ? "20FT" : "40FT", // Kích cỡ
      sizeIso: index % 2 === 0 ? "22G1" : "45G1", // Kích cỡ ISO
      fullEmpty: index % 2 === 0 ? "F" : "E", // F/E
      shipName: `Ship ${index + 1}`, // Tên tàu
      arrivalDate: new Date(), // Ngày cập
      imVoy: `IM${index + 1}`, // Chuyến nhập
      exVoy: `EX${index + 1}`, // Chuyến xuất
      cargoType: "General Cargo", // Loại hàng
      cargo: `Cargo ${index + 1}`, // Hàng hóa
      temperature: `${index * 10}°C`, // Nhiệt độ
      class: "Class A", // Class
      unNo: `UN${1000 + index}`, // UNNO
      dischargePort: `Port D${index + 1}`, // Cảng dỡ
      destinationPort: `Port Dest${index + 1}`, // Cảng đích
      weight: (index + 1) * 1000, // Trọng lượng
      sealNumber: `Seal${index + 1}`, // Số niêm chì
      sealNumber1: `Seal1-${index + 1}`, // Số niêm chì 1
      sealNumber2: `Seal2-${index + 1}`, // Số niêm chì 2
      yardPosition: `Yard Pos ${index + 1}`, // Vị trí bãi
      shipPosition: `Ship Pos ${index + 1}`, // Vị trí tàu
      imYardDate: new Date(), // Ngày nhập bãi
      exYardDate: new Date(), // Ngày ra bãi
      equipment: `Equip ${index + 1}`, // Thiết bị
      truckTractor: `Tractor ${index + 1}`, // Xe đầu kéo
      inboundSolution: `Solution In ${index + 1}`, // Phương án vào
      inboundDeliveryMethod: `Delivery In ${index + 1}`, // Phương thức giao nhận vào
      outboundSolution: `Solution Out ${index + 1}`, // Phương án ra
      outboundDeliveryMethod: `Delivery Out ${index + 1}`, // Phương thức giao nhận ra
      owner: `Owner ${index + 1}`, // Chủ hàng
      blNo: `BL${1000 + index}`, // Số vận đơn
      bookingNo: `Booking${index + 1}`, // Số booking
      liquidationCustomDutiy: "Cleared", // Thanh lý hải quan
      domesticOrForeign: index % 2 === 0 ? "Domestic" : "Foreign", // Hàng nội/ngoại
      note: `Note ${index + 1}`, // Ghi chú
      transferPort: `Transfer Port ${index + 1}`, // Cảng chuyển
      deliveryPort: `Delivery Port ${index + 1}`, // Cảng giao nhận
    }))
  );

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("cntrNo"), editable: true, cellEditorParams: { maxLength: 11 } },
      { field: "oprCD", headerName: t("oprCD"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "sizeIso", headerName: t("sizeIso"), editable: true },
      { field: "fullEmpty", headerName: t("fullEmpty"), editable: true },
      { field: "shipName", headerName: t("shipName"), editable: true },
      { field: "arrivalDate", headerName: t("arrivalDate"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      { field: "cargo", headerName: t("cargo"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      {
        field: "dischargePort",
        headerName: t("dischargePort"),
        editable: true,
      },
      {
        field: "destinationPort",
        headerName: t("destinationPort"),
        editable: true,
      },
      { field: "weight", headerName: t("weight"), editable: true },
    ],
    [t]
  );

  const fetchData = React.useCallback(async () => {
    if (!filter?.direction) {
      showWarning(t("pleaseSelectDirection"));
      return;
    }
    try {
      const response = await getContainerInOutDetail(
        filter.direction,
        filter.shipKey,
        filter.operationCode,
        filter.cargoType,
        filter.isLocal,
        filter.cjModeCode,
        filter.dMethodOutCode,
        filter.cmStatus,
        filter.fe,
        filter.isoSt,
        filter.pod,
        filter.equipment
      );
      const allData = response.data.data;
      setRowData(allData);
      if (allData.length === 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (error: any) {
      showError(error?.message);
    }
  }, [filter]);

  useEffect(() => {
    if (count ? count > 0 : "") {
      fetchData();
    }
  }, [count, fetchData]);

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
    <div className="yardInventoryStatistics_Detail">
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          // marginTop: "-30px",
        }}
        className=""
      >
        {/* Button */}
        <div style={{ display: "flex", justifyContent: "space-between" }}>
        </div>
        {/* Table */}
        <AgGridComponent
          rowData={rowData}
          columnDefs={columnDefs}
          // onCellValueChanged={onCellValueChanged}
          gridRef={gridRef}
          maxRowsVisible={6}
          // columnFlex={1}
          showSearch={true}
          inputSearchProps={{
            id: "filter-text-box",
            placeholder: t("search"),
            onInput: onFilterTextBoxChanged,
          }}
        />
      </div>
    </div>
  );
};

export default Detail;
