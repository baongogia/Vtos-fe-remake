/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { showError, showInfo } from "@/hooks/useNotification";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import { getModalVessel2 } from "@/services/om/api";
import { ColDef, RowDoubleClickedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import type { InputProps } from "antd";
import { Input, Modal, Switch, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineEnvironment } from "react-icons/ai";
import { IoCloseCircle } from "react-icons/io5";
import { MdChangeCircle } from "react-icons/md";
import Cbutton from "../basicUI/Cbutton";
import AgGridComponent from "../basicUI/cTableAG";
import InputSearch from "../basicUI/InputSearch";
import "./index.scss";

interface InputShipProps extends InputProps {
  onSelectShip?: (selectedShip: any) => void;
  disabled?: boolean;
  allowClear?: boolean;
  isBarge?: boolean;
  onStarClick?: () => void;
  laneValue?: string;
  isAllVB?: boolean;
}

const InputShip: React.FC<InputShipProps> = ({
  onSelectShip,
  disabled,
  allowClear = false,
  isBarge = false,
  onStarClick,
  laneValue,
  isAllVB = false,
}) => {
  const t = useTranslations("InputShip");
  const gridRef = useRef<AgGridReact>(null);
  const [inputValue, setInputValue] = useState("");
  const [selectedShipData, setSelectedShipData] =
    useState<dtoVesselSchedule | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rowData, setRowData] = useState<dtoVesselSchedule[]>([]);
  const [rowDataTab2, setRowDataTab2] = useState<dtoVesselSchedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTabKey, setActiveTabKey] = useState("1");
  const [currentIsBarge, setCurrentIsBarge] = useState(isBarge);

  useEffect(() => {
    setCurrentIsBarge(isBarge);
  }, [isBarge]);

  // Search
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-boxss") as HTMLInputElement).value
    );
  }, []);

  // Hàm xử lý khi chuyển tab
  const handleTabChange = useCallback((key: string) => {
    setActiveTabKey(key);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value === "") {
      showInfo(t("cannotEmpty"));
    } else {
      setInputValue(e.target.value);
    }
  };

  const handleClear = () => {
    setInputValue("");
    setSelectedShipData(null);
    localStorage.removeItem("shipKey");
    if (onSelectShip) {
      onSelectShip(null);
    }
  };

  const fetchDataCus = useCallback(async () => {
    try {
      setLoading(true);
      const searchFilter: any = [];
      // if (currentIsBarge) {
      //   searchFilter.push({
      //     key: "vesselType",
      //     type: FilterOperationType.Eq,
      //     value: "B",
      //   });
      // }
      const res = await getModalVessel2(searchFilter, true, currentIsBarge);
      const res2 = await getModalVessel2(searchFilter, false, currentIsBarge);
      const allData = res.data.data;
      const allData2 = res2.data.data;
      setRowData(allData);
      setRowDataTab2(allData2);
    } catch (error: any) {
      showError(error.response.data || error.message);
    } finally {
      setLoading(false);
    }
  }, [currentIsBarge]);

  useEffect(() => {
    fetchDataCus();
  }, [fetchDataCus]);

  useEffect(() => {
    if (laneValue === "*") {
      setInputValue("*");
      setSelectedShipData(null);
    } else if (laneValue) {
      // find the ship
      const ship = [...rowData, ...rowDataTab2].find(
        (s) => s.laneCD === laneValue
      );
      if (ship) {
        setSelectedShipData(ship);
        setInputValue(
          `${ship.shipCD} - ${ship.vessel?.shipName || ""}/${ship.imVoy}/${
            ship.exVoy
          }`
        );
      } else {
        setInputValue("");
        setSelectedShipData(null);
      }
    } else {
      setInputValue("");
      setSelectedShipData(null);
    }
  }, [laneValue, rowData, rowDataTab2]);

  useEffect(() => {
    return () => {
      localStorage.removeItem("shipKey");
    };
  }, []);

  const handleDoubleClick = (event: RowDoubleClickedEvent) => {
    const selectedData = event.data;
    const shipKeyData = event.data.shipKey;
    localStorage.setItem("shipKey", shipKeyData);
    const formattedValue = `${selectedData.shipCD} - ${selectedData.vessel.shipName}/${selectedData.imVoy}/${selectedData.exVoy}`;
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
      const shipKeyData = selectedNodes[0].data.shipKey;
      localStorage.setItem("shipKey", shipKeyData);
      const formattedValue = `${selectedData.shipCD} - ${selectedData.vessel.shipName}/${selectedData.imVoy}/${selectedData.exVoy}`;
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

  // Hàm format thời gian
  const formatDateTime = (date: Date | null | undefined) => {
    if (!date) return "";
    return dayjs(date).format("DD/MM/YYYY HH:mm");
  };

  // Dịch các cột qua i18n
  const columnDefs = useMemo<ColDef[]>(
    () => [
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
        width: 110,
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
        valueFormatter: (params) => {
          if (!params.value) return "";
          return dayjs(params.value).format("DD/MM/YYYY HH:mm:ss");
        },
      },
    ],
    [t]
  );

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("tabArriving"),
      children: (
        <>
          {activeTabKey === "1" && (
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={11}
              rowSelection="single"
              disableDragCopy={true}
              onRowDoubleClicked={handleDoubleClick}
              loading={loading}
            />
          )}
        </>
      ),
    },
    {
      key: "2",
      label: t("tabDeparting"),
      children: (
        <>
          {activeTabKey === "2" && (
            <AgGridComponent
              rowData={rowDataTab2}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={11}
              disableDragCopy={true}
              rowSelection="single"
              onRowDoubleClicked={handleDoubleClick}
              loading={loading}
              showSearch={false}
            />
          )}
        </>
      ),
    },
  ];

  const showModal = () => {
    setIsModalOpen(true);
  };

  return (
    <div className="modalChooseShip">
      <div style={{ display: "flex", alignItems: "center" }}>
        <div className="ship-input-wrapper" style={{ flex: 1 }}>
          {selectedShipData ? (
            <div className="ship-info-input" onClick={showModal}>
              <div className="ship-info-content">
                <div className="ship-main-info">
                  <AiOutlineEnvironment className="ship-icon" />
                  <span className="ship-primary">
                    {selectedShipData.shipCD} -{" "}
                    {selectedShipData.vessel?.shipName}
                  </span>
                </div>
                <div className="ship-details">
                  <span className="detail-text">
                    {selectedShipData.shipYear} • {selectedShipData.shipVoy} •{" "}
                    {selectedShipData.imVoy}/{selectedShipData.exVoy}
                  </span>
                  {selectedShipData.berthDate && (
                    <span className="detail-text">
                      • {formatDateTime(selectedShipData.berthDate)}
                    </span>
                  )}
                </div>
              </div>
              <div
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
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
              placeholder={currentIsBarge ? t("selectBarge") : t("selectShip")}
              value={inputValue}
              className="input-container"
              onClick={showModal}
              onChange={handleInputChange}
              prefix={<AiOutlineEnvironment style={{ color: "#efb008" }} />}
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
                    style={{ color: "#efb008" }}
                    onClick={showModal}
                  />
                </div>
              }
              disabled={disabled}
              allowClear={false} // Disable default allowClear to use custom implementation
            />
          )}
        </div>
        {onStarClick && (
          <div
            style={{
              marginLeft: "8px",
              cursor: "pointer",
              color: "#1890ff",
              fontWeight: "bold",
            }}
            onClick={onStarClick}
          >
            [*]
          </div>
        )}
      </div>
      <Modal
        title={
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginRight: "24px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span>
                {!currentIsBarge ? t("selectShip") : t("selectBarge")}
              </span>
              {isAllVB && (
                <MdChangeCircle
                  size={25}
                  style={{ color: "#efb008", cursor: "pointer" }}
                  onClick={() => setCurrentIsBarge(!currentIsBarge)}
                />
              )}
            </div>
            {isAllVB && (
              <span style={{ fontSize: "12px", fontWeight: "normal", color: "#8c8c8c" }}>
                {/* Text nhỏ dưới title */}
                {!currentIsBarge ? "Chuyển sang chọn sà lan" : "Chuyển sang chọn tàu"}
              </span>
            )}
          </div>
        }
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
          <Tabs defaultActiveKey="1" items={items} onChange={handleTabChange} />
          <div className="modal-container__search">
            <InputSearch
              placeholder={t("search")}
              id="filter-text-boxss"
              onInput={onFilterTextBoxChanged}
            />
          </div>
        </>
      </Modal>
    </div>
  );
};

export default InputShip;
