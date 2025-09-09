/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { ColDef, RowDoubleClickedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import type { InputProps } from "antd";
import { Modal } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "./index.scss";
import { showError, showInfo } from "@/hooks/useNotification";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { getBookingContainerTable } from "@/services/billing/apti";

interface SelectedContainer {
  cntrDetailId: string;
  assignedCont: string;
  isAddCont: boolean;
}
interface ModalContProps extends Partial<InputProps> {
  open: boolean;
  onClose: () => void;
  onSelectCont?: (selectedCont: SelectedContainer[]) => void;
  selectedOpr?: string;
  selectedSizeFindCont?: string;
  selectedQty: number;
  selectedBookingNoRow?: any;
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

  // map to remember original isAddCont per-row so we can return ONLY changed rows
  const originalMapRef = useRef<Record<string, boolean>>({});

  const getRowKey = (r: any) => {
    // prefer detail id, fallback to container number
    return String(
      r?.cntrDetailId ??
        r?.id ??
        r?.containerId ??
        r?.cntrId ??
        r?.bookingContainerId ??
        r?.uuid ??
        r?.cntrNo ??
        r?.assignedCont ??
        ""
    );
  };

  const fetchDataCus = useCallback(
    async (oprCd?: string, localSztp?: string, bookingNo?: string) => {
      try {
        setLoading(true);
        const searchFilter: any = [];
        if (oprCd)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.Contains,
            value: oprCd,
          });
        if (localSztp)
          searchFilter.push({
            key: "localSztp",
            type: FilterOperationType.EqString,
            value: localSztp,
          });
        if (bookingNo)
          searchFilter.push({
            key: "bookingNo",
            type: FilterOperationType.EqString,
            value: bookingNo,
          });

        const res = await getBookingContainerTable(searchFilter);
        const allData = res?.data?.data || [];

        // --- UPDATED: normalize isAddCont to boolean (true/false), also respect select states
        const normalized = allData.map((r: any) => {
          const selectFlag = r?.select;
          // xác định selected ban đầu CHỈ dựa vào selectFlag
          const initiallySelected =
            selectFlag === "SELECTED_EDITABLE" ||
            selectFlag === "SELECTED_LOCKED";
          return { ...r, isAddCont: initiallySelected };
        });

        // build original map DỰA VÀO selectFlag gốc
        const map: Record<string, boolean> = {};
        normalized.forEach((r: any) => {
          const key = getRowKey(r);
          const selectFlag = r?.select;
          const wasSelected =
            selectFlag === "SELECTED_EDITABLE" ||
            selectFlag === "SELECTED_LOCKED";
          map[key] = wasSelected;
        });
        originalMapRef.current = map;

        setRowData(normalized);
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
  }, [
    open,
    selectedOpr,
    selectedSizeFindCont,
    selectedBookingNoRow,
    fetchDataCus,
  ]);

  // Lưu trạng thái ban đầu đúng 1 lần khi rowData thay đổi và modal mở
  useEffect(() => {
    if (!open) return;
    const map: Record<string, boolean> = {};
    rowData.forEach((r: any) => {
      const key = getRowKey(r);
      // trạng thái ban đầu là selected nếu select === "SELECTED_EDITABLE" hoặc "SELECTED_LOCKED"
      const wasSelected =
        r?.select === "SELECTED_EDITABLE" || r?.select === "SELECTED_LOCKED";
      map[key] = wasSelected;
    });
    originalMapRef.current = map;
  }, [open, rowData]);

  const setNodeIsAddCont = (node: any, val: boolean) => {
    try {
      if (!node) return;

      // 1) update ag-grid node data
      if (typeof node.setDataValue === "function") {
        node.setDataValue("isAddCont", val);
      } else if (node.data) {
        node.data.isAddCont = val;
        if (typeof node.setData === "function") node.setData(node.data);
      }

      // 2) sync React state rowData so parents / save logic read correct value
      try {
        const cntrNo =
          node?.data?.cntrNo ??
          node?.data?.assignedCont ??
          node?.data?.containerNo;
        const cntrDetailId = node?.data?.cntrDetailId ?? node?.data?.id ?? null;

        if (cntrNo || cntrDetailId) {
          setRowData((prev: any[]) =>
            prev.map((r) => {
              // match by cntrDetailId first (if available), else by cntrNo
              if (
                cntrDetailId &&
                (r.cntrDetailId === cntrDetailId ||
                  String(r.cntrDetailId) === String(cntrDetailId))
              ) {
                return { ...r, isAddCont: val };
              }
              if (
                !cntrDetailId &&
                cntrNo &&
                (r.cntrNo === cntrNo || r.assignedCont === cntrNo)
              ) {
                return { ...r, isAddCont: val };
              }
              return r;
            })
          );
        }
      } catch {
        // non-blocking: best-effort sync
      }

      // 3) optional: refresh that row's cell so grid UI also shows updated value immediately
      try {
        if (node && gridRef.current?.api) {
          gridRef.current.api.refreshCells({ rowNodes: [node], force: true });
        }
      } catch {}
    } catch {
      // fallback: ensure node.data mutated
      if (node && node.data) node.data.isAddCont = val;
    }
  };

  // Preselect & force-select rows based on select field and initialAssignedCsv
  useEffect(() => {
    if (!open) return;
    const csv = (
      initialAssignedCsv ??
      localStorage.getItem("assignedCont") ??
      ""
    ).trim();
    const initial = csv
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    setTimeout(() => {
      if (!gridRef.current?.api) return;

      // First unselect everything and set isAddCont = false
      gridRef.current.api.forEachNode((node: any) => {
        node.setSelected(false);
        setNodeIsAddCont(node, false);
      });

      // 1) select all rows with select === 'SELECTED_LOCKED' or 'SELECTED_EDITABLE'
      gridRef.current.api.forEachNode((node: any) => {
        const s = node?.data?.select;
        if (s === "SELECTED_LOCKED" || s === "SELECTED_EDITABLE") {
          node.setSelected(true);
          setNodeIsAddCont(node, true);
        }
      });

      // 2) select from initial CSV up to selectedQty (only non-locked rows)
      const protectedCount = gridRef.current.api
        .getSelectedNodes()
        .filter((n: any) => n.data?.select === "SELECTED_LOCKED").length;
      let remain = Math.max(0, selectedQty - protectedCount);

      if (initial.length > 0 && remain > 0) {
        gridRef.current.api.forEachNode((node: any) => {
          if (remain <= 0) return;
          const cntr = String(node.data?.cntrNo ?? "");
          const isLocked = node.data?.select === "SELECTED_LOCKED";
          // only non-locked rows may be selected by CSV
          if (initial.includes(cntr) && !isLocked && !node.isSelected()) {
            node.setSelected(true);
            setNodeIsAddCont(node, true);
            remain -= 1;
          }
        });
      }

      // --- CẬP NHẬT originalMapRef.current ĐÚNG VỚI TRẠNG THÁI ĐÃ ĐƯỢC PRESELECT ---
      const map: Record<string, boolean> = {};
      gridRef.current.api.forEachNode((node: any) => {
        const key = getRowKey(node.data);
        map[key] = !!node.isSelected();
      });
      originalMapRef.current = map;
      // ------------------------------------------------------------

      const nowSelected = gridRef.current.api
        .getSelectedNodes()
        .map((n: any) => n.data?.cntrNo)
        .filter(Boolean);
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
        // hide checkbox for locked rows (visual "disabled"); selection protection is also enforced in onSelectionChanged
        checkboxSelection: (params: any) =>
          params?.data?.select !== "SELECTED_LOCKED",
        headerCheckboxSelection: false,
        width: 200,
        editable: false,
      },
      {
        headerName: t("viTriBai"),
        field: "viTriBai",
        sortable: true,
        editable: false,
      },
      {
        headerName: t("sealNo"),
        field: "sealNo",
        sortable: true,
        editable: false,
      },
      {
        headerName: t("cmStatus"),
        field: "cmStatus",
        sortable: true,
        editable: false,
      },
      {
        field: "cTlhq",
        headerName: "TLHQ",
        valueFormatter: (params) => {
          const value = params.data.cTlhq;
          return value === "0" ? "Chưa thanh lý" : "Đã thanh lý";
        },
        editable: false,
        filter: true,
      },
      { headerName: t("note"), field: "note", sortable: true, editable: false },
    ],
    [t]
  );

  const mapToSimple = (row: any): SelectedContainer => {
    const cntrDetailId = String(
      row?.cntrDetailId ??
        row?.id ??
        row?.containerId ??
        row?.cntrId ??
        row?.bookingContainerId ??
        row?.uuid ??
        row?.cntrNo ??
        ""
    );
    const assignedCont = String(
      row?.assignedCont ??
        row?.assignedContainer ??
        row?.cntrNo ??
        row?.containerNo ??
        ""
    );
    // --- UPDATED: ensure boolean is returned; also if select says selected, ensure true
    const isAddCont =
      !!row?.isAddCont ||
      row?.select === "SELECTED_EDITABLE" ||
      row?.select === "SELECTED_LOCKED";
    if (!cntrDetailId || !assignedCont)
      console.warn("ModalContPicker.mapToSimple missing fields:", row);
    return { cntrDetailId, assignedCont, isAddCont };
  };

  const getRowStyle = (params: any) => {
    // locked rows: red background
    if (params?.data?.select === "SELECTED_LOCKED") {
      return { background: "#ffd6d6" };
    }
    return {};
  };

  // selection changed: enforce locked rows always selected and limit selectedQty
  const onSelectionChanged = useCallback(() => {
    const api = gridRef.current?.api;
    if (!api) return;
    const selectedNodes = api.getSelectedNodes() || [];
    const selectedKeys = selectedNodes
      .map((n: any) => n.data?.cntrNo)
      .filter(Boolean) as string[];
    setSelectedCount(selectedKeys.length);

    // Ensure locked rows (select === 'SELECTED_LOCKED') remain selected
    const lockedUnselected: string[] = [];
    api.forEachNode((node: any) => {
      if (node?.data?.select === "SELECTED_LOCKED" && !node.isSelected()) {
        lockedUnselected.push(node.data?.cntrNo);
      }
    });
    if (lockedUnselected.length > 0) {
      api.forEachNode((node: any) => {
        if (lockedUnselected.includes(node.data?.cntrNo)) {
          node.setSelected(true);
          setNodeIsAddCont(node, true);
        }
      });
      showInfo(
        t("cannotUnselectProtected") || "Không thể bỏ chọn các hàng đã bị khoá."
      );
      const nowSel = api
        .getSelectedNodes()
        .map((n: any) => n.data?.cntrNo)
        .filter(Boolean);
      prevSelectedRef.current = nowSel;
      setSelectedCount(nowSel.length);
      return;
    }

    // Enforce maximum selectedQty: remove newly-selected non-locked rows if over limit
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
        if (toRemove.includes(k) && node.data?.select !== "SELECTED_LOCKED") {
          node.setSelected(false);
          setNodeIsAddCont(node, false);
        }
      });
      showError(
        t("maxSelectReached") || `Chỉ được chọn tối đa ${selectedQty} cont.`
      );
      const allowedSelectedNodes = api
        .getSelectedNodes()
        .map((n: any) => n.data?.cntrNo)
        .filter(Boolean) as string[];
      prevSelectedRef.current = allowedSelectedNodes || [];
      setSelectedCount(allowedSelectedNodes.length);
      return;
    }

    // Sync isAddCont boolean to current selected state (locked rows always true)
    api.forEachNode((node: any) => {
      const isSelected = !!node.isSelected();
      if (node.data?.select === "SELECTED_LOCKED") {
        setNodeIsAddCont(node, true);
      } else {
        setNodeIsAddCont(node, isSelected);
      }
    });

    prevSelectedRef.current = selectedKeys;
  }, [selectedQty, t]);

  const handleDoubleClick = (event: RowDoubleClickedEvent) => {
    const data = event.data as any;
    if (!event.node) return;

    if (data?.select === "SELECTED_LOCKED") {
      showInfo(
        t("cannotUnselectProtected") || "Không thể thay đổi hàng đã khoá."
      );
      return;
    }

    if (selectedQty === 1) {
      // return boolean true for single-select action
      const out = [mapToSimple({ ...data, isAddCont: true })];
      localStorage.setItem(
        "assignedCont",
        out.map((o) => o.assignedCont).join(",")
      );
      if (onSelectCont) onSelectCont(out);
      onClose();
      return;
    }

    const api = gridRef.current?.api;
    if (!api) return;
    const node = event.node;
    if (!node) return;
    const currentlySelected = api
      .getSelectedNodes()
      .map((n: any) => n.data?.cntrNo);
    const isSelected = node.isSelected();
    if (!isSelected) {
      if ((currentlySelected?.length || 0) >= selectedQty) {
        showError(
          t("maxSelectReached") || `Chỉ được chọn tối đa ${selectedQty} cont.`
        );
        return;
      }
      node.setSelected(true);
      setNodeIsAddCont(node, true);
    } else {
      // if it's locked we prevented above, so here it's safe to toggle
      node.setSelected(false);
      setNodeIsAddCont(node, false);
    }
  };

  const handleOk = () => {
    if (!gridRef.current?.api) {
      onClose();
      return;
    }

    const changedContainers: SelectedContainer[] = [];

    gridRef.current.api.forEachNode((node: any) => {
      const row = node.data || {};
      const assignedCont = String(
        row?.assignedCont ??
          row?.assignedContainer ??
          row?.cntrNo ??
          row?.containerNo ??
          ""
      );
      if (!assignedCont) return;

      const cntrDetailId = String(
        row?.cntrDetailId ??
          row?.id ??
          row?.containerId ??
          row?.cntrId ??
          row?.bookingContainerId ??
          row?.uuid ??
          row?.cntrNo ??
          ""
      );

      // Lấy trạng thái ban đầu từ originalMapRef
      const key = getRowKey(row);
      const wasSelected = originalMapRef.current[key] ?? false;

      // Lấy trạng thái hiện tại trực tiếp từ grid
      const isNowSelected = node.isSelected();

      // CHỈ PUSH NẾU ĐÃ CÓ SỰ THAY ĐỔI
      if (wasSelected !== isNowSelected) {
        changedContainers.push({
          cntrDetailId,
          assignedCont,
          isAddCont: isNowSelected, // true = tick thêm, false = bỏ tick
        });
      }
    });

    // Lưu preselect vào localStorage (chỉ những cont đang được chọn sau cùng)
    const currentSelected: string[] = [];
    gridRef.current.api.getSelectedNodes().forEach((n: any) => {
      const cont = String(n.data?.assignedCont ?? n.data?.cntrNo ?? "");
      if (cont) currentSelected.push(cont);
    });
    if (currentSelected.length > 0) {
      localStorage.setItem("assignedCont", currentSelected.join(","));
    } else {
      localStorage.removeItem("assignedCont");
    }

    if (onSelectCont) onSelectCont(changedContainers);
    console.log("changedContainers", changedContainers);

    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  return (
    <Modal
      title={
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>{t("contList")}</div>
        </div>
      }
      open={open}
      width={1000}
      onOk={handleOk}
      onCancel={handleCancel}
      className="modal-container"
      footer={[
        <Cbutton key="submit" onClick={handleOk}>
          {t("choose")}
        </Cbutton>,
        <Cbutton
          key="back"
          onClick={handleCancel}
          origin={{ color: "white", bgcolor: "#D83232" }}
        >
          {t("cancel")}
        </Cbutton>,
      ]}
    >
      <div>
        <div
          style={{
            fontSize: 12,
            color: "#666",
            width: "100%",
            display: "flex",
            justifyContent: "end",
          }}
        >{`Đã chọn ${selectedCount} / ${selectedQty}`}</div>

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
      </div>
    </Modal>
  );
};

export default ModalContPicker;
