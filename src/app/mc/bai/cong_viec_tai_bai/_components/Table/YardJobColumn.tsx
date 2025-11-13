/* eslint-disable @typescript-eslint/no-explicit-any */
import { ColDef } from "@ag-grid-community/core";
import dayjs from "dayjs";

export const getTableYardJobColumns = (
  t: (key: string) => string
): ColDef[] => [
  { field: "cntrNo", headerName: t("containerNumber"), editable: false },
  { field: "cYardJob", headerName: t("jobType"), editable: false },
  { field: "vsl", headerName: t("ship"), editable: false },
  { field: "equPre", headerName: t("forklift"), editable: false },
  { field: "cBlock", headerName: t("block"), editable: false },
  { field: "cBay", headerName: t("bay"), editable: false },
  { field: "cRow", headerName: t("row"), editable: false },
  { field: "cTier", headerName: t("tier"), editable: false },
  { field: "cArea", headerName: t("area"), editable: false },
  { field: "isoSztp", headerName: t("isoSize"), editable: false },
  { field: "cFE", headerName: t("feStatus"), editable: false },
  { field: "cmdWeight", headerName: t("cargoWeight"), editable: false },
  { field: "cPOD", headerName: t("pod"), editable: false },
  {
    field: "createdAt",
    headerName: t("creationDate"),
    editable: false,
    valueFormatter: (params) => {
      const date = dayjs(params.value);
      return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : "";
    },
  },
  { field: "equDriver", headerName: t("driverName"), editable: false },
  { field: "cOldBlock", headerName: t("fromBlock"), editable: false },
  { field: "cOldBay", headerName: t("fromBay"), editable: false },
  { field: "cOldRow", headerName: t("fromRow"), editable: false },
  { field: "cOldTier", headerName: t("fromTier"), editable: false },
  { field: "cOldArea", headerName: t("fromArea"), editable: false },
  { field: "equ", headerName: t("wharf"), editable: false },
  { field: "ctractor", headerName: t("tugboat"), editable: false },
  { field: "cntrClass", headerName: t("direction"), editable: false },
  { field: "cPOL", headerName: t("pol"), editable: false },
  { field: "cFPOD", headerName: t("fpod"), editable: false },
  { field: "sealNo", headerName: t("sealNumber"), editable: false },
  { field: "sealNo1", headerName: t("sealNumber1"), editable: false },
  { field: "sealNo2", headerName: t("sealNumber2"), editable: false },
  { field: "remark", headerName: t("containerStatus"), editable: false },
];
