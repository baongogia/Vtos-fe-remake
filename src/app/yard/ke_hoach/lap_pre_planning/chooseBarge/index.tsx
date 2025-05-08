/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { ColDef, RowDoubleClickedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import type { InputProps } from "antd";
import { Modal } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import "./index.scss";
import Cbutton from "@/components/basicUI/Cbutton";
import { getBarge } from "@/services/yard/api";
import CInputLabel from "@/components/basicUI/CInputLabel";

export interface SelectBarge {
  shipCD: string;
  shipYear: string;
  shipVoy: string;
  laneCD: string;
  oprCD: string;
  berthDate: string;
  atd: string;
}

interface InputShipProps extends InputProps {
  onSelectShip?: (selectedShip: SelectBarge) => void;
  disabled?: boolean;
}

const ChooseBarge: React.FC<InputShipProps> = ({ onSelectShip, disabled }) => {
  const t = useTranslations("MainScreen");
  const gridRef = useRef<AgGridReact>(null);
  const [inputValue, setInputValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rowData, setRowData] = useState<SelectBarge[]>([]);
  const [loading, setLoading] = useState(false); // Thêm state loading
  // Search
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-boxss") as HTMLInputElement).value
    );
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value === "") {
      toast.info(t("cannotEmpty"));
    } else {
      setInputValue(e.target.value);
    }
  };

  const fetchDataCus = useCallback(async () => {
    try {
      setLoading(true); // Bật trạng thái loading
      const res = await getBarge();
      const allData = res.data; // Retrieve all data
      setRowData(allData);
    } catch (error: any) {
      toast.error(error.response.data);
    } finally {
      setLoading(false); // Tắt trạng thái loading
    }
  }, []);

  useEffect(() => {
    fetchDataCus();
  }, [fetchDataCus]);

  useEffect(() => {
    return () => {
      localStorage.removeItem("shipCD");
    };
  }, []);

  useEffect(() => {
    return () => {
      localStorage.removeItem("shipCD");
    };
  }, []);

  const handleDoubleClick = (event: RowDoubleClickedEvent) => {
    const selectedData = event.data;
    const shipKeyData = event.data.shipCD;
    localStorage.setItem("shipCD", shipKeyData);
    const formattedValue = `${selectedData.shipCD}/${selectedData.shipYear}/${selectedData.shipVoy}`;
    setInputValue(formattedValue);
    if (onSelectShip) {
      onSelectShip(selectedData);
    }
    setIsModalOpen(false);
  };

  const handleOk = () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes[0].data;
      const shipKeyData = selectedNodes[0].data.shipCD;
      localStorage.setItem("shipCD", shipKeyData);
      const formattedValue = `${selectedData.shipCD}/${selectedData.shipYear}/${selectedData.shipVoy}`;
      setInputValue(formattedValue);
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
    { field: "shipCD", headerName: t("bargeCode"), editable: false },
    { field: "shipYear", headerName: t("bargeYear"), editable: false },
    { field: "shipVoy", headerName: t("bargeVoy"), editable: false },
    { field: "laneCD", headerName: t("serviceIn"), editable: false },
    { field: "oprCD", headerName: t("shippingLine"), editable: false },
    { field: "berthDate", headerName: "ATB", editable: false },
    { field: "atd", headerName: "ATD", editable: false },
  ]);

  const showModal = () => {
    setIsModalOpen(true);
  };

  return (
    <>
      {/* <Button
                            onClick={showModal}
                            className="btn-query"
                            htmlType="submit"
                            style={{
                              height: "36px",
                              border: "1px solid #5dc9ef",
                              borderRadius: "4px",
                              fontWeight: "bold",
                              backgroundColor: "white",
                              color: "#5dc9ef",
                              opacity: "1",
                            }}
                          >
                            {t("selectBarge")}
                          </Button> */}
      <CInputLabel
        label={t("selectBarge")}
        value={inputValue}
        className="input-container"
        onClick={showModal}
        onChange={handleInputChange}
        disabled={disabled}
      />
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
        <div style={{display: "flex", flexDirection: "column", gap: "12px"}}>
          <div className="modal-container__search">
            <InputSearch
              placeholder={t("search")}
              id="filter-text-boxss"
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
            loading={loading} // Truyền trạng thái loading
          />
        </div>
      </Modal>
    </>
  );
};

export default ChooseBarge;
