/* eslint-disable @typescript-eslint/no-explicit-any */
import { ColDef } from "@ag-grid-community/core";

const centeredCellStyle = {
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
};

export const getInternalNoteColumns = (t: any): ColDef[] => [
  {
    field: "cntrNo",
    headerName: t("containerNumber"),
    editable: false,
  },
  {
    field: "specialWarnMsg",
    headerName: t("internalNotes"),
    editable: true,
  },
  {
    field: "specialWarnCHK",
    headerName: t("specialWarnCHK"),
    editable: false,
    cellStyle: centeredCellStyle,
    headerClass: "internal-note--center-header",
    width: 150,
  },
  { field: "vessel.shipName", headerName: t("shipName"), editable: false },
  { field: "shipYear", headerName: t("year"), editable: false },
  { field: "shipVoy", headerName: t("voyage"), editable: false },
  { field: "oprCD", headerName: t("operator"), editable: false },
  { field: "localSztp", headerName: t("size"), editable: false },
  { field: "isoSztp", headerName: t("isoSize"), editable: false },
  { field: "status", headerName: t("feType"), editable: false },
  { field: "portCD", headerName: t("loadingPort"), editable: false },
  { field: "pod", headerName: t("dischargePort"), editable: false },
  { field: "fpod", headerName: t("destinationPort"), editable: false },
  {
    field: "cargoType.description",
    headerName: t("cargoType"),
    editable: false,
  },
  { field: "classMode.className", headerName: t("direction"), editable: false },
  {
    field: "stateMode.stateName",
    headerName: t("containerStatus"),
    editable: false,
  },
  { field: "cBlock", headerName: t("block"), editable: false },
  { field: "cBay", headerName: t("bay"), editable: false },
  { field: "cRow", headerName: t("row"), editable: false },
  { field: "cTier", headerName: t("tier"), editable: false },
  { field: "cArea", headerName: t("area"), editable: false },
  { field: "dateIn", headerName: t("entryDate"), editable: false },
  { field: "dateOut", headerName: t("exitDate"), editable: false },
  { field: "blNo", headerName: t("blNo"), editable: false },
  { field: "contCondition", headerName: t("damageStatus"), editable: false },
];

export default getInternalNoteColumns;
