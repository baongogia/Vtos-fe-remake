/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cselect from '@/components/basicUI/Cselect';
import AgGridComponent from '@/components/basicUI/cTableAG';
import LayoutContent from '@/components/layoutContent';
import { AgGridReact } from '@ag-grid-community/react';
import { useTranslations } from 'next-intl';
import React, { useCallback, useRef, useState } from 'react';

export default function DichVuDinhKem() {
  const t = useTranslations("AttachmentService");
  const gridRefLeft = useRef<AgGridReact>(null);
  const gridRefRight = useRef<AgGridReact>(null);

  // Data mẫu cho bảng trái
  const rowDataLeft = [
    { commandCd: "1111", descrip: "RÚT HÀNG CONT -> XE" },
    { commandCd: "22R1", descrip: "RÚT HÀNG CONT -> XE3" },
    { commandCd: "22RG", descrip: "RÚT HÀNG CONT -> GHE" },
    { commandCd: "24RS", descrip: "RÚT HÀNG CONT -> XE" },
    { commandCd: "5D01", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - OTO" },
    { commandCd: "5D02", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - SÀ LAN" },
    { commandCd: "5D03", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - CONT" },
    { commandCd: "VS",   descrip: "Vệ sinh container" }
  ];

  // Map dữ liệu mẫu cho bảng phải, tùy theo dòng chọn bên trái
  const rightDataMap: Record<string, any[]> = {
    "1111": [
      { commandCd: "A1", descrip: "Chi tiết A1 cho 1111" },
      { commandCd: "A2", descrip: "Chi tiết A2 cho 1111" }
    ],
    "22R1": [
      { commandCd: "B1", descrip: "Chi tiết B1 cho 22R1" },
      { commandCd: "B2", descrip: "Chi tiết B2 cho 22R1" }
    ],
    "22RG": [
      { commandCd: "C1", descrip: "Chi tiết C1 cho 22RG" },
      { commandCd: "C2", descrip: "Chi tiết C2 cho 22RG" }
    ],
    // Thêm các key khác nếu cần
  };

  // State chứa rowData cho bảng phải
  const [rowDataRight, setRowDataRight] = useState<any[]>([]);

  const columnDefsLeft = [
    { headerName: t("code"),        field: "commandCd", flex: 1 },
    { headerName: t("description"), field: "descrip",   flex: 2 }
  ];

  const columnDefsRight = [
    { headerName: "Chọn",            field: "check", checkboxSelection: true, headerCheckboxSelection: true, width: 80 },
    { headerName: t("code"),        field: "commandCd", flex: 1 },
    { headerName: t("description"), field: "descrip",   flex: 2 }
  ];

  // Khi chọn dòng bên trái
  const onSelectionChanged = useCallback(() => {
    const selected = gridRefLeft.current?.api.getSelectedRows() || [];
    const keys = selected.map(r => r.commandCd);
    // Gộp dữ liệu từ map tương ứng
    const combined = keys.reduce((acc: any[], key) => acc.concat(rightDataMap[key] || []), []);
    setRowDataRight(combined);
  }, []);

  // Quick filter cho bảng phải
  const onFilterTextBoxChanged = useCallback(() => {
    gridRefRight.current!.api.setGridOption(
        "quickFilterText",
        (document.getElementById("filter-text-box") as HTMLInputElement).value
      );
    }, []);

  return (
    <LayoutContent
      layoutType={5}
      option={{ sizeAdjust: [5, 5] }}
      content1={
        <div>
          <Cselect
            label={t("commandType")}
            style={{ width: "100%", height: 36, marginBottom: 8 }}
            allowClear
            options={[
              { value: 1, label: t("all") },
              { value: 2, label: t("liftingLowering") },
              { value: 3, label: t("stuffingCont") },
              { value: 4, label: t("unstuffingCont") },
              { value: 5, label: t("transferCont") },
              { value: 6, label: t("yardServices") }
            ]}
          />
          <AgGridComponent
            rowData={rowDataLeft}
            gridRef={gridRefLeft}
            columnDefs={columnDefsLeft}
            rowSelection="single"
            onSelectionChanged={onSelectionChanged}
            maxRowsVisible={10}
            columnFlex={1}
            showSearch={false}
            showActionButtons={false}
            showExportExcel={false}
          />
        </div>
      }
      content2={
        <div>
          <input
            id="filter-text-box"
            type="text"
            placeholder={t("search")}
            onInput={onFilterTextBoxChanged}
            style={{ margin: "8px 0", padding: 4, width: "100%" }}
          />
          <AgGridComponent
            rowData={rowDataRight}
            gridRef={gridRefRight}
            columnDefs={columnDefsRight}
            rowSelection="multiple"
            maxRowsVisible={10}
            columnFlex={1}
            showSearch={false}
            showActionButtons={false}
            showExportExcel={false}
          />
        </div>
      }
    />
  );
}
