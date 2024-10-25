/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CdatePicker from "@/components/basicUI/CdatePicker";
import Cinput from "@/components/basicUI/Cinput";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, InputNumber, message, Modal, Row } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

interface usageHours {
  containerNo: string;
  type20: string;
  type40: string;
  shipTrip: string;
  arrivalDate: Date;
  plugDate: Date;
  unplugDate: Date;
  hour: number;
}

function ReeferElectricityUsageHours() {
  const t = useTranslations("ReeferElectricityUsageHours");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<usageHours[]>([]);
  const [rowData, setRowData] = useState<usageHours[]>([
    {
      containerNo: "ABC123",
      type20: "TypeA",
      type40: "TypeB",
      shipTrip: "Titanic / Trip1",
      arrivalDate: new Date(),
      plugDate: new Date(),
      unplugDate: new Date(),
      hour: 0,
    },
    {
      containerNo: "DEF456",
      type20: "TypeC",
      type40: "TypeD",
      shipTrip: "Addressa / Trip2",
      arrivalDate: new Date(),
      plugDate: new Date(),
      unplugDate: new Date(),
      hour: 30,
    },
    {
      containerNo: "GHI789",
      type20: "TypeE",
      type40: "TypeF",
      shipTrip: "Bossanova / Trip3",
      arrivalDate: new Date(),
      plugDate: new Date(),
      unplugDate: new Date(),
      hour: 60,
    },
    {
      containerNo: "JKL012",
      type20: "TypeG",
      type40: "TypeH",
      shipTrip: "Explorer / Trip4",
      arrivalDate: new Date(),
      plugDate: new Date(),
      unplugDate: new Date(),
      hour: 72,
    },
    {
      containerNo: "MNO345",
      type20: "TypeI",
      type40: "TypeJ",
      shipTrip: "Voyager / Trip5",
      arrivalDate: new Date(),
      plugDate: new Date(),
      unplugDate: new Date(),
      hour: 85,
    },
    {
      containerNo: "PQR678",
      type20: "TypeK",
      type40: "TypeL",
      shipTrip: "Odyssey / Trip6",
      arrivalDate: new Date(),
      plugDate: new Date(),
      unplugDate: new Date(),
      hour: 48,
    },
    {
      containerNo: "STU901",
      type20: "TypeM",
      type40: "TypeN",
      shipTrip: "Seafarer / Trip7",
      arrivalDate: new Date(),
      plugDate: new Date(),
      unplugDate: new Date(),
      hour: 96,
    },
    {
      containerNo: "VWX234",
      type20: "TypeO",
      type40: "TypeP",
      shipTrip: "Navigator / Trip8",
      arrivalDate: new Date(),
      plugDate: new Date(),
      unplugDate: new Date(),
      hour: 120,
    },
  ]);

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Rows to add
  const [isModalVisible, setIsModalVisible] = useState(false); // Modal visibility
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "containerNo", headerName: t("containerNo"), editable: true },
      { field: "type20", headerName: "20", editable: true },
      { field: "type40", headerName: "40", editable: true },
      { field: "shipTrip", headerName: t("shipTrip"), editable: true },
      { field: "arrivalDate", headerName: t("arrivalDate"), editable: true },
      { field: "plugDate", headerName: t("plugDate"), editable: true },
      { field: "unplugDate", headerName: t("unplugDate"), editable: true },
      { field: "hour", headerName: t("hour"), editable: true },
    ],
    [t]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find(
        (row) => row.containerNo === event.data.containerNo
      );
      if (existingRow) {
        return prev.map((row) =>
          row.containerNo === event.data.containerNo ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("allEditedRows", editedRows);
    message.success(t("dataSaved"));
  }, [editedRows, t]);

  const addRow = useCallback(() => {
    setIsModalVisible(true); // Show modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: usageHours[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          containerNo: `C00${currentRowCount + i + 1}`,
          type20: "",
          type40: "",
          shipTrip: `Trip${currentRowCount + i + 1}`,
          arrivalDate: new Date(),
          plugDate: new Date(),
          unplugDate: new Date(),
          hour: 20,
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Add new rows
      setIsModalVisible(false); // Hide modal
      message.success(t("rowsAdded", { count: newRowsCount }));
    } else {
      message.error(t("invalidRowCount"));
    }
  }, [newRowsCount, rowData, t]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Hide modal
  }, []);

  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      message.success(t("rowsDeleted"));
    } else {
      message.warning(t("noRowsSelected"));
    }
  }, [rowData, t]);

  if (!isClient) {
    return null;
  }

  return (
    <div>
      <Modal
        title={t("addRows")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("enterRowsCount")}:</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)}
          style={{ marginLeft: "5px" }}
        />
      </Modal>
      <LayoutContent
        layoutType={3}
        content1={
          <div>
            <Row gutter={12}>
              <Col className="gutter-row" span={3}>
                <CdatePicker
                  placeholder={t("selectMonth")}
                  style={{ width: "100%", height: "36px" }}
                />
              </Col>
              <Col className="gutter-row" span={3}>
                <CdatePicker
                  placeholder={t("selectYear")}
                  style={{ width: "100%", height: "36px" }}
                />
              </Col>
              <Col className="gutter-row" span={3}>
                <InputShip />
              </Col>
              <Col className="gutter-row" span={3}>
                <Cinput
                  placeholder={t("inputSize")}
                  style={{ width: "100%", height: "36px" }}
                />
              </Col>
              <Col className="gutter-row" span={3}>
                <Cselect
                  placeholder={t("selectStatus")}
                  style={{ width: "100%", height: "36px" }}
                  options={[
                    { value: "jack", label: "Jack" },
                    { value: "lucy", label: "Lucy" },
                    { value: "Yiminghe", label: "Yiminghe" },
                  ]}
                />
              </Col>
              <Col className="gutter-row" span={3}>
                <Cselect
                  placeholder={t("selectShipCompany")}
                  style={{ width: "100%", height: "36px" }}
                  options={[
                    { value: "jack", label: "Jack" },
                    { value: "lucy", label: "Lucy" },
                    { value: "Yiminghe", label: "Yiminghe" },
                    { value: "disabled", label: "Disabled", disabled: true },
                  ]}
                />
              </Col>
              <Col className="gutter-row" span={3}>
                <Cselect
                  placeholder={t("selectDirection")}
                  style={{ width: "100%", height: "36px" }}
                  options={[
                    { value: "jack", label: "Jack" },
                    { value: "lucy", label: "Lucy" },
                    { value: "Yiminghe", label: "Yiminghe" },
                  ]}
                />
              </Col>
              <Col className="gutter-row" span={3}>
                <Button
                  className="query-button"
                  icon={<AiOutlineLoading3Quarters />}
                  style={{
                    padding: "18px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                  }}
                >
                  {t("query")}
                </Button>
              </Col>
            </Row>
          </div>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} />
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
              />
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={12}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
}

export default ReeferElectricityUsageHours;
