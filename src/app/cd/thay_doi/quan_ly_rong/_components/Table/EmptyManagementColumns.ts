/* eslint-disable @typescript-eslint/no-explicit-any */
import { ExtendedColDef } from "@/components/basicUI/cTableAG/agProps";
import { SelectOption } from "@/model/select";

export const getEmptyManagementColumns = (
  t: any,
  dmgOptions: SelectOption[]
): ExtendedColDef[] => [
  {
    field: "cntrNo",
    headerName: t("containerNumber"),
    editable: false,
  },
  // TÌnh trạng cont
  {
    field: "contCondition",
    headerName: t("damageStatus"),
    editable: true,
    typeColumn: "Select",
    selectOptions: dmgOptions,
  },
  { field: "sealNo", headerName: t("sealNumber"), editable: true },
  {
    field: "specialWarnMsg",
    headerName: t("internalNotes"),
    editable: true,
  },
  { field: "note", headerName: t("notes"), editable: true },
  {
    field: "vesselPosition",
    headerName: t("vesselPosition"),
    editable: false,
    valueGetter: (params: any) => {
      const { cXBay, cXRow, cXTier } = params.data;
      return [cXBay, cXRow, cXTier].filter(Boolean).join("-");
    },
  },
  {
    field: "vessel.shipName",
    headerName: t("vesselName"),
    editable: false,
  },
  { field: "shipYear", headerName: t("year"), editable: false },
  { field: "shipVoy", headerName: t("voyage"), editable: false },
  { field: "oprCD", headerName: t("operator"), editable: false },
  { field: "localSztp", headerName: t("size"), editable: false },
  { field: "isoSztp", headerName: t("isoSize"), editable: false },
  { field: "status", headerName: t("feType"), editable: false },
  { field: "portCD", headerName: t("loadingPort"), editable: false },
  {
    field: "pod",
    headerName: t("dischargePort"),
    editable: false,
  },
  {
    field: "fpol",
    headerName: t("destinationPort"),
    editable: false,
  },
  {
    field: "cargoType.description",
    headerName: t("cargoType"),
    editable: false,
  },
  {
    field: "classMode.className",
    headerName: t("direction"),
    editable: false,
  },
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
  {
    field: "dateIn",
    headerName: t("YardDate"),
    editable: false,
    typeColumn: "Date",
  },
  {
    field: "dateOut",
    headerName: t("outYardDate"),
    editable: false,
    typeColumn: "Date",
  },
  { field: "blNo", headerName: t("blNumber"), editable: false },
];

export default getEmptyManagementColumns;
