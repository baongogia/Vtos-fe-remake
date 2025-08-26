/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { ColDef, RowDoubleClickedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import type { InputProps } from "antd";
import { Modal } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./index.scss";
import { showError, showInfo } from "@/hooks/useNotification";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { getBookingContainerTable } from "@/services/billing/apti";

interface SelectedContainer {
  cntrDetailId: string;
  assignedCont: string;
}
interface ModalContProps extends Partial<InputProps> {
  open: boolean;
  onClose: () => void;
  onSelectCont?: (selectedCont: SelectedContainer[]) => void;
  selectedOpr?: string;
  selectedSizeFindCont?: string;
  selectedQty: number;
  selectedBookingNoRow?: any;
  /** optional initial CSV of container numbers to preselect (e.g. "AAA,BBB") */
  initialAssignedCsv?: string | null;
}

const ModalContPicker: React.FC<ModalContProps> = ({
  open,
  onClose,
  onSelectCont,
  selectedOpr = "",
  selectedSizeFindCont = "",
  selectedQty,
  selectedBookingNoRow,
  initialAssignedCsv = null,
}) => {
  const t = useTranslations("InputCont");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const prevSelectedRef = useRef<string[]>([]);
  const [selectedCount, setSelectedCount] = useState(0);

  const fetchDataCus = useCallback(
    async (oprCd?: string, localSztp?: string, bookingNo?: string) => {
      try {
        setLoading(true);
        const searchFilter: any = [];
        if (oprCd) searchFilter.push({ key: "oprCD", type: FilterOperationType.Contains, value: oprCd });
        if (localSztp) searchFilter.push({ key: "localSztp", type: FilterOperationType.EqString, value: localSztp });
        if (bookingNo) searchFilter.push({ key: "bookingNo", type: FilterOperationType.Contains, value: bookingNo });

        const res = await getBookingContainerTable(searchFilter);
        const allData = res?.data?.data || [];
        setRowData(allData);
      } catch (error: any) {
        showError(error?.response?.data || error?.message || String(error));
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!open) return;
    fetchDataCus(selectedOpr, selectedSizeFindCont, selectedBookingNoRow);
  }, [fetchDataCus, open, selectedOpr, selectedSizeFindCont, selectedBookingNoRow]);

  // Preselect & force-select rows where data.select === false, also consider initialAssignedCsv
  useEffect(() => {
    if (!open) return;
    // prefer prop initialAssignedCsv, fallback to localStorage.assignedCont
    const csv = (initialAssignedCsv ?? localStorage.getItem("assignedCont") ?? "").trim();
    const initial = csv.split(",").map((s) => s.trim()).filter(Boolean);

    // Wait for grid api to exist
    setTimeout(() => {
      if (!gridRef.current?.api) return;

      // First unselect everything
      gridRef.current.api.forEachNode((node: any) => {
        node.setSelected(false);
      });

      // 1) select all rows with select === false (protected rows)
      gridRef.current.api.forEachNode((node: any) => {
        const selectFlag = node?.data?.select;
        if (selectFlag === false) {
          node.setSelected(true);
        }
      });

      // 2) then select from initial CSV up to selectedQty while not exceeding limit when counting protected rows
      const protectedCount = gridRef.current.api.getSelectedNodes().filter((n: any) => n.data?.select === false).length;
      let remain = Math.max(0, selectedQty - protectedCount);

      if (initial.length > 0 && remain > 0) {
        // try to select initial CSV entries (only those with select !== false)
        gridRef.current.api.forEachNode((node: any) => {
          if (remain <= 0) return;
          const cntr = String(node.data?.cntrNo ?? "");
          const isProtected = node.data?.select === false;
          if (initial.includes(cntr) && !isProtected && !node.isSelected()) {
            node.setSelected(true);
            remain -= 1;
          }
        });
      }

      // update prevSelectedRef & selectedCount
      const nowSelected = gridRef.current.api.getSelectedNodes().map((n: any) => n.data?.cntrNo).filter(Boolean);
      prevSelectedRef.current = nowSelected;
      setSelectedCount(nowSelected.length);
    }, 50);
  }, [open, rowData, selectedQty, initialAssignedCsv]);

  const columnDefs = useMemo<ColDef[]>(
    () => [
      {
        headerName: t("cntrNo"),
        field: "cntrNo",
        sortable: true,
        checkboxSelection: true,
        headerCheckboxSelection: false,
        width: 200,
      },
      { headerName: t("viTriBai"), field: "viTriBai", sortable: true },
      { headerName: t("sealNo"), field: "sealNo", sortable: true },
      { headerName: t("cmStatus"), field: "cmStatus", sortable: true },
      { headerName: "TLHQ", field: "cTlhq", sortable: true },
      { headerName: t("note"), field: "note", sortable: true },
    ],
    [t]
  );

  const getSelectedData = useCallback(() => {
    if (!gridRef.current?.api) return [];
    return (gridRef.current.api.getSelectedRows?.() as any[]) || [];
  }, []);

  const mapToSimple = (row: any): SelectedContainer => {
    const cntrDetailId = String(
      row?.cntrDetailId ?? row?.id ?? row?.containerId ?? row?.cntrId ?? row?.bookingContainerId ?? row?.uuid ?? row?.cntrNo ?? ""
    );
    const assignedCont = String(row?.assignedCont ?? row?.assignedContainer ?? row?.cntrNo ?? row?.containerNo ?? "");
    if (!cntrDetailId || !assignedCont) console.warn("ModalContPicker.mapToSimple missing fields:", row);
    return { cntrDetailId, assignedCont };
  };

  // Styling rows: highlight protected rows (select === false)
  const getRowStyle = (params: any) => {
    if (params?.data?.select === false) {
      // light red background
      return { background: "#ffe8e8" };
    }
    return {};
  };

  // selection changed: enforce protected rows always selected and enforce limit selectedQty for toggleable rows
  const onSelectionChanged = useCallback(() => {
    const api = gridRef.current?.api;
    if (!api) return;
    const selectedNodes = api.getSelectedNodes() || [];
    const selectedKeys = selectedNodes.map((n: any) => n.data?.cntrNo).filter(Boolean) as string[];
    setSelectedCount(selectedKeys.length);
  
    // Ensure protected rows (select === false) remain selected
    const protectedUnselected: string[] = [];
    api.forEachNode((node: any) => {
      if (node?.data?.select === false && !node.isSelected()) {
        protectedUnselected.push(node.data?.cntrNo);
      }
    });
    if (protectedUnselected.length > 0) {
      api.forEachNode((node: any) => {
        if (protectedUnselected.includes(node.data?.cntrNo)) node.setSelected(true);
      });
      showInfo(t("cannotUnselectProtected") || "Không thể bỏ chọn các hàng đã bị khoá.");
      const nowSel = api.getSelectedNodes().map((n: any) => n.data?.cntrNo).filter(Boolean);
      prevSelectedRef.current = nowSel;
      setSelectedCount(nowSel.length);
      return;
    }
  
    // Enforce maximum selectedQty: remove newly-selected non-protected rows if over limit
    if (selectedKeys.length > selectedQty) {
      const prev = prevSelectedRef.current || [];
      const newly = selectedKeys.filter((k) => !prev.includes(k));
      const excess = selectedKeys.length - selectedQty;
      let toRemove = newly.slice(0, excess);
      if (toRemove.length === 0) {
        toRemove = selectedKeys.slice(-excess);
      }
      selectedNodes.forEach((node: any) => {
        const k = node.data?.cntrNo;
        if (toRemove.includes(k) && node.data?.select !== false) {
          node.setSelected(false);
        }
      });
      showError(t("maxSelectReached") || `Chỉ được chọn tối đa ${selectedQty} cont.`);
      const allowedSelectedNodes = api.getSelectedNodes().map((n: any) => n.data?.cntrNo).filter(Boolean) as string[];
      prevSelectedRef.current = allowedSelectedNodes || [];
      setSelectedCount(allowedSelectedNodes.length);
      return;
    }
  
    // update prevSelectedRef for next change detection
    prevSelectedRef.current = selectedKeys;
  }, [selectedQty, t]);
  

  // double click: prevent toggling protected rows
  const handleDoubleClick = (event: RowDoubleClickedEvent) => {
    const data = event.data as any;
    if (!event.node) return;

    // if row is protected, ignore double click
    if (data?.select === false) {
      showInfo(t("cannotUnselectProtected") || "Không thể thay đổi hàng đã khoá.");
      return;
    }

    // existing behavior
    if (selectedQty === 1) {
      const out = [mapToSimple(data)];
      localStorage.setItem("assignedCont", out.map((o) => o.assignedCont).join(","));
      if (onSelectCont) onSelectCont(out);
      onClose();
      return;
    }

    const api = gridRef.current?.api;
    if (!api) return;
    const node = event.node;
    if (!node) return;
    const currentlySelected = api.getSelectedNodes().map((n: any) => n.data?.cntrNo);
    const isSelected = node.isSelected();
    if (!isSelected) {
      if ((currentlySelected?.length || 0) >= selectedQty) {
        showError(t("maxSelectReached") || `Chỉ được chọn tối đa ${selectedQty} cont.`);
        return;
      }
      node.setSelected(true);
    } else {
      node.setSelected(false);
    }
  };

  const handleOk = () => {
    const selectedRows = getSelectedData();
    if (!selectedRows || selectedRows.length === 0) {
      showInfo(t("noRowSelected") || "Chưa chọn container nào");
      onClose();
      return;
    }

    const chosen = selectedRows.slice(0, selectedQty);
    const mapped: SelectedContainer[] = chosen.map(mapToSimple);

    const cntrNosCsv = mapped.map((c) => c.assignedCont).join(",");
    localStorage.setItem("assignedCont", cntrNosCsv);

    if (onSelectCont) onSelectCont(mapped);
    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  return (
    <Modal
      title={
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>{t("contList")}</div>
          <div style={{ fontSize: 12, color: "#666" }}>{`Đã chọn ${selectedCount} / ${selectedQty}`}</div>
        </div>
      }
      open={open}
      width={1000}
      onOk={handleOk}
      onCancel={handleCancel}
      className="modal-container"
      footer={[
        <Cbutton key="submit" onClick={handleOk}>{t("choose")}</Cbutton>,
        <Cbutton key="back" onClick={handleCancel} origin={{ color: "white", bgcolor: "#D83232" }} style={{marginLeft: "12px"}}>{t("cancel")}</Cbutton>
      ]}
    >
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={gridRef}
        maxRowsVisible={8}
        rowSelection={selectedQty === 1 ? "single" : "multiple"}
        onRowDoubleClicked={handleDoubleClick}
        onSelectionChanged={onSelectionChanged}
        loading={loading}
        getRowStyle={getRowStyle}
      />
    </Modal>
  );
};

export default ModalContPicker;
