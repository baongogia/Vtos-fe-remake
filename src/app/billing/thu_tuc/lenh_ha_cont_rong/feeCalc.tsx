/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { Card } from "antd";
import { useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";

export default function FeeCalc() {
  const t = useTranslations("EmptyContReleaseOrder");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData] = useState<any[]>([]);

  const columnDefs = [
    { headerName: t("stt"), field: "stt", width: 120, sortable: true },
    {
      headerName: t("soPhieuTinhCuoc"),
      field: "soPhieuTinhCuoc",
      sortable: true,
    },
    { headerName: t("soLenh"), field: "soLenh", sortable: true },
    { headerName: t("maBieuCuoc"), field: "maBieuCuoc", sortable: true },
    { headerName: t("tenBieuCuoc"), field: "tenBieuCuoc" },
    { headerName: t("dvt"), field: "dvt", sortable: true },
    { headerName: t("loaiCongViec"), field: "loaiCongViec", sortable: true },
    { headerName: t("ptgn"), field: "ptgn", sortable: true },
    { headerName: t("loaiHang"), field: "loaiHang", sortable: true },
    { headerName: t("kichCoISO"), field: "kichCoISO", sortable: true },
    { headerName: t("hangRong"), field: "hangRong", sortable: true },
    { headerName: t("noiNgoai"), field: "noiNgoai", sortable: true },
    { headerName: t("soLuong"), field: "soLuong", sortable: true },
    { headerName: t("donGia"), field: "donGia", sortable: true },
    { headerName: t("chietKhau"), field: "chietKhau", sortable: true },
    { headerName: t("donGiaCK"), field: "donGiaCK", sortable: true },
    { headerName: t("donGiaSauCK"), field: "donGiaSauCK", sortable: true },
    { headerName: t("thanhTien"), field: "thanhTien", sortable: true },
    { headerName: t("thue"), field: "thue", sortable: true },
    { headerName: t("tienThue"), field: "tienThue", sortable: true },
    { headerName: t("tongTien"), field: "tongTien", sortable: true },
    { headerName: t("loaiTien"), field: "loaiTien", sortable: true },
  ];

  return (
    <Card
      style={{
        // marginTop: 12,
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
        borderRadius: 8,
      }}
    >
      <AgGridComponent
        gridRef={gridRef}
        rowData={rowData}
        columnDefs={columnDefs}
        showSearch={false}
        showActionButtons={true}
        showExportExcel={true}
      />
    </Card>
  );
}
