/* eslint-disable @typescript-eslint/no-explicit-any */
export function getTableGateJobColumns(t: any) {
  return [
    { field: "eirNo", headerName: t("commandNo"), editable: false },
    {
      field: "cntrNo",
      headerName: t("containerNo"),
      editable: false,
      cellEditorParams: { maxLength: 11 },
    },
    {
      field: "cGateJob",
      headerName: t("typeOfGateJob"),
      editable: false,
    },
    { field: "shipCD", headerName: t("vessel"), editable: false },
    { field: "yardPos", headerName: t("yardPosition"), editable: false },
    {
      field: "truckNo",
      headerName: t("vehicleNumber"),
      editable: false,
    },
    { field: "cntrClass", headerName: t("direction"), editable: false },
    { field: "isoSztp", headerName: t("isoSize"), editable: false },
    { status: "fe", headerName: t("fe"), editable: false },
    {
      field: "gateInName",
      headerName: t("incomingVehicle"),
      editable: false,
    },
    {
      field: "GTT",
      headerName: "GTT",
      editable: false,
    },
    { field: "yardArea", headerName: t("entranceGate"), editable: false },
  ];
}
