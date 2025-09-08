/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { ColDef, RowDoubleClickedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import AgGridComponent from "../basicUI/cTableAG";
import { showError } from "@/hooks/useNotification";
import { getBookingContainer } from "@/services/selectTableApi";
import { FilterOperationType } from "@chax-at/prisma-filter-common";

interface SelectedContainer {
  cntrDetailId: string;
  assignedCont: string;
}

interface InputContStepProps {
  selectedOpr: string;
  selectedSize: string;
  selectedQty: number;
  onSelectionChange?: (selectedCont: SelectedContainer[]) => void;
  initialSelected?: SelectedContainer[];
}

const InputContStep: React.FC<InputContStepProps> = ({
  selectedOpr,
  selectedSize,
  selectedQty,
  onSelectionChange,
  initialSelected = [],
}) => {
  const t = useTranslations("InputCont");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const prevSelectedRef = useRef<string[]>([]);
  const [selectedCount, setSelectedCount] = useState(0);

  const fetchDataCus = useCallback(async (oprCd?: string, localSztp?: any) => {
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
          type: FilterOperationType.Eq,
          value: localSztp,
        });

      const res = await getBookingContainer(searchFilter);
      const allData = res?.data?.data || [];
      setRowData(allData);
    } catch (error: any) {
      showError(error?.response?.data || error?.message || String(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedOpr && selectedSize) {
      fetchDataCus(selectedOpr, selectedSize);
    }
  }, [fetchDataCus, selectedOpr, selectedSize]);

  // Pre-select rows when grid is ready
  useEffect(() => {
    if (!gridRef.current?.api || rowData.length === 0) return;

    const initialCntrNos = initialSelected.map((c) => c.assignedCont);
    if (initialCntrNos.length === 0) {
      prevSelectedRef.current = [];
      setSelectedCount(0);
      return;
    }

    // Wait for grid to be ready and select nodes
    setTimeout(() => {
      gridRef.current?.api?.forEachNode((node: any) => {
        if (!node || !node.data) return;
        const cntr = String(node.data.cntrNo ?? "");
        const shouldSelect =
          initialCntrNos.includes(cntr) &&
          initialCntrNos.indexOf(cntr) < selectedQty;
        node.setSelected(shouldSelect);
      });

      const allowed = initialCntrNos.slice(0, selectedQty);
      prevSelectedRef.current = allowed;
      setSelectedCount(allowed.length);
    }, 100);
  }, [rowData, selectedQty, initialSelected]);

  const columnDefs = useMemo<ColDef[]>(
    () => [
      {
        headerName: t("cntrNo"),
        field: "cntrNo",
        editable: false,
        sortable: true,
        checkboxSelection: true,
        headerCheckboxSelection: false,
        width: 200,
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
        editable: false,
        sortable: true,
      },
      {
        headerName: t("cmStatus"),
        field: "contCondition",
        editable: false,
        sortable: true,
      },
      {
        headerName: "TLHQ",
        field: "cTlhq",
        sortable: true,
        editable: false,
        valueFormatter: (params) => {
          const value = params.data.cTlhq;
          return value === "0" ? "Chưa thanh lý" : "Đã thanh lý";
        },
      },
      {
        headerName: t("note"),
        field: "note",
        sortable: true,
        editable: false,
      },
    ],
    [t]
  );

  const getSelectedData = useCallback(() => {
    if (!gridRef.current?.api) return [];
    return (gridRef.current.api.getSelectedRows?.() as any[]) || [];
  }, []);

  const mapToSimple = (row: any): SelectedContainer => {
    const cntrDetailId = String(
      row?.id ??
        row?.containerId ??
        row?.cntrId ??
        row?.bookingContainerId ??
        row?.uuid
    );
    const assignedCont = String(row?.cntrNo ?? "");
    return { cntrDetailId, assignedCont };
  };

  const onSelectionChanged = useCallback(() => {
    const api = gridRef.current?.api;
    if (!api) return;

    const selectedNodes = api.getSelectedNodes() || [];
    const selectedKeys = selectedNodes
      .map((n: any) => n.data?.cntrNo)
      .filter(Boolean) as string[];

    setSelectedCount(selectedKeys.length);

    // Enforce max selection limit
    if (selectedKeys.length > selectedQty) {
      const prev = prevSelectedRef.current || [];
      const newly = selectedKeys.filter((k) => !prev.includes(k));
      const excess = selectedKeys.length - selectedQty;
      const toRemove = newly.slice(0, excess);
      if (toRemove.length === 0) {
        toRemove.push(...selectedKeys.slice(-excess));
      }

      selectedNodes.forEach((node: any) => {
        const k = node.data?.cntrNo;
        if (toRemove.includes(k)) {
          node.setSelected(false);
        }
      });

      showError(t("maxSelectReached", { count: selectedQty }));

      const allowedSelectedNodes = api
        .getSelectedNodes()
        .map((n: any) => n.data?.cntrNo)
        .filter(Boolean) as string[];
      prevSelectedRef.current = allowedSelectedNodes || [];
      setSelectedCount(allowedSelectedNodes.length);
      return;
    }

    prevSelectedRef.current = selectedKeys;

    // Notify parent component
    const selectedRows = getSelectedData();
    const mapped: SelectedContainer[] = selectedRows.map(mapToSimple);
    if (onSelectionChange) {
      onSelectionChange(mapped);
    }
  }, [selectedQty, t, getSelectedData, onSelectionChange]);

  const handleDoubleClick = (event: RowDoubleClickedEvent) => {
    const selectedData = event.data as any;
    if (!event.node) return;

    if (selectedQty === 1) {
      // Single selection
      const out = [mapToSimple(selectedData)];
      if (onSelectionChange) onSelectionChange(out);
      return;
    }

    // Multi-select toggle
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
        showError(t("maxSelectReached", { count: selectedQty }));
        return;
      }
      node.setSelected(true);
    } else {
      node.setSelected(false);
    }
  };

  return (
    <div className="container-selection">
      <div className="selection-info">
        <div className="selection-count">
          Đã chọn {selectedCount} / {selectedQty} container
        </div>
        <div className="selection-requirement">
          {selectedQty === 1
            ? "Chọn 1 container"
            : `Tối đa ${selectedQty} container`}
        </div>
      </div>

      <div className="container-grid">
        <AgGridComponent
          rowData={rowData}
          columnDefs={columnDefs}
          gridRef={gridRef}
          maxRowsVisible={10}
          rowSelection={selectedQty === 1 ? "single" : "multiple"}
          onRowDoubleClicked={handleDoubleClick}
          onSelectionChanged={onSelectionChanged}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default InputContStep;
