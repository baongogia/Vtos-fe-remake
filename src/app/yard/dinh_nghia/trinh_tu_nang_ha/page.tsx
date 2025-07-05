/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import {
  createSeqmodel,
  getBlockData,
  getBlockOtp,
  updateBayRef,
} from "@/services/yard/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Row, Spin } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { RiLock2Line } from "react-icons/ri";
import { toast } from "react-toastify";
import BayView from "./Bay";
import RowView from "./Row";
import { CellValueChangedEvent } from "@ag-grid-community/core";

export default function LiftOnOffOrder() {
  const t = useTranslations("LiftOnOffOrder");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [viewMode, setViewMode] = useState<"Bay" | "Row">("Bay");
  const [selectedBlock, setSelectedBlock] = useState<string>("");
  const [blockOptions, setBlockOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [blockData, setBlockData] = useState<
    { typeCd: string; block: string; detail: string }[]
  >([]);
  const [editedRows, setEditedRows] = useState<
    { typeCd: string; detail: string; rowIndex: number; unitKey: number }[]
  >([]);
  const [selectedTypeCd, setSelectedTypeCd] = useState<string>("");

  const [bays, setBays] = useState<
    {
      typeCd?: string;
      block: string;
      bay: string;
      row: string;
      tier: string;
      refNo: number | null;
    }[]
  >([]);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSaveEffect, setShowSaveEffect] = useState(false); // New state for save effect

  const fetchBlockOptions = async () => {
    try {
      const res = await getBlockOtp();
      setBlockOptions(
        res.data.map((item: any) => ({ label: item.block, value: item.block }))
      );
    } catch (e) {
      console.error(e);
    }
  };

  const fetchBlockData = async (block: string) => {
    try {
      setIsLoading(true);
      const res = await getBlockData(block);
      setBlockData(res.data);
      setEditedRows([]);
      if (res.data.length > 0) toast.success(mes("success.successLoaded"));
      else toast.warning(mes("nofind"));
    } catch (e) {
      console.error(e);
      toast.error(mes("error.saveFailed"));
    } finally {
      setIsLoading(false);
    }
  };

  const columnDefs = [
    { headerName: t("typecd"), field: "typeCd", editable: true },
    { headerName: t("detail"), field: "detail", editable: true },
  ];

  const selectView = () => (
    <Col
      style={{
        position: "relative",
        borderRadius: 8,
        boxShadow: "1px 1px 6px rgba(0, 0, 0, 0.3)",
        width: 200,
        height: 40,
        backgroundColor: "var(--background-color)",
        display: "flex",
      }}
      span={4}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: viewMode === "Bay" ? "0%" : "50%",
          width: "50%",
          height: "100%",
          backgroundColor: "#5DC9EF",
          borderRadius: 8,
          transition: "left 0.3s ease-in-out",
        }}
      />
      <div
        onClick={() => setViewMode("Bay")}
        style={{
          position: "relative",
          width: "50%",
          height: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontWeight: 600,
          color: viewMode === "Bay" ? "#fff" : "#555",
          zIndex: 1,
          cursor: "pointer",
        }}
      >
        Bay View
      </div>
      <div
        onClick={() => setViewMode("Row")}
        style={{
          position: "relative",
          width: "50%",
          height: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontWeight: 600,
          color: viewMode === "Row" ? "#fff" : "#555",
          zIndex: 1,
          cursor: "pointer",
        }}
      >
        Row View
      </div>
    </Col>
  );

  useEffect(() => {
    fetchBlockOptions();
  }, []);

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";
    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const saveSequence = async () => {
    const seqmodels = editedRows.length
      ? editedRows.map((row) => ({ typeCd: row.typeCd, detail: row.detail }))
      : blockData.map((row) => ({ typeCd: row.typeCd, detail: row.detail }));

    const payload = { seqmodels, bays };
    const newRows = editedRows.filter((row) => row.unitKey !== undefined);

    try {
      setIsSaving(true);
      setShowSaveEffect(true); // Start save effect
      await updateBayRef(payload);
      toast.success(mes("success.updateInfor"));

      if (newRows.length > 0) {
        const newEntries = await Promise.all(
          newRows.map(async (row) => {
            const filteredRow = Object.fromEntries(
              Object.entries(row).filter(
                ([, value]) => value !== null && value !== ""
              )
            ) as { typeCd: string; detail: string; unitKey: number };
            await createSeqmodel(filteredRow);
          })
        );
        toast.success(
          mes("success.newCustomersAdded", { count: newEntries.length })
        );
      }

      setTimeout(() => {
        setShowSaveEffect(false);
      }, 1000);
    } catch (error: any) {
      toast.error(mes("error.updateInfor"), error);
      setShowSaveEffect(false); // Stop effect on error
    } finally {
      setIsSaving(false);
      // Safety cleanup in case of unexpected flow
      setTimeout(() => {
        setShowSaveEffect(false);
      }, 1500);
    }
  };

  // Define styles for the content3 container
  const getContent3Style = () => {
    const baseStyle = {
      // height: "100%",
      width: "100%",
      position: "relative" as const,
    };

    if (showSaveEffect) {
      return {
        ...baseStyle,
        border: "3px solid #4CAF50",
        boxShadow: "0 0 15px rgba(76, 175, 80, 0.7)",
        borderRadius: "8px",
        animation: "savePulse 1.5s infinite",
      };
    } else if (isDeleteMode) {
      return {
        ...baseStyle,
        border: "3px solid #D83232",
        boxShadow: "0 0 8px rgba(216, 50, 50, 0.7)",
        borderRadius: "8px",
      };
    }

    return baseStyle;
  };

  // Handle selected rows
  const onSelectionChanged = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    const selectedRows = selectedNodes?.map((node) => node.data) || [];

    // Cập nhật số lượng dòng được chọn
    setRowSelected(selectedRows.length);

    // Gọi hàm xử lý khi chọn dòng
    onRowSelect(selectedRows);
  }, []);

  const onRowSelect = (selectedRows: any[]) => {
    if (selectedRows.length > 0) {
      const selectTypeCd = selectedRows[0].typeCd;
      setSelectedTypeCd(selectTypeCd);
    }
  };

  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      if (event.rowIndex === null) return;
      const updatedData = [...blockData];
      updatedData[event.rowIndex] = {
        ...updatedData[event.rowIndex],
        typeCd: event.data.typeCd,
        detail: event.data.detail,
      };
      setBlockData(updatedData);

      setEditedRows((prev: any) => {
        const exists = prev.find((r: any) => r.rowIndex === event.rowIndex);
        if (exists) {
          return prev.map((r: any) =>
            r.rowIndex === event.rowIndex
              ? {
                  ...r,
                  typeCd: event.data.typeCd,
                  detail: event.data.detail,
                }
              : r
          );
        }
        return [
          ...prev,
          {
            rowIndex: event.rowIndex, // đã kiểm tra null nên an toàn
            typeCd: event.data.typeCd,
            detail: event.data.detail,
          },
        ];
      });
    },
    []
  );
  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: any[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`, // Tạo unitKey duy nhất
            typeCd: "",
            block: selectedBlock,
            detail: "",
            rowIndex: blockData.length + i, // Đặt rowIndex dựa trên số
          });
        }
        setBlockData((prev) => [...newRows, ...prev]);
        toast.success(mes("success.rowsAdded", { count: count }));
      } else {
        toast.error(mes("error.invalidRowCount"));
      }
    },
    [mes, selectedBlock, blockData]
  );

  // Add CSS for save animation
  useEffect(() => {
    const styleElement = document.createElement("style");
    styleElement.innerHTML = `
      @keyframes savePulse {
        0% { box-shadow: 0 0 5px rgba(76, 175, 80, 0.7); }
        50% { box-shadow: 0 0 20px rgba(76, 175, 80, 0.9); }
        100% { box-shadow: 0 0 5px rgba(76, 175, 80, 0.7); }
      }
    `;
    document.head.appendChild(styleElement);

    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  return (
    <LayoutContent
      layoutType={13}
      content1={
        <Row style={{ display: "flex", alignItems: "center" }}>
          <Col span={11}>
            <Cselect
              style={{ width: "70%", height: 36 }}
              options={blockOptions}
              label="Block"
              showSearch
              allowClear
              onChange={(val) => {
                setSelectedBlock(val);
                fetchBlockData(val);
              }}
            />
          </Col>
          {selectView()}
          <Col
            style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}
            span={9}
          >
            <Cbutton
              origin={{
                bgcolor: isDeleteMode ? "#555" : "#D83232",
                color: "white",
                hoverBgColor: isDeleteMode ? "#777" : "#D83232",
              }}
              onClick={() => setIsDeleteMode(!isDeleteMode)}
            >
              {isDeleteMode ? "Đang ở chế độ xóa" : t("deleteOrder")}
            </Cbutton>
            <Cbutton onClick={saveSequence} disabled={isLoading || isSaving}>
              {isSaving ? (
                <div
                  style={{ display: "flex", alignItems: "center", gap: "8px" }}
                >
                  <Spin size="small" />
                  <span>Đang lưu...</span>
                </div>
              ) : (
                t("saveOrder")
              )}
            </Cbutton>
            <Cbutton
              style={{
                display: "flex",
                alignItems: "center",
                padding: 12,
                gap: 8,
              }}
              origin={{
                bgcolor: "#D83232",
                color: "white",
                hoverBgColor: "#D83232",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <RiLock2Line size={16} />
                <div className=""> {t("lockBlock")}</div>
              </div>
            </Cbutton>
          </Col>
        </Row>
      }
      content2={
        <AgGridComponent
          gridRef={gridRef}
          rowData={blockData}
          columnDefs={columnDefs}
          onSelectionChanged={onSelectionChanged}
          onCellValueChanged={onCellValueChanged}
          showActionButtons
          actionButtonsProps={{
            hideSave: true,
            hideDelete: true,
            hideDivider: true,
            rowSelected,
            modalInitialCount: 1,
            showAddRowsModal: true,
            onModalOk: handleModalOk,
          }}
        />
      }
      content3={
        <>
          <div style={getContent3Style()}>
            {isLoading ? (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  height: "100%",
                  flexDirection: "column",
                  gap: "16px",
                }}
              >
                <Spin size="large" />
                <div>Đang tải dữ liệu...</div>
              </div>
            ) : (
              <>
                {viewMode === "Bay" ? (
                  <BayView
                    BLOCK={selectedBlock}
                    blockData={blockData}
                    setBays={setBays}
                    selectedTypeCd={selectedTypeCd}
                    isDeleteMode={isDeleteMode}
                  />
                ) : (
                  <RowView
                    BLOCK={selectedBlock}
                    blockData={blockData}
                    setBays={setBays}
                    isDeleteMode={isDeleteMode}
                  />
                )}
              </>
            )}
            {showSaveEffect && !isLoading && (
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: "rgba(255, 255, 255, 0.7)",
                  zIndex: 10,
                  borderRadius: "8px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "12px",
                  }}
                >
                  <Spin size="large" />
                  <div
                    style={{
                      fontWeight: "bold",
                      color: "#4CAF50",
                    }}
                  >
                    Đang lưu thứ tự...
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      }
    />
  );
}
