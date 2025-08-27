/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { Card } from "antd";
import { useCallback, useMemo, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import { IoAddCircleOutline } from "react-icons/io5";
import { useRouter } from "next/navigation";

type ContainerListProps = {
  rowData: any[];
  setRowData: (rows: any[]) => void;
  onUpdateExcludedIds?: (ids: string[]) => void;
  onPaymentComplete?: (orderCode: string) => void;
};

export default function ContainerList({
  rowData,
  setRowData,
  onUpdateExcludedIds,
}: ContainerListProps) {
  const t = useTranslations("EmptyContReleaseOrder");
  const gridRef = useRef<AgGridReact>(null);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const router = useRouter();

  // Giữ nguyên các trường cột như hiện có
  const columnDefs = useMemo(
    () => [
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
    ],
    [t]
  );

  const onSelectionChanged = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const handleDelete = useCallback(() => {
    if (!gridRef.current?.api) return;
    const selectedRows = gridRef.current.api.getSelectedRows();
    if (selectedRows.length === 0) return;
    const remainingData = rowData.filter(
      (item) => !selectedRows.some((selected) => selected.id === item.id)
    );
    setRowData(remainingData);
    setRowSelected(0);
    if (onUpdateExcludedIds) {
      const deletedIds = selectedRows.map((item: any) => item.id).filter(Boolean);
      if (deletedIds.length) onUpdateExcludedIds(deletedIds);
    }
  }, [rowData, setRowData, onUpdateExcludedIds]);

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
        showExportExcel={false}
        rowSelection="multiple"
        onSelectionChanged={onSelectionChanged}
        showActionButtons={true}
        actionButtonsProps={{
          hideAdd: true,
          // hideSave: true,
          hideDivider: true,
          rowSelected,
          onDelete: handleDelete,
          onSave: async () => {
            router.push("/billing/thu_tuc/dang_ky_booking");
          },
          saveButtonContent: (
            <>
              <IoAddCircleOutline size={20} /> {t("booking")}
            </>
          ),
        }}
      />
    </Card>
  );
}
