/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showWarning } from "@/hooks/useNotification";
import { getContInBay, searchContainer } from "@/services/so/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Input, Modal, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useRef, useState } from "react";
import { IoBackspace, IoSearch } from "react-icons/io5";
import "../index.scss";

interface InputNumKeyboardProps {
  onSearch?: (inputValue: string) => void;
  equNo: string;
  placeholder?: string;
  onNavigateToPosition?: (position: {
    block: string;
    bay: string;
    row: string;
    tier: string;
    cntrNo: string;
  }) => void;
}

interface SearchContResultProps {
  cntrNo: string;
  yardPosition: string;
}

const InputNumKeyboard: React.FC<InputNumKeyboardProps> = ({
  onSearch,
  equNo,
  onNavigateToPosition,
}) => {
  const t = useTranslations("CHE");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [inputValue, setInputValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [searchContResultOpen, setSearchContResultOpen] = useState(false);
  const [contResult, setContResult] = useState<SearchContResultProps[]>([]);

  const handleSearchCont = useCallback(async () => {
    try {
      const searchFilters: any[] = [];
      const response = await searchContainer(searchFilters, equNo, inputValue);
      const res = response.data.data;
      if (res.length > 0) {
        setContResult(res);
        setIsModalOpen(false);
        setSearchContResultOpen(true);
      }
    } catch (error) {
      console.error("Error fetching equipment data:", error);
      showError(t("errorFetchingEquipmentData"));
    }
  }, [t, equNo, inputValue]);

  const columnDefsContResult: ColDef[] = [
    {
      headerName: t("containerNo"),
      field: "cntrNo",
      editable: false,
    },
    {
      headerName: t("yardPosition"),
      field: "yardPosition",
      editable: false,
    },
  ];

  const handleRowClick = async (event?: any) => {
    console.log("event", event);
    let selectedData: any[] = [];
    if (event && event.node && event.node.data) {
      const selectedNodes1 = gridRef.current?.api.getSelectedNodes();
      if (selectedNodes1 && selectedNodes1.length > 0) {
        selectedData = selectedNodes1.map((node) => node.data);
      }
    }

    if (selectedData && selectedData.length > 0) {
      const selectedRow = selectedData[0];
      if (selectedRow.cntrNo && selectedRow.yardPosition) {
        const positionParts = selectedRow.yardPosition.split("-");
        if (positionParts.length >= 4) {
          const [block, bay, row, tier] = positionParts;

          if (onNavigateToPosition) {
            onNavigateToPosition({
              block,
              bay,
              row,
              tier,
              cntrNo: selectedRow.cntrNo,
            });
          }

          try {
            const contRes = await getContInBay(block, bay);
            console.log(contRes.data.data);
          } catch (error: any) {
            showWarning(error?.response?.data || t("noData"));
          }
        } else {
          showWarning("Invalid position format");
        }
      } else {
        showWarning(t("noData"));
      }
    }
    setSearchContResultOpen(false);
  };

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const handleSearch = () => {
    if (!inputValue) {
      if (onSearch) {
        onSearch(""); // Gửi chuỗi rỗng để hiển thị tất cả kết quả
      }
      setIsModalOpen(false);
      return;
    }
    if (onSearch) {
      onSearch(inputValue);
    }
    handleSearchCont();
  };

  const handleKeyPress = (num: string) => {
    setInputValue((prev) => prev + num);
  };

  const handleClear = () => {
    setInputValue("");
  };

  const handleMouseDown = (key: string) => {
    setActiveKey(key);
  };

  const handleMouseUp = () => {
    setActiveKey(null);
  };

  const onFilterTextBoxChanged = useCallback(() => {
    if (gridRef.current?.api) {
      gridRef.current.api.setGridOption(
        "quickFilterText",
        (document.getElementById("filter-text-box") as HTMLInputElement).value
      );
    }
  }, []);

  return (
    <>
      <div onClick={showModal} className="input-wrapper">
        <Input
          defaultValue="Container No"
          className="equipment-input"
          readOnly
        />
      </div>

      {/* Modal */}
      <Modal
        width={450}
        height={400}
        onCancel={handleCancel}
        className="modern-numpad-modal"
        open={isModalOpen}
        footer={null}
        centered
        maskStyle={{ backgroundColor: "rgba(0, 0, 0, 0.6)" }}
      >
        {/* Calculator Container */}
        <div className="modern-calculator">
          {/* Screen */}
          <div className="modern-screen">
            <div className="screen-content">
              <div className="input-display">
                {inputValue || (
                  <span className="placeholder-text">Nhập số...</span>
                )}
              </div>
            </div>
          </div>

          {/* Numpad */}
          <div className="modern-numpad">
            {[7, 8, 9, 4, 5, 6, 1, 2, 3].map((num) => (
              <button
                key={num}
                className={`num-button ${
                  activeKey === `num${num}` ? "active" : ""
                }`}
                onMouseDown={() => handleMouseDown(`num${num}`)}
                onMouseUp={handleMouseUp}
                onClick={() => handleKeyPress(String(num))}
              >
                {num}
              </button>
            ))}

            {/* Function buttons */}
            <button
              className={`function-button clear-button ${
                activeKey === "clear" ? "active" : ""
              }`}
              onClick={handleClear}
              title="Xóa tất cả"
            >
              <IoBackspace size={18} />
            </button>

            <button
              className={`num-button ${activeKey === "num0" ? "active" : ""}`}
              onMouseDown={() => handleMouseDown("num0")}
              onMouseUp={handleMouseUp}
              onClick={() => handleKeyPress("0")}
            >
              0
            </button>

            <button
              className={`function-button search-button ${
                activeKey === "equal" ? "active" : ""
              }`}
              onClick={handleSearch}
              title="Tìm kiếm"
            >
              <IoSearch size={20} />
            </button>
          </div>
        </div>
      </Modal>

      {searchContResultOpen && (
        <Modal
          open={searchContResultOpen}
          onCancel={() => setSearchContResultOpen(false)}
          footer={null}
          centered
          // width={isMobile ? "95vw" : 600}
        >
          <Row gutter={[8, 8]}>
            <Col span={24}>
              <AgGridComponent
                rowData={contResult}
                columnDefs={columnDefsContResult}
                showSearch={true}
                maxRowsVisible={20}
                inputSearchProps={{
                  id: "filter-text-box",
                  placeholder: mes("search"),
                  onInput: onFilterTextBoxChanged,
                }}
                gridRef={gridRef as React.RefObject<AgGridReact<any>>}
                rowSelection="single"
                columnFlex={0}
                onRowSelected={(event) => handleRowClick(event)}
              />
            </Col>
          </Row>
        </Modal>
      )}
    </>
  );
};

export default InputNumKeyboard;
