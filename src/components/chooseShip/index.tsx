/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import { getModalVessel } from "@/services/om/api";
import { ColDef, RowDoubleClickedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import type { InputProps } from "antd";
import { Input, Modal, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AiOutlineEnvironment } from "react-icons/ai";
import { toast } from "react-toastify";
import Cbutton from "../basicUI/Cbutton";
import AgGridComponent from "../basicUI/cTableAG";
import InputSearch from "../basicUI/InputSearch";
import "./index.scss";

interface InputShipProps extends InputProps {
  onSelectShip?: (selectedShip: dtoVesselSchedule) => void;
  disabled?: boolean;
}

const InputShip: React.FC<InputShipProps> = ({ onSelectShip, disabled }) => {
  const t = useTranslations("InputShip");
  const [inputValue, setInputValue] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rowData, setRowData] = useState<dtoVesselSchedule[]>([]);
  // Search function
  const fetchDataCus = async (searchText = "") => {
    try {
      const res = await getModalVessel();
      const allData = res.data.data; // Retrieve all data

      // If a search term is provided, filter data based on multiple fields
      const filteredData = searchText
        ? allData.filter((item: dtoVesselSchedule) =>
            item?.shipKey.toLowerCase().includes(searchText.toLowerCase())
          )
        : allData;
      setRowData(filteredData);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };

  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  useEffect(() => {
    fetchDataCus(searchTerm);
  }, [searchTerm]);

  useEffect(() => {
    return () => {
      localStorage.removeItem("shipKey");
    };
  }, []);

  const handleDoubleClick = (event: RowDoubleClickedEvent) => {
    const selectedData = event.data;
    const shipKeyData = event.data.shipKey;
    localStorage.setItem("shipKey", shipKeyData);
    // const storageEvent = new Event("localStorageUpdate");
    // window.dispatchEvent(storageEvent);
    const formattedValue = `${selectedData.shipCD} - ${selectedData.vessel.shipName}/${selectedData.shipYear}/${selectedData.shipVoy}`;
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
      const shipKeyData = selectedNodes[0].data.shipKey;
      localStorage.setItem("shipKey", shipKeyData);
      // const storageEvent = new Event("localStorageUpdate");
      // window.dispatchEvent(storageEvent);
      const formattedValue = `${selectedData.shipCD} - ${selectedData.vessel.shipName}/${selectedData.shipYear}/${selectedData.shipVoy}`;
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
    {
      headerName: t("shipId"),
      field: "shipCD",
      width: 150,
      editable: false,
      sortable: true,
    },
    {
      headerName: t("shipName"),
      field: "vessel.shipName",
      sortable: true,
      editable: false,
    },
    {
      headerName: t("year"),
      field: "shipYear",
      width: 100,
      editable: false,
      sortable: true,
    },
    {
      headerName: t("trip"),
      field: "shipVoy",
      width: 150,
      editable: false,
      sortable: true,
    },
    {
      headerName: t("shipBrand"),
      field: "oprCD",
      sortable: true,
      editable: false,
    },
    {
      headerName: t("imVoyNo"),
      field: "imVoy",
      width: 150,
      sortable: true,
      editable: false,
    },
    {
      headerName: t("outVoyNo"),
      field: "exVoy",
      width: 150,
      sortable: true,
      editable: false,
    },
    {
      headerName: t("serviceIn"),
      field: "berthDate",
      width: 200,
      sortable: true,
      editable: false,
    },
  ]);

  const gridRef = useRef<AgGridReact>(null);
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("tabArriving"),
      children: (
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            gridRef={gridRef}
            maxRowsVisible={8}
            rowSelection="single"
            onRowDoubleClicked={handleDoubleClick}
          />
        </>
      ),
    },
    {
      key: "2",
      label: t("tabDeparting"),
      children: "Content of Tab Pane 2",
    },
  ];

  const showModal = () => {
    setIsModalOpen(true);
  };

  return (
    <>
      <Input
        allowClear
        placeholder={t("selectShip")}
        value={inputValue}
        className="input-container"
        onClick={showModal}
        prefix={<AiOutlineEnvironment style={{ color: "#EFB008" }} />}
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
        <>
          <Tabs defaultActiveKey="1" items={items} />
          <div className="modal-container__search">
            <InputSearch placeholder={t("search")} onSearch={onSearch} />
          </div>
        </>
      </Modal>
    </>
  );
};

export default InputShip;
