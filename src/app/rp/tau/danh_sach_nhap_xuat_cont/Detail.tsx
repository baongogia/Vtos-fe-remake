/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "./index.scss";

export interface Detail {
  oprCD: string; // Hãng khai thác
  cntrNo: string; // Số ctn
  size: string; // Kích cỡ
  sizeIso: string; // Kích cỡ ISO
  imVoy: string; // Chuyến nhập
  exVoy: string; // Chuyến xuất
  cntrClass: string; // Hướng
  cntrStatus: string; // Trạng thái
  fullEmpty: string; // F/E
  solution: string; // Phương án
  yardPosition: string; // Vị trí bãi
  loadingPort: string; // Cảng xếp 
  dischargePort: string; // Cảng dỡ
  destinationPort: string; // Cảng đích 
  imYardDate: Date; // Ngày nhập bãi
  exYardDate: Date; // Ngày ra bãi
  inGateDate: Date; // Ngày vào cổng
  outGateDate: Date; // Ngày ra cổng 
  YardStorageDate: number; // Số ngày lưu bãi 
  cargoType: string; // Loại hàng 
  cargo: string; // Hàng hóa 
  weight: number; // Trọng lượng 
  vgm: boolean; // VGM
  temperature: string; // Nhiệt độ
  class: string; // Class
  owner: string; // Chủ hàng 
  bookingNo: string; // Số booking
  blNo: string; // Số vận đơn
  sealNumber: string; // Số niêm chì 
  sealNumber1: string; // Số niêm chì 1
  sealNumber2: string; // Số niêm chì 2
  shellStatus: string; // Tình trạng vỏ 
  liquidationCustomDutiy: string; // Thanh lý hải quan 
  domesticOrForeign: string; // Hàng nội/ngoại 
  note: string // Ghi chú
  transferPort: string; // Cảng chuyển 
  deliveryPort: string; // Cảng giao nhận 
  commandNo: string; // Số lệnh
  ventilation: string; // Thông gió
  dvtVentilation: string; // ĐVT Thông gió
  internalNote: string; // Ghi chú nội bộ 
  manufactureYear: string; // Năm sản xuất 
  unNo: string; // UNNO
  declarationNum: string; // Số tờ khai 
}

function Detail() {
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("ContainerImportExportList_Detail");
  const [rowData] = useState<Detail[]>(
    Array.from({ length: 10 }, (_, index) => ({
      oprCD: `OPR${String(index + 1).padStart(3, "0")}`, // Hãng khai thác
      cntrNo: `CNTR${String(index + 1).padStart(3, "0")}`, // Số container
      size: index % 2 === 0 ? "20FT" : "40FT", // Kích cỡ
      sizeIso: index % 2 === 0 ? "22G1" : "45G1", // Kích cỡ ISO
      imVoy: `IM${index + 1}`, // Chuyến nhập
      exVoy: `EX${index + 1}`, // Chuyến xuất
      cntrClass: "3", // Hướng
      cntrStatus: "Active", // Trạng thái
      fullEmpty: index % 2 === 0 ? "F" : "E", // F/E
      solution: `Solution ${index + 1}`, // Phương án
      yardPosition: `Yard A${index}`, // Vị trí bãi
      loadingPort: `Port ${index + 1}`, // Cảng xếp
      dischargePort: `Port ${index + 2}`, // Cảng dỡ
      destinationPort: `Port ${index + 3}`, // Cảng đích
      imYardDate: new Date(`2024-11-${30 - index}`), // Ngày nhập bãi
      exYardDate: new Date(`2024-12-${index + 1}`), // Ngày ra bãi
      inGateDate: new Date(`2024-11-${29 - index}`), // Ngày vào cổng
      outGateDate: new Date(`2024-12-${index + 2}`), // Ngày ra cổng
      YardStorageDate: 10 + index, // Số ngày lưu bãi
      cargoType: "Dry", // Loại hàng
      cargo: `Cargo ${index + 1}`, // Hàng hóa
      weight: 1000 + index * 10, // Trọng lượng
      vgm: index % 2 === 0, // VGM
      temperature: "25°C", // Nhiệt độ
      class: "A", // Class
      owner: `Owner ${index + 1}`, // Chủ hàng
      bookingNo: `BOOK${index + 1}`, // Số booking
      blNo: `BL${index + 1}`, // Số vận đơn
      sealNumber: `SEAL${index + 1}`, // Số niêm chì
      sealNumber1: `SEAL1${index + 1}`, // Số niêm chì 1
      sealNumber2: `SEAL2${index + 1}`, // Số niêm chì 2
      shellStatus: "Good", // Tình trạng vỏ
      liquidationCustomDutiy: "Yes", // Thanh lý hải quan
      domesticOrForeign: index % 2 === 0 ? "Domestic" : "Foreign", // Hàng nội/ngoại
      note: `Note ${index + 1}`, // Ghi chú
      transferPort: `TransferPort ${index + 1}`, // Cảng chuyển
      deliveryPort: `DeliveryPort ${index + 1}`, // Cảng giao nhận
      commandNo: `CMD${index + 1}`, // Số lệnh
      ventilation: "Open", // Thông gió
      dvtVentilation: "Automatic", // ĐVT Thông gió
      internalNote: `Internal Note ${index + 1}`, // Ghi chú nội bộ
      manufactureYear: `20${10 + index}`, // Năm sản xuất
      unNo: `UN${index + 1}`, // UNNO
      declarationNum: `DECL${index + 1}`, // Số tờ khai
    }))
  );
  
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("cntrNo"), editable: true },
      { field: "oprCD", headerName: t("oprCD"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "sizeIso", headerName: t("sizeIso"), editable: true },
      { field: "fullEmpty", headerName: t("fullEmpty"), editable: true },
      { field: "shipName", headerName: t("shipName"), editable: true },
      { field: "arrivalDate", headerName: t("arrivalDate"), editable: true },
      { field: "imVoy", headerName: t("imVoy"), editable: true },
      { field: "exVoy", headerName: t("exVoy"), editable: true },
      { field: "cntrClass", headerName: t("cntrClass"), editable: true },
      { field: "cntrStatus", headerName: t("cntrStatus"), editable: true },
      { field: "solution", headerName: t("solution"), editable: true },
      { field: "yardPosition", headerName: t("yardPosition"), editable: true },
      { field: "loadingPort", headerName: t("loadingPort"), editable: true },
      { field: "dischargePort", headerName: t("dischargePort"), editable: true },
      { field: "destinationPort", headerName: t("destinationPort"), editable: true },
      { field: "imYardDate", headerName: t("imYardDate"), editable: true },
      { field: "exYardDate", headerName: t("exYardDate"), editable: true },
      { field: "inGateDate", headerName: t("inGateDate"), editable: true },
      { field: "outGateDate", headerName: t("outGateDate"), editable: true },
      { field: "YardStorageDate", headerName: t("YardStorageDate"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      { field: "cargo", headerName: t("cargo"), editable: true },
      { field: "weight", headerName: t("weight"), editable: true },
      { field: "vgm", headerName: t("vgm"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "class", headerName: t("class"), editable: true },
      { field: "owner", headerName: t("owner"), editable: true },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      { field: "blNo", headerName: t("blNo"), editable: true },
      { field: "sealNumber", headerName: t("sealNumber"), editable: true },
      { field: "sealNumber1", headerName: t("sealNumber1"), editable: true },
      { field: "sealNumber2", headerName: t("sealNumber2"), editable: true },
      { field: "shellStatus", headerName: t("shellStatus"), editable: true },
      { field: "liquidationCustomDutiy", headerName: t("liquidationCustomDutiy"), editable: true },
      { field: "domesticOrForeign", headerName: t("domesticOrForeign"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
      { field: "transferPort", headerName: t("transferPort"), editable: true },
      { field: "deliveryPort", headerName: t("deliveryPort"), editable: true },
      { field: "commandNo", headerName: t("commandNo"), editable: true },
      { field: "ventilation", headerName: t("ventilation"), editable: true },
      { field: "dvtVentilation", headerName: t("dvtVentilation"), editable: true },
      { field: "internalNote", headerName: t("internalNote"), editable: true },
      { field: "manufactureYear", headerName: t("manufactureYear"), editable: true },
      { field: "unNo", headerName: t("unNo"), editable: true },
      { field: "declarationNum", headerName: t("declarationNum"), editable: true },
    ],
    [t]
  );
  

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
    <div className="yardInventoryStatistics_Detail">
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px"
                // marginTop: "-30px",
              }}
              className=""
            >

              {/* Button */}
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <InputSearch placeholder={t("search")} />
              </div>

              {/* Table */}
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                // onCellValueChanged={onCellValueChanged}
                gridRef={gridRef}
                maxRowsVisible={12}
              // columnFlex={1}
              />
            </div>
         
    </div>
  );
}

export default Detail;
