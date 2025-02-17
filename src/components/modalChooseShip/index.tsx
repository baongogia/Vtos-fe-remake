/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { updateShipData } from "@/lib/store/slices/shipDataSlice";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import { Ship } from "@/model/ship/ship-definition/ship";
import { getModalVessel2 } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import type { InputProps } from "antd";
import { Modal, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { IoWarning } from "react-icons/io5";
import { useDispatch } from "react-redux";
import Cbutton from "../basicUI/Cbutton";
import AgGridComponent from "../basicUI/cTableAG";
import InputSearch from "../basicUI/InputSearch";
import "./index.scss";

interface InputShipProps extends InputProps {
  onSelectShip?: (selectedShip: Ship) => void;
  hasSelected?: boolean;
  onClose?: () => void;
}

const ChooseShip: React.FC<InputShipProps> = ({
  onSelectShip,
  hasSelected,
  onClose,
}) => {
  const t = useTranslations("InputShip");
  const gridRef = useRef<AgGridReact>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(true);
  const [hasFlipped, setHasFlipped] = useState(false);
  const [activeTabKey, setActiveTabKey] = useState("1");
  const [loading, setLoading] = useState(false); // Thêm state loading
  const dispatch = useDispatch();

  const handleDoubleClick = () => {
    const selectedNode = gridRef.current?.api.getSelectedNodes()?.[0];
    if (selectedNode && onSelectShip) {
      onSelectShip(selectedNode.data);
      dispatch(updateShipData(selectedNode.data));
      localStorage.setItem("selectedData", JSON.stringify(selectedNode.data));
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
      localStorage.setItem("selectedData", JSON.stringify(selectedNode.data));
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

  const handleTabChange = (key: string) => {
    setActiveTabKey(key);
  };

  const [rowData, setRowData] = useState<dtoVesselSchedule[]>([]);
  const [rowDataTab2, setRowDataTab2] = useState<dtoVesselSchedule[]>([]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const searchFilter: any = [];
      const res = await getModalVessel2(searchFilter, true);
      const res2 = await getModalVessel2(searchFilter, false);
      const allData = res.data.data; // Retrieve all data
      const allData2 = res2.data.data; // Retrieve all data
      setRowData(allData);
      setRowDataTab2(allData2);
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
      headerName: t("shipId"),
      field: "shipCD",
      width: 150,
      editable: false,
      sortable: true,
    },
    {
      headerName: t("year"),
      field: "shipYear",
      width: 130,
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
      headerName: t("shipKey"),
      field: "shipKey",
      width: 150,
      editable: false,
      sortable: true,
    },
    {
      headerName: t("imVoyNo"),
      field: "imVoy",
      width: 200,
      sortable: true,
      editable: false,
    },
    {
      headerName: t("outVoyNo"),
      field: "exVoy",
      width: 200,
      sortable: true,
      editable: false,
    },
    {
      //chua co
      headerName: t("serviceIn"),
      field: "serviceIn",
      width: 200,
      sortable: true,
      editable: false,
    },
    {
      headerName: t("shipBrand"),
      field: "oprCD",
      sortable: true,
      editable: false,
    },
    {
      // chua co
      headerName: "ATB",
      field: "atb",
      sortable: true,
      editable: false,
    },
    {
      headerName: "ATD",
      field: "atd",
      sortable: true,
      editable: false,
    },
    {
      headerName: "ETB",
      field: "etbFormat",
      sortable: true,
      editable: false,
    },
  ]);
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
            loading={loading}
          />
        </>
      ),
    },
    {
      key: "2",
      label: t("tabDeparting"),
      children: (
        <>
          <AgGridComponent
            rowData={rowDataTab2}
            columnDefs={columnDefs}
            gridRef={gridRef}
            maxRowsVisible={8}
            rowSelection="single"
            onRowDoubleClicked={handleDoubleClick}
            loading={loading} // Truyền trạng thái loading
          />
        </>
      ),
    },
  ];
  // Search
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-boxs") as HTMLInputElement).value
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
            ]
      }
    >
      <div className="modal-content">
        {!isFlipped ? (
          <div className="modal-front">
            <Tabs
              activeKey={activeTabKey}
              onChange={handleTabChange}
              items={items}
              style={{ width: "100%", height: "100%" }}
            />
            <div className="modal-container__search">
              <InputSearch
                placeholder={t("search")}
                id="filter-text-boxs"
                onInput={onFilterTextBoxChanged}
              />
            </div>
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

export default ChooseShip;
