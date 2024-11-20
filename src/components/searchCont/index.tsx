/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import type { InputProps } from "antd";
import { Button, Modal } from "antd";
import { useTranslations } from "next-intl";
import React, { useRef, useState } from "react";
import Cbutton from "../basicUI/Cbutton";
import AgGridComponent from "../basicUI/cTableAG";
import "./index.scss";

interface dtoContSearch {
  cntrNo: string;
}

interface InputShipProps extends InputProps {
  onSelectShip?: (selectedShip: dtoVesselSchedule) => void;
}

const ContSearch: React.FC<InputShipProps> = ({ onSelectShip }) => {
  const t = useTranslations("ContSearch");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rowData] = useState<dtoContSearch[]>([]);
  const handleOk = () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes[0].data;
      if (onSelectShip) {
        onSelectShip(selectedData);
      }
    }
    setIsModalOpen(false);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };
  // Dịch các cột qua i18n
  const [columnDefs] = useState<ColDef[]>([
    {
      headerName: t("cntrNo"),
      field: "cntrNo",
      width: 150,
    },
  ]);

  const gridRef = useRef<AgGridReact>(null);

  const showModal = () => {
    setIsModalOpen(true);
  };

  return (
    <>
      <Button
        onClick={showModal}
        type="default"
        style={{
          paddingLeft: "24px",
          paddingRight: "24px",
          borderRadius: "4px",
          fontWeight: "bold",
          backgroundColor: "#5DC9EF",
          color: "white",
          whiteSpace: "nowrap",
          flexShrink: 0,
          marginRight: "12px",
        }}
      >
        Tim kiem cont
      </Button>
      <Modal
        title={t("selectShip")}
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
            rowSelection="single"
            // onRowDoubleClicked={handleDoubleClick}
          />
        </>
      </Modal>
    </>
  );
};

export default ContSearch;
