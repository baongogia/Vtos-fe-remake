/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import LockConfirmModal from "@/components/LockViewAskModal";
import LockViewWrapper from "@/components/LockViewComponent/components/LockViewWrapper";
import { useLockView } from "@/hooks/useLockView";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import useSocket from "@/hooks/useSocket";
import {
  getBlockData,
  getBlockOtp,
  getUserSequenceSetup,
  lockBlock,
  unlockBlock,
  updateBayRef,
} from "@/services/yard/api";
import { findUniqueItems } from "@/utils/client/findUniqueItems";
import { createLockHandler } from "@/utils/client/lockHelper";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Row, Spin } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import BayView from "./Bay";
import RowView from "./Row";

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
    { typeCd: string; block: string; detail: string; unitKey?: string }[]
  >([]);
  const [defaultBlock, setDefaultBlock] = useState<
    { typeCd: string; block: string; detail: string; unitKey?: string }[]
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
  const socket = useSocket();

  const fetchCurrentAction = useCallback(async () => {
    try {
      if (!selectedBlock) return;
      const res = await getUserSequenceSetup(selectedBlock);
      if (res.data?.statusCode === 409) {
        updateViewState("VIEW", true, false);
        setLockBy(null);
      } else {
        setLockBy(res.data);
        updateViewState("LOCK", false, true);
      }
    } catch (error) {
      console.error("Error fetching equipment data:", error);
      updateViewState("VIEW", true, false);
      setLockBy(null);
    }
  }, [selectedBlock]);

  const fetchCurrentActionSilent = async () => {
    try {
      if (!selectedBlock) return;
      const res = await getUserSequenceSetup(selectedBlock);
      if (res.data?.statusCode === 409) {
        updateViewState("VIEW", false, true);
      } else {
        updateViewState("LOCK", false, true);
      }
    } catch (e) {
      console.log(e);
      updateViewState("VIEW", false, true);
    }
  };

  const {
    showModal,
    currentAction,
    showLockView,
    setLockBy,
    lockBy,
    currentUserName,
    updateViewState,
    setCurrentAction,
  } = useLockView(socket, selectedBlock, {
    lockEvent: "LOCK_BLOCK",
    unlockEvent: "UNLOCK_BLOCK",
    fetchCurrentActionSilent: fetchCurrentActionSilent,
    getLockMessage: (lockBy) => `Block này đã bị khóa bởi ${lockBy}`,
  });

  const handleLockBlock = createLockHandler(selectedBlock, lockBlock);
  const handleUnLockGanCau = createLockHandler(selectedBlock, unlockBlock);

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
      setSelectedTypeCd(res.data[0].typeCd);
      // Tạo deep copy để defaultBlock không bị ảnh hưởng bởi thay đổi của blockData
      // Sử dụng structuredClone nếu có, nếu không thì dùng JSON parse/stringify
      const deepCopyData =
        typeof structuredClone !== "undefined"
          ? structuredClone(res.data)
          : JSON.parse(JSON.stringify(res.data));
      setDefaultBlock(deepCopyData);
      if (res.data.length > 0) showSuccess(mes("success.successLoaded"));
      else showWarning(mes("nofind"));
    } catch (e) {
      console.error(e);
      showError(mes("error.saveFailed"));
    } finally {
      setIsLoading(false);
    }
  };

  const columnDefs = [
    {
      headerName: t("typecd"),
      field: "typeCd",
      editable: (param: any) => {
        return param.data.unitKey; // Only editable if unitKey is defined
      },
    },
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
    fetchCurrentAction();
  }, [fetchCurrentAction]);

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";
    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const saveSequence = async () => {
    //fiter ra cá item nào tồn tại unitKey , tách ra làm 2 mảng , 1 mảng item có unikey, 1 mảng item không có unitKey
    const filteredData = blockData.filter((row) => row.unitKey);
    const unikeyData = filteredData.map((row) => ({
      typeCd: row.typeCd,
      detail: row.detail,
      unitKey: row.unitKey,
    }));
    const nonUnikeyData = blockData.filter((row) => !row.unitKey);
    const dataUpdate = findUniqueItems(nonUnikeyData, defaultBlock, [
      "detail",
      "typeCd",
    ]);
    //cộng mảng dataUpdate và unikeyData
    const seqmodels = [...dataUpdate, ...unikeyData];
    const payload = { seqmodels, bays };

    try {
      setIsSaving(true);
      setShowSaveEffect(true); // Start save effect
      await updateBayRef(payload);
      showSuccess(mes("success.updateInfor"));

      setTimeout(() => {
        setShowSaveEffect(false);
      }, 1000);
    } catch (error: any) {
      showError(mes("error.updateInfor"), error);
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
      // Cập nhật blockData với các thay đổi
      const updatedData = [...blockData];
      updatedData[event.rowIndex] = {
        ...blockData[event.rowIndex], // Lấy từ blockData gốc để giữ tất cả properties
        typeCd: event.data.typeCd,
        detail: event.data.detail,
      };
      setBlockData(updatedData);
    },
    [blockData]
  );
  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(
    (count: number) => {
      if (currentUserName !== lockBy) {
        showWarning(`Không thể thao tác vì block này đã bị khóa bởi ${lockBy}`);
        return;
      }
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
        showSuccess(mes("success.rowsAdded", { count: count }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes, selectedBlock, blockData, currentUserName, lockBy]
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
    <>
      {showModal && (
        <LockConfirmModal
          visible={showModal}
          onConfirm={async () => {
            await handleLockBlock();
            updateViewState("LOCK", false, true);
          }}
          onCancel={() => {
            updateViewState("VIEW", false, true);
          }}
        />
      )}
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
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "12px",
              }}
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
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <Spin size="small" />
                    <span>Đang lưu...</span>
                  </div>
                ) : (
                  t("saveOrder")
                )}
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
                      lockBy={lockBy ?? ""}
                      currentUser={currentUserName}
                      currentAction={currentAction}
                    />
                  ) : (
                    <RowView
                      BLOCK={selectedBlock}
                      blockData={blockData}
                      selectedTypeCd={selectedTypeCd}
                      setBays={setBays}
                      isDeleteMode={isDeleteMode}
                      lockBy={lockBy ?? ""}
                      currentUser={currentUserName}
                      currentAction={currentAction}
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
      {showLockView && (
        <LockViewWrapper
          lockBy={lockBy ?? ""}
          mode={currentAction}
          onChangeMode={async (mode) => {
            if (mode === currentAction) return;
            if (mode === "LOCK") await handleLockBlock();
            else await handleUnLockGanCau();
            setCurrentAction(mode);
          }}
          targetName="Block"
        />
      )}
    </>
  );
}
