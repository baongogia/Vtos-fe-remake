/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { ColDef, RowDoubleClickedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import type { InputProps } from "antd";
import { Input, Modal } from "antd";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { MdChangeCircle } from "react-icons/md";
import { IoCloseCircle } from "react-icons/io5";
import Cbutton from "../basicUI/Cbutton";
import AgGridComponent from "../basicUI/cTableAG";
import InputSearch from "../basicUI/InputSearch";
import "./index.scss";
import { showInfo } from "@/hooks/useNotification";
import { BsTelephone } from "react-icons/bs";

interface InputPhoneProps extends InputProps {
  onSelectShip?: (selectedPayer: any) => void;
  disabled?: boolean;
  allowClear?: boolean;
}

const InputPhone: React.FC<InputPhoneProps> = ({
  onSelectShip,
  disabled,
  allowClear = false,
}) => {
  const gridRef = useRef<AgGridReact>(null);
  const [inputValue, setInputValue] = useState("");
  const [selectedShipData, setSelectedShipData] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rowData, setRowData] = useState<any[]>([]);
  const [loading] = useState(false);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-boxss") as HTMLInputElement).value
    );
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value === "") {
      showInfo("Không được để trống");
    } else {
      setInputValue(e.target.value);
    }
  };

  const handleClear = () => {
    setInputValue("");
    setSelectedShipData(null);
    if (onSelectShip) {
      onSelectShip(null);
    }
  };
  // create sample data for payer selection
  const ensureData = useCallback(() => {
    if (rowData.length > 0) return;
    const demo: any[] = Array.from({ length: 20 }).map((_, idx) => ({
      stt: idx + 1,
      madt: String(400100000 + idx),
      mst: String(400100000 + idx),
      ten:
        idx % 2 === 0
          ? "CTY TNHH HUNG TUNG"
          : "CTY CP CONG NGHIEP CAO SU MIEN NAM",
      diachi:
        idx % 2 === 0
          ? "13, Đường số 18, P.11, QUAN 7"
          : "26 duong 6 , kcn VN-SINGAPORE , Binh Duong",
      httt: idx % 3 === 0 ? "Thu sau" : "Thu ngay",
    }));
    setRowData(demo);
  }, [rowData.length]);
  ensureData();

  const handleDoubleClick = (event: RowDoubleClickedEvent) => {
    const selectedData = event.data;
    const formattedValue = `${selectedData.madt} - ${selectedData.ten}`;
    setInputValue(formattedValue);
    setSelectedShipData(selectedData);
    if (onSelectShip) {
      onSelectShip(selectedData);
    }
    setIsModalOpen(false);
  };

  const handleOk = () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes[0].data;
      const formattedValue = `${selectedData.madt} - ${selectedData.ten}`;
      setInputValue(formattedValue);
      setSelectedShipData(selectedData);
      if (onSelectShip) {
        onSelectShip(selectedData);
      }
    }
    setIsModalOpen(false);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const columnDefs = useMemo<ColDef[]>(
    () => [
      { headerName: "Mã ĐT", field: "madt", width: 140, sortable: true },
      { headerName: "MST", field: "mst", width: 160, sortable: true },
      { headerName: "Tên", field: "ten", flex: 1, sortable: true },
      { headerName: "Địa chỉ", field: "diachi", flex: 1, sortable: true },
      { headerName: "HTTT", field: "httt", width: 120, sortable: true },
    ],
    []
  );

  const showModal = () => {
    setIsModalOpen(true);
  };

  return (
    <div className="modalChooseShip">
      <div className="ship-input-wrapper">
        {selectedShipData ? (
          <div className="ship-info-input" onClick={showModal}>
            <div className="ship-info-content">
              <div className="ship-main-info">
                <BsTelephone className="ship-icon" />
                <span className="ship-primary">
                  {selectedShipData.madt} - {selectedShipData.ten}
                </span>
              </div>
              <div className="ship-details">
                <span className="detail-text">{selectedShipData.diachi}</span>
                <span className="detail-text"> • {selectedShipData.httt}</span>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {allowClear && (
                <IoCloseCircle
                  className="clear-icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClear();
                  }}
                  style={{ color: "#ff4d4f", cursor: "pointer" }}
                />
              )}
              <MdChangeCircle className="change-icon" />
            </div>
          </div>
        ) : (
          <Input
            placeholder={"ĐT thanh toán"}
            value={inputValue}
            className="input-container"
            onClick={showModal}
            onChange={handleInputChange}
            prefix={<BsTelephone style={{ color: "#0b3b8a" }} />}
            suffix={
              <div
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                {allowClear && inputValue && (
                  <IoCloseCircle
                    size={16}
                    style={{ color: "#ff4d4f", cursor: "pointer" }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleClear();
                    }}
                  />
                )}
                <MdChangeCircle
                  size={20}
                  style={{ color: "#0b3b8a" }}
                  onClick={showModal}
                />
              </div>
            }
            disabled={disabled}
            allowClear={false}
          />
        )}
      </div>
      <Modal
        title={"Đối tượng thanh toán"}
        open={isModalOpen}
        width={1000}
        onOk={handleOk}
        onCancel={handleCancel}
        className="modal-container"
        footer={[
          <Cbutton key="submit" onClick={handleOk}>
            {"Chọn"}
          </Cbutton>,
          <Cbutton
            onClick={handleCancel}
            origin={{ color: "white", bgcolor: "#D83232" }}
            key="back"
          >
            {"Đóng"}
          </Cbutton>,
        ]}
      >
        <>
          <div className="modal-container__search">
            <InputSearch
              placeholder={"Tìm"}
              id="filter-text-boxss"
              onInput={onFilterTextBoxChanged}
            />
          </div>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            gridRef={gridRef}
            maxRowsVisible={11}
            rowSelection="single"
            onRowDoubleClicked={handleDoubleClick}
            loading={loading}
          />
        </>
      </Modal>
    </div>
  );
};

export default InputPhone;
