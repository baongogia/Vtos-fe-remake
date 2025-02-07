/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Ship } from "@/model/ship/ship-definition/ship";
import { getDG } from "@/services/ship-planning/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import type { InputProps } from "antd";
import { Modal } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import Cbutton from "../basicUI/Cbutton";
import AgGridComponent from "../basicUI/cTableAG";
import InputSearch from "../basicUI/InputSearch";
import "./index.scss";

interface InputShipProps extends InputProps {
  onSelectShip?: (selectedShip: Ship) => void;
  onClose?: () => void;
}

const ModalDGSHIP: React.FC<InputShipProps> = ({ onSelectShip, onClose }) => {
  const t = useTranslations("InputShip");
  const gridRef = useRef<AgGridReact>(null);
  const [isModalOpen, setIsModalOpen] = useState(true);
  const [loading, setLoading] = useState(false); // Thêm state loading

  const handleDoubleClick = () => {
    const selectedNode = gridRef.current?.api.getSelectedNodes()?.[0];
    if (selectedNode && onSelectShip) {
      onSelectShip(selectedNode.data);
      setIsModalOpen(false);
    }
  };

  const handleOk = () => {
    const selectedNode = gridRef.current?.api.getSelectedNodes()?.[0];
    if (selectedNode && onSelectShip) {
      onSelectShip(selectedNode.data);
      setIsModalOpen(false);
    }
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    if (onClose) {
      onClose();
    }
  };

  const [rowData, setRowData] = useState<Ship[]>([]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getDG();
      setRowData(res.data.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Dịch các cột qua i18n
  const [columnDefs] = useState<ColDef[]>([
    {
      headerName: "DG_CD",
      field: "class",
      width: 150,
      editable: false,
      sortable: true,
    },
    {
      headerName: "Deatil",
      field: "unno",
      width: 130,
      editable: false,
      sortable: true,
    },
  ]);

  // Search
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-boxs") as HTMLInputElement).value
    );
  }, []);

  return (
    <Modal
      title="Danh sách mã nguy hiểm"
      open={isModalOpen}
      width={500}
      onOk={handleOk}
      onCancel={handleCancel}
      className={`modal-container 
      }`}
      footer={
        <>
          {" "}
          <Cbutton key="submit" onClick={handleOk}>
            {t("choose")}
          </Cbutton>
          ,
          <Cbutton
            onClick={handleCancel}
            origin={{ color: "white", bgcolor: "#D83232" }}
            key="back"
          >
            {t("cancel")}
          </Cbutton>
          ,
        </>
      }
    >
      <div className="modal-content">
        <div className="modal-front">
          <div style={{marginBottom: 10}}>
            <InputSearch
              placeholder={t("search")}
              id="filter-text-boxs"
              onInput={onFilterTextBoxChanged}
            />
          </div>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            gridRef={gridRef}
            maxRowsVisible={8}
            rowSelection="single"
            onRowDoubleClicked={handleDoubleClick}
            loading={loading}
            columnFlex={1}
          />
        </div>
      </div>
    </Modal>
  );
};

export default ModalDGSHIP;
