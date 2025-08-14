/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import { getModalVessel2 } from "@/services/om/api";
import { ColDef, RowDoubleClickedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import type { InputProps } from "antd";
import { Input, Modal, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineEnvironment } from "react-icons/ai";
import { MdChangeCircle } from "react-icons/md";
import Cbutton from "../basicUI/Cbutton";
import AgGridComponent from "../basicUI/cTableAG";
import InputSearch from "../basicUI/InputSearch";
import "./index.scss";
import dayjs from "dayjs";
import { showError, showInfo } from "@/hooks/useNotification";

interface InputShipProps extends InputProps {
  onSelectShip?: (selectedShip: dtoVesselSchedule) => void;
  disabled?: boolean;
}

const InputShip: React.FC<InputShipProps> = ({ onSelectShip, disabled }) => {
  const t = useTranslations("InputShip");
  const gridRef = useRef<AgGridReact>(null);
  const [inputValue, setInputValue] = useState("");
  const [selectedShipData, setSelectedShipData] =
    useState<dtoVesselSchedule | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rowData, setRowData] = useState<dtoVesselSchedule[]>([]);
  const [rowDataTab2, setRowDataTab2] = useState<dtoVesselSchedule[]>([]);
  const [loading, setLoading] = useState(false); // Thêm state loading
  const [activeTabKey, setActiveTabKey] = useState("1"); // Track tab hiện tại
  const [isHovered, setIsHovered] = useState(false); // Track hover state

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

  // Hàm xử lý hover
  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const fetchDataCus = useCallback(async () => {
    try {
      setLoading(true); // Bật trạng thái loading
      const searchFilter: any = [];
      const res = await getModalVessel2(searchFilter, true);
      const res2 = await getModalVessel2(searchFilter, false);
      const allData = res.data.data; // Retrieve all data
      const allData2 = res2.data.data; // Retrieve all data
      setRowData(allData);
      setRowDataTab2(allData2);
    } catch (error: any) {
      showError(error.response.data || error.message);
    } finally {
      setLoading(false); // Tắt trạng thái loading
    }
  }, []);

  useEffect(() => {
    fetchDataCus();
  }, [fetchDataCus]);

  useEffect(() => {
    return () => {
      localStorage.removeItem("shipKey");
    };
  }, []);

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
              maxRowsVisible={8}
              rowSelection="single"
              onRowDoubleClicked={handleDoubleClick}
              loading={loading} // Truyền trạng thái loading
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
              maxRowsVisible={8}
              rowSelection="single"
              onRowDoubleClicked={handleDoubleClick}
              loading={loading} // Truyền trạng thái loading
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
      <div
        className="ship-input-wrapper"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <Input
          placeholder={t("selectShip")}
          value={inputValue}
          className="input-container"
          onClick={showModal}
          onChange={handleInputChange}
          prefix={<AiOutlineEnvironment style={{ color: "#EFB008" }} />}
          suffix={
            <MdChangeCircle
              size={20}
              style={{ color: "#EFB008" }}
              onClick={showModal}
            />
          }
          disabled={disabled}
        />
        {selectedShipData && (
          <div className={`ship-info-panel ${isHovered ? "show" : ""}`}>
            <div className="ship-info-row">
              <div className="ship-info-item">
                <span className="info-label">Năm:</span>
                <span className="info-value">
                  {selectedShipData.shipYear || "N/A"}
                </span>
              </div>
              <div className="ship-info-item">
                <span className="info-label">Chuyến:</span>
                <span className="info-value">
                  {selectedShipData.shipVoy || "N/A"}
                </span>
              </div>
            </div>
            {selectedShipData.berthDate && (
              <div className="ship-info-row">
                <div className="ship-info-item">
                  <span className="info-label">Thời gian cập bến:</span>
                  <span className="info-value">
                    {formatDateTime(selectedShipData.berthDate)}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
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
