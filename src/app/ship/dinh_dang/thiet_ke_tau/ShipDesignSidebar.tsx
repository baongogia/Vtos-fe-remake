/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import { BayDesign } from "@/model/enums";
import { BayData } from "@/model/ship/ship-definition/shipInfo";
import { Button, Col, Row, Switch } from "antd";
import { RadioChangeEvent } from "antd/lib";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Cselect from "@/components/basicUI/Cselect";
import BayDiagramDrawer from "./BayDiagramDrawer";
import { useReactToPrint } from "react-to-print";
import BayContainerPrint from "@/components/BayDesign";
import {
  IoGridOutline,
  IoSnowOutline,
  IoCopyOutline,
  IoDocumentOutline,
  IoTrashOutline,
  IoSaveOutline,
  IoLockOpenOutline,
  IoArchiveOutline,
  IoClipboardOutline,
} from "react-icons/io5";
import { FiBox, FiLayers, FiPackage } from "react-icons/fi";
import {
  MdDangerous,
  MdHeight,
  MdOutlineSelectAll,
  MdOutlineDelete,
  MdContentPaste,
} from "react-icons/md";

interface Option {
  label: string;
  value: string;
}

interface ShipDesignSidebarProps {
  selectedValues: any[];
  handleChange: (checkedValues: Option[]) => void;
  value: any;
  onChangeRadio: (e: RadioChangeEvent) => void;
  dataBay: BayData[];
  selectedBay: string;
  hamTier: number | null;
  soKhoang: number | null;
  rowCount?: number;
  handleInputChange: (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "maxHoldTier" | "hatchAmount"
  ) => void;
  handleInputKeyDown: (
    e: React.KeyboardEvent<HTMLInputElement>,
    field: "maxHoldTier" | "hatchAmount"
  ) => void;
  handleCopyClick: () => void;
  handlePasteClick: () => void;
  isCopyActive: boolean;
  isPasteActive: boolean;
  isChoose: boolean;
  isBlock: boolean;
  isDelete: boolean;
  isDanger: boolean;
  isHigh: boolean;
  isSnow: boolean;
  handleChoose: () => void;
  handleDelete: () => void;
  handleBlock: () => void;
  handleDanger: () => void;
  handleHigh: () => void;
  handleSnow: () => void;
  handleAddBay: () => void;
  handleBayClick: (bayItem: BayData) => void;
  isEditing: string | null;
  editableValue: string;
  editInputRef: React.RefObject<HTMLInputElement>;
  handleBayChange: (
    e: React.ChangeEvent<HTMLInputElement>,
    bayItem: any
  ) => void;
  handleEditBlur: () => void;
  handleKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  handleEditClick: (bay: string, value: string) => void;
  handleDeleteBay: (bayToDelete: string) => void;
  handleClear: () => void;
  handleSave: () => void;
  shipCD: string;
  onRefreshBayData?: () => void;
  printVersion?: number;
}

function ShipDesignSidebar({
  selectedValues,
  handleChange,
  dataBay,
  selectedBay,
  printVersion,
  handleCopyClick,
  handlePasteClick,
  isCopyActive,
  isPasteActive,
  isChoose,
  isBlock,
  isDelete,
  isDanger,
  isHigh,
  isSnow,
  handleChoose,
  handleDelete,
  handleBlock,
  handleDanger,
  handleHigh,
  handleSnow,
  handleBayClick,
  handleClear,
  handleSave,
  shipCD,
  onRefreshBayData,
}: ShipDesignSidebarProps) {
  const { DECK, COVER, HOLD } = BayDesign;
  const t = useTranslations("ShipDesign");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const options: Option[] = [
    { label: t("deck"), value: DECK },
    { label: t("hold"), value: HOLD },
    { label: t("cover"), value: COVER },
  ];

  const bayOptions = useMemo(
    () =>
      (dataBay || []).map((b) => ({
        label: `Bay ${b.bayAmount}`,
        value: b.bayAmount,
      })),
    [dataBay]
  );

  const componentRef = useRef(null);
  const handleAfterPrint = useCallback(() => {
    document.body.style.overflow = "";
    // Clear selected print mode to avoid unintended re-trigger on future state updates
    setSelectedData("");
    setShouldPrint(false);
  }, []);
  const [selectedData, setSelectedData] = useState("");
  const [shouldPrint, setShouldPrint] = useState(false);
  // Print function
  const printFn = useReactToPrint({
    contentRef: componentRef,
    documentTitle: "Ship Bay Plan",
    onAfterPrint: handleAfterPrint,
    pageStyle: `
    @media print {
      body {
        zoom: ${
          selectedData === "general" ? "100%" : "90%"
        }; /* To lên để dễ nhìn */
      }
      @page {
        size: ${selectedData === "general" ? "A3 landscape" : "A4 landscape"};
        margin: 3mm;
      }

      /* Đảm bảo tất cả các page đều có cùng cấu hình */
      @page :first {
        size: ${selectedData === "general" ? "A3 landscape" : "A4 landscape"};
        margin: 3mm;
      }

      @page :left {
        size: ${selectedData === "general" ? "A3 landscape" : "A4 landscape"};
        margin: 3mm;
      }

      @page :right {
        size: ${selectedData === "general" ? "A3 landscape" : "A4 landscape"};
        margin: 3mm;
      }

      /* Force odd pages only */
      @media print {
        @page {
          orphans: 1;
          widows: 1;
        }
      }

      ${
        selectedData === "details"
          ? `      /* Mỗi trang chỉ chứa 1 bay */
      .print-container__couple-bay {
        display: block !important;
        width: 100% !important;
        height: auto !important;
        overflow: visible !important;
        text-align: center !important; /* Center the bay box */
      }

      .couple-bay {
        display: block !important;
        width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
        page-break-after: always !important; /* 2 bays (inside) per page */
      }

      .section__bay {
        width: -webkit-fit-content !important;
        width: fit-content !important; /* shrink to content while staying block-level */
        max-width: 100% !important;
        min-height: auto !important;
        height: auto !important;
        margin: 0 auto !important; /* center horizontally */
        padding: 3mm !important; /* tighter border-to-content */
        box-sizing: border-box !important;
        display: block !important; /* required so page-break works reliably */
        page-break-inside: avoid !important;
        break-inside: avoid !important;
        page-break-after: auto !important; /* do not break after each single bay */
        break-after: auto !important;
        overflow: visible !important;
      }

      /* spacing between the 2 bays on the same page */
      .section__bay + .section__bay {
        margin-top: 6mm !important;
      }

      .section__bay:last-child {
        page-break-after: auto !important;
      }

      /* Đảm bảo không có element nào tràn ra ngoài theo chiều ngang */
      * {
        max-width: 100% !important;
        box-sizing: border-box !important;
      }

      /* Đảm bảo các element con trong bay hiển thị đầy đủ */
      .couple-bay * {
        overflow: visible !important;
      }

      /* Căn chỉnh dãy số với các block container trong chế độ in chi tiết - chỉ cho phần boong */
      .section__bay .boogn-mainn .row-boong {
        display: flex !important;
        gap: 0px !important;
        flex-wrap: nowrap !important;
        align-items: center !important;
        justify-content: flex-start !important;
        margin-right: 2px !important;
      }

      .section__bay .boogn-mainn .row-item {
        width: 36px !important;
        height: 20px !important;
        font-size: 13px !important;
        padding: 2px !important;
        margin: 0 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        box-sizing: border-box !important;
      }

      .section__bay .boogn-mainn .tier-item {
        width: 36px !important;
        height: 20px !important;
        font-size: 13px !important;
        padding: 2px !important;
        margin: 0 0 0 8px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        box-sizing: border-box !important;
      }

      .section__bay .boogn-mainn .modal-cell {
        width: 36px !important;
        height: 20px !important;
        border: 1px solid black !important;
        box-sizing: border-box !important;
        margin: 0 !important;
      }

      .section__bay .boogn-mainn .modal-grid-horizontal {
        display: flex !important;
        gap: 0px !important;
        align-items: flex-start !important;
      }

      .section__bay .boogn-mainn .modal-column {
        display: flex !important;
        flex-direction: column !important;
        gap: 0px !important;
      }

      /* Đảm bảo căn chỉnh chính xác giữa row numbers và grid cho phần boong */
      .section__bay .boogn-mainn .row-boong-main {
        display: flex !important;
        flex-direction: column !important;
        justify-content: flex-start !important;
        gap: 0px !important;
      }

      .section__bay .boogn-mainn .tier-boong-main {
        display: flex !important;
        justify-content: flex-start !important;
        align-items: flex-start !important;
        gap: 2px !important;
      }

      /* Điều chỉnh marginBottom cho chế độ in chi tiết - chỉ áp dụng khi in */
      @media print {
        .section__bay .row-boong {
          margin-bottom: 0px !important;
        }
      }

      /* Đảm bảo khoảng cách đồng đều giữa title và content */
      .section__bay .title-bay__main {
        margin-bottom: 8px !important;
      }

      .section__bay .modal-content-container {
        margin-top: 0px !important;
      }

      /* Ship info header styles for detail print mode */
      .ship-info-header {
        background-color: #f8f9fa !important;
        border: 1px solid #333 !important;
        padding: 6px !important;
        margin-bottom: 8px !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }

      .ship-info-simple {
        text-align: center !important;
        font-size: 14px !important;
        font-weight: bold !important;
        color: #333 !important;
        line-height: 1.2 !important;
      }
      `
          : selectedData === "general"
          ? `
      /* Cấu hình cho General */
      .print-container {
        width: 100% !important;
        min-height: auto !important;
        height: auto !important;
        margin: 0 !important;
        padding: 3mm !important;
        box-sizing: border-box !important;
        overflow: visible !important;
        transform: none !important;
        transform-origin: top left !important;
      }

      /* Lưới 4 cột cho mỗi dòng 4 bay */
      .print-container__couple-bay {
        display: grid !important;
        grid-template-columns: repeat(3, 1fr) !important;
        gap: 6mm !important;
        align-items: start !important;
      }

      /* Reset kích thước inline và margin để fit lưới */
      .couple-bay {
        width: auto !important;
        margin: 0 !important;
        padding: 0 !important;
        display: block !important;
        box-sizing: border-box !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }

      /* Mỗi trang chứa 6 couple-bay (mỗi couple = 2 bay) */
      .couple-bay:nth-of-type(6n) {
        page-break-after: always !important;
        break-after: page !important;
      }

      .section__bay {
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }

      /* Thu nhỏ chi tiết để bay lớn không tràn */
      .section__bay {
        padding: 6px !important;
      }
      .section__bay .title-bay__main {
        font-size: 16px !important;
        margin: 8px 10px !important;
      }
      .section__bay .boong-title,
      .section__bay .ham_title {
        font-size: 18px !important;
      }
      /* Căn chỉnh dãy số với các block container trong chế độ in tổng quát - chỉ cho phần boong */
      .section__bay .boogn-mainn .row-boong {
        display: flex !important;
        gap: 0px !important;
        flex-wrap: nowrap !important;
        align-items: center !important;
        justify-content: flex-start !important;
        margin-right: 1px !important;
      }

      .section__bay .boogn-mainn .row-item {
        width: 34px !important;
        height: 18px !important;
        font-size: 12px !important;
        padding: 1px !important;
        margin: 0 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        box-sizing: border-box !important;
      }

      .section__bay .boogn-mainn .tier-item {
        width: 34px !important;
        height: 18px !important;
        font-size: 12px !important;
        padding: 1px !important;
        margin: 0 0 0 4px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        box-sizing: border-box !important;
      }

      .section__bay .boogn-mainn .modal-cell {
        width: 34px !important;
        height: 18px !important;
        border: 1px solid black !important;
        box-sizing: border-box !important;
        margin: 0 !important;
      }

      .section__bay .boogn-mainn .modal-grid-horizontal {
        display: flex !important;
        gap: 0px !important;
        align-items: flex-start !important;
      }

      .section__bay .boogn-mainn .modal-column {
        display: flex !important;
        flex-direction: column !important;
        gap: 0px !important;
      }

      /* Đảm bảo căn chỉnh chính xác giữa row numbers và grid cho phần boong */
      .section__bay .boogn-mainn .row-boong-main {
        display: flex !important;
        flex-direction: column !important;
        justify-content: flex-start !important;
        gap: 0px !important;
      }

      .section__bay .boogn-mainn .tier-boong-main {
        display: flex !important;
        justify-content: flex-start !important;
        align-items: flex-start !important;
        gap: 1px !important;
      }

      /* Điều chỉnh marginBottom cho chế độ in tổng quát - chỉ áp dụng khi in */
      @media print {
        .section__bay .row-boong {
          margin-bottom: 0px !important;
        }
      }

      /* Đảm bảo khoảng cách đồng đều giữa title và content trong chế độ tổng quát */
      .section__bay .title-bay__main {
        margin-bottom: 4px !important;
      }

      .section__bay .modal-content-container {
        margin-top: 0px !important;
      }

      /* CSS cho phần nắp hầm */
      .section__bay .modal-cell_nap {
        width: 7px !important;
        height: 4px !important;
      }

      /* Căn chỉnh dãy số với các block container trong chế độ in tổng quát - chỉ cho phần hầm */
      .section__bay .tier-ham-main {
        display: flex !important;
        gap: 0px !important;
        flex-wrap: nowrap !important;
        align-items: center !important;
        justify-content: flex-start !important;
      }

      .section__bay .tier-ham-main .ham_title {
        font-size: 18px !important;
        margin-right: 4px !important;
      }

      .section__bay .row-ham-main {
        display: flex !important;
        flex-direction: column !important;
        justify-content: flex-start !important;
        gap: 0px !important;
      }

      .section__bay .row-ham {
        display: flex !important;
        gap: 0px !important;
        flex-wrap: nowrap !important;
        align-items: center !important;
        justify-content: flex-start !important;
        margin-right: 1px !important;
      }

      .section__bay .row-ham .row-item {
        width: 34px !important;
        height: 18px !important;
        font-size: 12px !important;
        padding: 1px !important;
        margin: 0 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        box-sizing: border-box !important;
      }

      .section__bay .tier-ham {
        display: flex !important;
        flex-direction: column !important;
        gap: 0px !important;
        align-items: flex-start !important;
        margin-left: 4px !important;
      }

      .section__bay .tier-ham .tier-item {
        width: 34px !important;
        height: 18px !important;
        font-size: 12px !important;
        padding: 1px !important;
        margin: 0 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        box-sizing: border-box !important;
      }

      .section__bay .tier-ham-main .modal-grid-horizontal {
        display: flex !important;
        gap: 0px !important;
        align-items: flex-start !important;
      }

      .section__bay .tier-ham-main .modal-column {
        display: flex !important;
        flex-direction: column !important;
        gap: 0px !important;
      }

      .section__bay .tier-ham-main .modal-cell {
        width: 34px !important;
        height: 18px !important;
        border: 1px solid black !important;
        box-sizing: border-box !important;
        margin: 0 !important;
      }

      /* Đảm bảo không có element nào tràn ra ngoài */
      * {
        max-width: 100% !important;
        box-sizing: border-box !important;
      }
      `
          : ""
      }
    }
  `,
  });

  const handlePrint = useCallback((mode: "general" | "details") => {
    setSelectedData(mode);
    setShouldPrint(true);
  }, []);
  const [isCopyAll, setIsCopyAll] = useState(false);
  const handleCopyAll = useCallback(() => {
    setIsCopyAll(!isCopyAll);
    const newSelectedValues = options.map((value) => ({
      label: value.label,
      value: value.value,
    }));
    if (!isCopyAll) {
      handleChange(newSelectedValues as any);
    } else {
      handleChange([]);
    }
  }, [handleChange, options, isCopyAll]);

  useEffect(() => {
    if (!shouldPrint || !selectedData) return;
    const id = setTimeout(() => {
      printFn();
      setShouldPrint(false);
    }, 0);
    return () => clearTimeout(id);
  }, [shouldPrint, selectedData, printFn]);

  // Re-trigger print after save by listening to printVersion changes
  useEffect(() => {
    if (!selectedData) return;
    // small delay to allow BayContainerPrint to refetch
    const id = setTimeout(() => setShouldPrint(true), 50);
    return () => clearTimeout(id);
  }, [printVersion]);

  return (
    <div className="ship-design-sidebar">
      {/* Hidden print content target */}
      <div style={{ display: "none" }}>
        <BayContainerPrint ref={componentRef} printVersion={printVersion} />
      </div>

      <div className="ship-tools-section">
        <h4 className="section-title">
          <IoArchiveOutline size={18} />
          Công cụ
        </h4>
        <div className="tools-grid">
          <div
            onClick={handleChoose}
            className={`tool-item ${isChoose ? "active" : ""}`}
            title="Chọn vùng"
          >
            <MdOutlineSelectAll size={24} />
            <span>Chọn</span>
          </div>
          <div
            onClick={handleDelete}
            className={`tool-item ${isDelete ? "active" : ""}`}
            title="Xóa container"
          >
            <MdOutlineDelete size={24} />
            <span>Xóa</span>
          </div>
          <div
            onClick={handleBlock}
            className={`tool-item ${isBlock ? "active" : ""}`}
            title="Khóa/Mở khóa"
          >
            <IoLockOpenOutline size={24} />
            <span>Khóa</span>
          </div>
          <div
            onClick={handleDanger}
            className={`tool-item ${isDanger ? "active" : ""}`}
            title="Hàng nguy hiểm"
          >
            <MdDangerous size={24} />
            <span>DG</span>
          </div>
          <div
            onClick={handleHigh}
            className={`tool-item ${isHigh ? "active" : ""}`}
            title="Hàng cao"
          >
            <MdHeight size={24} />
            <span>HI</span>
          </div>
          <div
            onClick={handleSnow}
            className={`tool-item ${isSnow ? "active" : ""}`}
            title="Hàng lạnh"
          >
            <IoSnowOutline size={24} />
            <span>RF</span>
          </div>
        </div>
      </div>
      <hr />
      <div className="bay-selection-section">
        <h4 className="section-title">
          <FiBox size={18} />
          {t("bayNumber")}
        </h4>
        <div style={{ padding: "0 8px 8px", marginTop: 12 }}>
          <Row gutter={12}>
            <Col span={12}>
              <Cselect
                style={{ width: "100%" }}
                label="Chọn bay"
                options={bayOptions}
                value={selectedBay || undefined}
                onChange={(val) => {
                  const found = dataBay.find((b) => b.bayAmount === val);
                  if (found) handleBayClick(found);
                }}
                showSearch
              />
            </Col>
            <Col span={12}>
              <Cbutton
                origin={{
                  bgcolor: "rgb(93, 190, 239)",
                  border: "1px solid rgb(93, 190, 239)",
                  color: "#000",
                  hoverBgColor: "rgb(93, 190, 239)",
                  hoverColor: "#fff",
                  width: "100%",
                }}
                onClick={() => setIsDrawerOpen(true)}
              >
                Xem sơ đồ bay
              </Cbutton>
            </Col>
          </Row>
        </div>
      </div>

      <BayDiagramDrawer
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        dataBay={dataBay}
        shipCD={shipCD}
        onRefreshData={onRefreshBayData}
      />

      <hr />
      <div className="copy-options-section">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h4 className="section-title">
            <IoClipboardOutline size={18} />
            {t("copyOptions")}
          </h4>
          <div
            style={{
              marginRight: 24,
              marginTop: 6,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span style={{ fontWeight: 600 }}>Tất cả</span>
            <Switch size="small" checked={isCopyAll} onChange={handleCopyAll} />
          </div>
        </div>

        <div className="copy-options-content">
          <div className="copy-toggles">
            {options.map((option) => (
              <div key={option.value} className="toggle-item">
                <div className="toggle-label">
                  {option.value === "DECK" && <FiLayers size={16} />}
                  {option.value === "HOLD" && <IoArchiveOutline size={16} />}
                  {option.value === "COVER" && <FiPackage size={16} />}
                  <span>{option.label}</span>
                </div>
                <Switch
                  size="small"
                  checked={selectedValues.some((v) => v.value === option.value)}
                  onChange={(checked) => {
                    if (checked) {
                      if (
                        !selectedValues.some((v) => v.value === option.value)
                      ) {
                        handleChange([...selectedValues, option]);
                      }
                    } else {
                      handleChange(
                        selectedValues.filter((v) => v.value !== option.value)
                      );
                    }
                  }}
                />
              </div>
            ))}
          </div>
          <div className="copy-actions">
            <Button
              icon={<IoCopyOutline size={16} />}
              onClick={handleCopyClick}
              className={`action-btn copy-btn ${isCopyActive ? "active" : ""}`}
              size="small"
            >
              Copy
            </Button>
            <Button
              icon={<MdContentPaste size={16} />}
              onClick={handlePasteClick}
              className={`action-btn paste-btn ${
                isPasteActive ? "active" : ""
              }`}
              size="small"
            >
              Paste
            </Button>
          </div>
        </div>
      </div>
      <hr />
      <div className="print-section">
        <h4 className="section-title">
          <IoDocumentOutline size={18} />
          {t("print")}
        </h4>
        <Row gutter={12}>
          <Col span={12}>
            <Button
              className="print-button"
              icon={<IoGridOutline size={16} />}
              onClick={() => handlePrint("general")}
              block
            >
              {t("printGeneral")}
            </Button>
          </Col>
          <Col span={12}>
            <Button
              className="print-button"
              icon={<FiBox size={16} />}
              onClick={() => handlePrint("details")}
              block
            >
              {t("printDetail")}
            </Button>
          </Col>
        </Row>
      </div>

      <div className="action-buttons-section">
        <Row style={{ width: "100%" }} gutter={12}>
          <Col span={12}>
            <Cbutton
              origin={{
                bgcolor: "white",
                border: "1px solid #dc2626",
                color: "#dc2626",
                hoverBgColor: "#b91c1c",
                hoverColor: "#fff",
                width: "100%",
              }}
              className="action-button clear-btn"
              icon={<IoTrashOutline size={16} />}
              onClick={handleClear}
            >
              {t("clear")}
            </Cbutton>
          </Col>
          <Col span={12}>
            <Cbutton
              origin={{
                bgcolor: "white",
                border: "1px solid #16a34a",
                color: "#16a34a",
                hoverBgColor: "#15803d",
                hoverColor: "#fff",
                width: "100%",
              }}
              className="action-button save-btn"
              icon={<IoSaveOutline size={16} />}
              onClick={handleSave}
            >
              {t("save")}
            </Cbutton>
          </Col>
        </Row>
      </div>
    </div>
  );
}

export default ShipDesignSidebar;
