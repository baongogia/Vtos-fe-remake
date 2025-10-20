/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getContainerThroughputReportPortDetail } from "@/services/rp/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("Container"), editable: false },
      { field: "oprCD", headerName: t("oprCode"), editable: false },
      { field: "localSzpt", headerName: t("localSize"), editable: false },
      { field: "isoSztp", headerName: t("isoSize"), editable: false }, 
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
      { field: "shipName", headerName: t("shipName"), editable: false, },
      {
        field: "berthDate",
        headerName: t("dateIN"), //Ngày Cập
        editable: false,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "imVoy",
        headerName: t("voyImport"), //Chuyến nhập
        editable: false,
      },
      {
        field: "exVoy",
        headerName: t("voyExport"), //Chuyến xuất
        editable: false,
      },
      { field: "cargoType", headerName: t("typeGoods"), editable: false }, //Loại hàng
      { field: "temperature", headerName: t("temperature"), editable: false }, //Nhiệt độ
      { field: "class", headerName: "Class", editable: false }, //Cảng dỡ CHƯA BIẾT
      { field: "unno", headerName: "UNNO", editable: false }, //Cảng dỡ CHƯA BIẾT
      { field: "pod", headerName: t("pod"), editable: false }, //Cảng dỡ
      { field: "fpod", headerName: t("fpod"), editable: false }, //Cảng đích
      { field: "cmdWeight", headerName: t("weight"), editable: false }, //Trọng lượng
      { field: "sealNo", headerName: t("soniemchi"), editable: false }, //Số niêm chì
      { field: "sealNo1", headerName: t("soniemchi"), editable: false }, //Số niêm chì
      { field: "sealNo2", headerName: t("soniemchi"), editable: false }, //Số niêm chì
      { field: "remark", headerName: t("note"), editable: false }, //Ghi chú
      { field: "cMaLoaiPt2", headerName: t("cMaloaiPT2"), editable: false }, //cMaloaiPT2
      { field: "isLocal", headerName: t("noingoai"), editable: false }, //Hàng nội/ngoại
      { field: "term", headerName: t("tem"), editable: false }, //Tem
      { field: "cmStatus", headerName: t("statusCntr"), editable: false }, //TÌnh trạng container
      {
        field: "yardPosition",
        headerName: t("yardPosition"), //Vị trí bãi
        editable: false,
        valueGetter: (params: any) => {
          const { cBlock, cBay, cRow, cTier } = params.data;
          return [cBlock, cBay, cRow, cTier].filter(Boolean).join("-");
        },
      },

      {
        field: "cellPosition",
        headerName: t("shipLocation"), //Vị trí tàu
        editable: false,
        valueGetter: (params: any) => {
          const { bay, row, tier } = params.data;
          return [bay, row, tier].filter(Boolean).join("-");
        },
      },
      {
        field: "dateIn",
        headerName: t("dateINYard"), //Ngày vào bãi
        editable: false,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "dateOut",
        headerName: t("dateOutYard"), //Ngày ra bãi
        editable: false,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      { field: "dMethodCd", headerName: t("ptgn"), editable: false }, //PT GN
      { field: "cjModeCd", headerName: t("method"), editable: false }, //Phương án
      { field: "blNo", headerName: t("bill"), editable: false }, //Số Bill
      { field: "cusName", headerName: t("owner"), editable: false }, //Chủ Hàng
      { field: "cTlhq", headerName: t("tlhq"), editable: false }, //TLHQ
    ],
    [t]
  );

  const fetchData = React.useCallback(async () => {
    if (!filter) {
      return showWarning(mes("warning.selectDateFirst"));
    }

    if (!filter.fromDate && !filter.toDate) {
      return showWarning(mes("warning.selectDate"));
    }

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

      const allData = response?.data?.data || [];
      setRowData(allData);
      showSuccess(mes("successs"));
    } catch (error: any) {
      showError(error?.message || "An unexpected error occurred");
    }
  }, [filter, mes]);


  useEffect(() => {
    if (count ? count > 0 : "") {
      fetchData();
    }
  }, [count, fetchData]);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  return (
    <div>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={gridRef}
        maxRowsVisible={12}
        showSearch={false}
        inputSearchProps={{
          id: "filter-text-box",
          placeholder: ("Tìm kiếm..."),
          onInput: onFilterTextBoxChanged,
        }}
      />
    </div>
  );
};

export default Detail;
