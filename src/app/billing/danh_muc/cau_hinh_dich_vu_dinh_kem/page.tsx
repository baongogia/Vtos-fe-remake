/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cselect from '@/components/basicUI/Cselect';
import AgGridComponent from '@/components/basicUI/cTableAG';
import LayoutContent from '@/components/layoutContent';
import { showError, showInfo, showSuccess } from '@/hooks/useNotification';
import { ServiceAddon } from '@/model/billing/serviceAddon';
import { getServiceAddon, getServiceAddonDependent, updateServiceAddon } from '@/services/billing/apti';
import { AgGridReact } from '@ag-grid-community/react';
import { useTranslations } from 'next-intl';
import React, { useCallback, useEffect, useRef, useState } from 'react';

export default function DichVuDinhKem() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("AttachmentService");
  const gridRefLeft = useRef<AgGridReact>(null);
  const gridRefRight = useRef<AgGridReact>(null);
  const [rowDataLeft, setRowDataLeft] = useState<any[]>([]);
  const [rowDataRight, setRowDataRight] = useState<any[]>([]);
  const [lastSelectedKey, setLastSelectedKey] = useState<string | null>(null);
  const [selectedOrderType, setSelectedOrderType] = useState("");

  // Load left (master) data on mount
  useEffect(() => {
    const fetchLeftData = async (orderType?: string) => {
      try {
        const searchFilter: any = [];
        const res = await getServiceAddon(searchFilter, orderType);
        setRowDataLeft(res.data.data ?? []);
      } catch (error) {
        console.log("Error fetching left data:", error);
        showError(mes("error.serverInfor"));
      }
    };
    fetchLeftData(selectedOrderType);
  }, [selectedOrderType, mes]);

  // function to load right data for a given left id (cjModeCode)
  const loadRightData = useCallback(async (cjModeCode?: string) => {
    try {
      const searchFilter: any = [];
      const res = await getServiceAddonDependent(searchFilter, cjModeCode);
      // normalize data and ensure boolean isChecked property
      const raw = res.data?.data ?? [];
      const normalized = (raw as any[]).map((it: any) => {
        const isChecked =
          it.isChecked === true;
        return { ...it, isChecked };
      });
      setRowDataRight(normalized);

      // after setting rowDataRight, mark rows selected in grid according to isChecked
      // use a small timeout to wait until AgGrid has rendered rows
      setTimeout(() => {
        const api = gridRefRight.current?.api;
        if (!api) return;
        api.forEachNode((node: any) => {
          const shouldSelect = !!node.data?.isChecked;
          node.setSelected(shouldSelect);
        });
      }, 50);
    } catch (error) {
      console.log("Error fetching right data:", error);
      setRowDataRight([]);
      showError(mes("error.serverInfor"));
    }
  }, [mes]);

  // column definitions
  const columnDefsLeft = [
    { headerName: t("code"), field: "cjModeCode", flex: 1, editable: false },
    { headerName: t("description"), field: "cjModeName", flex: 2, editable: false }
  ];

  const columnDefsRight = [
    // checkbox column for row selection (isChecked)
    { headerName: t("select"), field: "isChecked", checkboxSelection: true, headerCheckboxSelection: true, width: 80, sortable: false, suppressMenu: true },
    { headerName: t("serviceCd"), field: "cjModeCode", flex: 1, editable: false },
    { headerName: t("serviceName"), field: "cjModeName", flex: 2, editable: false },
    // print column as a simple checkbox cell (separate from row selection)
    {
      headerName: t("print"), field: "checkPrint", width: 100, cellRenderer: (params: any) => {
        const checked = params.value === 1 || params.value === "1" || params.value === true;
        return `<input type="checkbox" ${checked ? "checked" : ""} />`;
      }
    }
  ];

  // When a user selects a row on the left, load the right table using that id
  const onSelectionChanged = useCallback(async () => {
    const selected = gridRefLeft.current?.api.getSelectedRows() || [];

    if (!selected || selected.length === 0) {
      // if nothing selected, restore last selected data (optional) or clear
      if (lastSelectedKey) {
        // try to reload the right data for lastSelectedKey (optional)
        await loadRightData(lastSelectedKey);
      } else {
        setRowDataRight([]);
      }
      return;
    }

    // assume the id field on left is `cjModeCode`
    const key = selected[0].cjModeCode ?? selected[0].commandCd ?? selected[0].CJMode_CD;
    if (!key) {
      setRowDataRight([]);
      return;
    }

    setLastSelectedKey(key);
    // call API to get dependent (right) data for this left id
    await loadRightData(key);
  }, [lastSelectedKey, loadRightData]);

  // Save handler (keeps original logic but works with `isSelected()` for selected rows)
  const onSave = async () => {
    try {
      const leftSelected = gridRefLeft.current?.api.getSelectedRows() || [];
      if (!leftSelected || leftSelected.length === 0) {
        showError("Please select a row on the left table before saving.");
        return;
      }
  
      // ORD_TYPE / ordType value
      const ordType = leftSelected[0].cjModeCode ?? leftSelected[0].commandCd ?? leftSelected[0].CJMode_CD;
      if (!ordType) {
        showError("Cannot determine left row id.");
        return;
      }
  
      const apiRight = gridRefRight.current?.api;
      const currentState: {
        id: string;
        cjModeCode: string;
        cjModeName: string;
        isChecked: string; // "1" | "0"
        checkPrint: string; // "1" | "0"
      }[] = [];
  
      if (apiRight) {
        apiRight.forEachNode((node: any) => {
          if (!node.data) return;
          const row = node.data;
  
          // determine stable ids / names (try multiple possible field names)
          const itemId = String(row.id ?? row.commandCd ?? row.cjModeCode ?? row.CJMode_CD ?? "");
          const cjModeCode = String(row.cjModeCode ?? row.commandCd ?? row.commandCd ?? row.CJMode_CD ?? "");
          const cjModeName = String(row.cjModeName ?? row.commandName ?? row.CJModeName ?? "");
  
          // selection = row selected checkbox (ag-grid rowSelection)
          const isChecked = !!node.isSelected() ? "1" : "0";
  
          // print checkbox: prefer explicit fields returned by server or cell editing
          const rawChk = row.chkPrint ?? row.checkPrint ?? row.chkPrintFlag ?? row.checkPrint;
          const checkPrint = (rawChk === 1 || rawChk === "1" || rawChk === true) ? "1" : "0";
  
          currentState.push({
            id: itemId,
            cjModeCode,
            cjModeName,
            isChecked,
            checkPrint,
          });
        });
      } else {
        // fallback to rowDataRight if grid api not available
        rowDataRight.forEach((r: any) => {
          const itemId = String(r.id ?? r.commandCd ?? r.cjModeCode ?? r.CJMode_CD ?? "");
          const cjModeCode = String(r.cjModeCode ?? r.commandCd ?? r.CJMode_CD ?? "");
          const cjModeName = String(r.cjModeName ?? r.commandName ?? r.CJModeName ?? "");
          const isChecked = (r.isChecked === true || r.isChecked === "1" || r.isChecked === 1) ? "1" : "0";
          const checkPrint = (r.chkPrint === 1 || r.chkPrint === "1" || r.chkPrint === true) ? "1" : "0";
  
          currentState.push({ id: itemId, cjModeCode, cjModeName, isChecked, checkPrint });
        });
      }
  
      // build original map from rowDataRight (values when loaded from server)
      const originalMap: Record<string, { isChecked: string; checkPrint: string }> = {};
      rowDataRight.forEach((c: any) => {
        const key = String(c.id ?? c.commandCd ?? c.cjModeCode ?? c.CJMode_CD ?? "");
        const origIs = (c.isChecked === true || c.isChecked === "1" || c.isChecked === 1) ? "1" : "0";
        const origChk = (c.chkPrint === 1 || c.chkPrint === "1" || c.chkPrint === true) ? "1" : "0";
        originalMap[key] = { isChecked: origIs, checkPrint: origChk };
      });
  
      // determine changed rows (compare by id)
      const changed = currentState.filter((s) => {
        const orig = originalMap[s.id];
        // if original doesn't exist -> treat as changed (new)
        if (!orig) return true;
        return orig.isChecked !== s.isChecked || orig.checkPrint !== s.checkPrint;
      });
  
      if (changed.length === 0) {
        showInfo(mes("info.noChanges"));
        return;
      }
  
      // Build payload matching ServiceAddon interface
      const payload: ServiceAddon[] = changed.map((c) => ({
        id: c.id, // could be empty string if server uses other key; keep as string
        ordType: String(ordType),
        cjModeCode: c.cjModeCode,
        cjModeName: c.cjModeName,
        isChecked: c.isChecked,   // "1" or "0"
        checkPrint: c.checkPrint, // "1" or "0"
      }));
  
      try {
        // call API (axios will serialize array to JSON body)
        await updateServiceAddon(String(ordType), payload);
  
        showSuccess(t("successUpdate", { count: changed.length }));
  
        // update local rowDataRight to reflect saved state
        const updated = rowDataRight.map((r: any) => {
          const key = String(r.id ?? r.commandCd ?? r.cjModeCode ?? r.CJMode_CD ?? "");
          const found = payload.find((p) => String(p.id) === key || String(p.cjModeCode) === key);
          if (found) {
            return {
              ...r,
              // keep internal boolean isChecked for UI convenience
              isChecked: found.isChecked === "1",
              chkPrint: found.checkPrint === "1" ? 1 : 0,
            };
          }
          return r;
        });
        setRowDataRight(updated);
  
        // sync grid selection according to saved isChecked
        setTimeout(() => {
          const api = gridRefRight.current?.api;
          if (!api) return;
          api.forEachNode((node: any) => {
            const key = String(node.data?.id ?? node.data?.commandCd ?? node.data?.cjModeCode ?? node.data?.CJMode_CD ?? "");
            const found = payload.find((p) => String(p.id) === key || String(p.cjModeCode) === key);
            const shouldSelect = !!(found && found.isChecked === "1");
            node.setSelected(shouldSelect);
          });
        }, 50);
      } catch (err: any) {
        console.error(err);
        showError(err?.message || err);
      }
    } catch (error: any) {
      console.error(error);
      showError(error?.message || error);
    }
  };
  

  // Quick filter for right grid — use proper ag-grid API
  const onFilterTextBoxChanged = useCallback(() => { gridRefRight.current!.api.setGridOption("quickFilterText", (document.getElementById("filter-text-box") as HTMLInputElement).value); }, []);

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
              { value: "", label: t("all") },
              { value: "NANG_HA", label: t("liftingLowering") },
              { value: "DONG_CONTAINER", label: t("stuffingCont") },
              { value: "RUT_CONTAINER", label: t("unstuffingCont") },
              { value: "SANG_CONTAINER", label: t("transferCont") },
              { value: "DICH_VU_BAI", label: t("yardServices") }
            ]}
            onChange={(value: string) => {
              setSelectedOrderType(value);
            }}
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
              showAddRowsModal: false,
              modalInitialCount: 1,
            }}
          />
        </div>
      }
    />
  );
}
