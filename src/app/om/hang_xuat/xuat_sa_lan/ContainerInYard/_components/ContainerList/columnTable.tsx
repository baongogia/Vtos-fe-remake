export function getTableContainerInYardColumns() {
  return [
    {
      headerName: "Tên Tàu",
      field: "shipName",
      filter: false,
    },
    {
      headerName: "Chuyến xuất",
      field: "exVoy",
      filter: false,
    },
    {
      headerName: "Đối chiếu",
      field: "hasComparedSaLan",
      filter: false,
    },
    {
      headerName: "Số công văn",
      field: "soCongVan",
      filter: false,
    },
    {
      headerName: "Số CV nội bộ",
      field: "soCongVanNoiBo",
      filter: false,
    },
    {
      headerName: "Số Container",
      field: "cntrNo",
      filter: false,
    },
    {
      headerName: "Kích cỡ",
      field: "localSztp",
      filter: false,
    },
    {
      headerName: "Số niêm chì",
      field: "sealNo",
      filter: false,
    },
    {
      headerName: "Số niêm chì 1",
      field: "sealNo1",
      filter: false,
    },
    {
      headerName: "Số niêm chì 2",
      field: "sealNo2",
      filter: false,
    },
    {
      headerName: "TLHQ",
      field: "cTLHQ",
      filter: false,
    },
    {
      headerName: "Get In CAS",
      field: "getInCAS",
      filter: false,
    },
    {
      headerName: "Get Out CAS",
      field: "getOutCAS",
      filter: false,
    },
    {
      headerName: "Tờ khai HQ",
      field: "tkhxNo",
      filter: false,
    },
    {
      headerName: "Sà lan",
      field: "bargeCD",
      filter: false,
    },
    {
      headerName: "Chuyến sà lan",
      field: "bargeExVoy",
      filter: false,
    },
    {
      headerName: "Xuất Neo",
      field: "isXuatNeo",
      filter: false,
      type: "boolean",
    },
    {
      headerName: "EDI Xuất Neo",
      field: "isEDIXuatNeo",
      filter: false,
      type: "boolean",
    },
    {
      headerName: "Transit CD",
      field: "transistCD",
      filter: false,
    },
    {
      headerName: "Chủ hàng",
      field: "cusCD",
      filter: false,
    },
    {
      headerName: "Cảng giao nhận",
      field: "terminalCD",
      filter: false,
    },
    {
      headerName: "Cảng chuyển tải",
      field: "pod",
      filter: false,
    },
    {
      headerName: "Ghi chú",
      field: "note",
      filter: false,
    },
    {
      headerName: "Ghi chú đặc biệt",
      field: "specialWarnMsg",
      filter: false,
    },
    {
      headerName: "Hãng khai thác",
      field: "oprCD",
      filter: false,
    },
    {
      headerName: "Hàng nội/ngoại",
      field: "isLocal",
      filter: false,
      type: "boolean",
    },
    {
      headerName: "Cảng xếp",
      field: "portCD",
      filter: false,
    },
    {
      headerName: "Phương án",
      field: "cjModeCD",
      filter: false,
    },
    {
      headerName: "Hàng/rỗng",
      field: "status",
      filter: false,
    },
    {
      headerName: "TL hàng (tấn)",
      field: "cmdWeight",
      filter: false,
      type: "number",
    },
    {
      headerName: "Trọng lượng List",
      field: "trongLuongList",
      filter: false,
    },
    {
      headerName: "Max Gross Weight",
      field: "maxGrossWeight",
      filter: false,
      type: "number",
    },
    {
      headerName: "Số Booking",
      field: "bookingNo",
      filter: false,
    },
    {
      headerName: "Hàng hóa",
      field: "cmdCD",
      filter: false,
    },
    {
      headerName: "Loại hàng hóa",
      field: "cargoTypeCD",
      filter: false,
    },
    {
      headerName: "Nhiệt độ",
      field: "temperature",
      filter: false,
    },
    {
      headerName: "Thông gió",
      field: "vent",
      filter: false,
    },
    {
      headerName: "Đơn vị thông gió",
      field: "ventUnit",
      filter: false,
    },
    {
      headerName: "Class",
      field: "class",
      filter: false,
    },
    {
      headerName: "UNNO",
      field: "unno",
      filter: false,
    },
    {
      headerName: "Ngày vào bãi",
      field: "dateIn",
      filter: false,
      typeColumn: "Date",
    },
    {
      headerName: "Ngày ra bãi",
      field: "dateOut",
      filter: false,
      typeColumn: "Date",
    },
    {
      headerName: "Vị trí bãi",
      field: "yardPosition",
      filter: false,
    },
    {
      headerName: "PTVC Đường bộ",
      field: "truckNo",
      filter: false,
    },
    {
      headerName: "EIR No",
      field: "eirNo",
      filter: false,
    },
    {
      headerName: "SS Order No",
      field: "ssOderNo",
      filter: false,
    },
    {
      headerName: "EDI Xuất Phao",
      field: "isEDIXuatPhao",
      filter: false,
      type: "boolean",
    },
  ];
}
