/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { getContainerThroughputReportDetail } from "@/services/rp/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
interface DetailProps {
  filter?: {
    fromDate: string;
    toDate: string;
    cntrClass: string;
    shipKey: string;
    oprCode: string;
  };
  count?: number;
}
const Detail: React.FC<DetailProps> = ({ filter, count }) => {
  const t = useTranslations("ContainerThroughputReportVesselDeatail");
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("Container"), editable: false }, // Container
      {
        field: "oprCode",
        headerName: t("oprCode"), //Hãng KT
        editable: false,
      },
      {
        field: "localSize",
        headerName: t("localSize"), //Kích thước nội bộ
        editable: false,
      },
      { field: "isoSztp", headerName: t("isoSize"), editable: false }, //Kích cở Iso
      {
        field: "status",
        headerName: t("status"),
        editable: false,
        valueGetter: (params) => {
          console.log(params); // Kiểm tra giá trị của params
          const status = params.data.status;
          if (status === "F") return "FULL";
          if (status === "E") return "EMPTY";
          return status || ""; // Trả về giá trị mặc định nếu không phải "F" hoặc "E"
        },
      },
      {
        field: "shipName",
        headerName: t("shipName"), //Tên tàu
        editable: false,
      },
      {
        field: "dateIN",
        headerName: t("dateIN"), //Ngày Cập
        editable: false,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "voyImport",
        headerName: t("voyImport"), //Chuyến nhập
        editable: false,
      },
      {
        field: "voyExport",
        headerName: t("voyExport"), //Chuyến xuất
        editable: false,
      },
      { field: "typeGoods", headerName: t("typeGoods"), editable: false }, //Loại hàng
      { field: "temperature", headerName: t("temperature"), editable: false }, //Nhiệt độ
      { field: "class", headerName: t("class"), editable: false }, //class
      { field: "unno", headerName: t("unno"), editable: false }, //unno
      { field: "pod", headerName: t("pod"), editable: false }, //Cảng dỡ
      { field: "fpod", headerName: t("fpod"), editable: false }, //Cảng đích
      { field: "weight", headerName: t("weight"), editable: false }, //Trọng lượng
      { field: "soniemchi", headerName: t("soniemchi"), editable: false }, //Số niêm chì
      { field: "soniemchi1", headerName: t("soniemchi"), editable: false }, //Số niêm chì 1
      { field: "soniemchi2", headerName: t("soniemchi"), editable: false }, //Số niêm chì 2
      {
        field: "yardLocation",
        headerName: t("yardPosition"), //Vị trí bãi
        editable: false,
        valueGetter: (params: any) => {
          const { cBlock, cBay, cRow, cTier } = params.data;
          return [cBlock, cBay, cRow, cTier].filter(Boolean).join("-");
        },
      },

      {
        field: "shipLocation",
        headerName: t("shipLocation"), //Vị trí tàu
        editable: false,
        valueGetter: (params: any) => {
          const { bay, row, tier } = params.data;
          return [bay, row, tier].filter(Boolean).join("-");
        },
      },
      {
        field: "dateINYard",
        headerName: t("dateINYard"), //Ngày vào bãi
        editable: false,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "dateOutYard",
        headerName: t("dateOutYard"), //Ngày ra bãi
        editable: false,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      { field: "device", headerName: t("device"), editable: false }, //Thiết bị
      { field: "xedDauKeo", headerName: t("xedDauKeo"), editable: false }, //xe đầu kéo
      { field: "methodIn", headerName: t("methodIN"), editable: false }, //Phương án vào
      { field: "ptgn", headerName: t("ptgn"), editable: false }, //PT GN Vào
      { field: "methodOut", headerName: t("methodOut"), editable: false }, //Phương án ra
      { field: "ptgnOut", headerName: t("ptgnOut"), editable: false }, //PT GN Ra
      { field: "owner", headerName: t("owner"), editable: false }, //Chủ Hàng
      { field: "numberVandon", headerName: t("numberVandon"), editable: false }, //Số Vận Đơn
      {
        field: "numberBooking",
        headerName: t("numberBooking"),
        editable: false,
      }, //SỐ Booking
      { field: "thanhLyHQ", headerName: t("thanhLyHQ"), editable: false }, //Thanh lý Hải quan
      { field: "noingoai", headerName: t("noingoai"), editable: false }, //Hàng nội/ngoại
      { field: "note", headerName: t("note"), editable: false }, //Ghi chú
      { field: "cangChuyen", headerName: t("cangChuyen"), editable: false }, //cảng chuyển
      { field: "canggiaonhan", headerName: t("canggiaonhan"), editable: false }, //cảng giao nhận
    ],
    [t]
  );

  const [rowData, setRowData] = useState([
    {
      cntrNo: "C12345",
      oprCode: "MSC",
      localSize: "40FT",
      isoSztp: "40HC",
      status: "F",
      shipName: "Ship A",
      dateIN: "2024-12-05T12:00:00Z",
      voyImport: "V001",
      voyExport: "V002",
      typeGoods: "Electronics",
      temperature: "Ambient",
      class: "A",
      unno: "1234",
      pod: "SGP",
      fpod: "HKG",
      weight: "15000",
      soniemchi: "SN001",
      soniemchi1: "SN001-1",
      soniemchi2: "SN001-2",
      cBlock: "B1",
      cBay: "A2",
      cRow: "R3",
      cTier: "T4",
    },
    {
      cntrNo: "C23456",
      oprCode: "CMA",
      localSize: "20FT",
      isoSztp: "20DC",
      status: "E",
      shipName: "Ship B",
      dateIN: "2024-12-06T14:30:00Z",
      voyImport: "V003",
      voyExport: "V004",
      typeGoods: "Furniture",
      temperature: "Cold",
      class: "B",
      unno: "5678",
      pod: "HKG",
      fpod: "LAX",
      weight: "5000",
      soniemchi: "SN002",
      soniemchi1: "SN002-1",
      soniemchi2: "SN002-2",
      cBlock: "B2",
      cBay: "A3",
      cRow: "R4",
      cTier: "T5",
    },
    {
      cntrNo: "C34567",
      oprCode: "HAPAG",
      localSize: "40FT",
      isoSztp: "40HQ",
      status: "F",
      shipName: "Ship C",
      dateIN: "2024-12-07T16:45:00Z",
      voyImport: "V005",
      voyExport: "V006",
      typeGoods: "Clothing",
      temperature: "Ambient",
      class: "C",
      unno: "2345",
      pod: "LAX",
      fpod: "NYC",
      weight: "8000",
      soniemchi: "SN003",
      soniemchi1: "SN003-1",
      soniemchi2: "SN003-2",
      cBlock: "B3",
      cBay: "A4",
      cRow: "R5",
      cTier: "T6",
    },
    {
      cntrNo: "C45678",
      oprCode: "APL",
      localSize: "40FT",
      isoSztp: "40HC",
      status: "E",
      shipName: "Ship D",
      dateIN: "2024-12-08T18:00:00Z",
      voyImport: "V007",
      voyExport: "V008",
      typeGoods: "Automotive Parts",
      temperature: "Cold",
      class: "D",
      unno: "7890",
      pod: "NYC",
      fpod: "SGP",
      weight: "10000",
      soniemchi: "SN004",
      soniemchi1: "SN004-1",
      soniemchi2: "SN004-2",
      cBlock: "B4",
      cBay: "A5",
      cRow: "R6",
      cTier: "T7",
    },
    {
      cntrNo: "C56789",
      oprCode: "ONE",
      localSize: "20FT",
      isoSztp: "20DC",
      status: "F",
      shipName: "Ship E",
      dateIN: "2024-12-09T19:15:00Z",
      voyImport: "V009",
      voyExport: "V010",
      typeGoods: "Perishables",
      temperature: "Frozen",
      class: "E",
      unno: "3456",
      pod: "SGP",
      fpod: "HKG",
      weight: "2000",
      soniemchi: "SN005",
      soniemchi1: "SN005-1",
      soniemchi2: "SN005-2",
      cBlock: "B5",
      cBay: "A6",
      cRow: "R7",
      cTier: "T8",
    },
    {
      cntrNo: "C56789",
      oprCode: "ONE",
      localSize: "20FT",
      isoSztp: "20DC",
      status: "F",
      shipName: "Ship E",
      dateIN: "2024-12-09T19:15:00Z",
      voyImport: "V009",
      voyExport: "V010",
      typeGoods: "Perishables",
      temperature: "Frozen",
      class: "E",
      unno: "3456",
      pod: "SGP",
      fpod: "HKG",
      weight: "2000",
      soniemchi: "SN005",
      soniemchi1: "SN005-1",
      soniemchi2: "SN005-2",
      cBlock: "B5",
      cBay: "A6",
      cRow: "R7",
      cTier: "T8",
    },
    {
      cntrNo: "C56789",
      oprCode: "ONE",
      localSize: "20FT",
      isoSztp: "20DC",
      status: "F",
      shipName: "Ship E",
      dateIN: "2024-12-09T19:15:00Z",
      voyImport: "V009",
      voyExport: "V010",
      typeGoods: "Perishables",
      temperature: "Frozen",
      class: "E",
      unno: "3456",
      pod: "SGP",
      fpod: "HKG",
      weight: "2000",
      soniemchi: "SN005",
      soniemchi1: "SN005-1",
      soniemchi2: "SN005-2",
      cBlock: "B5",
      cBay: "A6",
      cRow: "R7",
      cTier: "T8",
    },
    {
      cntrNo: "C56789",
      oprCode: "ONE",
      localSize: "20FT",
      isoSztp: "20DC",
      status: "F",
      shipName: "Ship E",
      dateIN: "2024-12-09T19:15:00Z",
      voyImport: "V009",
      voyExport: "V010",
      typeGoods: "Perishables",
      temperature: "Frozen",
      class: "E",
      unno: "3456",
      pod: "SGP",
      fpod: "HKG",
      weight: "2000",
      soniemchi: "SN005",
      soniemchi1: "SN005-1",
      soniemchi2: "SN005-2",
      cBlock: "B5",
      cBay: "A6",
      cRow: "R7",
      cTier: "T8",
    },
    {
      cntrNo: "C56789",
      oprCode: "ONE",
      localSize: "20FT",
      isoSztp: "20DC",
      status: "F",
      shipName: "Ship E",
      dateIN: "2024-12-09T19:15:00Z",
      voyImport: "V009",
      voyExport: "V010",
      typeGoods: "Perishables",
      temperature: "Frozen",
      class: "E",
      unno: "3456",
      pod: "SGP",
      fpod: "HKG",
      weight: "2000",
      soniemchi: "SN005",
      soniemchi1: "SN005-1",
      soniemchi2: "SN005-2",
      cBlock: "B5",
      cBay: "A6",
      cRow: "R7",
      cTier: "T8",
    },
  ]);

  const fetchData = React.useCallback(async () => {
    if (!filter) return;
    try {
      const response = await getContainerThroughputReportDetail(
        filter.fromDate,
        filter.toDate,
        filter.cntrClass,
        filter.shipKey,
        filter.oprCode?.toString() || ""
      );
      const allData = response.data.data;
      setRowData(allData);
      if (allData.length === 0) {
        toast.warning("Không có dữ liệu");
      } else {
        toast.success("Lấy dữ liệu thành công");
      }
    } catch (error: any) {
      toast.error(error?.message);
    }
  }, [filter]);

  useEffect(() => {
    if (count ? count > 0 : "") {
      fetchData();
    }
  }, [count, fetchData]);

  return (
    <div>
      {" "}
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={gridRef}
        maxRowsVisible={12}
        headerHeight={100}
      />
    </div>
  );
};

export default Detail;
