/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, { useMemo, useRef } from "react";
interface DetailProps {
  shipKey: string;
}
const Detail: React.FC<DetailProps> = ({ shipKey }) => {
  console.log(shipKey);
  const t = useTranslations("MechanicalEquipmentDeatail");
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "device", headerName: t("Device"), editable: false }, // Thiết bị
      {
        field: "teamofworkers",
        headerName: t("teamofworkers"), //Tổ đội Công nhân
        editable: false,
      },
      {
        field: "dateFinish",
        headerName: t("plugDate"), //Ngày Hoàn Tất
        editable: false,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "shipVOY",
        headerName: t("shipVOY"), //Tàu/Chuyến (B52/0001)
        editable: false,
      },
      {
        field: "cntrNo",
        headerName: t("containerNo"), //Container
        editable: true,
      },
      { field: "isoSZTP", headerName: t("isoSize"), editable: true }, //Kích cở Iso
      { field: "cntrClass", headerName: t("cntrClass"), editable: false }, //Hướng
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
      { field: "typeWork", headerName: t("typeWork"), editable: false }, //Loại Công Việc
      { field: "note", headerName: t("note"), editable: true },
      { field: "staff", headerName: t("Staff"), editable: true }, //Nhân viên
      {
        field: "yardLocation",
        headerName: t("yardPosition"), //Vị trí
        editable: false,
        valueGetter: (params: any) => {
          const { cBlock, cBay, cRow, cTier } = params.data;
          return [cBlock, cBay, cRow, cTier].filter(Boolean).join("-");
        },
      },
    ],
    [t]
  );
  const rowData = [
    {
      device: "Device 1",
      teamofworkers: "Team A",
      dateFinish: "2024-12-04T15:30:00",
      shipVOY: "B52/0001",
      cntrNo: "CNTR001",
      isoSZTP: "20GP",
      cntrClass: "Import",
      status: "F",
      typeWork: "Loading",
      note: "No issues",
      staff: "Staff 1",
      cBlock: "B1",
      cBay: "02",
      cRow: "05",
      cTier: "03",
    },
    {
      device: "Device 2",
      teamofworkers: "Team B",
      dateFinish: "2024-12-04T16:00:00",
      shipVOY: "B52/0002",
      cntrNo: "CNTR002",
      isoSZTP: "40GP",
      cntrClass: "Export",
      status: "E",
      typeWork: "Unloading",
      note: "Delayed",
      staff: "Staff 2",
      cBlock: "C3",
      cBay: "04",
      cRow: "06",
      cTier: "02",
    },
    {
      device: "Device 3",
      teamofworkers: "Team C",
      dateFinish: "2024-12-04T17:30:00",
      shipVOY: "B52/0003",
      cntrNo: "CNTR003",
      isoSZTP: "20GP",
      cntrClass: "Import",
      status: "F",
      typeWork: "Inspection",
      note: "Good condition",
      staff: "Staff 3",
      cBlock: "A2",
      cBay: "01",
      cRow: "04",
      cTier: "05",
    },
    {
      device: "Device 4",
      teamofworkers: "Team D",
      dateFinish: "2024-12-04T18:00:00",
      shipVOY: "B52/0004",
      cntrNo: "CNTR004",
      isoSZTP: "40GP",
      cntrClass: "Export",
      status: "E",
      typeWork: "Loading",
      note: "All set",
      staff: "Staff 4",
      cBlock: "D5",
      cBay: "03",
      cRow: "02",
      cTier: "04",
    },
    {
      device: "Device 5",
      teamofworkers: "Team E",
      dateFinish: "2024-12-04T19:00:00",
      shipVOY: "B52/0005",
      cntrNo: "CNTR005",
      isoSZTP: "20GP",
      cntrClass: "Import",
      status: "F",
      typeWork: "Maintenance",
      note: "Routine check",
      staff: "Staff 5",
      cBlock: "E6",
      cBay: "06",
      cRow: "07",
      cTier: "01",
    },
    {
      device: "Device 6",
      teamofworkers: "Team F",
      dateFinish: "2024-12-04T20:00:00",
      shipVOY: "B52/0006",
      cntrNo: "CNTR006",
      isoSZTP: "40GP",
      cntrClass: "Export",
      status: "E",
      typeWork: "Loading",
      note: "Urgent",
      staff: "Staff 6",
      cBlock: "F1",
      cBay: "01",
      cRow: "03",
      cTier: "02",
    },
    {
      device: "Device 7",
      teamofworkers: "Team G",
      dateFinish: "2024-12-04T21:00:00",
      shipVOY: "B52/0007",
      cntrNo: "CNTR007",
      isoSZTP: "20GP",
      cntrClass: "Import",
      status: "F",
      typeWork: "Inspection",
      note: "No issues",
      staff: "Staff 7",
      cBlock: "B4",
      cBay: "05",
      cRow: "02",
      cTier: "03",
    },
    {
      device: "Device 8",
      teamofworkers: "Team H",
      dateFinish: "2024-12-04T22:30:00",
      shipVOY: "B52/0008",
      cntrNo: "CNTR008",
      isoSZTP: "40GP",
      cntrClass: "Import",
      status: "E",
      typeWork: "Unloading",
      note: "Late delivery",
      staff: "Staff 8",
      cBlock: "C6",
      cBay: "02",
      cRow: "04",
      cTier: "01",
    },
    {
      device: "Device 9",
      teamofworkers: "Team I",
      dateFinish: "2024-12-04T23:00:00",
      shipVOY: "B52/0009",
      cntrNo: "CNTR009",
      isoSZTP: "20GP",
      cntrClass: "Export",
      status: "F",
      typeWork: "Loading",
      note: "No delays",
      staff: "Staff 9",
      cBlock: "A5",
      cBay: "03",
      cRow: "06",
      cTier: "04",
    },
    {
      device: "Device 10",
      teamofworkers: "Team J",
      dateFinish: "2024-12-05T00:30:00",
      shipVOY: "B52/0010",
      cntrNo: "CNTR010",
      isoSZTP: "40GP",
      cntrClass: "Export",
      status: "E",
      typeWork: "Unloading",
      note: "Awaiting parts",
      staff: "Staff 10",
      cBlock: "D7",
      cBay: "04",
      cRow: "01",
      cTier: "02",
    },
  ];

  return (
    <div>
      {" "}
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={gridRef}
        maxRowsVisible={11}
      />
    </div>
  );
};

export default Detail;
