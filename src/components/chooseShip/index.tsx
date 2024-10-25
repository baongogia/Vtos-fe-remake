/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Ship } from "@/model/ship/ship-definition/ship";
import { ColDef, RowDoubleClickedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import type { InputProps } from "antd";
import { Input, Modal, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import React, { useRef, useState } from "react";
import { AiOutlineEnvironment } from "react-icons/ai";
import Cbutton from "../basicUI/Cbutton";
import AgGridComponent from "../basicUI/cTableAG";
import InputSearch from "../basicUI/InputSearch";
import "./index.scss";

interface InputShipProps extends InputProps {
  onSelectShip?: (selectedShip: Ship) => void;
}

const InputShip: React.FC<InputShipProps> = ({ onSelectShip }) => {
  const t = useTranslations("InputShip");
  const [inputValue, setInputValue] = useState("");

  const [rowData] = useState<Ship[]>([
    {
      shipId: "S001",
      shipName: "Titanic",
      year: 1912,
      trip: 1,
      shipBrand: "White Star Line",
      imVoyNo: 123,
      outVoyNo: 456,
      serviceIn: "1912-04-10",
    },
    {
      shipId: "S002",
      shipName: "Queen Mary",
      shipBrand: "Cunard Line",
      trip: 2,
      year: 1936,
      imVoyNo: 124,
      outVoyNo: 457,
      serviceIn: "1936-05-27",
    },
    {
      shipId: "S003",
      shipName: "Oasis of the Seas",
      shipBrand: "Royal Caribbean",
      trip: 3,
      year: 2009,
      imVoyNo: 125,
      outVoyNo: 458,
      serviceIn: "2009-12-05",
    },
    {
      shipId: "S004",
      shipName: "Symphony of the Seas",
      shipBrand: "Royal Caribbean",
      trip: 4,
      year: 2018,
      imVoyNo: 126,
      outVoyNo: 459,
      serviceIn: "2018-03-31",
    },
    {
      shipId: "S005",
      shipName: "Allure of the Seas",
      shipBrand: "Royal Caribbean",
      trip: 5,
      year: 2010,
      imVoyNo: 127,
      outVoyNo: 460,
      serviceIn: "2010-12-01",
    },
    {
      shipId: "S006",
      shipName: "Harmony of the Seas",
      shipBrand: "Royal Caribbean",
      trip: 6,
      year: 2016,
      imVoyNo: 128,
      outVoyNo: 461,
      serviceIn: "2016-05-29",
    },
    {
      shipId: "S007",
      shipName: "Norwegian Bliss",
      shipBrand: "Norwegian Cruise Line",
      trip: 7,
      year: 2018,
      imVoyNo: 129,
      outVoyNo: 462,
      serviceIn: "2018-05-21",
    },
    {
      shipId: "S008",
      shipName: "Norwegian Joy",
      shipBrand: "Norwegian Cruise Line",
      trip: 8,
      year: 2017,
      imVoyNo: 130,
      outVoyNo: 463,
      serviceIn: "2017-06-27",
    },
    {
      shipId: "S009",
      shipName: "Celebrity Edge",
      shipBrand: "Celebrity Cruises",
      trip: 9,
      year: 2018,
      imVoyNo: 131,
      outVoyNo: 464,
      serviceIn: "2018-12-09",
    },
    {
      shipId: "S010",
      shipName: "Celebrity Apex",
      shipBrand: "Celebrity Cruises",
      trip: 10,
      year: 2020,
      imVoyNo: 132,
      outVoyNo: 465,
      serviceIn: "2020-06-01",
    },
  ]);
  const handleDoubleClick = (event: RowDoubleClickedEvent) => {
    const selectedData = event.data;
    const formattedValue = `${selectedData.shipId} - ${selectedData.shipName}/${selectedData.year}/${selectedData.trip}`;
    setInputValue(formattedValue);
    if (onSelectShip) {
      onSelectShip(selectedData);
    }
    setIsModalOpen(false);
  };
  // Dịch các cột qua i18n
  const [columnDefs] = useState<ColDef[]>([
    {
      headerName: t("shipId"),
      field: "shipId",
      width: 150,
      editable: false,
      sortable: true,
    },
    {
      headerName: t("shipName"),
      field: "shipName",
      sortable: true,
      editable: false,
    },
    {
      headerName: t("year"),
      field: "year",
      width: 100,
      editable: false,
      sortable: true,
    },
    {
      headerName: t("trip"),
      field: "trip",
      width: 150,
      editable: false,
      sortable: true,
    },
    {
      headerName: t("shipBrand"),
      field: "shipBrand",
      sortable: true,
      editable: false,
    },
    {
      headerName: t("imVoyNo"),
      field: "imVoyNo",
      width: 150,
      sortable: true,
      editable: false,
    },
    {
      headerName: t("outVoyNo"),
      field: "outVoyNo",
      width: 150,
      sortable: true,
      editable: false,
    },
    {
      headerName: t("serviceIn"),
      field: "serviceIn",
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
  const [isModalOpen, setIsModalOpen] = useState(false);

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleOk = () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes[0].data;
      const formattedValue = `${selectedData.shipId} - ${selectedData.shipName}/${selectedData.year}/${selectedData.trip}`;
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

  return (
    <>
      <Input
        placeholder={t("selectShip")}
        value={inputValue}
        className="input-container"
        onClick={showModal}
        prefix={<AiOutlineEnvironment style={{ color: "#EFB008" }} />}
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
            <InputSearch placeholder={t("search")} />
          </div>
        </>
      </Modal>
    </>
  );
};

export default InputShip;
