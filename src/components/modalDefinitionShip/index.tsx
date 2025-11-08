/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { updateShipData } from "@/lib/store/slices/shipDataSlice";
import { ShipDefinition } from "@/model/ship/ship-definition/ship";
import { getShipDefinition } from "@/services/ship-planning/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import type { InputProps } from "antd";
import { Modal } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { IoWarning } from "react-icons/io5";
import { useDispatch } from "react-redux";
import Cbutton from "../basicUI/Cbutton";
import AgGridComponent from "../basicUI/cTableAG";
import "./index.scss";

interface InputShipProps extends InputProps {
  onSelectShip?: (selectedShip: ShipDefinition) => void;
  hasSelected?: boolean;
  onClose?: () => void;
}

const DefinitionChooseShip: React.FC<InputShipProps> = ({
  onSelectShip,
  hasSelected,
  onClose,
}) => {
  const t = useTranslations("InputShip");
  const gridRef = useRef<AgGridReact>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(true);
  const [hasFlipped, setHasFlipped] = useState(false);
  const [loading, setLoading] = useState(false); // Thêm state loading
  const dispatch = useDispatch();

  const handleDoubleClick = () => {
    const selectedNode = gridRef.current?.api.getSelectedNodes()?.[0];
    if (selectedNode && onSelectShip) {
      onSelectShip(selectedNode.data);
      dispatch(updateShipData(selectedNode.data));
      setIsModalOpen(false);
    } else {
      setIsFlipped(true);
    }
  };

  const handleOk = () => {
    const selectedNode = gridRef.current?.api.getSelectedNodes()?.[0];
    if (selectedNode && onSelectShip) {
      onSelectShip(selectedNode.data);
      dispatch(updateShipData(selectedNode.data));
      setIsModalOpen(false);
    } else {
      setIsFlipped(true);
    }
  };

  const handleCancel = () => {
    if (hasSelected) {
      setIsModalOpen(false);
      if (onClose) {
        onClose();
      }
    } else {
      setIsFlipped(true); // Flip only when no selection is made
      if (!hasFlipped) {
        setHasFlipped(true); // Track initial flip state to avoid redundant flips
      }
    }
  };

  const handleFlipBack = () => {
    setIsFlipped(false);
  };

  const [rowData, setRowData] = useState<ShipDefinition[]>([]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getShipDefinition();
      const data = res.data;
      setRowData(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, []);

  // Dịch các cột qua i18n
  const [columnDefs] = useState<ColDef[]>([
    {
      headerName: t("shipId"),
      field: "shipCD",
      editable: false,
      sortable: true,
    },
    {
      headerName: t("shipName"),
      field: "shipName",

      editable: false,
      sortable: true,
    },
    {
      headerName: t("shipBrand"),
      field: "oprCD",
      sortable: true,
      editable: false,
    },
  ]);

  // Search
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-boxsss") as HTMLInputElement).value
    );
  }, []);

  return (
    <Modal
      title={
        isFlipped ? (
          <div className="warning">
            <IoWarning size={20} />
            <div className="">{t("chooseShipFirst")}</div>
          </div>
        ) : (
          t("selectShip")
        )
      }
      open={isModalOpen}
      width={1000}
      closable={!isFlipped}
      onOk={handleOk}
      onCancel={handleCancel}
      className={`modal-container ${isFlipped ? "flipped" : ""}  ${
        !hasFlipped ? "first-flip" : ""
      }`}
      footer={
        isFlipped
          ? null
          : [
              <div
                key="footer-container"
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 4,
                  width: "100%",
                }}
              >
                <Cbutton key="submit" onClick={handleOk}>
                  {t("choose")}
                </Cbutton>
                <Cbutton
                  onClick={handleCancel}
                  origin={{ color: "white", bgcolor: "#D83232" }}
                  key="back"
                >
                  {t("cancel")}
                </Cbutton>
              </div>,
            ]
      }
    >
      <div className="modal-content">
        {!isFlipped ? (
          <div className="modal-front">
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={8}
              columnFlex={1}
              rowSelection="single"
              onRowDoubleClicked={handleDoubleClick}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-boxsss",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              loading={loading}
            />
          </div>
        ) : (
          <div className="modal-back">
            <div onClick={handleFlipBack} className="btn-back">
              <div className="boat-container">
                <div id="scene">
                  <div id="boat">
                    <span className="window"></span>
                    <span className="tower"></span>
                    <span className="cargo"></span>
                  </div>
                  <div id="water">
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
              <div className="btn-back-title">Choose ship</div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default DefinitionChooseShip;
