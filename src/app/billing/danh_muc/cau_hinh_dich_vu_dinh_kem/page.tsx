/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cselect from '@/components/basicUI/Cselect';
import AgGridComponent from '@/components/basicUI/cTableAG';
import LayoutContent from '@/components/layoutContent';
import { showError, showInfo, showSuccess } from '@/hooks/useNotification';
import { AgGridReact } from '@ag-grid-community/react';
import { useTranslations } from 'next-intl';
import React, { useCallback, useMemo, useRef, useState } from 'react';

export default function DichVuDinhKem() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("AttachmentService");
  const gridRefLeft = useRef<AgGridReact>(null);
  const gridRefRight = useRef<AgGridReact>(null);
  const [rowDataRight, setRowDataRight] = useState<any[]>([]);
  const [lastSelectedKey, setLastSelectedKey] = useState<string | null>(null);


  // Data mẫu cho bảng trái
  const rowDataLeft = [
    { commandCd: "1111", descrip: "RÚT HÀNG CONT -> XE" },
    { commandCd: "22R1", descrip: "RÚT HÀNG CONT -> XE3" },
    { commandCd: "22RG", descrip: "RÚT HÀNG CONT -> GHE" },
    { commandCd: "24RS", descrip: "RÚT HÀNG CONT -> XE" },
    { commandCd: "5D01", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - OTO" },
    { commandCd: "5D02", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - SÀ LAN" },
    { commandCd: "5D03", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - CONT" },
    { commandCd: "VS", descrip: "Vệ sinh container" }
  ];

  // Dùng useMemo để masterRightData không được recreate mỗi render -> không phá deps của useCallback
  const masterRightData: any[] = useMemo(() => ([
    {
      commandCd: "1111", descrip: "RÚT HÀNG CONT -> XE",
      commands: [
        { commandCd: "1111", descrip: "RÚT HÀNG CONT -> XE", isChecked: true },
        { commandCd: "22R1", descrip: "RÚT HÀNG CONT -> XE3", isChecked: true },
        { commandCd: "22RG", descrip: "RÚT HÀNG CONT -> GHE", isChecked: false },
        { commandCd: "24RS", descrip: "RÚT HÀNG CONT -> XE", isChecked: false },
        { commandCd: "5D01", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - OTO", isChecked: false },
        { commandCd: "5D02", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - SÀ LAN", isChecked: true },
        { commandCd: "5D03", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - CONT", isChecked: false },
        { commandCd: "VS", descrip: "Vệ sinh container", isChecked: false }
      ]
    },
    {
      commandCd: "22R1", descrip: "RÚT HÀNG CONT -> XE3",
      commands: [
        { commandCd: "1111", descrip: "RÚT HÀNG CONT -> XE", isChecked: false },
        { commandCd: "22R1", descrip: "RÚT HÀNG CONT -> XE3", isChecked: true },
        { commandCd: "22RG", descrip: "RÚT HÀNG CONT -> GHE", isChecked: false },
        { commandCd: "24RS", descrip: "RÚT HÀNG CONT -> XE", isChecked: false },
        { commandCd: "5D01", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - OTO", isChecked: true },
        { commandCd: "5D02", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - SÀ LAN", isChecked: true },
        { commandCd: "5D03", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - CONT", isChecked: false },
        { commandCd: "VS", descrip: "Vệ sinh container", isChecked: true }
      ]
    },
    {
      commandCd: "22RG", descrip: "RÚT HÀNG CONT -> GHE",
      commands: [
        { commandCd: "1111", descrip: "RÚT HÀNG CONT -> XE", isChecked: false },
        { commandCd: "22R1", descrip: "RÚT HÀNG CONT -> XE3", isChecked: false },
        { commandCd: "22RG", descrip: "RÚT HÀNG CONT -> GHE", isChecked: true },
        { commandCd: "24RS", descrip: "RÚT HÀNG CONT -> XE", isChecked: false },
        { commandCd: "5D01", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - OTO", isChecked: false },
        { commandCd: "5D02", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - SÀ LAN", isChecked: true },
        { commandCd: "5D03", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - CONT", isChecked: false },
        { commandCd: "VS", descrip: "Vệ sinh container", isChecked: true }
      ]
    },
    {
      commandCd: "24RS", descrip: "RÚT HÀNG CONT -> XE",
      commands: [
        { commandCd: "1111", descrip: "RÚT HÀNG CONT -> XE", isChecked: false },
        { commandCd: "22R1", descrip: "RÚT HÀNG CONT -> XE3", isChecked: false },
        { commandCd: "22RG", descrip: "RÚT HÀNG CONT -> GHE", isChecked: false },
        { commandCd: "24RS", descrip: "RÚT HÀNG CONT -> XE", isChecked: true },
        { commandCd: "5D01", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - OTO", isChecked: false },
        { commandCd: "5D02", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - SÀ LAN", isChecked: true },
        { commandCd: "5D03", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - CONT", isChecked: true },
        { commandCd: "VS", descrip: "Vệ sinh container", isChecked: false }
      ]
    },
    {
      commandCd: "5D01", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - OTO",
      commands: [
        { commandCd: "1111", descrip: "RÚT HÀNG CONT -> XE", isChecked: true },
        { commandCd: "22R1", descrip: "RÚT HÀNG CONT -> XE3", isChecked: false },
        { commandCd: "22RG", descrip: "RÚT HÀNG CONT -> GHE", isChecked: false },
        { commandCd: "24RS", descrip: "RÚT HÀNG CONT -> XE", isChecked: true },
        { commandCd: "5D01", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - OTO", isChecked: true },
        { commandCd: "5D02", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - SÀ LAN", isChecked: false },
        { commandCd: "5D03", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - CONT", isChecked: true },
        { commandCd: "VS", descrip: "Vệ sinh container", isChecked: false }
      ]
    },
    {
      commandCd: "5D02", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - SÀ LAN",
      commands: [
        { commandCd: "1111", descrip: "RÚT HÀNG CONT -> XE", isChecked: false },
        { commandCd: "22R1", descrip: "RÚT HÀNG CONT -> XE3", isChecked: true },
        { commandCd: "22RG", descrip: "RÚT HÀNG CONT -> GHE", isChecked: false },
        { commandCd: "24RS", descrip: "RÚT HÀNG CONT -> XE", isChecked: false },
        { commandCd: "5D01", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - OTO", isChecked: true },
        { commandCd: "5D02", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - SÀ LAN", isChecked: false },
        { commandCd: "5D03", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - CONT", isChecked: true },
        { commandCd: "VS", descrip: "Vệ sinh container", isChecked: false }
      ]
    },
    {
      commandCd: "5D03", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - CONT",
      commands: [
        { commandCd: "1111", descrip: "RÚT HÀNG CONT -> XE", isChecked: false },
        { commandCd: "22R1", descrip: "RÚT HÀNG CONT -> XE3", isChecked: true },
        { commandCd: "22RG", descrip: "RÚT HÀNG CONT -> GHE", isChecked: false },
        { commandCd: "24RS", descrip: "RÚT HÀNG CONT -> XE", isChecked: false },
        { commandCd: "5D01", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - OTO", isChecked: false },
        { commandCd: "5D02", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - SÀ LAN", isChecked: false },
        { commandCd: "5D03", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - CONT", isChecked: false },
        { commandCd: "VS", descrip: "Vệ sinh container", isChecked: true }
      ]
    },
    {
      commandCd: "VS", descrip: "Vệ sinh container",
      commands: [
        { commandCd: "1111", descrip: "RÚT HÀNG CONT -> XE", isChecked: false },
        { commandCd: "22R1", descrip: "RÚT HÀNG CONT -> XE3", isChecked: false },
        { commandCd: "22RG", descrip: "RÚT HÀNG CONT -> GHE", isChecked: false },
        { commandCd: "24RS", descrip: "RÚT HÀNG CONT -> XE", isChecked: false },
        { commandCd: "5D01", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - OTO", isChecked: false },
        { commandCd: "5D02", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - SÀ LAN", isChecked: false },
        { commandCd: "5D03", descrip: "RÚT HÀNG GIẢM TẢI DƯỚI 5 TẤN CONT - CONT", isChecked: false },
        { commandCd: "VS", descrip: "Vệ sinh container", isChecked: false }
      ]
    }
  ]), []);

  const columnDefsLeft = [
    { headerName: t("code"), field: "commandCd", flex: 1, editable: false },
    { headerName: t("description"), field: "descrip", flex: 2, editable: false }
  ];

  const columnDefsRight = [
    { headerName: "Chọn", field: "isChecked", headerCheckboxSelection: true, width: 80 },
    { headerName: t("serviceCd"), field: "commandCd", flex: 1, editable: false },
    { headerName: t("serviceName"), field: "descrip", flex: 2, editable: false },
    { headerName: t("print"), field: "print", checkboxSelection: true, headerCheckboxSelection: true, width: 80 }
  ];

  // Khi chọn dòng bên trái => tìm item trong masterRightData và show item.commands
  const onSelectionChanged = useCallback(() => {
    const selected = gridRefLeft.current?.api.getSelectedRows() || [];

    // Nếu không chọn gì: khôi phục từ lastSelectedKey (nếu có) hoặc clear
    if (!selected || selected.length === 0) {
      if (lastSelectedKey) {
        const prevCommands = masterRightData.find(it => it.commandCd === lastSelectedKey)?.commands ?? [];
        setRowDataRight(prevCommands);
      } else {
        setRowDataRight([]);
      }
      return;
    }

    const key = selected[0].commandCd;
    const masterItem = masterRightData.find((it: any) => it.commandCd === key);
    const commands = masterItem?.commands ?? [];

    setRowDataRight(commands);
    setLastSelectedKey(key);
  }, [lastSelectedKey, masterRightData]);

  const onSave = async () => {
    try {
      // Lấy id từ selection bên trái
      const leftSelected = gridRefLeft.current?.api.getSelectedRows() || [];
      if (!leftSelected || leftSelected.length === 0) {
        showError("Vui lòng chọn 1 dòng ở bảng bên trái trước khi lưu.");
        return;
      }
      const id = leftSelected[0].commandCd;

      // Lấy trạng thái hiện tại từ bảng phải (dùng selection hiện tại làm isChecked)
      const apiRight = gridRefRight.current?.api;
      const currentState: { commandCd: string; isChecked: boolean }[] = [];
      if (apiRight) {
        apiRight.forEachNode((node: any) => {
          if (node.data && node.data.commandCd) {
            currentState.push({
              commandCd: node.data.commandCd,
              isChecked: !!node.isSelected(), // dùng selection làm isChecked
            });
          }
        });
      } else {
        // fallback: dùng rowDataRight (nếu checkbox binding cập nhật isChecked vào data)
        currentState.push(
          ...rowDataRight.map((r) => ({ commandCd: r.commandCd, isChecked: !!r.isChecked }))
        );
      }

      // Lấy trạng thái gốc (original) từ masterRightData cho id hiện tại
      const originalCommands = masterRightData.find((it: any) => it.commandCd === id)?.commands ?? [];
      const originalMap: Record<string, boolean> = originalCommands.reduce((acc: any, c: any) => {
        acc[c.commandCd] = !!c.isChecked;
        return acc;
      }, {});

      // Chỉ lấy những command bị đổi so với original
      const changed = currentState.filter((s) => originalMap[s.commandCd] !== s.isChecked);

      if (changed.length === 0) {
        showInfo(mes("info.noChanges"));
        return;
      }

      if (changed.length > 0) {
        try {
          // changed.map(async () => {
          // await updateServiceChoose(id, changed); 
          // });
          showSuccess(t("successUpdate", { count: changed.length }));

          // Xóa danh sách dòng đã thay đổi sau khi lưu
          // setUpdatedRows([]);
        } catch (error: any) {
          showError(error);
        }
      } else {
        showInfo(mes("info.noChanges"));
      }
    } catch (error: any) {
      console.error(error);
      showError(error);
    }
  };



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
            style={{ width: "100%", height: 36 }}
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
          <AgGridComponent
            rowData={rowDataRight}
            gridRef={gridRefRight}
            columnDefs={columnDefsRight}
            showSearch={true}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: t("search"),
              onInput: onFilterTextBoxChanged,
            }}
            rowSelection="multiple"
            maxRowsVisible={10}
            columnFlex={1}
            showActionButtons={true}
            showExportExcel={false}
            actionButtonsProps={{
              hideAdd: true,
              hideDelete: true,
              hideDivider: true,
              onSave: onSave,
              // rowSelected,
              showAddRowsModal: false,
              modalInitialCount: 1,
            }}
          />
        </div>
      }
    />
  );
}
