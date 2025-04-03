/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { getContainerThroughputReportPortDetail } from "@/services/rp/api";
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
    oprCD: string;
    cargoType: string;
    isLocal: string;
    status: string;
    berthNo: string;
    isoSztp: string;
  };
  count?: number;
}

const Detail: React.FC<DetailProps> = ({ filter, count }) => {
  const t = useTranslations("ContainerThroughputReportPortDeatail");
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
      { field: "pod", headerName: t("pod"), editable: false }, //Cảng dỡ
      { field: "pod1", headerName: t("pod"), editable: false }, //Cảng dỡ
      { field: "pod2", headerName: t("pod"), editable: false }, //Cảng dỡ
      { field: "fpod", headerName: t("fpod"), editable: false }, //Cảng đích
      { field: "weight", headerName: t("weight"), editable: false }, //Trọng lượng
      { field: "soniemchi", headerName: t("soniemchi"), editable: false }, //Số niêm chì
      { field: "soniemchi1", headerName: t("soniemchi"), editable: false }, //Số niêm chì
      { field: "soniemchi2", headerName: t("soniemchi"), editable: false }, //Số niêm chì
      { field: "note", headerName: t("note"), editable: false }, //Ghi chú
      { field: "cMaloaiPT2", headerName: t("cMaloaiPT2"), editable: false }, //cMaloaiPT2
      { field: "noingoai", headerName: t("noingoai"), editable: false }, //Hàng nội/ngoại
      { field: "tem", headerName: t("tem"), editable: false }, //Tem
      { field: "statusCntr", headerName: t("statusCntr"), editable: false }, //TÌnh trạng container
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
      { field: "ptgn", headerName: t("ptgn"), editable: false }, //PT GN
      { field: "method", headerName: t("method"), editable: false }, //Phương án
      { field: "bill", headerName: t("bill"), editable: false }, //Số Bill
      { field: "owner", headerName: t("owner"), editable: false }, //Chủ Hàng
      { field: "tlhq", headerName: t("tlhq"), editable: false }, //TLHQ
    ],
    [t]
  );
  const [rowData, setRowData] = useState([
    {
      cntrNo: "C123456",
      oprCode: "HKT001",
      localSize: "20FT",
      isoSztp: "22G1",
      status: "F",
      shipName: "Ship A",
      dateIN: "2024-12-01T10:00:00",
      voyImport: "V12345",
      voyExport: "V54321",
      typeGoods: "Electronics",
      temperature: "20°C",
      pod: "Port A",
      pod1: "Port B",
      pod2: "Port C",
      fpod: "Destination Port",
      weight: 1500,
      soniemchi: "123456",
      soniemchi1: "654321",
      soniemchi2: "789101",
      note: "Urgent",
      cMaloaiPT2: "Type B",
      noingoai: "Domestic",
      tem: "Tem123",
      statusCntr: "Loaded",
      yardLocation: "A1-B2-C3-D4",
      shipLocation: "B2-R3-T1",
      dateINYard: "2024-12-01T12:00:00",
      dateOutYard: "2024-12-02T10:00:00",
      ptgn: "PT1",
      method: "Manual",
      bill: "BILL001",
      owner: "Owner A",
      tlhq: "TL001",
    },
    {
      cntrNo: "C123457",
      oprCode: "HKT002",
      localSize: "40FT",
      isoSztp: "42G2",
      status: "E",
      shipName: "Ship B",
      dateIN: "2024-12-02T08:00:00",
      voyImport: "V12346",
      voyExport: "V54322",
      typeGoods: "Furniture",
      temperature: "22°C",
      pod: "Port D",
      pod1: "Port E",
      pod2: "Port F",
      fpod: "Destination Port",
      weight: 2000,
      soniemchi: "234567",
      soniemchi1: "765432",
      soniemchi2: "890112",
      note: "Fragile",
      cMaloaiPT2: "Type C",
      noingoai: "International",
      tem: "Tem124",
      statusCntr: "Empty",
      yardLocation: "A2-B3-C4-D5",
      shipLocation: "B3-R4-T2",
      dateINYard: "2024-12-02T10:00:00",
      dateOutYard: "2024-12-03T09:00:00",
      ptgn: "PT2",
      method: "Automated",
      bill: "BILL002",
      owner: "Owner B",
      tlhq: "TL002",
    },
    {
      cntrNo: "C123458",
      oprCode: "HKT003",
      localSize: "20FT",
      isoSztp: "20G1",
      status: "F",
      shipName: "Ship C",
      dateIN: "2024-12-03T14:30:00",
      voyImport: "V12347",
      voyExport: "V54323",
      typeGoods: "Clothing",
      temperature: "18°C",
      pod: "Port G",
      pod1: "Port H",
      pod2: "Port I",
      fpod: "Destination Port",
      weight: 1000,
      soniemchi: "345678",
      soniemchi1: "876543",
      soniemchi2: "901123",
      note: "Handle with care",
      cMaloaiPT2: "Type D",
      noingoai: "Domestic",
      tem: "Tem125",
      statusCntr: "Loaded",
      yardLocation: "A3-B4-C5-D6",
      shipLocation: "B4-R5-T3",
      dateINYard: "2024-12-03T16:00:00",
      dateOutYard: "2024-12-04T11:00:00",
      ptgn: "PT3",
      method: "Manual",
      bill: "BILL003",
      owner: "Owner C",
      tlhq: "TL003",
    },
    {
      cntrNo: "C123459",
      oprCode: "HKT004",
      localSize: "40FT",
      isoSztp: "40G2",
      status: "E",
      shipName: "Ship D",
      dateIN: "2024-12-04T09:00:00",
      voyImport: "V12348",
      voyExport: "V54324",
      typeGoods: "Food",
      temperature: "5°C",
      pod: "Port J",
      pod1: "Port K",
      pod2: "Port L",
      fpod: "Destination Port",
      weight: 2500,
      soniemchi: "456789",
      soniemchi1: "987654",
      soniemchi2: "012234",
      note: "Perishable",
      cMaloaiPT2: "Type E",
      noingoai: "International",
      tem: "Tem126",
      statusCntr: "Empty",
      yardLocation: "A4-B5-C6-D7",
      shipLocation: "B5-R6-T4",
      dateINYard: "2024-12-04T11:00:00",
      dateOutYard: "2024-12-05T12:00:00",
      ptgn: "PT4",
      method: "Automated",
      bill: "BILL004",
      owner: "Owner D",
      tlhq: "TL004",
    },
    {
      cntrNo: "C123459",
      oprCode: "HKT004",
      localSize: "40FT",
      isoSztp: "40G2",
      status: "E",
      shipName: "Ship D",
      dateIN: "2024-12-04T09:00:00",
      voyImport: "V12348",
      voyExport: "V54324",
      typeGoods: "Food",
      temperature: "5°C",
      pod: "Port J",
      pod1: "Port K",
      pod2: "Port L",
      fpod: "Destination Port",
      weight: 2500,
      soniemchi: "456789",
      soniemchi1: "987654",
      soniemchi2: "012234",
      note: "Perishable",
      cMaloaiPT2: "Type E",
      noingoai: "International",
      tem: "Tem126",
      statusCntr: "Empty",
      yardLocation: "A4-B5-C6-D7",
      shipLocation: "B5-R6-T4",
      dateINYard: "2024-12-04T11:00:00",
      dateOutYard: "2024-12-05T12:00:00",
      ptgn: "PT4",
      method: "Automated",
      bill: "BILL004",
      owner: "Owner D",
      tlhq: "TL004",
    },
    {
      cntrNo: "C123459",
      oprCode: "HKT004",
      localSize: "40FT",
      isoSztp: "40G2",
      status: "E",
      shipName: "Ship D",
      dateIN: "2024-12-04T09:00:00",
      voyImport: "V12348",
      voyExport: "V54324",
      typeGoods: "Food",
      temperature: "5°C",
      pod: "Port J",
      pod1: "Port K",
      pod2: "Port L",
      fpod: "Destination Port",
      weight: 2500,
      soniemchi: "456789",
      soniemchi1: "987654",
      soniemchi2: "012234",
      note: "Perishable",
      cMaloaiPT2: "Type E",
      noingoai: "International",
      tem: "Tem126",
      statusCntr: "Empty",
      yardLocation: "A4-B5-C6-D7",
      shipLocation: "B5-R6-T4",
      dateINYard: "2024-12-04T11:00:00",
      dateOutYard: "2024-12-05T12:00:00",
      ptgn: "PT4",
      method: "Automated",
      bill: "BILL004",
      owner: "Owner D",
      tlhq: "TL004",
    },
    {
      cntrNo: "C123459",
      oprCode: "HKT004",
      localSize: "40FT",
      isoSztp: "40G2",
      status: "E",
      shipName: "Ship D",
      dateIN: "2024-12-04T09:00:00",
      voyImport: "V12348",
      voyExport: "V54324",
      typeGoods: "Food",
      temperature: "5°C",
      pod: "Port J",
      pod1: "Port K",
      pod2: "Port L",
      fpod: "Destination Port",
      weight: 2500,
      soniemchi: "456789",
      soniemchi1: "987654",
      soniemchi2: "012234",
      note: "Perishable",
      cMaloaiPT2: "Type E",
      noingoai: "International",
      tem: "Tem126",
      statusCntr: "Empty",
      yardLocation: "A4-B5-C6-D7",
      shipLocation: "B5-R6-T4",
      dateINYard: "2024-12-04T11:00:00",
      dateOutYard: "2024-12-05T12:00:00",
      ptgn: "PT4",
      method: "Automated",
      bill: "BILL004",
      owner: "Owner D",
      tlhq: "TL004",
    },
    {
      cntrNo: "C123459",
      oprCode: "HKT004",
      localSize: "40FT",
      isoSztp: "40G2",
      status: "E",
      shipName: "Ship D",
      dateIN: "2024-12-04T09:00:00",
      voyImport: "V12348",
      voyExport: "V54324",
      typeGoods: "Food",
      temperature: "5°C",
      pod: "Port J",
      pod1: "Port K",
      pod2: "Port L",
      fpod: "Destination Port",
      weight: 2500,
      soniemchi: "456789",
      soniemchi1: "987654",
      soniemchi2: "012234",
      note: "Perishable",
      cMaloaiPT2: "Type E",
      noingoai: "International",
      tem: "Tem126",
      statusCntr: "Empty",
      yardLocation: "A4-B5-C6-D7",
      shipLocation: "B5-R6-T4",
      dateINYard: "2024-12-04T11:00:00",
      dateOutYard: "2024-12-05T12:00:00",
      ptgn: "PT4",
      method: "Automated",
      bill: "BILL004",
      owner: "Owner D",
      tlhq: "TL004",
    },
    {
      cntrNo: "C123459",
      oprCode: "HKT004",
      localSize: "40FT",
      isoSztp: "40G2",
      status: "E",
      shipName: "Ship D",
      dateIN: "2024-12-04T09:00:00",
      voyImport: "V12348",
      voyExport: "V54324",
      typeGoods: "Food",
      temperature: "5°C",
      pod: "Port J",
      pod1: "Port K",
      pod2: "Port L",
      fpod: "Destination Port",
      weight: 2500,
      soniemchi: "456789",
      soniemchi1: "987654",
      soniemchi2: "012234",
      note: "Perishable",
      cMaloaiPT2: "Type E",
      noingoai: "International",
      tem: "Tem126",
      statusCntr: "Empty",
      yardLocation: "A4-B5-C6-D7",
      shipLocation: "B5-R6-T4",
      dateINYard: "2024-12-04T11:00:00",
      dateOutYard: "2024-12-05T12:00:00",
      ptgn: "PT4",
      method: "Automated",
      bill: "BILL004",
      owner: "Owner D",
      tlhq: "TL004",
    },
  ]);

  const fetchData = React.useCallback(async () => {
    if (!filter) return;
    try {
      const response = await getContainerThroughputReportPortDetail(
        filter.fromDate,
        filter.toDate,
        filter.oprCD,
        filter.berthNo,
        filter.cargoType,
        filter.isLocal,
        filter.status,
        filter.isoSztp,
        filter.cntrClass,
        filter.shipKey
      );
      const allData = response.data.data;
      setRowData(allData);
      toast.success("Lấy dữ liệu thành công");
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
