/* eslint-disable @typescript-eslint/no-explicit-any */
export function getTableContainerInYardColumns(t: any) {

  return [
    {
      headerName: t("shipName"),
      field: "shipName",
      filter: false,
      editable: false,
    },
    {
      headerName: t("exVoy"),
      field: "exVoy", 
      filter: false,
      editable: false,
    },
    {
      headerName: t("hasComparedSaLan"),
      field: "hasComparedSaLan",
      width: 120,
      cellStyle: { display: "flex", justifyContent: "center" },
      filter: false,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      editable: (params: any) => {
        const row = params.data;
        if (!row) return false;
        // If cmStatus = O -> không cho sửa bất kì cột nào
        if (row.cmStatus === "O") return false;
        // Nếu eirNo hoặc ssOderNo hoặc dateOut có dữ liệu -> không cho điều chỉnh
        if (row.eirNo || row.ssOderNo || row.dateOut) return false;
        // Ngược lại và cmStatus = S -> cho điều chỉnh
        if (row.cmStatus === "S") return true;
        return false;
      },
    },
    {
      headerName: t("soCongVan"),
      field: "soCongVan",
      editable: (params: any) => {
        const row = params.data;
        if (!row) return false;
        // If cmStatus = O -> không cho sửa bất kì cột nào
        if (row.cmStatus === "O") return false;
        return true;
      },
    },
    {
      headerName: t("soCongVanNoiBo"),
      field: "soCongVanNoiBo",
      editable: (params: any) => {
        const row = params.data;
        if (!row) return false;
        // If cmStatus = O -> không cho sửa bất kì cột nào
        if (row.cmStatus === "O") return false;
        return true;
      },
    },
    {
      headerName: t("cntrNo"),
      field: "cntrNo",
      filter: false,
      editable: false,
    },
    {
      headerName: t("localSztp"),
      field: "localSztp",
      filter: false,
      editable: false,
    },
    {
      headerName: t("sealNo"),
      field: "sealNo",
      filter: false,
      editable: false,
    },
    {
      headerName: t("sealNo1"),
      field: "sealNo1",
      filter: false,
      editable: false,
    },
    {
      headerName: t("sealNo2"),
      field: "sealNo2",
      filter: false,
      editable: false,
    },
    {
      headerName: t("cTLHQ"),
      field: "cTLHQ",
      filter: false,
      editable: false,
    },
    {
      headerName: t("getInCAS"),
      field: "getInCAS",
      filter: false,
      editable: false,
    },
    {
      headerName: t("getOutCAS"),
      field: "getOutCAS",
      filter: false,
      editable: false,
    },
    {
      headerName: t("tkhxNo"),
      field: "tkhxNo",
      filter: false,
      editable: false,
    },
    {
      headerName: t("bargeCD"),
      field: "bargeCD",
      filter: false,
      editable: false,
    },
    {
      headerName: t("bargeExVoy"),
      field: "bargeExVoy",
      filter: false,
      editable: false,
    },
    {
      headerName: t("isXuatNeo"),
      field: "isXuatNeo",
      filter: false,
      type: "boolean",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      editable: (params: any) => {
        const row = params.data;
        if (!row) return false;
        // If cmStatus = O -> không cho sửa bất kì cột nào
        if (row.cmStatus === "O") return false;
        // Nếu chưa có dateOut -> cho phép chỉnh sửa
        if (!row.dateOut) return true;
        return false;
      },
    },
    {
      headerName: t("isEDIXuatNeo"),
      field: "isEDIXuatNeo",
      filter: false,
      type: "boolean",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      editable: (params: any) => {
        const row = params.data;
        if (!row) return false;
        // If cmStatus = O -> không cho sửa bất kì cột nào
        if (row.cmStatus === "O") return false;
        // Nếu dateOut có dữ liệu và isXuatNeo true -> cho sửa
        if (row.dateOut && row.isXuatNeo === true) return true;
        return false;
      },
    },
    {
      headerName: t("transistCD"),
      field: "transistCD",
      editable: (params: any) => {
        const row = params.data;
        if (!row) return false;
        // If cmStatus = O -> không cho sửa bất kì cột nào
        if (row.cmStatus === "O") return false;
        return true;
      },
    },
    {
      headerName: t("cusCD"),
      field: "cusCD",
      filter: false,
      editable: false,
    },
    {
      headerName: t("terminalCD"),
      field: "terminalCD",
      filter: false,
      editable: false,
    },
    {
      headerName: t("pod"),
      field: "pod",
      filter: false,
      editable: false,
    },
    {
      headerName: t("note"),
      field: "note",
      filter: false,
      editable: false,
    },
    {
      headerName: t("specialWarnMsg"),
      field: "specialWarnMsg",
      filter: false,
      editable: false,
    },
    {
      headerName: t("oprCD"),
      field: "oprCD",
      filter: false,
      editable: false,
    },
    {
      headerName: t("isLocal"),
      field: "isLocal",
      filter: false,
      editable: false,
      type: "boolean",
    },
    {
      headerName: t("portCD"),
      field: "portCD",
      filter: false,
      editable: false,
    },
    {
      headerName: t("cjModeCD"),
      field: "cjModeCD",
      filter: false,
      editable: false,
    },
    {
      headerName: t("status"),
      field: "status",
      filter: false,
      editable: false,
    },
    {
      headerName: t("cmStatus"),
      field: "cmStatus",
      filter: false,
      editable: false,
    },
    {
      headerName: t("cmdWeight"),
      field: "cmdWeight",
      filter: false,
      editable: false,
      type: "number",
    },
    {
      headerName: t("trongLuongList"),
      field: "trongLuongList",
      filter: false,
      editable: false,
    },
    {
      headerName: t("maxGrossWeight"),
      field: "maxGrossWeight",
      filter: false,
      editable: false,
      type: "number",
    },
    {
      headerName: t("bookingNo"),
      field: "bookingNo",
      filter: false,
      editable: false,
    },
    {
      headerName: t("cmdCD"),
      field: "cmdCD",
      filter: false,
      editable: false,
    },
    {
      headerName: t("cargoTypeCD"),
      field: "cargoTypeCD",
      filter: false,
      editable: false,
    },
    {
      headerName: t("temperature"),
      field: "temperature",
      filter: false,
      editable: false,
    },
    {
      headerName: t("vent"),
      field: "vent",
      filter: false,
      editable: false,
    },
    {
      headerName: t("ventUnit"),
      field: "ventUnit",
      filter: false,
      editable: false,
    },
    {
      headerName: t("class"),
      field: "class",
      filter: false,
      editable: false,
    },
    {
      headerName: t("unno"),
      field: "unno",
      filter: false,
      editable: false,
    },
    {
      headerName: t("dateIn"),
      field: "dateIn",
      filter: false,
      editable: false,
      typeColumn: "Date",
    },
    {
      headerName: t("dateOut"),
      field: "dateOut",
      filter: false,
      editable: false,
      typeColumn: "Date",
    },
    {
      headerName: t("yardPosition"),
      field: "yardPosition",
      filter: false,
      editable: false,
    },
    {
      headerName: t("truckNo"),
      field: "truckNo",
      filter: false,
      editable: false,
    },
    {
      headerName: t("eirNo"),
      field: "eirNo",
      filter: false,
      editable: false,
    },
    {
      headerName: t("ssOderNo"),
      field: "ssOderNo",
      filter: false,
      editable: false,
    },
    {
      headerName: t("isEDIXuatPhao"),
      field: "isEDIXuatPhao",
      filter: false,
      editable: false,
      type: "boolean",
    },
  ];
}