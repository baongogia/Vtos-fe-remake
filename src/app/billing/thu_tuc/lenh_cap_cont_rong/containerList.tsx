/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { Card } from "antd";
import { useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";

export default function ContainerList() {
  const t = useTranslations("EmptyContReleaseOrder");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData] = useState<any[]>([]);

  const columnDefs = [
    { headerName: t("stt"), field: "stt", width: 120 },
    { headerName: t("soCont"), field: "soCont" },
    { headerName: t("soBookingCol"), field: "soBooking" },
    { headerName: t("huong"), field: "huong" },
    { headerName: t("hangKhaiThac"), field: "hangKhaiThac" },
    { headerName: t("kichCoNoiBo"), field: "kichCoNoiBo" },
    { headerName: t("kichCoISO"), field: "kichCoISO" },
    { headerName: t("hangRong"), field: "hangRong" },
    { headerName: t("soChi"), field: "soChi" },
    { headerName: t("noiNgoai"), field: "noiNgoai" },
    { headerName: t("trongLuong"), field: "trongLuong" },
    { headerName: t("loaiHang"), field: "loaiHang" },
    { headerName: t("note"), field: "note" },
    { headerName: t("tlhq"), field: "tlhq" },
  ];

  return (
    <Card
      style={{
        marginTop: 12,
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
        borderRadius: 8,
      }}
    >
      <AgGridComponent
        gridRef={gridRef}
        rowData={rowData}
        columnDefs={columnDefs}
        showSearch={true}
        showActionButtons={false}
        showExportExcel={false}
      />
    </Card>
  );
}
