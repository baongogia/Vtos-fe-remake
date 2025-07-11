/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getContainerThroughputReportDetail } from "@/services/rp/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface SumCont {
  sum20f: number;
  sum20e: number;
  sum40f: number;
  sum40e: number;
  sum45f: number;
  sum45e: number;
  sum20frf: number;
  sum20erf: number;
  sum40erf: number;
  sum40frf: number;
  totalContainers: number;
  totalTeu: number;
  totalWeight: number;
}
interface DetailProps {
  filter?: {
    fromDate: string;
    toDate: string;
    cntrClass: string;
    shipKey: string;
    oprCode: string;
  };
  count?: number;
  setFullData: (data: SumCont) => void;
}
const Detail: React.FC<DetailProps> = ({ filter, count, setFullData }) => {
  const t = useTranslations("ContainerThroughputReportVesselDeatail");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("cntrNo"), editable: false }, // Container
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
      { field: "class", headerName: t("class"), editable: false }, //class
      { field: "unno", headerName: "UNNO", editable: false }, //unno
      { field: "pod", headerName: t("pod"), editable: false }, //Cảng dỡ
      { field: "fpod", headerName: t("fpod"), editable: false }, //Cảng đích
      { field: "weight", headerName: t("weight"), editable: false }, //Trọng lượng
      { field: "soniemchi", headerName: t("soniemchi"), editable: false }, //Số niêm chì
      { field: "soniemchi1", headerName: t("soniemchi1"), editable: false }, //Số niêm chì 1
      { field: "soniemchi2", headerName: t("soniemchi2"), editable: false }, //Số niêm chì 2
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
      { field: "device", headerName: t("device"), editable: false }, //Thiết bị
      { field: "xedDauKeo", headerName: t("xedDauKeo"), editable: false }, //xe đầu kéo
      { field: "methodIn", headerName: t("methodIN"), editable: false }, //Phương án vào
      { field: "ptgn", headerName: t("ptgn"), editable: false }, //PT GN Vào
      { field: "methodOut", headerName: t("methodOut"), editable: false }, //Phương án ra
      { field: "ptgnOut", headerName: t("ptgnOut"), editable: false }, //PT GN Ra
      { field: "owner", headerName: t("owner"), editable: false }, //Chủ Hàng
      { field: "numberVandon", headerName: t("numberVandon"), editable: false }, //Số Vận Đơn
      {
        field: "numberBooking",
        headerName: t("numberBooking"),
        editable: false,
      }, //SỐ Booking
      { field: "thanhLyHQ", headerName: t("thanhLyHQ"), editable: false }, //Thanh lý Hải quan
      { field: "noingoai", headerName: t("noingoai"), editable: false }, //Hàng nội/ngoại
      { field: "note", headerName: t("note"), editable: false }, //Ghi chú
      { field: "cangChuyen", headerName: t("cangChuyen"), editable: false }, //cảng chuyển
      { field: "canggiaonhan", headerName: t("canggiaonhan"), editable: false }, //cảng giao nhận
    ],
    [t]
  );

  
  const fetchData = React.useCallback(async () => {
    if (!filter) return;
    try {
      const response = await getContainerThroughputReportDetail(
        filter.fromDate,
        filter.toDate,
        filter.cntrClass,
        filter.shipKey,
        filter.oprCode?.toString() || ""
      );
      const allData = response.data.data;
      setRowData(allData);
      setFullData(response.data.sumCont);

      if (allData.length === 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (error: any) {
      showError(error?.message);
    }
  }, [filter]);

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
      {" "}
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={gridRef}
        maxRowsVisible={12}
        headerHeight={100}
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
