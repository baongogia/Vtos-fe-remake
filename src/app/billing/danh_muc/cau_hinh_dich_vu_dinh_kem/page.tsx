/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { showError, showInfo, showSuccess } from "@/hooks/useNotification";
import {
  getServiceAddon,
  getServiceAddonDependent,
  updateServiceAddon,
} from "@/services/billing/apti";
import { AgGridReact } from "@ag-grid-community/react";
import { Checkbox } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export default function DichVuDinhKem() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("AttachmentService");
  const gridRefLeft = useRef<AgGridReact>(null);
  const gridRefRight = useRef<AgGridReact>(null);
  const [rowDataLeft, setRowDataLeft] = useState<any[]>([]);
  const [rowDataRight, setRowDataRight] = useState<any[]>([]);
  const [lastSelectedKey, setLastSelectedKey] = useState<string | null>(null);
  const [selectedOrderType, setSelectedOrderType] = useState("");
  const [selectedcjModeCDLeft, setSelectedcjModeCDLeft] = useState("");
  const originalRightRef = useRef<any[]>([]); // lưu dữ liệu gốc fetch từ server

  useEffect(() => {
    const fetchLeftData = async (orderType?: string) => {
      try {
        const searchFilter: any = [];
        const res = await getServiceAddon(searchFilter, orderType || undefined);
        setRowDataLeft(res.data.data ?? []);
      } catch (error) {
        console.log("Error fetching left data:", error);
        showError(mes("error.serverInfor"));
      }
    };
    fetchLeftData(selectedOrderType);
  }, [selectedOrderType, mes]);

  // function to load right data for a given left id (cjModeCD)
  const loadRightData = useCallback(
    async (cjModeCD?: string) => {
      try {
        const searchFilter: any = [];
        const res = await getServiceAddonDependent(
          searchFilter,
          cjModeCD || undefined
        );
        const raw = res.data?.data ?? [];
        const normalized = (raw as any[]).map((it: any) => {
          const isCheck =
            it.isCheck === true || it.isCheck === "1" || it.isCheck === 1;
          const checkPrint =
            it.chkPrint === 1 ||
            it.chkPrint === "1" ||
            it.checkPrint === true ||
            it.checkPrint === 1 ||
            it.checkPrint === "1";
          return {
            ...it,
            isCheck,
            chkPrint: checkPrint,
            checkPrint: checkPrint,
          }; // giữ cả tên trường
        });

        // LƯU bản gốc (deep copy nhẹ)
        originalRightRef.current = normalized.map((r) => ({ ...r }));

        setRowDataRight(normalized);

        // sync selection
        setTimeout(() => {
          const api = gridRefRight.current?.api;
          if (!api) return;
          api.forEachNode((node: any) => {
            const shouldSelect = !!node.data?.isCheck;
            node.setSelected(shouldSelect);
          });
        }, 50);
      } catch (error) {
        console.log("Error fetching right data:", error);
        setRowDataRight([]);
        originalRightRef.current = [];
        showError(mes("error.serverInfor"));
      }
    },
    [mes]
  );

  useEffect(() => {
    const fetchData = async () => {
      await loadRightData("");
    };
    fetchData();
  }, []);

  // column definitions
  const columnDefsLeft = [
    { headerName: t("code"), field: "cjModeCD", flex: 1, editable: false },
    {
      headerName: t("description"),
      field: "cjModeName",
      flex: 2,
      editable: false,
    },
  ];
  const columnDefsRight = useMemo(
    () => [
      {
        headerName: t("select"),
        width: 80,
        editable: true,
        field: "isCheck",
        cellStyle: {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
        cellRenderer: (params: any) => {
          const checked = params.data.isCheck;
          return (
            <Checkbox
              checked={checked}
              onChange={(e) => {
                const newVal = e.target.checked;
                // 1) cập nhật trực tiếp vào ag-grid row data
                params.node.setDataValue("isCheck", newVal);
                // 2) và cập nhật React state rowDataRight (để component bên ngoài và onSave dùng được)
                setRowDataRight((prev: any[]) =>
                  prev.map((item) =>
                    String(item.cjModeCD) === String(params.data.cjModeCD)
                      ? { ...item, isCheck: newVal }
                      : item
                  )
                );
              }}
            />
          );
        },
      },
      {
        headerName: t("serviceCd"),
        field: "cjModeCD",
        flex: 1,
        editable: false,
      },
      {
        headerName: t("serviceName"),
        field: "cjModeName",
        flex: 2,
        editable: false,
      },
      // {
      //   headerName: t("print"),
      //   width: 80,
      //   editable: true,
      //   field: "checkPrint",
      //   cellRenderer: (params: any) => (
      //     <Checkbox
      //       checked={params.value}
      //       onChange={(e) => {
      //         params.node.setDataValue("checkPrint", e.target.checked); // Update cell value
      //       }}
      //     />
      //   ),
      //   cellStyle: {
      //     display: "flex",
      //     justifyContent: "center",
      //     alignItems: "center",
      //   },
      // },
    ],
    [t]
  );

  // console.log("Row data right:", rowDataRight.filter((item) => item.isCheck));

  // When a user selects a row on the left, load the right table using that id
  const onSelectionChanged = useCallback(async () => {
    const selected = gridRefLeft.current?.api.getSelectedRows() || [];

    if (!selected || selected.length === 0) {
      if (lastSelectedKey) {
        await loadRightData(lastSelectedKey);
      } else {
        setRowDataRight([]);
      }
      return;
    }

    const key = selected[0].cjModeCD;
    if (!key) {
      setRowDataRight([]);
      return;
    }
    setSelectedcjModeCDLeft(key);
    setLastSelectedKey(key);
    await loadRightData(key);
  }, [lastSelectedKey, loadRightData]);

  const onSave = async () => {
    try {
      const leftSelected = gridRefLeft.current?.api.getSelectedRows() || [];
      if (!leftSelected || leftSelected.length === 0) {
        showError(t("chooseLeftTableRow"));
        return;
      }

      if (!selectedcjModeCDLeft) {
        showError("Cannot determine left row id (ordType).");
        showError(t("notFoundID"));
        return;
      }

      const apiRight = gridRefRight.current?.api;

      // Build original map from the ORIGINAL data (not the mutated rowDataRight)
      const originalSource = originalRightRef.current ?? [];
      const originalMap: Record<
        string,
        { isCheck: boolean; checkPrint: string }
      > = {};
      originalSource.forEach((r: any) => {
        const key = String(r.cjModeCD ?? r.commandCd ?? r.id ?? "");
        const origIsCheck =
          r.isCheck === true || r.isCheck === "1" || r.isCheck === 1;
        const origCheckPrint =
          r.chkPrint === 1 ||
          r.chkPrint === "1" ||
          r.chkPrint === true ||
          r.checkPrint === 1 ||
          r.checkPrint === "1"
            ? "1"
            : "0";
        originalMap[key] = { isCheck: origIsCheck, checkPrint: origCheckPrint };
      });

      // Gather current state and detect changes
      const changedPayload: any[] = [];

      if (apiRight) {
        apiRight.forEachNode((node: any) => {
          if (!node.data) return;
          const row = node.data;
          const key = String(row.cjModeCD ?? "");
          if (!key) return;

          // take isCheck from row data (checkbox) NOT from selection
          const currentIsCheck =
            row.isCheck === true || row.isCheck === "1" || row.isCheck === 1;
          const currentCheckPrint =
            row.checkPrint === 1 ||
            row.checkPrint === "1" ||
            row.checkPrint === true ||
            row.chkPrint === 1 ||
            row.chkPrint === "1"
              ? "1"
              : "0";

          const orig = originalMap[key] ?? { isCheck: false, checkPrint: "0" };
          const isCheckChanged = currentIsCheck !== orig.isCheck;
          const checkPrintChanged = currentCheckPrint !== orig.checkPrint;

          // debug log (bật khi cần)
          // console.log("Compare", key, { orig, current: { isCheck: currentIsCheck, checkPrint: currentCheckPrint }, isCheckChanged, checkPrintChanged });

          if (isCheckChanged || checkPrintChanged) {
            const obj: any = {
              ordType: String(selectedcjModeCDLeft),
              cjModeCD: String(
                row.cjModeCD ?? row.commandCd ?? row.CJMode_CD ?? row.id ?? ""
              ),
            };
            if (isCheckChanged) obj.isCheck = currentIsCheck ? true : false; // chuyển thành 1/0 cho API nếu cần
            if (checkPrintChanged)
              obj.checkPrint = currentCheckPrint ? "1" : "0";

            changedPayload.push(obj);
          }
        });
      } else {
        // fallback: compare rowDataRight against originalMap
        rowDataRight.forEach((r: any) => {
          const key = String(r.cjModeCD ?? "");
          if (!key) return;

          const orig = originalMap[key] ?? { isCheck: false, checkPrint: "0" };
          const currentIsCheck =
            r.isCheck === true || r.isCheck === "1" || r.isCheck === 1;
          const currentCheckPrint =
            r.checkPrint === true || r.checkPrint === 1 || r.checkPrint === "1"
              ? "1"
              : "0";

          const isCheckChanged = currentIsCheck !== orig.isCheck;
          const checkPrintChanged = currentCheckPrint !== orig.checkPrint;

          if (isCheckChanged || checkPrintChanged) {
            const obj: any = {
              ordType: String(selectedcjModeCDLeft),
              cjModeCD: String(r.cjModeCD ?? ""),
            };
            if (isCheckChanged) obj.isCheck = currentIsCheck ? true : false;
            if (checkPrintChanged)
              obj.checkPrint = currentCheckPrint ? "1" : "0"; // giữ nguyên kiểu chuỗi "1"/"0"

            changedPayload.push(obj);
          }
        });
      }

      if (changedPayload.length === 0) {
        showInfo(mes("info.noChanges"));
        return;
      }

      const finalPayload = { serviceAddons: changedPayload };

      try {
        await updateServiceAddon(finalPayload);
        showSuccess(mes("successUpdate", { count: changedPayload.length }));

        // Update local rowDataRight to reflect saved changes
        const updated = rowDataRight.map((r: any) => {
          const key = String(r.cjModeCD ?? r.commandCd ?? r.id ?? "");
          const found = changedPayload.find((p) => String(p.cjModeCD) === key);
          if (!found) return r;
          const newRow = { ...r };
          if (Object.prototype.hasOwnProperty.call(found, "isCheck")) {
            newRow.isCheck =
              found.isCheck === 1 || found.isCheck === true ? true : false;
          }
          if (Object.prototype.hasOwnProperty.call(found, "checkPrint")) {
            newRow.chkPrint =
              found.checkPrint === "1" || found.checkPrint === 1 ? 1 : 0;
            newRow.checkPrint = newRow.chkPrint;
          }
          return newRow;
        });

        // cập nhật cả originalRightRef (đã lưu sau khi save thành bản gốc mới)
        originalRightRef.current = updated.map((r) => ({ ...r }));

        setRowDataRight(updated);

        // sync selection
        setTimeout(() => {
          const api = gridRefRight.current?.api;
          if (!api) return;
          api.forEachNode((node: any) => {
            const key = String(
              node.data?.cjModeCD ?? node.data?.commandCd ?? node.data?.id ?? ""
            );
            const currentRow = updated.find(
              (ur: any) =>
                String(ur.cjModeCD ?? ur.commandCd ?? ur.id ?? "") === key
            );
            const shouldSelect = !!(
              currentRow &&
              (currentRow.isCheck === true ||
                currentRow.isCheck === "1" ||
                currentRow.isCheck === 1)
            );
            node.setSelected(shouldSelect);
          });
        }, 50);
      } catch (err: any) {
        console.error(err);
        showError(err?.message || String(err));
      }
    } catch (error: any) {
      console.error(error);
      showError(error?.message || String(error));
    }
  };

  // Quick filter for right grid — use proper ag-grid API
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
            style={{ width: "100%", height: 36, marginBottom: 10 }}
            allowClear
            options={[
              { value: "", label: t("all") },
              { value: "NANG_HA", label: t("liftingLowering") },
              { value: "DONG_CONTAINER", label: t("stuffingCont") },
              { value: "RUT_CONTAINER", label: t("unstuffingCont") },
              { value: "SANG_CONTAINER", label: t("transferCont") },
              { value: "DICH_VU_BAI", label: t("yardServices") },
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
            maxRowsVisible={14}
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
            maxRowsVisible={14}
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
