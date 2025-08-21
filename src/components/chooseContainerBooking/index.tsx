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
  id: string;
  cntrNo: string;
}

interface InputContProps extends InputProps {
  onSelectCont?: (selectedCont: SelectedContainer[]) => void;
  disabled?: boolean;
  selectedOpr: string;
  selectedSize: string;
  selectedQty: number;
}

const InputCont: React.FC<InputContProps> = ({
  onSelectCont,
  disabled,
  selectedOpr,
  selectedSize,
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

  // Search quick filter handler
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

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
            key: "oprCd",
            type: FilterOperationType.IContains,
            value: oprCd,
          });
        if (localSztp)
          searchFilter.push({
            key: "localSztp",
            type: FilterOperationType.IContains,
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
    // fetch with current selectedOpr & selectedSize
    fetchDataCus(selectedOpr, selectedSize);
  }, [fetchDataCus, selectedOpr, selectedSize]);

  useEffect(() => {
    return () => {
      localStorage.removeItem("cntrNo");
    };
  }, []);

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
        // {
        //   headerName: t("contCondition"),
        //   field: "contCondition",
        //   sortable: true,
        //   editable: false,
        // },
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
    return gridRef.current.api.getSelectedRows() as any[];
  }, []);

  // map raw row object to {id, cntrNo}
  const mapToSimple = (row: any): SelectedContainer => {
    const id =
      row?.id ??
      row?.containerId ??
      row?.cntrId ??
      row?.bookingContainerId ??
      row?.uuid ??
      String(row?.cntrNo ?? "");
    const cntrNo = String(row?.cntrNo ?? "");
    return { id, cntrNo };
  };

  // selection changed handler: enforce max selectedQty and update selectedCount
  const onSelectionChanged = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes() || [];
    const selectedKeys = selectedNodes.map((n: any) => n.data?.cntrNo).filter(Boolean) as string[];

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

      const allowedSelectedNodes = gridRef.current?.api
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
    if (selectedQty === 1) {
      // single selection behavior: return array with one item and set input to "Đã chọn 1 container"
      const out = [mapToSimple(selectedData)];
      localStorage.setItem("cntrNo", out.map((o) => o.cntrNo).join(","));
      setInputValue(`Đã chọn ${out.length} container`);
      if (onSelectCont) onSelectCont(out);
      setIsModalOpen(false);
      return;
    }

    // multi-select: toggle selection on double click but enforce limit
    const api = gridRef.current?.api;
    if (!api) return;
    const node = event.node?.id ? api.getRowNode(event.node.id) : null;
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
    const cntrNosCsv = mapped.map((c) => c.cntrNo).join(",");
    localStorage.setItem("cntrNo", cntrNosCsv);

    // set input to "Đã chọn X container"
    setInputValue(`Đã chọn ${mapped.length} container`);

    // Pass array of { id, cntrNo } to parent
    if (onSelectCont) onSelectCont(mapped);

    setIsModalOpen(false);
  };

  const showModal = () => {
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
            style={{ color: "#EFB008" }}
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
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: t("search"),
              onInput: onFilterTextBoxChanged,
            }}
          />
          <div className="modal-container__search" style={{ marginTop: 12 }}>
            <div style={{ marginTop: 8, fontSize: 13, color: "#444" }}>
              {/* Dòng này hiển thị gợi ý/ thông tin số đã chọn (live) */}
              {t("selectedCount", { count: selectedCount })}
              {/* {`Đã chọn ${selectedCount} container`t("selectedCount", { count: selectedCount })} */}
            </div>
          </div>
        </>
      </Modal>
    </div>
  );
};

export default InputCont;
