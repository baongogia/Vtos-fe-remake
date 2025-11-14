/* eslint-disable @typescript-eslint/no-explicit-any */
import { ColDef } from "@ag-grid-community/core";

const getTableCraneJobColumns = (t: (k: string) => string): ColDef[] => {
  return [
    { headerName: t("job"), field: "jobStatus", editable: false },
    { headerName: t("vesselTrip"), field: "shipVoy", editable: false },
    { headerName: t("containerNumber"), field: "cntrNo", editable: false },
    { headerName: t("jobType"), field: "jobTypeRF", editable: false },
    { headerName: t("yBlock"), field: "cBlock", editable: false },
    { headerName: t("yBay"), field: "cBay", editable: false },
    { headerName: t("yRow"), field: "cRow", editable: false },
    { headerName: t("yTier"), field: "cTier", editable: false },
    { headerName: t("region"), field: "cArea", editable: false },
    { headerName: t("isoSize"), field: "isoSztp", editable: false },
    { headerName: t("fullEmpty"), field: "status", editable: false },
    { headerName: t("weight"), field: "cmdWeight", editable: false },
    { headerName: t("pod"), field: "poDischarge", editable: false },
    { headerName: t("vesselCrane"), field: "cMaLoaiPT1", editable: false },
    { headerName: t("bSNumber"), field: "cntrSeq", editable: false },
    { headerName: t("cSNumber"), field: "equSeq", editable: false },
    {
      headerName: t("vBayRowTier"),
      field: "vBayRowTier",

      valueGetter: (params: any) =>
        `${params.data?.cBay ?? ""}-${params.data?.cRow ?? ""}-${
          params.data?.cTier ?? ""
        }`,
      editable: false,
    },
    { headerName: t("trailer"), field: "workerCD", editable: false },
    { headerName: t("sealNo"), field: "sealNo", editable: false },
    { headerName: t("pol"), field: "poLoading", editable: false },
    { headerName: t("fpod"), field: "fpoDischarge", editable: false },
    { headerName: t("customsClearance"), field: "billChk", editable: false },
  ];
};

export default getTableCraneJobColumns;
