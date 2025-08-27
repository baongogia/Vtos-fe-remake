/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { ColDef, RowDoubleClickedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import type { InputProps } from "antd";
import { Input, Modal } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Cbutton from "../basicUI/Cbutton";
import AgGridComponent from "../basicUI/cTableAG";
import "./index.scss";
import { showError, showInfo } from "@/hooks/useNotification";
import { getBookingContainer } from "@/services/selectTableApi";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { PiShippingContainerBold } from "react-icons/pi";
import { MdChangeCircle } from "react-icons/md";

interface SelectedContainer {
  cntrDetailId: string;
  assignedCont: string;
}
interface InputContProps extends InputProps {
  onSelectCont?: (selectedCont: SelectedContainer[]) => void;
  disabled?: boolean;
  selectedOpr: string;
  selectedSizeFindCont: string;
  selectedQty: number;
}

const InputCont: React.FC<InputContProps> = ({
  onSelectCont,
  disabled,
  selectedOpr,
  selectedSizeFindCont,
  selectedQty,
}) => {
  const t = useTranslations("InputCont");
  const gridRef = useRef<AgGridReact>(null);
  const [inputValue, setInputValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rowData, setRowData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // store previous selection keys (cntrNo) to detect newly selected nodes
  const prevSelectedRef = useRef<string[]>([]);
  const [selectedCount, setSelectedCount] = useState(0); // số container đang chọn trong modal


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value === "") {
      showInfo(t("cannotEmpty"));
    } else {
      setInputValue(e.target.value);
    }
  };

  const fetchDataCus = useCallback(
    async (oprCd?: string, localSztp?: string) => {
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
    },
    []
  );

  useEffect(() => {
    // fetch with current selectedOpr & selectedSizeFindCont
    fetchDataCus(selectedOpr, selectedSizeFindCont);
  }, [fetchDataCus, selectedOpr, selectedSizeFindCont]);

  useEffect(() => {
    return () => {
      localStorage.removeItem("assignedCont");
    };
  }, []);

  // When modal opens and rowData available, preselect rows from localStorage.cntrNo
  useEffect(() => {
    if (!isModalOpen) return;
    if (!gridRef.current?.api) return;

    const csv = localStorage.getItem("assignedCont") || "";
    const initial = csv
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (initial.length === 0) {
      prevSelectedRef.current = [];
      setSelectedCount(0);
      return;
    }

    // wait until nodes exist; forEachNode works even if some nodes not rendered yet
    gridRef.current.api.forEachNode((node: any) => {
      if (!node || !node.data) return;
      const cntr = String(node.data.cntrNo ?? "");
      if (initial.includes(cntr)) {
        // but respect selectedQty limit: only select up to selectedQty
        // we will select only first selectedQty items from initial
        node.setSelected(initial.indexOf(cntr) < selectedQty);
      } else {
        node.setSelected(false);
      }
    });

    const allowed = initial.slice(0, selectedQty);
    prevSelectedRef.current = allowed;
    setSelectedCount(allowed.length);
  }, [isModalOpen, rowData, selectedQty]);

  // columnDefs: đặt checkboxSelection trên cột đầu để luôn có checkbox đầu dòng
  const columnDefs = useMemo<ColDef[]>(
    () => {
      const baseCols: ColDef[] = [
        {
          headerName: t("cntrNo"),
          field: "cntrNo",
          editable: false,
          sortable: true,
          // luôn hiển thị checkbox ở đầu dòng
          checkboxSelection: true,
          headerCheckboxSelection: false, // tránh select-all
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
          field: "cmStatus",
          editable: false,
          sortable: true,
        },
        {
          headerName: "TLHQ",
          field: "cTlhq",
          sortable: true,
          editable: false,
        },
        {
          headerName: t("note"),
          field: "note",
          sortable: true,
          editable: false,
        },
      ];

      return baseCols;
    },
    [t]
  );

  // Helper to get currently selected data
  const getSelectedData = useCallback(() => {
    if (!gridRef.current?.api) return [];
    return (gridRef.current.api.getSelectedRows?.() as any[]) || [];
  }, []);

  // map raw row object to {id, cntrNo}
  const mapToSimple = (row: any): SelectedContainer => {
    const cntrDetailId =
      row?.id ??
      row?.containerId ??
      row?.cntrId ??
      row?.bookingContainerId ??
      row?.uuid ??
      String(row?.cntrNo ?? "");
    const assignedCont = String(row?.cntrNo ?? "");
    return { cntrDetailId, assignedCont };
  };

  // selection changed handler: enforce max selectedQty and update selectedCount
  const onSelectionChanged = useCallback(() => {
    const api = gridRef.current?.api;
    if (!api) return;

    const selectedNodes = api.getSelectedNodes() || [];
    const selectedKeys = selectedNodes
      .map((n: any) => n.data?.cntrNo)
      .filter(Boolean) as string[];

    // update selected count for UI
    setSelectedCount(selectedKeys.length);

    // if exceed limit => deselect newly added ones
    if (selectedKeys.length > selectedQty) {
      const prev = prevSelectedRef.current || [];
      const newly = selectedKeys.filter((k) => !prev.includes(k));
      const excess = selectedKeys.length - selectedQty;
      const toRemove = newly.slice(0, excess);
      if (toRemove.length === 0) {
        toRemove.push(...selectedKeys.slice(-excess));
      }

      // Deselect nodes whose data.cntrNo in toRemove
      selectedNodes.forEach((node: any) => {
        const k = node.data?.cntrNo;
        if (toRemove.includes(k)) {
          node.setSelected(false);
        }
      });

      showError(t("maxSelectReached") || `Chỉ được chọn tối đa ${selectedQty} cont.`);

      const allowedSelectedNodes = api
        .getSelectedNodes()
        .map((n: any) => n.data?.cntrNo)
        .filter(Boolean) as string[];
      prevSelectedRef.current = allowedSelectedNodes || [];
      setSelectedCount(allowedSelectedNodes.length);
      return;
    }

    // update prevSelectedRef
    prevSelectedRef.current = selectedKeys;
  }, [selectedQty, t]);

  // double click handler
  const handleDoubleClick = (event: RowDoubleClickedEvent) => {
    const selectedData = event.data as any;
    if (!event.node) return;

    if (selectedQty === 1) {
      // single selection behavior: return array with one item and set input to "Đã chọn 1 container"
      const out = [mapToSimple(selectedData)];
      localStorage.setItem("assignedCont", out.map((o) => o.assignedCont).join(","));
      setInputValue(`Đã chọn ${out.length} container`);
      if (onSelectCont) onSelectCont(out);
      setIsModalOpen(false);
      return;
    }

    // multi-select: toggle selection on double click but enforce limit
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
      setIsModalOpen(false);
      return;
    }

    const chosen = selectedRows.slice(0, selectedQty);
    const mapped: SelectedContainer[] = chosen.map(mapToSimple);

    // store container numbers as CSV string (backward compatibility)
    const cntrNosCsv = mapped.map((c) => c.assignedCont).join(",");
    localStorage.setItem("assignedCont", cntrNosCsv);

    // set input to "Đã chọn X container"
    setInputValue(`Đã chọn ${mapped.length} container`);

    // Pass array of { id, cntrNo } to parent
    if (onSelectCont) onSelectCont(mapped);

    setIsModalOpen(false);
  };

  const showModal = () => {
    // Clear prev; useEffect will reapply saved selection when rowData ready
    prevSelectedRef.current = [];
    setSelectedCount(0);
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  return (
    <div className="modalChooseCont">
      <Input
        placeholder={t("contAmount")}
        value={inputValue}
        className="input-container"
        onClick={showModal}
        onChange={handleInputChange}
        prefix={<PiShippingContainerBold style={{ color: "#0078d7" }} />}
        suffix={
          <MdChangeCircle
            size={20}
            style={{ color: "#0078d7" }}
            onClick={showModal}
          />
        }
        disabled={disabled}
      />
      <Modal
        title={
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>{t("contList")}</div>
            <div style={{ fontSize: 12, color: "#666" }}>
              {/* Hiển thị số đã chọn live */}
              {`Đã chọn ${selectedCount} / ${selectedQty}`}
            </div>
          </div>
        }
        open={isModalOpen}
        width={1000}
        onOk={handleOk}
        onCancel={handleCancel}
        className="modal-container"
        footer={[
          <Cbutton key="submit" onClick={handleOk}>
            {t("choose")}
          </Cbutton>,
          <Cbutton
            onClick={handleCancel}
            origin={{ color: "white", bgcolor: "#D83232" }}
            key="back"
          >
            {t("cancel")}
          </Cbutton>,
        ]}
      >
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            gridRef={gridRef}
            maxRowsVisible={8}
            rowSelection={selectedQty === 1 ? "single" : "multiple"}
            onRowDoubleClicked={handleDoubleClick}
            onSelectionChanged={onSelectionChanged}
            loading={loading}
          />
          <div className="modal-container__search" style={{ marginTop: 12 }}>
            <div style={{ marginTop: 8, fontSize: 13, color: "#444" }}>
              {t("selectedCount", { count: selectedCount })}
            </div>
          </div>
        </>
      </Modal>
    </div>
  );
};

export default InputCont;
