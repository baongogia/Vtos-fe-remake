/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useRef, useCallback } from "react";
import AgGridComponent from "../basicUI/cTableAG";
import { IoIosCloseCircleOutline } from "react-icons/io";
import Draggable from "react-draggable";
import "./index.scss";
import { Col, Row } from "antd";
import { AgGridReact } from "@ag-grid-community/react";
import CInputLabel from "../basicUI/CInputLabel";
import Cbutton from "../basicUI/Cbutton";
import { useTranslations } from "next-intl";
import { showSuccess, showWarning } from "@/hooks/useNotification";

interface SearchContainerProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (containers: string[]) => void; // Prop mới
  label?: string;
}

const SearchContainer: React.FC<SearchContainerProps> = ({
  isOpen,
  onClose,
  onSubmit,
  label = "Tìm kiếm container",
}) => {
  const [rowData, setRowData] = useState<any[]>([]);
  const [inputValue, setInputValue] = useState<string>("");
  const modalRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<AgGridReact<any>>(null);
  const [isAnimating, setIsAnimating] = useState(false); // Animation state
  const t = useTranslations("searchCont");

  const columnDefs = [{ headerName: t("cntrNo"), field: "cntrNo", cellEditorParams: { maxLength: 11 } }];
  const handleSubmit = () => {
    const containerList = rowData.map((row) => row.cntrNo).filter(Boolean); // Ensure non-empty strings
    onSubmit(containerList); // Pass string[] to onSubmit
  };
  const addRows = useCallback(() => {
    const numRows = parseInt(inputValue, 10);
    if (isNaN(numRows) || numRows <= 0) {
      alert(t("valid"));
      return;
    }
    const newRows = Array.from({ length: numRows }, (_, i) => ({
      containerNumber: `Container ${rowData.length + i + 1}`,
    }));
    setRowData((prev) => [...prev, ...newRows]);
    setInputValue("");
  }, [inputValue, rowData]);

  const deleteSelectedRows = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      // Lấy dữ liệu của các dòng được chọn
      const selectedData = selectedNodes.map((node) => node.data);
      // Lọc bỏ các dòng được chọn khỏi rowData
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows); // Cập nhật lại rowData
      showSuccess(t("success"));
    } else {
      showWarning(t("delete"));
    }
  }, [rowData]);

  const clearContent = () => {
    setRowData([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      addRows();
    }
  };

  const closeModalWithAnimation = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setIsAnimating(false);
      onClose();
    }, 300); // Match with CSS animation duration (0.3s)
  };
  const handlePaste = useCallback((event: ClipboardEvent) => {
    const clipboardData = event.clipboardData;
    if (!clipboardData) return;

    const pastedData = clipboardData.getData("Text");
    const rows = pastedData.split("\n").map((row) => ({
      cntrNo: row.trim(),
    }));
    setRowData((prev) => [...prev, ...rows.filter((r) => r.cntrNo)]);
  }, []);

  React.useEffect(() => {
    const handlePasteGlobal = (event: ClipboardEvent) => {
      if (!isOpen) return;
      handlePaste(event);
    };
    document.addEventListener("paste", handlePasteGlobal);
    return () => {
      document.removeEventListener("paste", handlePasteGlobal);
    };
  }, [isOpen, handlePaste]);

  if (!isOpen && !isAnimating) {
    return null;
  }

  return (
    <div
      className={`modal-background modal-content ${
        isAnimating ? "hidden" : ""
      }`}
    >
      <Draggable handle=".draggable-handle">
        <div
          ref={modalRef}
          className="draggable-modal draggable-handle"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <div
            onClick={closeModalWithAnimation}
            style={{ float: "right", cursor: "pointer" }}
          >
            <IoIosCloseCircleOutline size={22} />
          </div>
          <div style={{ textAlign: "center", cursor: "pointer" }}>
            <h2>{label}</h2>
          </div>
          <Row gutter={12}>
            <Col span={24}>
              {/* Input and Add/Delete Buttons */}
              <div className="furute-right">
                <div>
                  <CInputLabel
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    label={t("addRow")}
                  />
                </div>
                <div className="furute-right_kid">
                  <Cbutton
                    onClick={deleteSelectedRows}
                    origin={{
                      bgcolor: "#FFF",
                      color: "red",
                      border: "1px solid red",
                      hoverBgColor: "red",
                      hoverColor: "#FFF",
                    }}
                  >
                    {t("deleteRow")}
                  </Cbutton>
                  <Cbutton onClick={clearContent}>{t("clear")}</Cbutton>
                </div>
              </div>
            </Col>
            <Col span={24}>
              {/* Ag-Grid Component */}
              <div style={{ marginTop: "12px" }}>
                <AgGridComponent
                  rowData={rowData}
                  columnDefs={columnDefs}
                  gridRef={gridRef}
                  columnFlex={1}
                />
              </div>
            </Col>

            <Col span={24} className="footer">
              <Cbutton
                onClick={closeModalWithAnimation}
                origin={{
                  bgcolor: "#d40f0f",
                  color: "#fff",
                  border: "1px solid red",
                  hoverBgColor: "red",
                  hoverColor: "#FFF",
                }}
              >
                {t("cancel")}
              </Cbutton>
              <Cbutton
                origin={{
                  bgcolor: "green",
                  color: "#fff",
                  border: "1px solid green",
                  hoverBgColor: "green",
                  hoverColor: "#FFF",
                }}
                onClick={handleSubmit}
              >
                {t("query")}
              </Cbutton>
            </Col>
          </Row>
        </div>
      </Draggable>
    </div>
  );
};

export default SearchContainer;
